import type { ConsoleLevel } from '../types/playground';

export interface ExecutionCallbacks {
  onOutput: (level: ConsoleLevel, message: string, line?: number) => void;
  onComplete: () => void;
  onError: (message: string, line?: number) => void;
}

export interface CodeRunner {
  run: (code: string, callbacks: ExecutionCallbacks) => void;
  stop: () => void;
}
