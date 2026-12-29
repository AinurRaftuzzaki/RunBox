import { useCallback, useEffect, useRef } from 'react';
import { CodeEditor } from './components/CodeEditor';
import { FileTabs } from './components/FileTabs';
import { Header } from './components/Header';
import { OutputPanel } from './components/OutputPanel';
import { SplitPane } from './components/SplitPane';
import { JsRunner } from './execution/jsRunner';
import { usePlaygroundStore } from './state/usePlaygroundStore';

export function App() {
  const mode = usePlaygroundStore((s) => s.mode);
  const splitRatio = usePlaygroundStore((s) => s.splitRatio);
  const setSplitRatio = usePlaygroundStore((s) => s.setSplitRatio);
  const addConsoleEntry = usePlaygroundStore((s) => s.addConsoleEntry);
  const clearConsole = usePlaygroundStore((s) => s.clearConsole);
  const setStatus = usePlaygroundStore((s) => s.setStatus);
  const setLastDurationMs = usePlaygroundStore((s) => s.setLastDurationMs);

  const jsRunnerRef = useRef<JsRunner | null>(null);

  const getJsRunner = useCallback(() => {
    if (!jsRunnerRef.current) {
      jsRunnerRef.current = new JsRunner();
    }
    return jsRunnerRef.current;
  }, []);

  const handleStop = useCallback(() => {
    jsRunnerRef.current?.stop();
    setStatus('idle');
  }, [setStatus]);

  const handleRun = useCallback(() => {
    const state = usePlaygroundStore.getState();

    if (state.mode === 'javascript') {
      const activeFile =
        state.files.find((f) => f.id === state.activeFileId) ??
        state.files.find((f) => f.mode === 'javascript');

      if (!activeFile) return;

      clearConsole();
      setLastDurationMs(null);
      setStatus('running');

      getJsRunner().run(
        activeFile.content,
        {
          onOutput: (level, message, line) => {
            addConsoleEntry(level, message, line);
          },
          onClear: () => {
            clearConsole();
          },
          onComplete: (durationMs) => {
            setStatus('idle');
            if (durationMs !== undefined) {
              setLastDurationMs(durationMs);
            }
          },
          onError: (message, line) => {
            setStatus('error');
            addConsoleEntry('error', message, line);
          },
        },
        { timeoutMs: state.timeoutMs }
      );
      return;
    }

    addConsoleEntry(
      'system',
      `Mode "${state.mode}" akan diaktifkan pada Fase 3 (Pyodide & Web Preview).`
    );
  }, [addConsoleEntry, clearConsole, getJsRunner, setLastDurationMs, setStatus]);

  // Stop any running worker when switching away from JS or unmounting
  useEffect(() => {
    if (mode !== 'javascript') {
      jsRunnerRef.current?.stop();
      setStatus('idle');
    }
  }, [mode, setStatus]);

  useEffect(() => {
    return () => {
      jsRunnerRef.current?.stop();
    };
  }, []);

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
