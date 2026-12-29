import { Globe, Terminal, Trash2 } from 'lucide-react';
import { usePlaygroundStore } from '../state/usePlaygroundStore';

export function OutputPanel() {
  const mode = usePlaygroundStore((s) => s.mode);
  const consoleEntries = usePlaygroundStore((s) => s.consoleEntries);
  const clearConsole = usePlaygroundStore((s) => s.clearConsole);

  return (
    <section
      aria-label="Panel output"
      className="flex h-full flex-col bg-slate-50 dark:bg-slate-950"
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
        </div>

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

      <div className="flex-1 overflow-y-auto p-3 font-mono text-xs leading-relaxed">
        {mode === 'web' && (
          <div className="mb-3 rounded-lg border border-dashed border-slate-300 bg-white p-4 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-400">
            Area Live Preview iframe ber-sandbox akan aktif pada Fase 3.
          </div>
        )}

        {consoleEntries.length === 0 ? (
          <p className="text-slate-400 italic dark:text-slate-600">
            Belum ada output. Tekan Run atau Ctrl+Enter untuk menjalankan.
          </p>
        ) : (
          <ul className="space-y-1.5">
            {consoleEntries.map((entry) => {
              const colorClass =
                entry.level === 'error'
                  ? 'text-rose-600 dark:text-rose-400'
                  : entry.level === 'warn'
                    ? 'text-amber-600 dark:text-amber-400'
                    : entry.level === 'system'
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : 'text-slate-800 dark:text-slate-200';

              return (
                <li
                  key={entry.id}
                  className={`flex items-start gap-2 rounded px-2 py-1 ${
                    entry.level === 'error'
                      ? 'bg-rose-50 dark:bg-rose-950/30'
                      : ''
                  }`}
                >
                  <span className="shrink-0 select-none text-slate-400 dark:text-slate-600">
                    &gt;
                  </span>
                  <span className={`whitespace-pre-wrap break-words ${colorClass}`}>
                    {entry.message}
                  </span>
                  {entry.line !== undefined && (
                    <span className="ml-auto shrink-0 text-[10px] text-slate-400">
                      L{entry.line}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
