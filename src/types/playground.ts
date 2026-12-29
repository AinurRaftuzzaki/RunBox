export type PlaygroundMode = 'javascript' | 'python' | 'web';

export type ThemeMode = 'light' | 'dark';

export type FileLanguage = 'javascript' | 'python' | 'html' | 'css';

export interface PlaygroundFile {
  id: string;
  name: string;
  language: FileLanguage;
  mode: PlaygroundMode;
  content: string;
}

export type ConsoleLevel = 'log' | 'info' | 'warn' | 'error' | 'system';

export interface ConsoleEntry {
  id: string;
  level: ConsoleLevel;
  message: string;
  timestamp: number;
  line?: number;
}

export type ExecutionStatus = 'idle' | 'loading' | 'running' | 'error';
