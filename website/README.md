# SecNotes — Website Dokumentasi Pembelajaran Pribadi

Website untuk membaca, menavigasi, mencari, dan mengelola catatan belajar
OWASP Top 10 (Web), OWASP Mobile Top 10, jalur **API Security**, dan
**HTTP Reference Center** di repositori ini. Isinya
**diambil langsung dari file Markdown** di folder induk (`../`). File asli
tidak pernah diubah oleh website.

- Berjalan lokal sepenuhnya: tanpa database, tanpa API eksternal, tanpa
  akun.
- Progress, bookmark, catatan pribadi, dan preferensi disimpan di
  **LocalStorage browser**.
- Dokumen baru terdeteksi otomatis saat `npm run dev` atau `npm run build`.

---

## 1. Menjalankan di Windows 11

Prasyarat: **Node.js 20.9+** (sudah diuji dengan Node 24) dan npm.

```powershell
cd D:\Projek\DOKUMENTASI-OWASP-WEB-TOP10-2025\website
npm install            # sekali saja (atau setelah package.json berubah)

# Mode pengembangan (auto-reload kode; refresh browser untuk melihat perubahan .md)
npm run dev            # buka http://localhost:3000

# Mode produksi (lebih cepat, semua halaman di-prerender)
npm run build
npm run start          # buka http://localhost:3000
```

Untuk memakai port lain: `npm run dev -- -p 4000` atau
`npm run start -- -p 4000`.

### Semua script

| Script | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run build` | Build produksi (static generation semua dokumen) |
| `npm run start` | Menjalankan hasil build |
| `npm run lint` | ESLint (aturan Next.js + TypeScript) |
| `npm run typecheck` | Pemeriksaan TypeScript (`tsc --noEmit`) |
| `npm run test` | Unit test (Vitest): content engine, rendering semua dokumen, keamanan, pencarian, validasi data, kuis & keterkaitan lintas jalur |
| `npm run test:e2e` | Uji browser end-to-end memakai **Microsoft Edge** yang terpasang (jalankan `npm run build` dulu) |
| `npm run content:check` | Validasi konten saja (tautan rusak, slug duplikat, dsb.); exit 1 bila ada error |
| `npm run content:report` | Menulis ulang `../reports/CONTENT-INVENTORY.md` & `../reports/CONTENT-COVERAGE.md` |

`npm run test:e2e` memakai Edge secara default. Untuk memakai Chrome:
`$env:E2E_BROWSER="chrome"; npm run test:e2e`.

Agar lebih cepat, jalankan server sekali lalu bagi skenarionya. Tiap bagian membuka
satu browser, jadi sesuaikan jumlahnya dengan memori yang tersedia.

```powershell
npm run start -- -p 3311
# di terminal lain, satu bagian per terminal: 1/3, 2/3, 3/3
$env:E2E_BASE_URL="http://localhost:3311"; $env:E2E_SHARD="1/3"; npm run test:e2e
```

---

## 2. Fitur

| Area | Isi |
|---|---|
| **Dashboard** (`/`) | Pencarian global, statistik dokumentasi (dihitung dari file), 3 learning path dan HTTP Reference Center dengan progress, Lanjutkan membaca, Baru dibuka, Bookmark, Learning roadmap, Navigasi cepat |
| **Learning path** (`/web-security`, `/android-security`, `/api-security`, `/http-reference`, `/general`) | Overview, modul berurutan sesuai `INDEX.md`, status & progress per modul, estimasi waktu baca, bagian (BAGIAN I…) per modul, dokumentasi pendukung, tombol mulai/lanjutkan |
| **Reader** (`/docs/...`) | Layout 3 kolom (sidebar navigasi, artikel, *On this page*), breadcrumb, metadata, isi Markdown lengkap, tabel, code block, Mermaid, callout, tautan antardokumen, dokumen terkait (tautan keluar & backlinks), sebelumnya/berikutnya, tandai selesai, bookmark, catatan |
| **Pencarian** (`Ctrl/⌘ K`, `/search`) | Full-text di judul, heading, dan isi; toleran salah ketik (Fuse.js); highlight; filter kategori; navigasi keyboard; riwayat pencarian; hasil langsung menuju heading |
| **Bookmark** (`/bookmarks`) | Tambah/hapus, cari, filter kategori, tanggal simpan |
| **Progress** (`/progress`) | Total/selesai/sedang/belum dibaca, progress per jalur, riwayat membaca, lanjutkan bacaan terakhir, reset (dengan konfirmasi), ekspor & impor JSON (tervalidasi) |
| **Catatan** (`/notes`) | Buat/edit/hapus, kaitkan ke heading tertentu, cari, ekspor Markdown, buka artikel terkait |
| **HTTP Status Code Dictionary** (`/http-reference/status-codes`) | Cari status code berdasarkan angka atau nama; definisi, analogi, contoh response, perbandingan, registry IANA, tautan artikel |
| **Header Dictionary** (`/http-reference/headers`) | Kamus header per kategori dengan relevansi untuk browser, Android native, dan WebView |
| **HTTP Message Explorer** (`/http-reference/explorer`) | Klik bagian pesan HTTP statis (method, target, status, header, body) untuk melihat penjelasannya; dapat menempel pesan sendiri |
| **Glosarium** (`/http-reference/glossary`) | Istilah API & HTTP yang dapat diklik: definisi, fungsi, cara kerja, istilah terkait, materi lengkap |
| **Kuis** (blok ```quiz di Markdown, hub `/api-security/quiz`) | Pilihan ganda, benar/salah, mencocokkan, interpretasi pesan HTTP, studi kasus desain; pembahasan setiap pilihan; jawaban tersimpan di LocalStorage dan ikut ekspor/impor |
| **Keterkaitan lintas jalur** | Frontmatter `related` / `crossLinks` menampilkan "Materi terkait lintas jalur" di dokumen Web, Android, API, dan HTTP tanpa mengubah isi dokumen asli |
| **Kenyamanan baca** | Dark (default) & light mode, ukuran teks 14–22px, focus mode, fullscreen reading, sidebar bisa disembunyikan, progress bar baca, posisi scroll terakhir dipulihkan, kembali ke atas, cetak/simpan PDF |

