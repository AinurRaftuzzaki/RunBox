import { create } from 'zustand';
import type { PlaygroundTemplate } from '../data/templates';
import type {
  ConsoleEntry,
  ConsoleLevel,
  ExecutionStatus,
  PlaygroundFile,
  PlaygroundMode,
  ThemeMode,
} from '../types/playground';
import { clampSplitRatio, inferLanguageFromFilename } from '../utils/language';
import { decodeWorkspaceFromHash } from '../utils/shareUrl';
import { loadWorkspaceState, saveWorkspaceState } from '../utils/storage';

export const INITIAL_FILES: PlaygroundFile[] = [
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
# Pyodide dimuat secara lazy saat pertama kali dijalankan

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
  lastSavedAt: number | null;
  pythonStdin: string;
  webPreviewDoc: string;
  webRunId: string;
  consoleEntries: ConsoleEntry[];

  setMode: (mode: PlaygroundMode) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setActiveFile: (fileId: string) => void;
  updateFileContent: (fileId: string, content: string) => void;
  createFile: (name?: string) => PlaygroundFile;
  renameFile: (fileId: string, newName: string) => boolean;
  deleteFile: (fileId: string) => boolean;
  loadTemplate: (template: PlaygroundTemplate) => void;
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

function getDefaultExtension(mode: PlaygroundMode): string {
  switch (mode) {
    case 'python':
      return 'py';
    case 'web':
      return 'html';
    case 'javascript':
    default:
      return 'js';
  }
}

function generateUniqueFilename(
  existingFiles: PlaygroundFile[],
  mode: PlaygroundMode,
  requestedName?: string
): string {
  const modeNames = new Set(
    existingFiles.filter((f) => f.mode === mode).map((f) => f.name.toLowerCase())
  );
  const trimmed = requestedName?.trim();
  if (trimmed && !modeNames.has(trimmed.toLowerCase())) {
    return trimmed;
  }

  const ext = getDefaultExtension(mode);
  let index = existingFiles.filter((f) => f.mode === mode).length + 1;
  while (modeNames.has(`file${index}.${ext}`)) {
    index += 1;
  }
  return `file${index}.${ext}`;
}

function resolveInitialState() {
  const shared =
    typeof window !== 'undefined'
      ? decodeWorkspaceFromHash(window.location.hash)
      : null;
  const persisted = typeof window !== 'undefined' ? loadWorkspaceState() : null;

  const theme: ThemeMode = persisted?.theme ?? 'dark';
  applyThemeClass(theme);

  if (shared) {
    return {
      mode: shared.mode,
      theme,
      files: shared.files,
      activeFileId: shared.activeFileId,
      splitRatio: persisted?.splitRatio ?? 52,
      welcomeMessage: 'Workspace dimuat dari link berbagi.',
    };
  }

  if (persisted) {
    return {
      mode: persisted.mode,
      theme,
      files: persisted.files,
      activeFileId: persisted.activeFileId,
      splitRatio: clampSplitRatio(persisted.splitRatio),
      welcomeMessage: 'Workspace terakhir dipulihkan dari penyimpanan lokal.',
    };
  }

  return {
    mode: 'javascript' as PlaygroundMode,
    theme,
    files: INITIAL_FILES,
    activeFileId: 'js-main',
    splitRatio: 52,
    welcomeMessage:
      'RunBox siap. Tekan Run (Ctrl+Enter) untuk menjalankan kode di sandbox terisolasi.',
  };
}

const initial = resolveInitialState();

export const usePlaygroundStore = create<PlaygroundState>((set, get) => ({
  mode: initial.mode,
  theme: initial.theme,
  files: initial.files,
  activeFileId: initial.activeFileId,
  splitRatio: initial.splitRatio,
  status: 'idle',
  timeoutMs: 5000,
  lastDurationMs: null,
  lastSavedAt: null,
  pythonStdin: '',
  webPreviewDoc: '',
  webRunId: '',
  consoleEntries: [
    {
      id: 'welcome-sys',
      level: 'system',
      message: initial.welcomeMessage,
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

  createFile: (requestedName) => {
    const state = get();
    const name = generateUniqueFilename(state.files, state.mode, requestedName);
    const language =
      state.mode === 'javascript' || state.mode === 'python'
        ? state.mode
        : inferLanguageFromFilename(name);

    const newFile: PlaygroundFile = {
      id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      language,
      mode: state.mode,
      content: '',
    };

    set({
      files: [...state.files, newFile],
      activeFileId: newFile.id,
    });
    return newFile;
  },

  renameFile: (fileId, newName) => {
    const trimmed = newName.trim();
    if (!trimmed) return false;

    const state = get();
    const target = state.files.find((f) => f.id === fileId);
    if (!target) return false;

    const duplicate = state.files.some(
      (f) =>
        f.id !== fileId &&
        f.mode === target.mode &&
        f.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) return false;

    const nextLanguage =
      target.mode === 'web'
        ? inferLanguageFromFilename(trimmed)
        : target.language;

    set({
      files: state.files.map((f) =>
        f.id === fileId ? { ...f, name: trimmed, language: nextLanguage } : f
      ),
    });
    return true;
  },

  deleteFile: (fileId) => {
    const state = get();
    const target = state.files.find((f) => f.id === fileId);
    if (!target) return false;

    const modeFiles = state.files.filter((f) => f.mode === target.mode);
    if (modeFiles.length <= 1) return false;

    const nextFiles = state.files.filter((f) => f.id !== fileId);
    const remainingModeFiles = nextFiles.filter((f) => f.mode === target.mode);
    const nextActiveId =
      state.activeFileId === fileId
        ? remainingModeFiles[0]?.id ?? state.activeFileId
        : state.activeFileId;

    set({
      files: nextFiles,
      activeFileId: nextActiveId,
    });
    return true;
  },

  loadTemplate: (template) => {
    set((state) => {
      const otherModeFiles = state.files.filter((f) => f.mode !== template.mode);
      const clonedFiles = template.files.map((f) => ({ ...f }));
      return {
        mode: template.mode,
        files: [...otherModeFiles, ...clonedFiles],
        activeFileId: template.activeFileId,
        pythonStdin: template.stdin ?? '',
        webPreviewDoc: '',
        webRunId: '',
        lastDurationMs: null,
        status: 'idle',
        consoleEntries: [
          {
            id: `tpl-${Date.now()}`,
            level: 'system',
            message: `Template "${template.title}" dimuat. Tekan Run (Ctrl+Enter) untuk menjalankan.`,
            timestamp: Date.now(),
          },
        ],
      };
    });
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

// Auto-save workspace changes to localStorage
if (typeof window !== 'undefined') {
  let saveTimer: ReturnType<typeof setTimeout> | null = null;
  usePlaygroundStore.subscribe((state, prevState) => {
    if (
      state.mode === prevState.mode &&
      state.theme === prevState.theme &&
      state.files === prevState.files &&
      state.activeFileId === prevState.activeFileId &&
      state.splitRatio === prevState.splitRatio
    ) {
      return;
    }

    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const saved = saveWorkspaceState({
        mode: state.mode,
        theme: state.theme,
        files: state.files,
        activeFileId: state.activeFileId,
        splitRatio: state.splitRatio,
      });
      if (saved) {
        usePlaygroundStore.setState({ lastSavedAt: Date.now() });
      }
    }, 300);
  });
}
