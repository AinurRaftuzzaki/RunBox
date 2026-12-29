import { beforeEach, describe, expect, it } from 'vitest';
import {
  STORAGE_KEY,
  clearWorkspaceState,
  loadWorkspaceState,
  saveWorkspaceState,
} from '../storage';

describe('storage utilities', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('saves and loads valid workspace state', () => {
    const state = {
      mode: 'web' as const,
      theme: 'light' as const,
      activeFileId: 'f1',
      splitRatio: 45,
      files: [
        {
          id: 'f1',
          name: 'index.html',
          language: 'html' as const,
          mode: 'web' as const,
          content: '<h1>Hi</h1>',
        },
      ],
    };

    expect(saveWorkspaceState(state)).toBe(true);
    expect(loadWorkspaceState()).toEqual(state);
  });

  it('returns null on corrupted or invalid stored data', () => {
    localStorage.setItem(STORAGE_KEY, '{broken json');
    expect(loadWorkspaceState()).toBeNull();

    localStorage.setItem(STORAGE_KEY, JSON.stringify({ mode: 'invalid' }));
    expect(loadWorkspaceState()).toBeNull();
  });

  it('clears stored workspace state', () => {
    localStorage.setItem(STORAGE_KEY, 'something');
    clearWorkspaceState();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
