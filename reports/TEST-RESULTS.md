# Hasil Pengujian — Website SecNotes

Tanggal pengujian: **2026-12-23**. Semua angka di bawah berasal dari
perintah yang benar-benar dijalankan. Log putaran final tersimpan di
`website/test-results/final-run.log`, dan hasil e2e mentah di
`website/test-results/e2e-results.json`.

**Lingkungan:** Windows 11 Pro · Node.js 24.20.0 · npm 11.19.0 ·
Next.js 16.5.3 · TypeScript 5.9.3 · Microsoft Edge (via
`playwright-core`, browser yang sudah terpasang).

## Ringkasan putaran final

| Perintah | Hasil |
|---|---|
| `npm run lint` | ✅ Lulus, 0 error, 0 warning |
| `npm run typecheck` | ✅ Lulus, 0 error TypeScript |
| `npm run test` | ✅ **55/55** unit test lulus (4 file) |
| `npm run content:check` | ✅ 27 dokumen, 0 issue (0 tautan rusak, 0 slug duplikat, 0 gagal parse) |
| `npm run build` | ✅ Production build sukses, 40 halaman/route statis termasuk 27 halaman dokumen (SSG) |
| `npm run test:e2e` | ✅ **21/21** skenario browser lulus |

## Unit test (Vitest), 55 test

**Content engine** (`tests/content.test.ts`)
- Discovery menemukan semua file `.md`. Hasilnya dibandingkan dengan
  penelusuran filesystem independen: 27 file.
- `website/`, `reports/`, dan `.git` tidak pernah dibaca.
- Tidak ada issue level error (tautan rusak, slug duplikat, gagal parse).
- Slug dan id unik, dan setiap dokumen punya judul.
- Kategori sesuai folder/konfigurasi (owasp-top10 → Web,
  owasp-mobile-top10 → Android, README → Umum, ROADMAP → grup Roadmap).
- Urutan modul mengikuti INDEX.md: A01→A10 dan M01→M10.
- Edisi standar diambil dari judul (2021 untuk web, 2024 untuk mobile).
- Slug INDEX.md sama dengan slug folder, dan prev/next berada dalam
  jalur yang sama.
- Keamanan: `resolveRelative` menolak path yang keluar dari root, dan
  slug traversal (`..`, `%2e%2e`) tidak menghasilkan dokumen.
- **Rendering 27 dokumen, satu test per dokumen.** Untuk tiap dokumen
  dicek:
  - Jumlah heading, tabel, code block, dan diagram hasil render sama
    persis dengan sumber, artinya **tidak ada artikel yang terpotong**.
  - Kata terakhir dokumen sumber muncul di hasil render.
  - Semua id TOC ada di heading, dan id heading unik.
  - Tidak ada tautan rusak, dan semua tautan internal sudah diubah ke
    `/docs/...`.
- Tautan `.md` di FITUR-API ter-resolve ke halaman yang benar.
- Callout dibuat dari penanda `**Catatan kejujuran**` di sumber.
- Code block disorot Shiki dengan dua tema dan menyimpan teks asli untuk
  tombol salin.

**Markdown & keamanan** (`tests/markdown-security.test.ts`)
- Protokol `javascript:` dan `data:` dibuang, dan tautan rusak ditandai.
- GFM alert dan label tebal menjadi callout, sedangkan blockquote biasa
  tetap kutipan.
- Heading duplikat mendapat id unik (`remediasi`, `remediasi-1`).

**Pencarian** (`tests/search.test.ts`)
- "sql injection" menempatkan A03 di peringkat atas, dengan hasil eksak.
- "Insecure Data Storage" menemukan M09 di posisi pertama.
- Fuzzy: salah ketik "deserialisation" tetap menemukan hasil.
- Filter kategori membatasi hasil, dan query kosong atau 1 huruf tidak
  menghasilkan apa-apa.
- Highlight menghasilkan segmen teks, bukan HTML.

**Penyimpanan** (`tests/storage.test.ts`)
- Impor valid diterima.
- JSON rusak, skema salah (`status` tidak dikenal, `scrollRatio` > 1,
  `app` lain), dan preferensi di luar rentang ditolak.
- Ekspor catatan Markdown dikelompokkan per dokumen dan menyertakan
  heading.

## End-to-end (Edge), 21 skenario

