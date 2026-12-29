import { extractPythonErrorLine } from '../utils/errorLine';

const PYODIDE_INDEX_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/';
const PYODIDE_MJS_URL = `${PYODIDE_INDEX_URL}pyodide.mjs`;

interface PyodideInterface {
  setStdout: (opts: { batched: (text: string) => void }) => void;
  setStderr: (opts: { batched: (text: string) => void }) => void;
  setStdin: (opts: { stdin: () => string | null }) => void;
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    set: (name: string, value: unknown) => void;
  };
}

interface PyRunRequest {
  type: 'run';
  code: string;
  stdinLines?: string[];
}

type PyWorkerOutMessage =
  | { type: 'status'; status: 'loading' | 'running' }
  | { type: 'console'; level: 'log' | 'error'; message: string; line?: number }
  | { type: 'error'; message: string; line?: number }
  | { type: 'done'; durationMs: number };

let pyodideInstance: PyodideInterface | null = null;

function post(msg: PyWorkerOutMessage): void {
  self.postMessage(msg);
}

async function ensurePyodide(): Promise<PyodideInterface> {
  if (pyodideInstance) return pyodideInstance;

  post({ type: 'status', status: 'loading' });

  const mod = (await import(/* @vite-ignore */ PYODIDE_MJS_URL)) as {
    loadPyodide: (opts: { indexURL: string }) => Promise<PyodideInterface>;
  };

  pyodideInstance = await mod.loadPyodide({
    indexURL: PYODIDE_INDEX_URL,
  });

  return pyodideInstance;
}

self.addEventListener('message', async (event: MessageEvent<PyRunRequest>) => {
  if (event.data?.type !== 'run') return;

  try {
    const pyodide = await ensurePyodide();

    pyodide.setStdout({
      batched: (text: string) => {
        post({ type: 'console', level: 'log', message: text });
      },
    });

    pyodide.setStderr({
      batched: (text: string) => {
        post({ type: 'console', level: 'error', message: text });
      },
    });

    const queue = [...(event.data.stdinLines ?? [])];
    pyodide.setStdin({
      stdin: () => {
        if (queue.length === 0) {
          return null;
        }
        return queue.shift() ?? null;
      },
    });

    // Notify main thread that Pyodide is loaded and execution is starting
    post({ type: 'status', status: 'running' });

    const start = performance.now();
    await pyodide.runPythonAsync(event.data.code);
    const durationMs = Math.round((performance.now() - start) * 100) / 100;

    post({ type: 'done', durationMs });
  } catch (err) {
    const rawMessage = err instanceof Error ? err.message : String(err);
    const line = extractPythonErrorLine(rawMessage);
    const isEof = rawMessage.includes('EOFError');
    const message = isEof
      ? `${rawMessage}\nTip: Masukkan nilai input di kolom "Stdin (Input Python)" pada panel Console, lalu jalankan ulang.`
      : rawMessage;

    post({ type: 'error', message, line });
  }
});
