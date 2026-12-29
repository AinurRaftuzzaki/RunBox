import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { JsRunner } from '../jsRunner';

class MockWorker {
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  postMessage = vi.fn();
  terminate = vi.fn();

  emitMessage(data: unknown) {
    this.onmessage?.({ data } as MessageEvent);
  }
}

describe('JsRunner', () => {
  let createdWorkers: MockWorker[];

  beforeEach(() => {
    vi.useFakeTimers();
    createdWorkers = [];
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function createRunner() {
    return new JsRunner(() => {
      const w = new MockWorker();
      createdWorkers.push(w);
      return w as unknown as Worker;
    });
  }

  it('runs code in worker and forwards console output and completion', () => {
    const runner = createRunner();
    const onOutput = vi.fn();
    const onComplete = vi.fn();
    const onError = vi.fn();

    runner.run('console.log("hi")', { onOutput, onComplete, onError });
    expect(createdWorkers).toHaveLength(1);
    expect(createdWorkers[0].postMessage).toHaveBeenCalledWith({
      type: 'run',
      code: 'console.log("hi")',
    });

    createdWorkers[0].emitMessage({ type: 'console', level: 'log', message: 'hi' });
    createdWorkers[0].emitMessage({ type: 'done', durationMs: 3.5 });

    expect(onOutput).toHaveBeenCalledWith('log', 'hi', undefined);
    expect(onComplete).toHaveBeenCalledWith(3.5);
    expect(onError).not.toHaveBeenCalled();
  });

  it('reports runtime errors with line numbers', () => {
    const runner = createRunner();
    const onOutput = vi.fn();
    const onComplete = vi.fn();
    const onError = vi.fn();

    runner.run('badCode()', { onOutput, onComplete, onError });
    createdWorkers[0].emitMessage({
      type: 'error',
      message: 'ReferenceError: badCode is not defined',
      line: 1,
    });

    expect(onError).toHaveBeenCalledWith(
      'ReferenceError: badCode is not defined',
      1
    );
  });

  it('terminates worker on stop() and recreates a fresh worker on next run', () => {
    const runner = createRunner();
    const onOutput = vi.fn();
    const onComplete = vi.fn();
    const onError = vi.fn();

    runner.run('while(true){}', { onOutput, onComplete, onError });
    const firstWorker = createdWorkers[0];

    runner.stop();
    expect(firstWorker.terminate).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledTimes(1);

    // Late message from terminated worker should be ignored
    firstWorker.emitMessage({ type: 'console', level: 'log', message: 'stale' });
    expect(onOutput).not.toHaveBeenCalledWith('log', 'stale', undefined);

    // Next run spawns a brand new worker
    runner.run('console.log(1)', { onOutput, onComplete, onError });
    expect(createdWorkers).toHaveLength(2);
  });

  it('terminates worker and reports timeout error when execution exceeds timeoutMs', () => {
    const runner = createRunner();
    const onOutput = vi.fn();
    const onComplete = vi.fn();
    const onError = vi.fn();

    runner.run('while(true){}', { onOutput, onComplete, onError }, { timeoutMs: 2000 });
    const worker = createdWorkers[0];

    vi.advanceTimersByTime(2000);

    expect(worker.terminate).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(
      expect.stringContaining('melebihi batas waktu (2 detik)')
    );
  });
});
