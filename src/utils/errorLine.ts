/**
 * Extracts a 1-based line number from an Error stack trace or syntax error.
 * Adjusts by `lineOffset` (e.g. for AsyncFunction wrapper lines).
 */
export function extractErrorLine(
  stack: string | undefined,
  lineOffset = 0
): number | undefined {
  if (!stack) return undefined;

  // V8 / Chrome: "at eval (eval at ..., <anonymous>:5:10)" or "at Object.<anonymous> (<anonymous>:5:10)"
  // Firefox: "anonymous:5:10" or "Function:5:10"
  const patterns = [
    /<anonymous>:(\d+):\d+/,
    /Function:(\d+):\d+/,
    /eval:(\d+):\d+/,
    /blob:[^:]+:(\d+):\d+/,
  ];

  for (const pattern of patterns) {
    const match = pattern.exec(stack);
    if (match?.[1]) {
      const rawLine = Number.parseInt(match[1], 10);
      const adjusted = rawLine - lineOffset;
      return adjusted >= 1 ? adjusted : 1;
    }
  }

  return undefined;
}

/**
 * Extracts a 1-based line number from a Python traceback string.
 * Looks for the last `<exec>` or `<module>` frame in the traceback.
 */
export function extractPythonErrorLine(traceback: string | undefined): number | undefined {
  if (!traceback) return undefined;

  const pattern = /File "(?:<exec>|<string>|<module>)", line (\d+)/g;
  let lastLine: number | undefined;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(traceback)) !== null) {
    if (match[1]) {
      lastLine = Number.parseInt(match[1], 10);
    }
  }

  return lastLine;
}

/**
 * Safely formats any JavaScript value for console output inside a Worker.
 */
export function formatConsoleArg(value: unknown, seen = new WeakSet<object>()): string {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
    return String(value);
  }
  if (typeof value === 'symbol') return value.toString();
  if (typeof value === 'function') {
    return `[Function: ${value.name || 'anonymous'}]`;
  }
  if (value instanceof Error) {
    return `${value.name}: ${value.message}`;
  }
  if (typeof value === 'object') {
    if (seen.has(value)) return '[Circular]';
    seen.add(value);
    try {
      if (Array.isArray(value)) {
        const items = value.map((item) => formatConsoleArg(item, seen));
        return `[${items.join(', ')}]`;
      }
      return JSON.stringify(
        value,
        (_key, val) => {
          if (typeof val === 'bigint') return `${val.toString()}n`;
          if (typeof val === 'function') return `[Function: ${val.name || 'anonymous'}]`;
          if (typeof val === 'symbol') return val.toString();
          return val;
        },
        2
      );
    } catch {
      return Object.prototype.toString.call(value);
    }
  }
  return String(value);
}
