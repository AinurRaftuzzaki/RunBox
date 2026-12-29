import type { FileLanguage, PlaygroundMode } from '../types/playground';

export function getMonacoLanguage(language: FileLanguage): string {
  switch (language) {
    case 'javascript':
      return 'javascript';
    case 'python':
      return 'python';
    case 'html':
      return 'html';
    case 'css':
      return 'css';
  }
}

export function inferLanguageFromFilename(filename: string): FileLanguage {
  const ext = filename.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'py':
      return 'python';
    case 'html':
    case 'htm':
      return 'html';
    case 'css':
      return 'css';
    case 'js':
    case 'mjs':
    default:
      return 'javascript';
  }
}

export function getModeLabel(mode: PlaygroundMode): string {
  switch (mode) {
    case 'javascript':
      return 'JavaScript';
    case 'python':
      return 'Python';
    case 'web':
      return 'Web (HTML/CSS/JS)';
  }
}

export function clampSplitRatio(ratio: number, min = 20, max = 80): number {
  if (Number.isNaN(ratio)) return 50;
  return Math.min(max, Math.max(min, ratio));
}