| # | Skenario | Hasil |
|---|---|---|
| 1 | 8 halaman utama terbuka (HTTP 200) tanpa error console/hydration | ✅ |
| 2 | Seluruh 27 dokumen terbuka, judul tampil, semua anchor TOC ada di DOM, id unik, tanpa error console/hydration | ✅ |
| 3 | Halaman 404 untuk URL tak dikenal dan slug traversal; `/.env`, `/.git/config`, dan `/content-assets/..%2F.git%2Fconfig` → 404 | ✅ |
| 4 | URL `#anchor` menggulir ke heading | ✅ |
| 5 | Tautan internal antardokumen (FITUR-API → M03) | ✅ |
| 6 | Scroll spy TOC menandai heading aktif | ✅ |
| 7 | Prev/Next lewat shortcut `]` dan `[` | ✅ |
| 8 | Mermaid dirender menjadi SVG; word wrap code block bekerja | ✅ |
| 9 | `Ctrl+K` → ketik → hasil ber-highlight → `Enter` membuka A03 pada heading yang cocok | ✅ |
| 10 | Halaman pencarian: filter kategori, empty state, recent searches | ✅ |
| 11 | Bookmark tetap ada setelah refresh, tampil di /bookmarks, bisa dicari dan dihapus | ✅ |
| 12 | Tandai selesai tetap ada setelah refresh; ekspor JSON benar; impor tidak valid ditolak; reset dengan konfirmasi; impor valid memulihkan data | ✅ |
| 13 | Catatan: buat (terkait heading), tetap ada setelah refresh, tampil di /notes, ekspor Markdown, hapus | ✅ |
| 14 | Dark → light tersimpan setelah refresh (background `#FFFFFF`) | ✅ |
| 15 | Focus mode menyembunyikan header dan sidebar; `Esc` keluar | ✅ |
| 16 | Posisi scroll 50% dipulihkan lewat "Lanjutkan membaca" | ✅ |
| 17 | LocalStorage rusak (`{rusak`, skema salah) dipulihkan tanpa error halaman | ✅ |
| 18 | Tidak ada horizontal overflow di **1920, 1366, 768, 390, dan 360px** untuk 9 halaman (dashboard, learning path, 3 reader bertabel panjang, search, progress, notes, bookmarks) | ✅ |
| 19 | Mobile 390px: drawer navigasi berpindah ke M02; sheet TOC terbuka lalu tertutup setelah item dipilih | ✅ |
| 20 | Tabel panjang di 360px: scroll di dalam wadah (halaman tidak overflow); tampilan fullscreen terbuka | ✅ |
| 21 | Media print menyembunyikan header dan navigasi | ✅ |

## Pengujian tambahan (manual, terdokumentasi)

- **Deteksi otomatis file baru di `npm run dev`.** Dev server dijalankan
  dengan `KB_CONTENT_ROOT` diarahkan ke salinan konten di folder
  sementara, sehingga repo asli tidak disentuh. Lalu ditambahkan file
  `owasp-top10/A11-catatan-uji.md` yang tanpa H1 dan hanya memakai
  frontmatter `title`. Hasilnya:
  - Tanpa restart, halaman langsung 200.
  - Judul diambil dari frontmatter.
  - Tautan relatif ke A01 ter-resolve.
  - Heading masuk indeks pencarian.
  - Dokumen tampil di `/web-security`.
  - `/docs/tidak-ada` tetap 404.
  - Salinan uji dihapus setelahnya.
- **Review visual (screenshot Edge)**: dashboard (dark, dan dengan data
  aktivitas), reader A03/A01/A02/M01/A10, learning path (light),
  diagram Mermaid, dialog pencarian, focus mode (light), dan dashboard
  mobile 390px full-page.
- **Integritas sumber**: `git status` setelah seluruh pengujian hanya
  menampilkan folder baru `website/` dan `reports/`. Tidak ada file
  Markdown asli yang berubah.

## Masalah yang ditemukan selama pengujian & sudah diperbaiki

| Temuan | Penyebab | Perbaikan |
|---|---|---|
| Diagram Mermaid tampil di dalam code block, label tumpang tindih | `hName` mdast diterapkan ke `<code>`, bukan `<pre>`; diagram mewarisi font dan line-height artikel | Plugin rehype melepas `<pre>` pembungkus; font dan ukuran diagram ditetapkan eksplisit |
| Penanda `**Catatan kejujuran**` tidak menjadi callout | Di sumber, penanda ini muncul sebagai paragraf kedua dalam blockquote pengantar | Callout tingkat paragraf (paragraf intro tetap kutipan biasa) |
| Jarak antarparagraf artikel 0 | Spesifisitas CSS `p { margin: 0 }` mengalahkan aturan jarak antarblok | Reset dipindah ke `:where()` (spesifisitas rendah) |
| Snippet pencarian menempelkan sel tabel ("SumberFungsiAGENTS.md") | `mdast-util-to-string` menggabungkan sel tanpa pemisah | Fungsi `plainText` memisahkan blok, sel, dan item dengan spasi |
| Overflow horizontal 243px di dashboard 390px | Grid tanpa `grid-cols-1` memakai track `auto` | `grid-cols-1` / `minmax(0,1fr)` dan `min-w-0` |
| Heading tujuan anchor tertutup jauh di bawah header | `scroll-padding-top` dan `scroll-margin-top` sama-sama aktif (offset ganda) | Hanya memakai `scroll-padding-top` |
| Dokumen baru 404 di dev sampai server di-restart | `dynamicParams = false` membuat daftar params ter-cache | `dynamicParams = true`; slug tetap divalidasi terhadap indeks |
