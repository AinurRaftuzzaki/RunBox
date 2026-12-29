# RunBox — Browser Code Playground

**RunBox** adalah code playground yang berjalan **sepenuhnya di browser** tanpa server eksekusi backend. Pengguna dapat menulis dan menjalankan **JavaScript**, **Python**, dan **HTML/CSS/JS** langsung di sisi klien dengan isolasi sandbox yang ketat, editor Monaco, manajemen multi-file, penyimpanan lokal otomatis, serta berbagi kode lewat URL terkompresi.

---

## Fitur Utama

- **Editor Monaco**: Syntax highlighting, autocomplete dasar, line numbers, dan pilihan tema **Light / Dark**.
- **Tiga Mode Bahasa**:
  - **JavaScript**: Dieksekusi di dedicated **Web Worker** dengan dukungan `async/await` dan `fetch`.
  - **Python**: Dieksekusi di **Web Worker** menggunakan **Pyodide** (WebAssembly) yang dimuat secara *lazy* dengan indikator loading dan dukungan input `stdin`.
  - **Web (HTML + CSS + JS)**: Live preview di dalam `<iframe>` ber-sandbox dengan bridge console & error.
- **Kontrol Eksekusi & Timeout**: Tombol **Run** (`Ctrl+Enter` / `Cmd+Enter`), **Stop** untuk menghentikan kode yang menggantung (infinite loop), serta pilihan batas waktu eksekusi (`3s`, `5s`, `10s`, `30s`).
- **Console Interaktif**: Menampilkan `log`, `info`, `warn`, `error` beserta nomor baris, serta durasi eksekusi.
- **Multi-File & Persistensi**: Buat, ganti nama inline, dan hapus tab file; simpan otomatis ke `localStorage`; kompresi workspace ke URL (`#code=...`) menggunakan `lz-string`.
- **Template Siap Pakai**: *Halo Dunia (JS/Python)*, *Fetch API (JS)*, *Kalkulator (Python/Web)*, dan *Animasi Canvas (Web)*.
- **Responsif & Aksesibel**: Split-pane yang dapat diubah ukurannya dengan pointer maupun keyboard (`ArrowLeft`/`ArrowRight`/`Home`), serta tata letak vertikal otomatis di layar kecil.

---

## Tech Stack

- **React 18** + **TypeScript (strict)** + **Vite**
- **Monaco Editor** (`@monaco-editor/react`)
- **Pyodide** (Python in WebAssembly via jsDelivr CDN, lazy-loaded)
- **Tailwind CSS v4**
- **Zustand** (state management)
- **lz-string** (kompresi URL berbagi)
- **Vitest** (unit testing)

---

## Arsitektur & Pemisahan Layer

```text
src/
├── execution/          # Layer eksekusi terisolasi (tanpa ketergantungan UI)
│   ├── jsWorker.ts     # Web Worker untuk JavaScript
│   ├── jsRunner.ts     # Lifecycle, timeout, dan terminate/recreate JS Worker
│   ├── pyWorker.ts     # Web Worker lazy-loading Pyodide untuk Python
│   ├── pyRunner.ts     # Lifecycle, loading state, stdin, dan timeout Python Worker
│   └── webBundler.ts   # Pembangun dokumen srcDoc & bridge postMessage untuk Web mode
├── state/              # Layer state (Zustand + auto-save localStorage)
│   └── usePlaygroundStore.ts
├── components/         # Komponen UI (Header, FileTabs, CodeEditor, SplitPane, OutputPanel, WebPreview)
├── data/               # Template contoh siap pakai
├── utils/              # Utilitas murni (errorLine parser, language mapping, storage, shareUrl)
└── types/              # Definisi tipe TypeScript strict
```

---

## Model Keamanan (Security Model)

Karena RunBox mengeksekusi kode arbitrer yang ditulis pengguna langsung di browser, isolasi dirancang untuk melindungi thread utama, DOM aplikasi, dan data pengguna (`localStorage`):

1. **Isolasi JavaScript & Python via Web Worker**:
   - Kode pengguna **tidak pernah** dieksekusi di main thread (`eval` / `Function` di main thread dilarang).
   - Web Worker tidak memiliki akses ke `window`, `document`, DOM aplikasi utama, maupun `localStorage`.
   - Jika pengguna menulis *infinite loop* (`while (true) {}`), UI tetap responsif. Timer batas waktu atau tombol **Stop** memanggil `worker.terminate()` untuk membunuh thread eksekusi secara paksa, lalu membuat ulang worker baru pada eksekusi berikutnya.
