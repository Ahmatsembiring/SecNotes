---
header: Content-Disposition
description: "Response header yang menyatakan apakah content ditampilkan langsung (`inline`) atau diunduh sebagai berkas (`attachment`), beserta nama berkas yang disarankan. Penting untuk menyajikan berkas unggahan pengguna dengan aman."
kinds: [response, representation]
example: "Content-Disposition: attachment; filename=\"laporan-pinjaman.csv\""
relevance:
  web: tinggi
  android: sedang
  webview: sedang
lifecycle: standard
spec:
  - label: "RFC 6266 — Use of the Content-Disposition Header Field in HTTP"
    url: "https://www.rfc-editor.org/rfc/rfc6266.html"
  - label: "RFC 8187 — Indicating Character Encoding and Language for HTTP Header Field Parameters"
    url: "https://www.rfc-editor.org/rfc/rfc8187.html"
  - label: "Android: DownloadListener"
    url: "https://developer.android.com/reference/android/webkit/DownloadListener"
  - label: "MDN: Content-Disposition"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Disposition"
---

# Content-Disposition

| Atribut | Nilai |
|---|---|
| Nama header | `Content-Disposition` |
| Jenis | Response header (juga dipakai di setiap bagian body `multipart/form-data`) |
| Pengirim | Server aplikasi atau layanan berkas |
| Pemroses | Browser/WebView (menampilkan atau mengunduh), pengelola unduhan |
| Status | Standar aktif (RFC 6266) |

## Definisi

RFC 6266 mendefinisikan `Content-Disposition` di HTTP untuk menyatakan **bagaimana content
sebaiknya diperlakukan** penerima — ditampilkan sebagai bagian halaman atau disimpan sebagai
berkas — serta **nama berkas** yang disarankan.

## Fungsi utama

Memaksa unduhan (misalnya ekspor laporan CSV) dan memberi nama berkas yang rapi.

## Mengapa header ini ada

URL tidak selalu mencerminkan nama berkas yang baik (`/v1/reports/9f2a`), dan server sering perlu
mencegah browser merender berkas tertentu secara langsung.

## Sintaks

```text
Content-Disposition: inline
Content-Disposition: attachment
Content-Disposition: attachment; filename="<nama>"; filename*=UTF-8''<nama-ter-encode>
```

## Contoh nilai yang valid

```http
Content-Disposition: attachment; filename="laporan-pinjaman.csv"
Content-Disposition: attachment; filename="sampul.png"; filename*=UTF-8''sampul%20buku.png
Content-Disposition: inline
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `inline` | Tampilkan langsung bila memungkinkan (perilaku bawaan) |
| `attachment` | Unduh dan simpan sebagai berkas |
| `filename="..."` | Nama berkas yang disarankan (ASCII) |
| `filename*=UTF-8''...` | Nama berkas dengan karakter non-ASCII, ter-encode menurut RFC 8187 |

## Mekanisme internal

Browser membaca disposition: `attachment` memicu dialog atau proses unduhan; `inline` menyerahkan
keputusan pada `Content-Type`. Penerima **tidak boleh** memakai nama berkas begitu saja — RFC 6266
meminta penerima tidak memakai informasi path dari nama berkas dan berhati-hati terhadap nama yang
berbahaya.

## Hubungan dengan header lain

- **`Content-Type`** — menentukan cara penanganan bila `inline`.
- **`X-Content-Type-Options: nosniff`** — mencegah browser menebak tipe konten.
- **`Content-Security-Policy`** — lapisan tambahan bila berkas tetap ditampilkan.

## Relevansi keamanan

Layanan yang menyajikan **berkas unggahan pengguna** (misalnya sampul buku atau lampiran) berisiko:
berkas HTML atau SVG yang ditampilkan `inline` dari domain utama dapat menjalankan skrip di origin
tersebut (*stored XSS*). Selain itu, nama berkas yang disusun dari input pengguna tanpa sanitasi
dapat merusak header atau menyesatkan pengguna.

## Konsekuensi salah konfigurasi

- Berkas unggahan dirender sebagai halaman di origin utama.
- Nama berkas berisi karakter kontrol atau path menyebabkan perilaku tak terduga di client.

## Rekomendasi konfigurasi defensif

- Sajikan berkas unggahan dengan `Content-Disposition: attachment`, `Content-Type` yang benar, dan
  `X-Content-Type-Options: nosniff`.
- Sajikan konten pengguna dari **domain terpisah** (misalnya `files.perpustakaan.example`) yang
  tidak memegang sesi aplikasi utama.
- Bentuk nama berkas dari allowlist karakter; jangan memantulkan nama unggahan mentah.

## Relevansi untuk website

Tinggi untuk fitur unduh dan penyajian berkas pengguna.

## Relevansi untuk Android native

Aplikasi yang mengunduh berkas dapat membaca header ini untuk menentukan nama berkas, tetapi harus
menyaringnya (tanpa path, tanpa karakter kontrol) dan menyimpan berkas di lokasi yang ditentukan
aplikasi.

## Relevansi untuk WebView

Unduhan dari halaman di WebView diserahkan ke aplikasi melalui
`DownloadListener.onDownloadStart(url, userAgent, contentDisposition, mimetype, contentLength)`.
Aplikasi bertanggung jawab memvalidasi URL dan nama berkas sebelum mengunduh.

## Referensi resmi

- RFC 6266 — Content-Disposition in HTTP: https://www.rfc-editor.org/rfc/rfc6266.html
- RFC 8187 — Character Encoding for Header Field Parameters: https://www.rfc-editor.org/rfc/rfc8187.html
- OWASP File Upload Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
- Android Developers — DownloadListener: https://developer.android.com/reference/android/webkit/DownloadListener
- MDN Web Docs — Content-Disposition: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Disposition

Terakhir diverifikasi: 2026-12-23.
