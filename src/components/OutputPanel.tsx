import {
  AlertCircle,
  Clock,
  Globe,
  Info,
  Loader2,
  Terminal,
  Trash2,
} from 'lucide-react';
import { usePlaygroundStore } from '../state/usePlaygroundStore';
import { WebPreview } from './WebPreview';

const TIMEOUT_OPTIONS = [
  { label: '3s', value: 3000 },
  { label: '5s', value: 5000 },
  { label: '10s', value: 10000 },
  { label: '30s', value: 30000 },
];

export function OutputPanel() {
  const mode = usePlaygroundStore((s) => s.mode);
  const status = usePlaygroundStore((s) => s.status);
  const timeoutMs = usePlaygroundStore((s) => s.timeoutMs);
  const lastDurationMs = usePlaygroundStore((s) => s.lastDurationMs);
  const pythonStdin = usePlaygroundStore((s) => s.pythonStdin);
  const consoleEntries = usePlaygroundStore((s) => s.consoleEntries);
  const setTimeoutMs = usePlaygroundStore((s) => s.setTimeoutMs);
  const setPythonStdin = usePlaygroundStore((s) => s.setPythonStdin);
  const clearConsole = usePlaygroundStore((s) => s.clearConsole);

  return (
    <section
      aria-label="Panel output"
      className="flex h-full min-h-0 flex-col bg-slate-50 dark:bg-slate-950"
    >
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-slate-200 bg-slate-100/80 px-3 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
          {mode === 'web' ? (
            <>
              <Globe className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
              <span>Preview & Console</span>
            </>
          ) : (
            <>
              <Terminal className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
              <span>Console</span>
            </>
          )}

          {status === 'loading' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-600 dark:text-amber-300">
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
              Memuat Pyodide...
            </span>
          )}

          {status === 'running' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-medium text-indigo-600 dark:text-indigo-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-500" />
              Berjalan...
            </span>
          )}

          {status === 'idle' && lastDurationMs !== null && mode !== 'web' && (
            <span className="hidden rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-normal text-slate-600 sm:inline-block dark:bg-slate-800 dark:text-slate-400">
              {lastDurationMs} ms
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {mode !== 'web' && (
            <label className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
              <Clock className="h-3 w-3" aria-hidden="true" />
              <span className="sr-only">Batas waktu eksekusi</span>
              <select
                aria-label="Batas waktu eksekusi"
                value={timeoutMs}
                onChange={(e) => setTimeoutMs(Number(e.target.value))}
                disabled={status === 'running' || status === 'loading'}
                className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {TIMEOUT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          )}

          <button
            type="button"
            onClick={clearConsole}
            aria-label="Bersihkan console"
            title="Bersihkan console"
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <Trash2 className="h-3 w-3" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {mode === 'web' && (
        <div className="h-[58%] min-h-[160px] shrink-0 border-b border-slate-200 dark:border-slate-800">
          <WebPreview />
        </div>
      )}

      <div
        role="log"
        aria-live="polite"
        aria-label="Output console"
        className="min-h-0 flex-1 overflow-y-auto p-3 font-mono text-xs leading-relaxed"
      >
        {consoleEntries.length === 0 ? (
          <p className="text-slate-400 italic dark:text-slate-600">
            Belum ada output. Tekan Run atau Ctrl+Enter untuk menjalankan.
          </p>
        ) : (
          <ul className="space-y-1">
            {consoleEntries.map((entry) => {
              const rowBg =
                entry.level === 'error'
                  ? 'bg-rose-50/90 dark:bg-rose-950/35 border-l-2 border-rose-500'
                  : entry.level === 'warn'
                    ? 'bg-amber-50/90 dark:bg-amber-950/30 border-l-2 border-amber-500'
                    : entry.level === 'info'
                      ? 'bg-sky-50/70 dark:bg-sky-950/25 border-l-2 border-sky-500'
                      : '';

              const colorClass =
                entry.level === 'error'
                  ? 'text-rose-700 dark:text-rose-300'
                  : entry.level === 'warn'
                    ? 'text-amber-700 dark:text-amber-300'
                    : entry.level === 'info'
                      ? 'text-sky-700 dark:text-sky-300'
                      : entry.level === 'system'
                        ? 'text-indigo-600 dark:text-indigo-400'
                        : 'text-slate-800 dark:text-slate-200';

              return (
                <li
                  key={entry.id}
                  className={`flex items-start gap-2 rounded px-2 py-1 ${rowBg}`}
                >
                  <span className="mt-0.5 shrink-0 select-none text-slate-400 dark:text-slate-600">
                    {entry.level === 'error' ? (
                      <AlertCircle className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                    ) : entry.level === 'info' ? (
                      <Info className="h-3.5 w-3.5 text-sky-500" aria-hidden="true" />
                    ) : (
                      '>'
                    )}
                  </span>
                  <span className={`min-w-0 flex-1 whitespace-pre-wrap break-words ${colorClass}`}>
                    {entry.message}
                  </span>
                  {entry.line !== undefined && (
                    <span className="ml-2 shrink-0 rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-rose-600 dark:text-rose-300">
                      Baris {entry.line}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {mode === 'python' && (
        <div className="shrink-0 border-t border-slate-200 bg-slate-100/70 p-2.5 dark:border-slate-800 dark:bg-slate-900/60">
          <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
            Stdin (Input Python — satu baris per <code className="font-mono">input()</code>)
            <textarea
              rows={2}
              value={pythonStdin}
              onChange={(e) => setPythonStdin(e.target.value)}
              placeholder="Contoh:&#10;Budi&#10;25"
              className="mt-1 w-full resize-none rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:placeholder:text-slate-600"
            />
          </label>
        </div>
      )}
    </section>
  );
}
