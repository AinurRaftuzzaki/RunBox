import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PyRunner } from '../pyRunner';

class MockPyWorker {
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  postMessage = vi.fn();
  terminate = vi.fn();

  emitMessage(data: unknown) {
    this.onmessage?.({ data } as MessageEvent);
  }
}

describe('PyRunner', () => {
  let createdWorkers: MockPyWorker[];

  beforeEach(() => {
    vi.useFakeTimers();
    createdWorkers = [];
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function createRunner() {
    return new PyRunner(() => {
      const w = new MockPyWorker();
      createdWorkers.push(w);
      return w as unknown as Worker;
    });
  }

  it('lazily creates worker, handles loading state, and forwards stdin & output', () => {
    const runner = createRunner();
    const onOutput = vi.fn();
    const onComplete = vi.fn();
    const onError = vi.fn();
    const onLoading = vi.fn();

    runner.run(
      'name = input()\nprint(name)',
      { onOutput, onComplete, onError },
      { stdinLines: ['Alice'], onLoading, timeoutMs: 3000 }
    );

    expect(createdWorkers).toHaveLength(1);
    expect(createdWorkers[0].postMessage).toHaveBeenCalledWith({
      type: 'run',
      code: 'name = input()\nprint(name)',
      stdinLines: ['Alice'],
    });

    createdWorkers[0].emitMessage({ type: 'status', status: 'loading' });
    expect(onLoading).toHaveBeenCalledWith(true);

    // Timeout should NOT trigger while Pyodide is still loading
    vi.advanceTimersByTime(5000);
    expect(createdWorkers[0].terminate).not.toHaveBeenCalled();

    createdWorkers[0].emitMessage({ type: 'status', status: 'running' });
    expect(onLoading).toHaveBeenCalledWith(false);

    createdWorkers[0].emitMessage({ type: 'console', level: 'log', message: 'Alice' });
    createdWorkers[0].emitMessage({ type: 'done', durationMs: 12.1 });

    expect(onOutput).toHaveBeenCalledWith('log', 'Alice', undefined);
    expect(onComplete).toHaveBeenCalledWith(12.1);
  });

  it('terminates worker on timeout after execution starts', () => {
    const runner = createRunner();
    const onOutput = vi.fn();
    const onComplete = vi.fn();
    const onError = vi.fn();

    runner.run('while True: pass', { onOutput, onComplete, onError }, { timeoutMs: 2000 });
    createdWorkers[0].emitMessage({ type: 'status', status: 'running' });

    vi.advanceTimersByTime(2000);

    expect(createdWorkers[0].terminate).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(
      expect.stringContaining('melebihi batas waktu (2 detik)')
    );
  });

  it('terminates worker on stop() and recreates on next run', () => {
    const runner = createRunner();
    const onOutput = vi.fn();
    const onComplete = vi.fn();
    const onError = vi.fn();

    runner.run('while True: pass', { onOutput, onComplete, onError });
    runner.stop();

    expect(createdWorkers[0].terminate).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledTimes(1);

    runner.run('print(1)', { onOutput, onComplete, onError });
    expect(createdWorkers).toHaveLength(2);
  });
});
