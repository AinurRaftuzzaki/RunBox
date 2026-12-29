import type { PlaygroundFile, PlaygroundMode } from '../types/playground';

export interface PlaygroundTemplate {
  id: string;
  title: string;
  description: string;
  mode: PlaygroundMode;
  files: PlaygroundFile[];
  activeFileId: string;
  stdin?: string;
}

export const PLAYGROUND_TEMPLATES: PlaygroundTemplate[] = [
  {
    id: 'halo-dunia-js',
    title: 'Halo Dunia (JS)',
    description: 'Dasar console.log, fungsi, dan array di JavaScript.',
    mode: 'javascript',
    activeFileId: 'tpl-hello-js',
    files: [
      {
        id: 'tpl-hello-js',
        name: 'main.js',
        language: 'javascript',
        mode: 'javascript',
        content: `// Template: Halo Dunia (JavaScript)
function sapa(nama) {
  return \`Halo, \${nama}! Selamat datang di RunBox.\`;
}

console.log(sapa('Developer'));

const angka = [1, 2, 3, 4, 5];
const kuadrat = angka.map((n) => n * n);
console.log('Kuadrat:', kuadrat);
`,
      },
    ],
  },
  {
    id: 'fetch-api-js',
    title: 'Fetch API (JS)',
    description: 'Mengambil data JSON secara asynchronous dari API publik.',
    mode: 'javascript',
    activeFileId: 'tpl-fetch-js',
    files: [
      {
        id: 'tpl-fetch-js',
        name: 'fetch.js',
        language: 'javascript',
        mode: 'javascript',
        content: `// Template: Fetch API dengan async/await di Web Worker
async function ambilTodo() {
  console.log('Mengambil data dari JSONPlaceholder...');
  const res = await fetch('https://jsonplaceholder.typicode.com/todos/1');
  if (!res.ok) {
    throw new Error(\`HTTP error! status: \${res.status}\`);
  }
  const data = await res.json();
  console.info('Data diterima:', data);
}

await ambilTodo();
`,
      },
    ],
  },
  {
    id: 'halo-dunia-py',
    title: 'Halo Dunia (Python)',
    description: 'Dasar print, list comprehension, dan input() di Python.',
    mode: 'python',
    activeFileId: 'tpl-hello-py',
    stdin: 'RunBox',
    files: [
      {
        id: 'tpl-hello-py',
        name: 'main.py',
        language: 'python',
        mode: 'python',
        content: `# Template: Halo Dunia (Python + Pyodide)
nama = input("Siapa nama kamu? ")
print(f"Halo, {nama}! Python berjalan langsung di browser.")

bilangan = [x for x in range(1, 6)]
print("Daftar angka:", bilangan)
print("Jumlah:", sum(bilangan))
`,
      },
    ],
  },
  {
    id: 'kalkulator-py',
    title: 'Kalkulator (Python)',
    description: 'Kalkulator sederhana dengan fungsi aritmatika di Python.',
    mode: 'python',
    activeFileId: 'tpl-calc-py',
    stdin: '12\n4',
    files: [
      {
        id: 'tpl-calc-py',
        name: 'kalkulator.py',
        language: 'python',
        mode: 'python',
        content: `# Template: Kalkulator Python
a = float(input("Angka pertama: "))
b = float(input("Angka kedua: "))

print(f"{a} + {b} = {a + b}")
print(f"{a} - {b} = {a - b}")
print(f"{a} * {b} = {a * b}")
print(f"{a} / {b} = {a / b if b != 0 else 'Error: bagi nol'}")
`,
      },
    ],
  },
  {
    id: 'kalkulator-web',
    title: 'Kalkulator (Web)',
    description: 'Kalkulator interaktif menggunakan HTML, CSS Grid, dan JS.',
    mode: 'web',
    activeFileId: 'tpl-calc-html',
    files: [
      {
        id: 'tpl-calc-html',
        name: 'index.html',
        language: 'html',
        mode: 'web',
        content: `<div class="calc">
  <div id="display" class="display">0</div>
  <div class="keys">
    <button data-action="clear" class="span-2 muted">C</button>
    <button data-val="/" class="op">÷</button>
    <button data-val="*" class="op">×</button>
    <button data-val="7">7</button>
    <button data-val="8">8</button>
    <button data-val="9">9</button>
    <button data-val="-" class="op">−</button>
    <button data-val="4">4</button>
    <button data-val="5">5</button>
    <button data-val="6">6</button>
    <button data-val="+" class="op">+</button>
    <button data-val="1">1</button>
    <button data-val="2">2</button>
    <button data-val="3">3</button>
    <button data-action="eval" class="eq span-v">=</button>
    <button data-val="0" class="span-2">0</button>
    <button data-val=".">.</button>
  </div>
</div>
`,
      },
      {
        id: 'tpl-calc-css',
        name: 'style.css',
        language: 'css',
        mode: 'web',
        content: `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #0f172a;
  font-family: system-ui, sans-serif;
}
.calc {
  width: 240px;
  background: #1e293b;
  padding: 1rem;
  border-radius: 1rem;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);
}
.display {
  background: #0f172a;
  color: #f8fafc;
  font-size: 1.5rem;
  text-align: right;
  padding: 0.75rem;
  border-radius: 0.5rem;
  margin-bottom: 0.75rem;
  overflow: hidden;
}
.keys {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
}
button {
  padding: 0.75rem;
  border: none;
  border-radius: 0.5rem;
  background: #334155;
  color: #f8fafc;
  font-size: 1rem;
  cursor: pointer;
}
button:hover { background: #475569; }
button.op { background: #4f46e5; }
button.eq { background: #10b981; }
button.muted { background: #64748b; }
.span-2 { grid-column: span 2; }
.span-v { grid-row: span 2; }
`,
      },
      {
        id: 'tpl-calc-js',
        name: 'script.js',
        language: 'javascript',
        mode: 'web',
        content: `const display = document.getElementById('display');
let expr = '';

function safeEval(input) {
  if (!/^[0-9+\\-*/.() ]+$/.test(input)) return 'Error';
  try {
    return String(Function('"use strict";return (' + input + ')')());
  } catch {
    return 'Error';
  }
}

document.querySelector('.keys')?.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const action = btn.dataset.action;
  const val = btn.dataset.val;

  if (action === 'clear') {
    expr = '';
    display.textContent = '0';
  } else if (action === 'eval') {
    const result = safeEval(expr || '0');
    console.log(expr + ' = ' + result);
    expr = result === 'Error' ? '' : result;
    display.textContent = result;
  } else if (val) {
    expr += val;
    display.textContent = expr;
  }
});
`,
      },
    ],
  },
  {
    id: 'animasi-canvas-web',
    title: 'Animasi Canvas (Web)',
    description: 'Partikel memantul interaktif menggunakan HTML5 Canvas.',
    mode: 'web',
    activeFileId: 'tpl-canvas-html',
    files: [
      {
        id: 'tpl-canvas-html',
        name: 'index.html',
        language: 'html',
        mode: 'web',
        content: `<canvas id="stage"></canvas>
<div class="hud">Klik canvas untuk menambah partikel</div>
`,
      },
      {
        id: 'tpl-canvas-css',
        name: 'style.css',
        language: 'css',
        mode: 'web',
        content: `html, body {
  margin: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #020617;
  font-family: system-ui, sans-serif;
}
canvas { display: block; width: 100%; height: 100%; }
.hud {
  position: fixed;
  bottom: 12px;
  left: 12px;
  padding: 6px 10px;
  border-radius: 6px;
  background: rgba(15, 23, 42, 0.75);
  color: #cbd5e1;
  font-size: 12px;
  pointer-events: none;
}
`,
      },
      {
        id: 'tpl-canvas-js',
        name: 'script.js',
        language: 'javascript',
        mode: 'web',
        content: `const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

const colors = ['#6366f1', '#ec4899', '#22d3ee', '#10b981', '#f59e0b'];
const balls = Array.from({ length: 18 }, (_, i) => ({
  x: Math.random() * canvas.width,
  y: Math.random() * canvas.height,
  vx: (Math.random() - 0.5) * 4,
  vy: (Math.random() - 0.5) * 4,
  r: 8 + Math.random() * 14,
  color: colors[i % colors.length],
}));

canvas.addEventListener('click', (e) => {
  balls.push({
    x: e.clientX,
    y: e.clientY,
    vx: (Math.random() - 0.5) * 5,
    vy: (Math.random() - 0.5) * 5,
    r: 10 + Math.random() * 12,
    color: colors[balls.length % colors.length],
  });
  console.log('Total partikel:', balls.length);
});

function loop() {
  ctx.fillStyle = 'rgba(2, 6, 23, 0.25)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (const b of balls) {
    b.x += b.vx;
    b.y += b.vy;
    if (b.x - b.r < 0 || b.x + b.r > canvas.width) b.vx *= -1;
    if (b.y - b.r < 0 || b.y + b.r > canvas.height) b.vy *= -1;

    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = b.color;
    ctx.fill();
  }
  requestAnimationFrame(loop);
}
loop();
`,
      },
    ],
  },
];
