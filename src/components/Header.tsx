import {
  BookOpen,
  Check,
  ChevronDown,
  Code2,
  Moon,
  Play,
  Share2,
  Square,
  Sun,
  Terminal,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PLAYGROUND_TEMPLATES, type PlaygroundTemplate } from '../data/templates';
import { usePlaygroundStore } from '../state/usePlaygroundStore';
import type { PlaygroundMode } from '../types/playground';
import { buildShareUrl, encodeWorkspaceToHash } from '../utils/shareUrl';

const MODES: { id: PlaygroundMode; label: string; shortLabel: string }[] = [
  { id: 'javascript', label: 'JavaScript', shortLabel: 'JS' },
  { id: 'python', label: 'Python', shortLabel: 'Py' },
  { id: 'web', label: 'Web', shortLabel: 'Web' },
];

interface HeaderProps {
  onRun: () => void;
  onStop: () => void;
}

export function Header({ onRun, onStop }: HeaderProps) {
  const mode = usePlaygroundStore((s) => s.mode);
  const theme = usePlaygroundStore((s) => s.theme);
  const status = usePlaygroundStore((s) => s.status);
  const lastSavedAt = usePlaygroundStore((s) => s.lastSavedAt);
  const setMode = usePlaygroundStore((s) => s.setMode);
  const toggleTheme = usePlaygroundStore((s) => s.toggleTheme);
  const loadTemplate = usePlaygroundStore((s) => s.loadTemplate);

  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isRunning = status === 'running' || status === 'loading';

  useEffect(() => {
    if (!templatesOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setTemplatesOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTemplatesOpen(false);
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [templatesOpen]);

  const handleSelectTemplate = (template: PlaygroundTemplate) => {
    loadTemplate(template);
    setTemplatesOpen(false);
  };

  const handleShare = async () => {
    const state = usePlaygroundStore.getState();
    const payload = {
      mode: state.mode,
      files: state.files,
      activeFileId: state.activeFileId,
    };
    const hash = encodeWorkspaceToHash(payload);
    window.history.replaceState(null, '', hash);
    const shareUrl = buildShareUrl(payload, window.location.href);

    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Clipboard may be unavailable in non-HTTPS or headless contexts; URL hash is still updated
    }

    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  return (
    <header className="flex h-13 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 sm:px-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
            <Terminal className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="hidden items-baseline gap-2 sm:flex">
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
              RunBox
            </span>
            {lastSavedAt !== null && (
              <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                Tersimpan
              </span>
            )}
          </div>
        </div>

        <nav
          aria-label="Mode bahasa"
          className="flex items-center rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80"
        >
          {MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                aria-pressed={active}
                className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors sm:px-2.5 ${
                  active
                    ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-700 dark:text-indigo-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Code2 className="hidden h-3.5 w-3.5 md:block" aria-hidden="true" />
                <span className="sm:hidden">{m.shortLabel}</span>
                <span className="hidden sm:inline">{m.label}</span>
              </button>
            );
          })}
        </nav>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setTemplatesOpen((prev) => !prev)}
            aria-expanded={templatesOpen}
            aria-haspopup="menu"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <BookOpen className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
            <span className="hidden md:inline">Template</span>
            <ChevronDown className="h-3 w-3 opacity-70" aria-hidden="true" />
          </button>

          {templatesOpen && (
            <div
              role="menu"
              aria-label="Pilih template contoh"
              className="absolute left-0 z-40 mt-1.5 w-72 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900"
            >
              {PLAYGROUND_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  role="menuitem"
                  onClick={() => handleSelectTemplate(tpl)}
                  className="flex w-full flex-col rounded-lg px-3 py-2 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {tpl.title}
                  </span>
                  <span className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {tpl.description}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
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
            <kbd className="hidden rounded bg-indigo-700/80 px-1.5 py-0.5 font-mono text-[10px] font-normal text-indigo-100 lg:inline-block">
              Ctrl+↵
            </kbd>
          </button>
        )}

        <button
          type="button"
          onClick={handleShare}
          aria-label="Bagikan link workspace"
          title="Kompres kode ke URL dan salin link"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {copiedShare ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
              <span className="hidden text-emerald-600 sm:inline dark:text-emerald-400">
                Tersalin!
              </span>
            </>
          ) : (
            <>
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Bagikan</span>
            </>
          )}
        </button>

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
