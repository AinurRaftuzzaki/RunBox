import { beforeEach, describe, expect, it } from 'vitest';
import { usePlaygroundStore } from '../usePlaygroundStore';

describe('usePlaygroundStore', () => {
  beforeEach(() => {
    usePlaygroundStore.setState({
      mode: 'javascript',
      theme: 'dark',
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
});