### Keyboard shortcuts (halaman artikel)

| Tombol | Aksi |
|---|---|
| `Ctrl K` / `⌘ K` / `/` | Pencarian |
| `[` / `]` | Artikel sebelumnya / berikutnya |
| `B` | Bookmark |
| `M` | Tandai selesai / batal |
| `N` | Catatan pribadi |
| `F` | Focus mode (`Esc` untuk keluar) |
| `T` | Daftar isi (layar kecil) |
| `+` / `-` | Ukuran teks |
| `?` | Daftar shortcut |

---

## 3. Menambahkan materi baru

1. Buat file `.md` baru di folder yang sesuai, misalnya
   `owasp-top10/A11-....md`, `owasp-mobile-top10/...`, atau di root repo.
2. Baris pertama sebaiknya berupa judul `# ...`. Judul seperti
   `A01:2021 — ...` atau `M05:2024 — ...` otomatis menghasilkan kode
   modul (A01/M05) dan badge edisi.
3. Agar urutannya tepat, tambahkan tautan ke file baru di tabel
   `INDEX.md` folder tersebut. Urutan modul mengikuti urutan tautan di
   INDEX. File yang belum terdaftar tetap tampil, diletakkan di akhir
   secara abjad, dan dicatat di laporan.
4. Jalankan `npm run dev`, lalu refresh browser. Untuk produksi, jalankan
   `npm run build`.
5. (Opsional) Jalankan `npm run content:check` untuk memastikan tidak ada
   tautan rusak, lalu `npm run content:report` untuk memperbarui laporan.

Penempatan otomatis:

- File di `owasp-top10/` masuk ke **Web Security** (biru).
- File di `owasp-mobile-top10/` masuk ke **Android Security** (hijau).
- File di `api-security/` masuk ke **API Security** (oranye); sub-folder
  bernomor (`01-fundamentals/` …) menjadi kelompok modul di sidebar.
- File di `http-reference/` masuk ke **HTTP Reference Center** (violet).
- File `INDEX.md` di dalam folder menjadi **Pengantar** jalur itu.
- File di root repo masuk ke **Dokumentasi Umum** (abu-abu), kecuali
  didaftarkan di `rootFileAssignments` (lihat §5).

### Frontmatter (opsional, tidak wajib)

Dokumen tanpa frontmatter tetap tampil normal. Bila perlu override:

