import { useCallback, useEffect } from 'react';
import { CodeEditor } from './components/CodeEditor';
import { FileTabs } from './components/FileTabs';
import { Header } from './components/Header';
import { OutputPanel } from './components/OutputPanel';
import { SplitPane } from './components/SplitPane';
import { usePlaygroundStore } from './state/usePlaygroundStore';

export function App() {
  const mode = usePlaygroundStore((s) => s.mode);
  const splitRatio = usePlaygroundStore((s) => s.splitRatio);
  const setSplitRatio = usePlaygroundStore((s) => s.setSplitRatio);
  const addConsoleEntry = usePlaygroundStore((s) => s.addConsoleEntry);
  const setStatus = usePlaygroundStore((s) => s.setStatus);

  const handleRun = useCallback(() => {
    addConsoleEntry(
      'system',
      `[Fase 1] Mode "${mode}" siap. Eksekusi kode akan diaktifkan di Fase 2 (JS Worker) & Fase 3 (Pyodide + Web).`
    );
  }, [addConsoleEntry, mode]);

  const handleStop = useCallback(() => {
    setStatus('idle');
    addConsoleEntry('system', 'Eksekusi dihentikan.');
  }, [addConsoleEntry, setStatus]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleRun();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRun]);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header onRun={handleRun} onStop={handleStop} />

      <main className="flex min-h-0 flex-1 flex-col">
        <SplitPane
          ratio={splitRatio}
          onRatioChange={setSplitRatio}
          left={
            <div className="flex h-full min-h-0 flex-col">
              <FileTabs />
              <div className="min-h-0 flex-1">
                <CodeEditor onRun={handleRun} />
              </div>
            </div>
          }
          right={<OutputPanel />}
        />
      </main>
    </div>
  );
}

export default App;
