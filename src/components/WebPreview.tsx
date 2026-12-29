import { ShieldCheck } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { usePlaygroundStore } from '../state/usePlaygroundStore';
import type { ConsoleLevel } from '../types/playground';

interface WebPreviewMessage {
  source?: string;
  runId?: string;
  type?: 'console' | 'clear' | 'error';
  level?: ConsoleLevel;
  message?: string;
  line?: number;
}

export function WebPreview() {
  const webPreviewDoc = usePlaygroundStore((s) => s.webPreviewDoc);
  const webRunId = usePlaygroundStore((s) => s.webRunId);
  const addConsoleEntry = usePlaygroundStore((s) => s.addConsoleEntry);
  const clearConsole = usePlaygroundStore((s) => s.clearConsole);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const handleMessage = (event: MessageEvent<WebPreviewMessage>) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data;
      if (!data || data.source !== 'runbox-web-preview') return;
      if (data.runId !== webRunId) return;

      if (data.type === 'clear') {
        clearConsole();
        return;
      }

      if (data.type === 'console' && data.message !== undefined) {
        addConsoleEntry(data.level ?? 'log', data.message, data.line);
        return;
      }

      if (data.type === 'error' && data.message !== undefined) {
        addConsoleEntry('error', data.message, data.line);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [addConsoleEntry, clearConsole, webRunId]);

  if (!webPreviewDoc) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 bg-white p-6 text-center text-xs text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
        <p>Tekan <strong>Run</strong> atau <kbd className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[11px] dark:bg-slate-800">Ctrl+Enter</kbd> untuk merender preview HTML/CSS/JS.</p>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col bg-white">
      <div className="flex h-6 shrink-0 items-center justify-between border-b border-slate-200 bg-slate-50 px-2.5 text-[10px] text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <span>Live Preview</span>
        <span
          title="Iframe diisolasi tanpa allow-same-origin"
          className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400"
        >
          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
          <code>sandbox=&quot;allow-scripts&quot;</code>
        </span>
      </div>
      <iframe
        key={webRunId}
        ref={iframeRef}
        title="RunBox Web Preview"
        srcDoc={webPreviewDoc}
        sandbox="allow-scripts"
        className="h-full w-full flex-1 border-0 bg-white"
      />
    </div>
  );
}
