import type { CodeRunner, ExecutionCallbacks, RunOptions } from './types';

export const DEFAULT_JS_TIMEOUT_MS = 5000;

interface WorkerMessage {
  type: 'console' | 'clear' | 'error' | 'done';
  level?: 'log' | 'info' | 'warn' | 'error';
  message?: string;
  line?: number;
  durationMs?: number;
}

export class JsRunner implements CodeRunner {
  private worker: Worker | null = null;
  private timeoutTimer: ReturnType<typeof setTimeout> | null = null;
  private activeRunId = 0;
  private activeCallbacks: ExecutionCallbacks | null = null;
  private readonly createWorker: () => Worker;

  constructor(workerFactory?: () => Worker) {
    this.createWorker =
      workerFactory ??
      (() =>
        new Worker(new URL('./jsWorker.ts', import.meta.url), {
          type: 'module',
        }));
  }

  run(
    code: string,
    callbacks: ExecutionCallbacks,
    options?: RunOptions
  ): void {
    // Ensure any previous execution is cleanly terminated
    this.cleanupTimer();
    this.terminateWorker();

    const runId = ++this.activeRunId;
    this.activeCallbacks = callbacks;
    const timeoutMs = options?.timeoutMs ?? DEFAULT_JS_TIMEOUT_MS;

    const worker = this.createWorker();
    this.worker = worker;

    worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
      if (this.activeRunId !== runId) return;
      const data = event.data;
      if (!data) return;

      switch (data.type) {
        case 'console':
          if (data.message !== undefined) {
            callbacks.onOutput(data.level ?? 'log', data.message, data.line);
          }
          break;
        case 'clear':
          callbacks.onClear?.();
          break;
        case 'error':
          this.cleanupTimer();
          this.activeCallbacks = null;
          callbacks.onError(data.message ?? 'Runtime error', data.line);
          break;
        case 'done':
          this.cleanupTimer();
          this.activeCallbacks = null;
          callbacks.onComplete(data.durationMs);
          break;
      }
    };

    worker.onerror = (event: ErrorEvent) => {
      if (this.activeRunId !== runId) return;
      this.cleanupTimer();
      this.terminateWorker();
      this.activeCallbacks = null;
      callbacks.onError(
        event.message || 'Worker mengalami kesalahan tak terduga.',
        event.lineno > 0 ? event.lineno : undefined
      );
    };

    this.timeoutTimer = setTimeout(() => {
      if (this.activeRunId !== runId) return;
      this.activeRunId++;
      this.terminateWorker();
      this.activeCallbacks = null;
      const seconds = (timeoutMs / 1000).toFixed(1).replace(/\.0$/, '');
      callbacks.onError(
        `Eksekusi dihentikan: melebihi batas waktu (${seconds} detik). Kemungkinan terdapat infinite loop.`
      );
    }, timeoutMs);

    worker.postMessage({ type: 'run', code });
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
        'Eksekusi dihentikan oleh pengguna. Worker dihentikan dan akan dibuat ulang pada eksekusi berikutnya.'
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
