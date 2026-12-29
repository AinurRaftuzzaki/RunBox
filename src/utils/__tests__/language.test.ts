import { describe, expect, it } from 'vitest';
import {
  clampSplitRatio,
  getModeLabel,
  getMonacoLanguage,
  inferLanguageFromFilename,
} from '../language';

describe('language utilities', () => {
  it('maps FileLanguage to Monaco language IDs', () => {
    expect(getMonacoLanguage('javascript')).toBe('javascript');
    expect(getMonacoLanguage('python')).toBe('python');
    expect(getMonacoLanguage('html')).toBe('html');
    expect(getMonacoLanguage('css')).toBe('css');
  });

  it('infers language from filename extensions', () => {
    expect(inferLanguageFromFilename('main.py')).toBe('python');
    expect(inferLanguageFromFilename('index.html')).toBe('html');
    expect(inferLanguageFromFilename('style.css')).toBe('css');
    expect(inferLanguageFromFilename('app.js')).toBe('javascript');
    expect(inferLanguageFromFilename('unknown.txt')).toBe('javascript');
  });

  it('returns readable mode labels', () => {
    expect(getModeLabel('javascript')).toBe('JavaScript');
    expect(getModeLabel('python')).toBe('Python');
    expect(getModeLabel('web')).toBe('Web (HTML/CSS/JS)');
  });

  it('clamps split ratio within bounds and handles NaN', () => {
    expect(clampSplitRatio(50)).toBe(50);
    expect(clampSplitRatio(5)).toBe(20);
    expect(clampSplitRatio(95)).toBe(80);
    expect(clampSplitRatio(Number.NaN)).toBe(50);
  });
});