```yaml
---
title: Judul tampilan (bila tidak ada H1)
description: Ringkasan untuk kartu modul
track: web            # web | android | api | http | general
group: supporting     # intro | roadmap | module | supporting
order: 5              # urutan di dalam grup
id: owasp-top10/A01-broken-access-control.md   # identifier stabil (lihat bawah)
slug: owasp-top10/bac # URL kustom
related:              # keterkaitan lintas jalur, dua arah (path dari root repo)
  - api-security/07-owasp-api-security/API1-broken-object-level-authorization.md
---
```

Untuk menautkan dokumen yang **tidak boleh diubah** (misalnya `owasp-top10/*`),
pakai `crossLinks` di dokumen lain: peta `path sumber → daftar path tujuan`.
Contoh lengkapnya ada di
`../api-security/09-web-android-integration/02-peta-keterkaitan-web-android-api.md`.
Path yang tidak ditemukan dilaporkan sebagai error oleh `npm run content:check`.

### Menambah soal kuis

Tulis blok kode berbahasa `quiz` berisi YAML di file Markdown mana pun. Format,
lima jenis soal, dan aturan ID dijelaskan di
`../api-security/13-learning-evaluation/INDEX.md`. Soal yang formatnya salah
ditampilkan sebagai peringatan di halaman dan dilaporkan oleh `npm run content:check`.

---

## 4. Memperbarui materi lama

- **Mengubah isi**: cukup edit file `.md`, lalu refresh (dev) atau
  rebuild (produksi). Progress, bookmark, dan catatan tetap ada karena
  identifier dokumen adalah **path file**, bukan judul. Judul bebas
  diubah.
- **Mengganti nama atau memindahkan file**: URL dan identifier ikut
  berubah. Agar progress, bookmark, dan catatan lama tetap terhubung,
  tambahkan frontmatter `id:` berisi path lama, misalnya
  `id: owasp-top10/A01-broken-access-control.md`.
- **Tautan antardokumen**: tulis tautan Markdown relatif biasa, misalnya
  `[M03](M03-insecure-authentication-authorization.md#bagian)`. Website
  mengubahnya otomatis ke URL halaman. Tautan rusak terdeteksi oleh
  `content:check` dan diberi garis putus-putus merah di halaman.
- **Callout**: blockquote yang diawali label tebal dari daftar
  `calloutLabelMap` (misalnya `> **Catatan kejujuran**: ...`,
  `> **Peringatan**: ...`) atau GFM alert (`> [!NOTE]`, `[!TIP]`,
  `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]`) tampil sebagai callout
  berikon. Blockquote biasa tetap tampil sebagai kutipan.