2. **Isolasi Mode Web via `<iframe sandbox="allow-scripts">`**:
   - Preview HTML/CSS/JS dirender menggunakan `srcDoc` dengan atribut **`sandbox="allow-scripts"`** — **tanpa `allow-same-origin`**, **tanpa `allow-top-navigation`**, dan **tanpa `allow-popups`**.
   - Ketiadaan `allow-same-origin` memberikan *opaque origin* (`null`) pada iframe sehingga skrip di dalam preview tidak dapat membaca `localStorage`, cookie, atau DOM milik RunBox, serta tidak dapat menghapus atribut `sandbox` dirinya sendiri.
   - Komunikasi console dan error dari preview ke RunBox dilakukan satu arah melalui `window.parent.postMessage(...)`. Di sisi induk, `WebPreview` memvalidasi `event.source === iframeRef.current?.contentWindow`, `source === 'runbox-web-preview'`, dan kecocokan `runId` per sesi render untuk menolak pesan asing atau pesan basi (*stale*).
   - Tag penutup `</script>` di dalam kode JS pengguna di-escape (`<\/script>`) oleh `webBundler.ts` agar tidak keluar dari blok `<script>` yang disuntikkan.

---

## Tantangan Teknis & Solusi

1. **Lazy Loading Pyodide vs. Timeout Eksekusi**:
   - *Tantangan*: Pyodide berukuran cukup besar (~10 MB+ WASM) sehingga pemuatan pertama bisa memakan waktu beberapa detik tergantung jaringan. Jika timer timeout dimulai saat tombol Run diklik, proses unduh Pyodide bisa terpotong sebelum kode dijalankan.
   - *Solusi*: `pyWorker.ts` hanya di-spawn saat mode Python dijalankan, mengirim status `'loading'` ke UI selama mengunduh Pyodide, lalu mengirim status `'running'` tepat sebelum `runPythonAsync()`. `PyRunner` baru menyalakan timer timeout setelah menerima status `'running'`.
2. **`input()` Python Tanpa Header `COOP`/`COEP`**:
   - *Tantangan*: Memblokir worker secara sinkron dengan `SharedArrayBuffer` + `Atomics.wait` mewajibkan header HTTP `Cross-Origin-Opener-Policy` dan `Cross-Origin-Embedder-Policy` yang sering bermasalah di hosting statis seperti GitHub Pages.
   - *Solusi*: RunBox menyediakan antrean input `Stdin` di panel Console yang disalurkan ke `pyodide.setStdin(...)`, disertai pesan bantuan yang jelas apabila `EOFError` terjadi saat antrean kosong. Solusi ini bekerja universal di semua static host.
3. **Ekstraksi Nomor Baris Error yang Akurat**:
   - *Tantangan*: `AsyncFunction` di V8 menambahkan 2 baris pembungkus pada stack trace, sedangkan Pyodide melaporkan frame `<exec>`.
   - *Solusi*: Utilitas `extractErrorLine` (dengan offset baris wrapper) dan `extractPythonErrorLine` menormalkan nomor baris agar cocok dengan nomor baris di editor Monaco.
4. **Berbagi Kode Tanpa Backend**:
   - *Tantangan*: Menyimpan snippet di URL mentah mudah melebihi batas panjang URL dan rusak oleh karakter khusus.
   - *Solusi*: State workspace diserialisasi ke JSON dan dikompresi dengan `lz-string` (`compressToEncodedURIComponent`) ke dalam hash URL (`#code=...`), sehingga tidak pernah dikirim ke server.

---

## Menjalankan Secara Lokal

```bash
# Install dependensi
npm install

# Jalankan server development
npm run dev

# Jalankan unit test (Vitest)
npm test

# Build produksi & cek TypeScript
npm run build

# Jalankan linter
npm run lint
```

---

## Panduan Deploy

### Vercel
Proyek sudah dilengkapi [vercel.json](vercel.json). Hubungkan repositori ke Vercel dengan pengaturan bawaan Vite:
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

### GitHub Pages
1. Jika di-host di subpath (mis. `https://<username>.github.io/runbox/`), atur `base: '/runbox/'` di `vite.config.ts`.
2. Jalankan `npm run build` lalu publikasikan isi folder `dist/` ke branch `gh-pages` atau melalui GitHub Actions (`actions/deploy-pages`).
