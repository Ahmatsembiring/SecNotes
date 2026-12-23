---
header: User-Agent
description: "Request header berisi informasi perangkat lunak client yang mengirim request. Berguna untuk statistik dan menangani masalah kompatibilitas, tetapi sepenuhnya dikendalikan client sehingga tidak boleh menjadi dasar keputusan keamanan."
kinds: [request]
example: "User-Agent: PerpustakaanNusantara-Android/3.4.0"
relevance:
  web: rendah
  android: rendah
  webview: sedang
lifecycle: standard
spec:
  - label: "RFC 9110 §10.1.5 — User-Agent"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-10.1.5"
  - label: "MDN: User-Agent"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/User-Agent"
  - label: "Android: WebSettings (setUserAgentString, getDefaultUserAgent)"
    url: "https://developer.android.com/reference/android/webkit/WebSettings"
---

# User-Agent

| Atribut | Nilai |
|---|---|
| Nama header | `User-Agent` |
| Jenis | Request header |
| Pengirim | Browser, WebView, HTTP library, atau kode aplikasi |
| Pemroses | Server (analitik, kompatibilitas), sistem log dan monitoring |
| Status | Standar aktif (RFC 9110) |

## Definisi

RFC 9110 §10.1.5: `User-Agent` berisi informasi tentang **user agent yang memulai request**.
Server memakainya untuk mengidentifikasi cakupan masalah interoperabilitas, menyesuaikan
response untuk menghindari keterbatasan client tertentu, dan analitik penggunaan browser atau
sistem operasi.

## Fungsi utama

Memberi tahu server **perangkat lunak** apa yang mengirim request — misalnya browser tertentu,
WebView, atau aplikasi Perpustakaan Nusantara versi 3.4.0.

## Mengapa header ini ada

Agar operator server dapat mendiagnosis masalah yang hanya terjadi pada client tertentu dan
memahami komposisi client yang memakai layanannya.

## Sintaks

```text
User-Agent: <product>/<version> [<comment>] [<product>/<version> ...]
```

Satu atau lebih *product token* (`nama/versi`), boleh diikuti komentar dalam tanda kurung.

## Contoh nilai yang valid

```http
User-Agent: PerpustakaanNusantara-Android/3.4.0
User-Agent: DompetKu/5.2.1 (Android 15)
```

## Penjelasan setiap nilai

| Bagian | Arti |
|---|---|
| `PerpustakaanNusantara-Android/3.4.0` | Product token: nama dan versi aplikasi |
| `(Android 15)` | Komentar: informasi tambahan, misalnya sistem operasi |

## Mekanisme internal

Browser mengisi `User-Agent` dari identitas mesin browser. HTTP library mengirim nilai bawaan
bila aplikasi tidak menetapkannya. Server biasanya hanya **mencatat** nilai ini atau memakainya
untuk penyesuaian tampilan; tidak ada verifikasi kebenarannya.

## Hubungan dengan header lain

- **User-Agent Client Hints** (`Sec-CH-UA` dan sejenisnya) — mekanisme *Client Hints*
  (RFC 8942, Experimental) yang dipakai sebagian browser untuk mengirim informasi client secara
  lebih terkendali.
- **`Accept`, `Accept-Language`** — bersama `User-Agent` membentuk "sidik jari" client yang
  relevan bagi privasi.

## Relevansi keamanan

`User-Agent` **dapat diisi apa saja** oleh client non-browser. Karena itu:

- tidak dapat membuktikan bahwa request berasal dari aplikasi resmi;
- tidak cukup untuk memblokir bot;
- nilainya dapat berisi karakter tak terduga sehingga harus diperlakukan sebagai input tidak
  tepercaya saat dicatat ke log atau ditampilkan di dasbor (risiko *log injection* atau XSS
  pada dasbor admin).

## Konsekuensi salah konfigurasi

- API yang hanya "mengizinkan aplikasi resmi" berdasarkan `User-Agent` dapat diakses client
  lain dengan nilai yang sama.
- Dasbor monitoring menampilkan nilai `User-Agent` tanpa encoding sehingga skrip ikut
  dijalankan di browser admin.

## Rekomendasi konfigurasi defensif

- Gunakan `User-Agent` hanya untuk analitik dan diagnosis.
- Untuk menilai integritas aplikasi Android, gunakan mekanisme yang dirancang untuk itu
  (misalnya Play Integrity API) sebagai **sinyal tambahan**, bukan pengganti autentikasi.
- Encode nilai saat menampilkannya dan batasi panjang saat mencatatnya.
- Jangan memasukkan data pribadi atau ID perangkat ke `User-Agent` buatan sendiri.

## Relevansi untuk website

Browser menetapkan nilainya. Deteksi fitur di JavaScript lebih andal daripada menebak
kemampuan browser dari `User-Agent`.

## Relevansi untuk Android native

Tetapkan `User-Agent` yang informatif (nama dan versi aplikasi) agar tim dapat mendiagnosis
masalah per versi. Ingat bahwa siapa pun dapat meniru nilai tersebut.

## Relevansi untuk WebView

`WebSettings.getDefaultUserAgent(Context)` (API 17) mengembalikan nilai bawaan WebView,
dan `WebSettings.setUserAgentString()` mengubahnya. Sebagian aplikasi menambahkan penanda
agar server mengenali halaman yang dibuka di dalam aplikasi; penanda itu tetap mudah ditiru
sehingga tidak boleh membuka fitur sensitif.

## Referensi resmi

- RFC 9110 §10.1.5 — User-Agent: https://www.rfc-editor.org/rfc/rfc9110.html#section-10.1.5
- RFC 8942 — HTTP Client Hints: https://www.rfc-editor.org/rfc/rfc8942.html
- Android Developers — WebSettings: https://developer.android.com/reference/android/webkit/WebSettings
- MDN Web Docs — User-Agent: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/User-Agent

Terakhir diverifikasi: 2026-12-23.
