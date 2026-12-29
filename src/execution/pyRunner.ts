import type { CodeRunner, ExecutionCallbacks, RunOptions } from './types';

export const DEFAULT_PY_TIMEOUT_MS = 10000;

export interface PyRunOptions extends RunOptions {
  stdinLines?: string[];
  onLoading?: (isLoading: boolean) => void;
}

interface PyWorkerMessage {
  type: 'status' | 'console' | 'error' | 'done';
  status?: 'loading' | 'running';
  level?: 'log' | 'error';
  message?: string;
  line?: number;
  durationMs?: number;
}

export class PyRunner implements CodeRunner {
  private worker: Worker | null = null;
  private timeoutTimer: ReturnType<typeof setTimeout> | null = null;
  private activeRunId = 0;
  private activeCallbacks: ExecutionCallbacks | null = null;
  private readonly createWorker: () => Worker;

  constructor(workerFactory?: () => Worker) {
    this.createWorker =
      workerFactory ??
      (() =>
        new Worker(new URL('./pyWorker.ts', import.meta.url), {
          type: 'module',
        }));
  }

  run(
    code: string,
    callbacks: ExecutionCallbacks,
    options?: PyRunOptions
  ): void {
    this.cleanupTimer();

    // Reuse existing Pyodide worker if idle, or create lazily on first Python run
    if (!this.worker) {
      this.worker = this.createWorker();
    }

    const runId = ++this.activeRunId;
    this.activeCallbacks = callbacks;
    const timeoutMs = options?.timeoutMs ?? DEFAULT_PY_TIMEOUT_MS;
    const worker = this.worker;

    const startExecutionTimer = () => {
      this.cleanupTimer();
      this.timeoutTimer = setTimeout(() => {
        if (this.activeRunId !== runId) return;
        this.activeRunId++;
        this.terminateWorker();
        this.activeCallbacks = null;
        options?.onLoading?.(false);
        const seconds = (timeoutMs / 1000).toFixed(1).replace(/\.0$/, '');
        callbacks.onError(
          `Eksekusi Python dihentikan: melebihi batas waktu (${seconds} detik). Kemungkinan terdapat infinite loop.`
        );
      }, timeoutMs);
    };

    worker.onmessage = (event: MessageEvent<PyWorkerMessage>) => {
      if (this.activeRunId !== runId) return;
      const data = event.data;
      if (!data) return;

      switch (data.type) {
        case 'status':
          if (data.status === 'loading') {
            options?.onLoading?.(true);
            callbacks.onOutput(
              'system',
              'Memuat runtime Python (Pyodide) untuk pertama kali...'
            );
          } else if (data.status === 'running') {
            options?.onLoading?.(false);
            startExecutionTimer();
          }
          break;
        case 'console':
          if (data.message !== undefined) {
            callbacks.onOutput(data.level ?? 'log', data.message, data.line);
          }
          break;
        case 'error':
          this.cleanupTimer();
          options?.onLoading?.(false);
          this.activeCallbacks = null;
          callbacks.onError(data.message ?? 'Python runtime error', data.line);
          break;
        case 'done':
          this.cleanupTimer();
          options?.onLoading?.(false);
          this.activeCallbacks = null;
          callbacks.onComplete(data.durationMs);
          break;
      }
    };

    worker.onerror = (event: ErrorEvent) => {
      if (this.activeRunId !== runId) return;
      this.cleanupTimer();
      options?.onLoading?.(false);
      this.terminateWorker();
      this.activeCallbacks = null;
      callbacks.onError(
        event.message || 'Pyodide Worker mengalami kesalahan tak terduga.'
      );
    };

    worker.postMessage({
      type: 'run',
      code,
      stdinLines: options?.stdinLines ?? [],
    });
  }

  stop(): void {
    this.activeRunId++;
    this.cleanupTimer();
    const hadWorker = this.worker !== null;
    this.terminateWorker();

    if (hadWorker && this.activeCallbacks) {
      const cb = this.activeCallbacks;
      this.activeCallbacks = null;
      cb.onOutput(
        'system',
        'Eksekusi Python dihentikan oleh pengguna. Worker Pyodide dihentikan dan akan dimuat ulang pada eksekusi berikutnya.'
      );
      cb.onComplete();
    } else {
      this.activeCallbacks = null;
    }
  }

  private cleanupTimer(): void {
    if (this.timeoutTimer !== null) {
      clearTimeout(this.timeoutTimer);
      this.timeoutTimer = null;
    }
  }

  private terminateWorker(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
  }
}
