import { describe, expect, it } from 'vitest';
import {
  extractErrorLine,
  extractPythonErrorLine,
  formatConsoleArg,
} from '../errorLine';

describe('extractErrorLine', () => {
  it('extracts line number from V8 anonymous stack frame with offset', () => {
    const stack = `ReferenceError: x is not defined
    at eval (eval at <anonymous> (http://localhost:5173/worker.js:1:1), <anonymous>:5:3)`;
    expect(extractErrorLine(stack, 2)).toBe(3);
  });

  it('extracts line number from Firefox Function stack frame', () => {
    const stack = `anonymous@Function:7:12`;
    expect(extractErrorLine(stack, 2)).toBe(5);
  });

  it('clamps adjusted line number to minimum 1', () => {
    const stack = `SyntaxError: Unexpected token\n    at <anonymous>:1:1`;
    expect(extractErrorLine(stack, 2)).toBe(1);
  });

  it('returns undefined when stack has no matching frame', () => {
    expect(extractErrorLine(undefined)).toBeUndefined();
    expect(extractErrorLine('Error: something failed')).toBeUndefined();
  });
});

describe('extractPythonErrorLine', () => {
  it('extracts the last <exec> frame line number from Python traceback', () => {
    const tb = `Traceback (most recent call last):
  File "<exec>", line 2, in <module>
  File "<exec>", line 5, in greet
ZeroDivisionError: division by zero`;
    expect(extractPythonErrorLine(tb)).toBe(5);
  });

  it('returns undefined when traceback has no exec frame', () => {
    expect(extractPythonErrorLine(undefined)).toBeUndefined();
    expect(extractPythonErrorLine('SyntaxError: invalid syntax')).toBeUndefined();
  });
});

describe('formatConsoleArg', () => {
  it('formats primitives and special values', () => {
    expect(formatConsoleArg(null)).toBe('null');
    expect(formatConsoleArg(undefined)).toBe('undefined');
    expect(formatConsoleArg('hello')).toBe('hello');
    expect(formatConsoleArg(42)).toBe('42');
    expect(formatConsoleArg(true)).toBe('true');
  });

  it('formats arrays, objects, and circular references safely', () => {
    expect(formatConsoleArg([1, 'a'])).toBe('[1, a]');
    expect(formatConsoleArg({ a: 1 })).toContain('"a": 1');

    const circular: Record<string, unknown> = { name: 'loop' };
    circular.self = circular;
    expect(formatConsoleArg(circular)).toBe('[object Object]');
  });

  it('formats Error instances and functions', () => {
    expect(formatConsoleArg(new TypeError('bad type'))).toBe('TypeError: bad type');
    function sampleFn() {}
    expect(formatConsoleArg(sampleFn)).toBe('[Function: sampleFn]');
  });
});
