import { FileCode2 } from 'lucide-react';
import { usePlaygroundStore } from '../state/usePlaygroundStore';

export function FileTabs() {
  const mode = usePlaygroundStore((s) => s.mode);
  const files = usePlaygroundStore((s) => s.files);
  const activeFileId = usePlaygroundStore((s) => s.activeFileId);
  const setActiveFile = usePlaygroundStore((s) => s.setActiveFile);

  const modeFiles = files.filter((f) => f.mode === mode);

  return (
    <div
      role="tablist"
      aria-label="Tab file"
      className="flex h-9 shrink-0 items-center gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50 px-2 dark:border-slate-800 dark:bg-slate-900/70"
    >
      {modeFiles.map((file) => {
        const isActive = file.id === activeFileId;
        return (
          <button
            key={file.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => setActiveFile(file.id)}
            className={`flex shrink-0 items-center gap-1.5 rounded-t-md border-b-2 px-3 py-1.5 text-xs font-medium transition-colors ${
              isActive
                ? 'border-indigo-500 bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100'
                : 'border-transparent text-slate-500 hover:bg-slate-200/50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200'
            }`}
          >
            <FileCode2 className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
            <span>{file.name}</span>
          </button>
        );
      })}
    </div>
  );
}
