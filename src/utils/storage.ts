import type { PlaygroundFile, PlaygroundMode, ThemeMode } from '../types/playground';

export const STORAGE_KEY = 'runbox:workspace:v1';

export interface PersistedWorkspace {
  mode: PlaygroundMode;
  theme: ThemeMode;
  files: PlaygroundFile[];
  activeFileId: string;
  splitRatio: number;
}

function isValidMode(mode: unknown): mode is PlaygroundMode {
  return mode === 'javascript' || mode === 'python' || mode === 'web';
}

function isValidTheme(theme: unknown): theme is ThemeMode {
  return theme === 'light' || theme === 'dark';
}

export function isValidFileArray(files: unknown): files is PlaygroundFile[] {
  if (!Array.isArray(files) || files.length === 0) return false;
  return files.every(
    (f) =>
      typeof f === 'object' &&
      f !== null &&
      typeof (f as PlaygroundFile).id === 'string' &&
      typeof (f as PlaygroundFile).name === 'string' &&
      typeof (f as PlaygroundFile).language === 'string' &&
      isValidMode((f as PlaygroundFile).mode) &&
      typeof (f as PlaygroundFile).content === 'string'
  );
}

export function saveWorkspaceState(state: PersistedWorkspace): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function loadWorkspaceState(): PersistedWorkspace | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedWorkspace>;
    if (
      !parsed ||
      !isValidMode(parsed.mode) ||
      !isValidTheme(parsed.theme) ||
      !isValidFileArray(parsed.files) ||
      typeof parsed.activeFileId !== 'string' ||
      typeof parsed.splitRatio !== 'number'
    ) {
      return null;
    }
    return {
      mode: parsed.mode,
      theme: parsed.theme,
      files: parsed.files,
      activeFileId: parsed.activeFileId,
      splitRatio: parsed.splitRatio,
    };
  } catch {
    return null;
  }
}

export function clearWorkspaceState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors in restricted environments
  }
}
