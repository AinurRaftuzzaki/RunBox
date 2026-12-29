import type { ConsoleLevel } from '../types/playground';

export interface ExecutionCallbacks {
  onOutput: (level: ConsoleLevel, message: string, line?: number) => void;
  onClear?: () => void;
  onComplete: (durationMs?: number) => void;
  onError: (message: string, line?: number) => void;
}

export interface RunOptions {
  timeoutMs?: number;
}

export interface CodeRunner {
  run: (code: string, callbacks: ExecutionCallbacks, options?: RunOptions) => void;
  stop: () => void;
}
