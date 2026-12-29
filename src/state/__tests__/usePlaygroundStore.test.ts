import { beforeEach, describe, expect, it } from 'vitest';
import { PLAYGROUND_TEMPLATES } from '../../data/templates';
import { INITIAL_FILES, usePlaygroundStore } from '../usePlaygroundStore';

describe('usePlaygroundStore', () => {
  beforeEach(() => {
    usePlaygroundStore.setState({
      mode: 'javascript',
      theme: 'dark',
      files: INITIAL_FILES.map((f) => ({ ...f })),
      activeFileId: 'js-main',
      splitRatio: 52,
      consoleEntries: [],
    });
  });

  it('switches mode and selects the first file of that mode', () => {
    usePlaygroundStore.getState().setMode('python');
    expect(usePlaygroundStore.getState().mode).toBe('python');
    expect(usePlaygroundStore.getState().activeFileId).toBe('py-main');

    usePlaygroundStore.getState().setMode('web');
    expect(usePlaygroundStore.getState().mode).toBe('web');
    expect(usePlaygroundStore.getState().activeFileId).toBe('web-html');
  });

  it('toggles theme between dark and light', () => {
    expect(usePlaygroundStore.getState().theme).toBe('dark');
    usePlaygroundStore.getState().toggleTheme();
    expect(usePlaygroundStore.getState().theme).toBe('light');
    usePlaygroundStore.getState().toggleTheme();
    expect(usePlaygroundStore.getState().theme).toBe('dark');
  });

  it('updates file content', () => {
    usePlaygroundStore.getState().updateFileContent('js-main', 'console.log(42);');
    const file = usePlaygroundStore
      .getState()
      .files.find((f) => f.id === 'js-main');
    expect(file?.content).toBe('console.log(42);');
  });

  it('clamps splitRatio when updated', () => {
    usePlaygroundStore.getState().setSplitRatio(10);
    expect(usePlaygroundStore.getState().splitRatio).toBe(20);
    usePlaygroundStore.getState().setSplitRatio(90);
    expect(usePlaygroundStore.getState().splitRatio).toBe(80);
  });

  it('creates, renames, and deletes files while protecting the last file in a mode', () => {
    const store = usePlaygroundStore.getState();
    const created = store.createFile('utils.js');
    expect(created.name).toBe('utils.js');
    expect(usePlaygroundStore.getState().activeFileId).toBe(created.id);

    // Duplicate rename should fail
    expect(usePlaygroundStore.getState().renameFile(created.id, 'main.js')).toBe(false);
    // Valid rename succeeds
    expect(usePlaygroundStore.getState().renameFile(created.id, 'helpers.js')).toBe(true);

    // Deleting created file succeeds and falls back to remaining file
    expect(usePlaygroundStore.getState().deleteFile(created.id)).toBe(true);
    expect(usePlaygroundStore.getState().activeFileId).toBe('js-main');

    // Cannot delete the last remaining file in javascript mode
    expect(usePlaygroundStore.getState().deleteFile('js-main')).toBe(false);
  });

  it('loads a template and switches mode and active file', () => {
    const canvasTemplate = PLAYGROUND_TEMPLATES.find(
      (t) => t.id === 'animasi-canvas-web'
    )!;
    usePlaygroundStore.getState().loadTemplate(canvasTemplate);

    const state = usePlaygroundStore.getState();
    expect(state.mode).toBe('web');
    expect(state.activeFileId).toBe(canvasTemplate.activeFileId);
    expect(state.files.some((f) => f.content.includes('<canvas'))).toBe(true);
  });
});
