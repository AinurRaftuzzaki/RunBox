import { create } from 'zustand';
import type {
  ConsoleEntry,
  ConsoleLevel,
  ExecutionStatus,
  PlaygroundFile,
  PlaygroundMode,
  ThemeMode,
} from '../types/playground';
import { clampSplitRatio } from '../utils/language';

const INITIAL_FILES: PlaygroundFile[] = [
  {
    id: 'js-main',
    name: 'main.js',
    language: 'javascript',
    mode: 'javascript',
    content: `// Selamat datang di RunBox (JavaScript)
// Tekan Ctrl+Enter atau klik Run untuk menjalankan kode

function greet(name) {
  return \`Halo, \${name}! Selamat ngoding di RunBox.\`;
}

console.log(greet('Developer'));

const numbers = [1, 2, 3, 4, 5];
const doubled = numbers.map((n) => n * 2);
console.log('Doubled:', doubled);
`,
  },
  {
    id: 'py-main',
    name: 'main.py',
    language: 'python',
    mode: 'python',
    content: `# Selamat datang di RunBox (Python)
# Eksekusi Python via Pyodide akan aktif di Fase 3

def greet(name: str) -> str:
    return f"Halo, {name}! Ini berjalan di Python."

print(greet("Developer"))

squares = [x ** 2 for x in range(1, 6)]
print("Kuadrat:", squares)
`,
  },
  {
    id: 'web-html',
    name: 'index.html',
    language: 'html',
    mode: 'web',
    content: `<div class="card">
  <h1>Halo dari RunBox Web!</h1>
  <p>Edit HTML, CSS, dan JavaScript di tab sebelah.</p>
  <button id="counter-btn">Klik aku: 0</button>
</div>
`,
  },
  {
    id: 'web-css',
    name: 'style.css',
    language: 'css',
    mode: 'web',
    content: `body {
  font-family: system-ui, -apple-system, sans-serif;
  display: grid;
  place-items: center;
  min-height: 100vh;
  margin: 0;
  background: #0f172a;
  color: #f8fafc;
}

.card {
  padding: 2rem;
  border-radius: 1rem;
  background: #1e293b;
  border: 1px solid #334155;
  text-align: center;
}

button {
  margin-top: 1rem;
  padding: 0.6rem 1.2rem;
  border-radius: 0.5rem;
  border: none;
  background: #6366f1;
  color: white;
  font-weight: 600;
  cursor: pointer;
}
`,
  },
  {
    id: 'web-js',
    name: 'script.js',
    language: 'javascript',
    mode: 'web',
    content: `let count = 0;
const btn = document.getElementById('counter-btn');

btn?.addEventListener('click', () => {
  count += 1;
  btn.textContent = \`Klik aku: \${count}\`;
  console.log('Tombol diklik:', count);
});
`,
  },
];

interface PlaygroundState {
  mode: PlaygroundMode;
  theme: ThemeMode;
  files: PlaygroundFile[];
  activeFileId: string;
  splitRatio: number;
  status: ExecutionStatus;
  timeoutMs: number;
  lastDurationMs: number | null;
  pythonStdin: string;
  webPreviewDoc: string;
  webRunId: string;
  consoleEntries: ConsoleEntry[];

  setMode: (mode: PlaygroundMode) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setActiveFile: (fileId: string) => void;
  updateFileContent: (fileId: string, content: string) => void;
  setSplitRatio: (ratio: number) => void;
  setStatus: (status: ExecutionStatus) => void;
  setTimeoutMs: (timeoutMs: number) => void;
  setLastDurationMs: (durationMs: number | null) => void;
  setPythonStdin: (stdin: string) => void;
  setWebPreview: (doc: string, runId: string) => void;
  addConsoleEntry: (level: ConsoleLevel, message: string, line?: number) => void;
  clearConsole: () => void;
}

function applyThemeClass(theme: ThemeMode): void {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }
}

export const usePlaygroundStore = create<PlaygroundState>((set, get) => ({
  mode: 'javascript',
  theme: 'dark',
  files: INITIAL_FILES,
  activeFileId: 'js-main',
  splitRatio: 52,
  status: 'idle',
  timeoutMs: 5000,
  lastDurationMs: null,
  pythonStdin: '',
  webPreviewDoc: '',
  webRunId: '',
  consoleEntries: [
    {
      id: 'welcome-sys',
      level: 'system',
      message:
        'RunBox siap. Tekan Run (Ctrl+Enter) untuk menjalankan JavaScript di Web Worker terisolasi.',
      timestamp: Date.now(),
    },
  ],

  setMode: (mode) => {
    const modeFiles = get().files.filter((f) => f.mode === mode);
    const firstFile = modeFiles[0];
    set({
      mode,
      activeFileId: firstFile ? firstFile.id : get().activeFileId,
    });
  },

  setTheme: (theme) => {
    applyThemeClass(theme);
    set({ theme });
  },

  toggleTheme: () => {
    const nextTheme: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    applyThemeClass(nextTheme);
    set({ theme: nextTheme });
  },

  setActiveFile: (fileId) => {
    set({ activeFileId: fileId });
  },

  updateFileContent: (fileId, content) => {
    set((state) => ({
      files: state.files.map((file) =>
        file.id === fileId ? { ...file, content } : file
      ),
    }));
  },

  setSplitRatio: (ratio) => {
    set({ splitRatio: clampSplitRatio(ratio) });
  },

  setStatus: (status) => {
    set({ status });
  },

  setTimeoutMs: (timeoutMs) => {
    set({ timeoutMs });
  },

  setLastDurationMs: (lastDurationMs) => {
    set({ lastDurationMs });
  },

  setPythonStdin: (pythonStdin) => {
    set({ pythonStdin });
  },

  setWebPreview: (webPreviewDoc, webRunId) => {
    set({ webPreviewDoc, webRunId });
  },

  addConsoleEntry: (level, message, line) => {
    const entry: ConsoleEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      level,
      message,
      timestamp: Date.now(),
      ...(line !== undefined ? { line } : {}),
    };
    set((state) => ({
      consoleEntries: [...state.consoleEntries, entry],
    }));
  },

  clearConsole: () => {
    set({ consoleEntries: [] });
  },
}));
