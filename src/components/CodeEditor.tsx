import Editor, { type OnMount } from '@monaco-editor/react';
import { useCallback, useEffect, useRef } from 'react';
import { usePlaygroundStore } from '../state/usePlaygroundStore';
import { getMonacoLanguage } from '../utils/language';

interface CodeEditorProps {
  onRun: () => void;
}

export function CodeEditor({ onRun }: CodeEditorProps) {
  const theme = usePlaygroundStore((s) => s.theme);
  const files = usePlaygroundStore((s) => s.files);
  const activeFileId = usePlaygroundStore((s) => s.activeFileId);
  const updateFileContent = usePlaygroundStore((s) => s.updateFileContent);

  const onRunRef = useRef(onRun);
  useEffect(() => {
    onRunRef.current = onRun;
  }, [onRun]);

  const activeFile = files.find((f) => f.id === activeFileId) ?? files[0];

  const handleMount: OnMount = useCallback((editor, monaco) => {
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      onRunRef.current();
    });
  }, []);

  if (!activeFile) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-slate-500">
        Tidak ada file aktif.
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-white dark:bg-slate-950">
      <Editor
        height="100%"
        path={activeFile.name}
        language={getMonacoLanguage(activeFile.language)}
        value={activeFile.content}
        theme={theme === 'dark' ? 'vs-dark' : 'light'}
        onChange={(value) => updateFileContent(activeFile.id, value ?? '')}
        onMount={handleMount}
        loading={
          <div className="flex h-full items-center justify-center text-xs text-slate-500 dark:text-slate-400">
            Memuat editor Monaco...
          </div>
        }
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          lineHeight: 22,
          tabSize: 2,
          automaticLayout: true,
          scrollBeyondLastLine: false,
          wordWrap: 'on',
          quickSuggestions: true,
          suggestOnTriggerCharacters: true,
          padding: { top: 12, bottom: 12 },
          smoothScrolling: true,
          cursorBlinking: 'smooth',
        }}
      />
    </div>
  );
}
