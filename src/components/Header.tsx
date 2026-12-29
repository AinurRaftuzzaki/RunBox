import { Code2, Moon, Play, Square, Sun, Terminal } from 'lucide-react';
import { usePlaygroundStore } from '../state/usePlaygroundStore';
import type { PlaygroundMode } from '../types/playground';

const MODES: { id: PlaygroundMode; label: string }[] = [
  { id: 'javascript', label: 'JavaScript' },
  { id: 'python', label: 'Python' },
  { id: 'web', label: 'Web' },
];

interface HeaderProps {
  onRun: () => void;
  onStop: () => void;
}

export function Header({ onRun, onStop }: HeaderProps) {
  const mode = usePlaygroundStore((s) => s.mode);
  const theme = usePlaygroundStore((s) => s.theme);
  const status = usePlaygroundStore((s) => s.status);
  const setMode = usePlaygroundStore((s) => s.setMode);
  const toggleTheme = usePlaygroundStore((s) => s.toggleTheme);

  const isRunning = status === 'running' || status === 'loading';

  return (
    <header className="flex h-13 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-3 sm:px-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
            <Terminal className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
              RunBox
            </span>
            <span className="hidden rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 sm:inline-block dark:bg-slate-800 dark:text-slate-400">
              Playground
            </span>
          </div>
        </div>

        <nav
          aria-label="Mode bahasa"
          className="ml-2 flex items-center rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80"
        >
          {MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                aria-pressed={active}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-700 dark:text-indigo-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Code2 className="hidden h-3.5 w-3.5 sm:block" aria-hidden="true" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-2">
        {isRunning ? (
          <button
            type="button"
            onClick={onStop}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-rose-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
          >
            <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>Stop</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onRun}
            title="Jalankan kode (Ctrl+Enter)"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>Run</span>
            <kbd className="hidden rounded bg-indigo-700/80 px-1.5 py-0.5 font-mono text-[10px] font-normal text-indigo-100 sm:inline-block">
              Ctrl+↵
            </kbd>
          </button>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === 'dark' ? 'Aktifkan tema terang' : 'Aktifkan tema gelap'
          }
          title={theme === 'dark' ? 'Tema Terang' : 'Tema Gelap'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
}
