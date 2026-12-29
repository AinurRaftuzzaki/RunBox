import { extractErrorLine, formatConsoleArg } from '../utils/errorLine';

interface RunRequest {
  type: 'run';
  code: string;
}

type WorkerOutMessage =
  | { type: 'console'; level: 'log' | 'info' | 'warn' | 'error'; message: string; line?: number }
  | { type: 'clear' }
  | { type: 'error'; message: string; line?: number }
  | { type: 'done'; durationMs: number };

const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor as new (
  ...args: string[]
) => () => Promise<unknown>;

function post(msg: WorkerOutMessage): void {
  self.postMessage(msg);
}

function sendConsole(
  level: 'log' | 'info' | 'warn' | 'error',
  args: unknown[]
): void {
  const formatted = args.map((arg) => formatConsoleArg(arg)).join(' ');
  post({ type: 'console', level, message: formatted });
}

// Override console inside the isolated worker
const workerConsole = {
  log: (...args: unknown[]) => sendConsole('log', args),
  info: (...args: unknown[]) => sendConsole('info', args),
  warn: (...args: unknown[]) => sendConsole('warn', args),
  error: (...args: unknown[]) => sendConsole('error', args),
  clear: () => post({ type: 'clear' }),
};

Object.defineProperty(self, 'console', {
  value: workerConsole,
  writable: false,
  configurable: false,
});

self.addEventListener('error', (event) => {
  event.preventDefault();
  const line = extractErrorLine(event.error?.stack, 2) ?? (event.lineno > 2 ? event.lineno - 2 : undefined);
  post({
    type: 'error',
    message: event.message || 'Uncaught Error',
    line,
  });
});

self.addEventListener('unhandledrejection', (event) => {
  event.preventDefault();
  const reason = event.reason;
  const message =
    reason instanceof Error
      ? `${reason.name}: ${reason.message}`
      : `Unhandled Promise Rejection: ${formatConsoleArg(reason)}`;
  const line = reason instanceof Error ? extractErrorLine(reason.stack, 2) : undefined;
  post({ type: 'error', message, line });
});

self.addEventListener('message', async (event: MessageEvent<RunRequest>) => {
  if (event.data?.type !== 'run') return;

  const start = performance.now();
  try {
    // AsyncFunction wraps body with 2 header lines in V8
    const fn = new AsyncFunction(event.data.code);
    await fn();
    const durationMs = Math.round((performance.now() - start) * 100) / 100;
    post({ type: 'done', durationMs });
  } catch (err) {
    const message =
      err instanceof Error ? `${err.name}: ${err.message}` : formatConsoleArg(err);
    const line = err instanceof Error ? extractErrorLine(err.stack, 2) : undefined;
    post({ type: 'error', message, line });
  }
});