- **Diagram**: blok ` ```mermaid ` dirender menjadi diagram.
- **Gambar**: `![alt](gambar.png)` relatif terhadap file `.md`. Format
  png/jpg/gif/webp/avif/svg didukung, dan file harus berada di dalam
  repo dokumentasi.

---

## 5. Konfigurasi

| Yang ingin diubah | Di mana |
|---|---|
| Nama situs, kata-per-menit estimasi baca | `src/config/site.ts` → `siteConfig` |
| Jalur belajar (judul, deskripsi, warna, folder sumber) | `src/config/site.ts` → `tracks` |
| Penempatan file root ke jalur/grup | `src/config/site.ts` → `rootFileAssignments` |
| Folder yang dikecualikan dari konten | `src/config/site.ts` → `contentExclusions` (`website`, `reports`, `node_modules`; folder diawali titik selalu dikecualikan) |
| Label callout | `src/config/site.ts` → `calloutLabelMap` |
| Pola "bagian pembelajaran" (chip modul & laporan coverage) | `src/config/site.ts` → `learningSections` |
| Warna/tipografi | `src/styles/globals.css` (token CSS `:root` = light, `.dark` = dark) |
| Paket praktik & templat Blue Team (bukan artikel) | `src/config/site.ts` → `contentExcludedPaths`; dibaca oleh `src/lib/blue/data.ts` |
| Lokasi folder dokumentasi | env `KB_CONTENT_ROOT` (default `..`) |
| Sub-path (mis. disajikan di `/kb`) | env `NEXT_PUBLIC_BASE_PATH=/kb` (set **sebelum** `npm run build`) |

Contoh di PowerShell:

```powershell
$env:KB_CONTENT_ROOT="D:\catatan-lain"; npm run dev
$env:NEXT_PUBLIC_BASE_PATH="/kb"; npm run build; npm run start
```

Salin `.env.example` menjadi `.env.local` untuk menyimpan nilai
tersebut secara permanen.

---

## 6. Arsitektur

```text
website/
├── scripts/
│   ├── content-report.ts     # laporan inventaris & coverage → ../reports/
│   └── e2e.ts                # uji browser (playwright-core + Edge terpasang)
├── tests/                    # unit test Vitest
├── src/
│   ├── app/                  # Next.js App Router
│   │   ├── page.tsx                      # dashboard
│   │   ├── [track]/page.tsx              # learning path
│   │   ├── docs/[...slug]/page.tsx       # reader (SSG semua dokumen)
│   │   ├── search|bookmarks|progress|notes/page.tsx
│   │   ├── search-index.json/route.ts    # indeks pencarian statis
│   │   ├── content-assets/[...path]/     # gambar Markdown (allowlist)
│   │   └── not-found.tsx, error.tsx
│   ├── components/
│   │   ├── ui/               # primitif gaya shadcn/ui (Radix)
│   │   ├── layout/           # header, provider, tema, logo
│   │   ├── documentation/    # sidebar, TOC, reader shell, aksi, catatan
│   │   ├── markdown/         # renderer: heading, link, tabel, code, callout, mermaid
│   │   ├── dashboard/ learning/ search/
│   ├── lib/
│   │   ├── content/          # discovery, slug, analisis, indeks, pipeline render
│   │   ├── storage/          # skema zod, store LocalStorage, aksi
│   │   └── search/           # mesin pencarian (eksak + Fuse.js)
│   ├── hooks/ types/ config/ styles/
```

### Jalur OS Security

| Halaman | Isi |
|---|---|
| `/operating-system-security` | Dashboard jalur: modul, alat, dan ringkasan progres |
| `/operating-system-security/jalur/<nama>` | Jalur `linux`, `linux-server`, `windows`, `windows-server` |
| `/operating-system-security/command`, `/perbandingan`, `/cheat-sheet` | Ensiklopedia 165 command, padanan antar-shell, lembar cetak |
| `/operating-system-security/terminal` | Simulator Bash, CMD, dan PowerShell |
| `/lab`, `/uji`, `/studi-kasus`, `/troubleshooting`, `/glosarium`, `/wawancara` | Halaman daftar untuk materi terkait |

- Markdown di `../operating-system-security/` adalah sumber kebenaran. `src/lib/os/data.ts` hanya membaca frontmatter dan tabelnya.
- Command baru: salin halaman command yang ada, isi frontmatter-nya, lalu jalankan `npm run content:check`. Tulis `verified: tested` hanya bila contohnya benar-benar dijalankan.
- Simulator (`src/lib/os/sim/`) memakai filesystem di memori dan daftar command yang diizinkan. Kode di folder itu tidak boleh memakai `eval`, proses, jaringan, atau filesystem host; `tests/os-security.test.ts` memeriksanya.
- Jalankan sebagian uji browser: `E2E_ONLY="OS Security" npm run test:e2e`.

### Jalur Blue Team

| Halaman | Isi |
|---|---|
| `/blue-team` | Tiga pintu masuk dan peta enam tingkat |
| `/blue-team/lab` dan `/blue-team/lab/<id>` | Peta praktik; tiap lab punya Brief, Data, Langkah, Lembar Kerja, Pembahasan |
| `/blue-team/kuis`, `/kamus`, `/templat`, `/kompetensi`, `/penampil-log` | Kuis, kamus, 12 templat, status belajar, penampil CSV/JSONL lokal |

- Paket lab ada di `../blue-team/labs/<ID>/`: `lab.json`, lima berkas Markdown, `worksheet.md`,
  `data/{contoh,utama,varian}/`, dan `checks/checks.json`.
- Kunci jawaban tidak ditulis di kode. `src/lib/blue/engine.ts` menghitungnya dari berkas yang sama dengan unduhan peserta.
- `python blue-team/labs/_alat/periksa.py --semua` (dari root repositori) menghitung ulang kunci dengan mesin Python yang terpisah.
- `npm run content:check` juga memeriksa paket lab, pemetaan modul, dan tautannya.
- Pembahasan dan petunjuk tidak masuk indeks pencarian.

Alur konten:

1. `lib/content/paths.ts` menelusuri `.md` secara rekursif di root konten.
   Dotfile/dotfolder, `website/`, `reports/`, `node_modules`, dan symlink
   dilewati.
2. `analyze.ts` mem-parse Markdown (remark + GFM), lalu menghasilkan judul,
   deskripsi, TOC, statistik, waktu baca, dan potongan teks per heading
   untuk pencarian.
3. `index.ts` menentukan jalur, grup, dan urutan (dari INDEX.md),
   me-resolve tautan internal, membangun backlinks, serta mendeteksi slug
   duplikat dan tautan rusak. Hasilnya di-cache per mtime file.
4. `render-pipeline.ts` menjalankan remark → rehype → **rehype-sanitize**
   → Shiki (dual tema) dan mengubahnya menjadi komponen React lewat
   `hast-util-to-jsx-runtime`.

Catatan pilihan teknologi:

- Rendering memakai **unified/remark/rehype + hast-util-to-jsx-runtime**
  (fondasi yang sama dengan React Markdown), bukan komponen
  `<ReactMarkdown>`. Alasannya, satu proses parse sekaligus menghasilkan
  id heading untuk TOC, indeks pencarian, dan render, sehingga anchor
  dijamin identik.
- **Shiki** berjalan di server saat build, jadi tidak ada JavaScript
  syntax highlighter yang dikirim ke browser.
- **Mermaid** dimuat lazy hanya di halaman yang memiliki diagram.

### Keamanan

- URL tidak pernah dipakai langsung sebagai path file. Slug hanya
  dicocokkan ke indeks hasil discovery, sehingga path traversal tidak
  mungkin terjadi. Gambar disajikan dari allowlist yang sudah
  diverifikasi berada di dalam root konten.
- HTML mentah di Markdown tidak dirender. Atribut dan protokol URL
  disaring; tautan hanya boleh `http`, `https`, `mailto`, atau internal.
- Code block hanya ditampilkan dan tidak pernah dieksekusi. Mermaid
  berjalan dengan `securityLevel: "strict"`.
- Data LocalStorage divalidasi skema (zod). Data rusak dipulihkan ke
  default, dan salinan cadangannya disimpan di key `…:corrupt-backup`.
  File impor JSON divalidasi sebelum diterapkan.
- Header keamanan (`X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy`) aktif, dan `robots: noindex`.

---

## 7. Troubleshooting

| Masalah | Solusi |
|---|---|
| Dokumen baru tidak muncul di menu | Refresh browser (dev). Di produksi jalankan ulang `npm run build`. Pastikan berkas berekstensi `.md` dan tidak berada di folder diawali titik / `website` / `reports`. |
| `npm run test:e2e` gagal "Server tidak siap" | Jalankan `npm run build` dulu. Pastikan port 3311 kosong. |
| `test:e2e` tidak menemukan browser | Pasang Microsoft Edge/Chrome, atau set `E2E_BROWSER`. |
| Progress hilang | Data tersimpan per browser & per origin (host+port). Gunakan **Ekspor JSON** di `/progress` untuk cadangan/pindah browser. |
| Muncul file `website/AGENTS.md` | Dibuat otomatis oleh `next dev` (Next.js 16). Aman dibiarkan; tidak dibaca sebagai konten. |

---

## 8. Keterbatasan

- Data belajar hanya tersimpan di browser yang dipakai dan tidak
  tersinkron antarperangkat. Untuk memindahkannya, pakai ekspor/impor
  JSON.
- Mode dev tidak me-reload halaman secara otomatis saat file `.md`
  berubah. Perubahan terlihat setelah browser di-refresh.
- Pada server produksi (`npm run start`), dokumen yang ditambahkan atau
  diubah setelah build baru tampil lengkap (navigasi, dashboard, indeks
  pencarian) setelah `npm run build` dijalankan ulang.
- Pencarian memakai pencocokan teks (eksak dan fuzzy), bukan pencarian
  semantik. Stemming bahasa Indonesia belum didukung.
- Mengganti nama file memutus kaitan progress, bookmark, dan catatan,
  kecuali frontmatter `id:` diisi dengan path lama.
