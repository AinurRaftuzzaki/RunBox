import { FileCode2, Pencil, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { usePlaygroundStore } from '../state/usePlaygroundStore';

export function FileTabs() {
  const mode = usePlaygroundStore((s) => s.mode);
  const files = usePlaygroundStore((s) => s.files);
  const activeFileId = usePlaygroundStore((s) => s.activeFileId);
  const setActiveFile = usePlaygroundStore((s) => s.setActiveFile);
  const createFile = usePlaygroundStore((s) => s.createFile);
  const renameFile = usePlaygroundStore((s) => s.renameFile);
  const deleteFile = usePlaygroundStore((s) => s.deleteFile);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');

  const modeFiles = files.filter((f) => f.mode === mode);
  const canDelete = modeFiles.length > 1;

  const startRename = (fileId: string, currentName: string) => {
    setEditingId(fileId);
    setDraftName(currentName);
  };

  const commitRename = () => {
    if (editingId) {
      renameFile(editingId, draftName);
      setEditingId(null);
    }
  };

  const cancelRename = () => {
    setEditingId(null);
    setDraftName('');
  };

  return (
    <div
      role="tablist"
      aria-label="Tab file"
      className="flex h-9 shrink-0 items-center gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50 px-2 dark:border-slate-800 dark:bg-slate-900/70"
    >
      {modeFiles.map((file) => {
        const isActive = file.id === activeFileId;
        const isEditing = editingId === file.id;

        if (isEditing) {
          return (
            <div
              key={file.id}
              className="flex shrink-0 items-center rounded-t-md border-b-2 border-indigo-500 bg-white px-2 py-1 dark:bg-slate-950"
            >
              <input
                type="text"
                autoFocus
                aria-label="Nama file baru"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                onBlur={commitRename}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    commitRename();
                  } else if (e.key === 'Escape') {
                    e.preventDefault();
                    cancelRename();
                  }
                }}
                className="w-28 bg-transparent font-mono text-xs text-slate-900 focus:outline-none dark:text-slate-100"
              />
            </div>
          );
        }

        return (
          <div
            key={file.id}
            className={`group flex shrink-0 items-center rounded-t-md border-b-2 transition-colors ${
              isActive
                ? 'border-indigo-500 bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100'
                : 'border-transparent text-slate-500 hover:bg-slate-200/50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200'
            }`}
          >
            <button
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveFile(file.id)}
              onDoubleClick={() => startRename(file.id, file.name)}
              title="Klik ganda untuk ganti nama"
              className="flex items-center gap-1.5 py-1.5 pl-2.5 pr-1.5 text-xs font-medium"
            >
              <FileCode2 className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
              <span>{file.name}</span>
            </button>

            {isActive && (
              <button
                type="button"
                onClick={() => startRename(file.id, file.name)}
                aria-label={`Ganti nama ${file.name}`}
                title="Ganti nama file"
                className="rounded p-0.5 text-slate-400 opacity-70 hover:bg-slate-200 hover:text-slate-700 hover:opacity-100 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <Pencil className="h-2.5 w-2.5" aria-hidden="true" />
              </button>
            )}

            {canDelete && (
              <button
                type="button"
                onClick={() => deleteFile(file.id)}
                aria-label={`Hapus ${file.name}`}
                title={`Hapus ${file.name}`}
                className="mr-1 rounded p-0.5 text-slate-400 opacity-60 hover:bg-rose-500/15 hover:text-rose-500 hover:opacity-100"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>
        );
      })}

      <button
        type="button"
        onClick={() => createFile()}
        aria-label="Buat file baru"
        title="Buat file baru"
        className="ml-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
