---
header: Content-Length
description: "Header yang menyatakan panjang content dalam byte (octet). Pada HTTP/1.1 menjadi salah satu cara menentukan batas pesan, sehingga penanganan yang tidak konsisten antar-komponen dapat berdampak keamanan."
kinds: [representation]
example: "Content-Length: 37"
relevance:
  web: rendah
  android: sedang
  webview: rendah
lifecycle: standard
spec:
  - label: "RFC 9110 §8.6 — Content-Length"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-8.6"
  - label: "RFC 9112 §6.3 — Message Body Length"
    url: "https://www.rfc-editor.org/rfc/rfc9112.html#section-6.3"
  - label: "Android: HttpURLConnection"
    url: "https://developer.android.com/reference/java/net/HttpURLConnection"
  - label: "MDN: Content-Length"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Length"
---

# Content-Length

| Atribut | Nilai |
|---|---|
| Nama header | `Content-Length` |
| Jenis | Representation / framing header — request dan response |
| Pengirim | HTTP library atau server (dihitung otomatis) |
| Pemroses | Server, proxy, client — untuk mengetahui kapan body berakhir |
| Status | Standar aktif (RFC 9110, RFC 9112) |

## Definisi

RFC 9110 §8.6: `Content-Length` menyatakan **jumlah octet** content (untuk pesan yang membawa
content), atau panjang representation terpilih dalam kasus tertentu seperti response `HEAD`.

## Fungsi utama

Pada HTTP/1.1, memberi tahu penerima **di mana body berakhir** sehingga pesan berikutnya pada
koneksi yang sama dapat dibaca dengan benar. Juga memungkinkan server menolak body yang terlalu
besar sebelum membacanya.

## Mengapa header ini ada

Koneksi HTTP/1.1 dapat dipakai ulang untuk banyak request. Penerima perlu cara pasti untuk
mengetahui batas setiap pesan.

## Sintaks

```text
Content-Length: <angka-desimal>
```

## Contoh nilai yang valid

```http
Content-Length: 37
Content-Length: 0
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `37` | Body tepat 37 byte — misalnya `{"bookId":"B-2041","durationDays":14}` |
| `0` | Tidak ada content |

Panjang dihitung dalam **byte**, bukan jumlah karakter: karakter non-ASCII dalam UTF-8 memakan lebih
dari satu byte.

## Mekanisme internal

RFC 9112 §6.3 menetapkan urutan aturan untuk menentukan panjang body HTTP/1.1. Poin penting:

- bila `Transfer-Encoding` dan `Content-Length` hadir bersamaan, `Transfer-Encoding` yang berlaku
  dan pesan seperti itu patut dicurigai sebagai upaya *request smuggling*;
- nilai `Content-Length` yang tidak valid atau bertentangan membuat pesan harus ditolak.

Pada HTTP/2 dan HTTP/3, batas pesan ditentukan oleh *framing* protokol; `Content-Length` tetap
dapat dikirim dan harus konsisten dengan data sebenarnya.

## Hubungan dengan header lain

- **`Transfer-Encoding: chunked`** (HTTP/1.1) — alternatif ketika panjang tidak diketahui di awal.
- **`Content-Encoding`** — `Content-Length` adalah panjang data **setelah** dikompres.
- **`413 Content Too Large`** — penolakan berdasarkan ukuran.

## Relevansi keamanan

- **Request smuggling**: bila proxy dan backend menafsirkan batas pesan secara berbeda, bagian satu
  request dapat "diselipkan" ke request lain. Pencegahannya adalah penanganan framing yang ketat dan
  konsisten di setiap komponen.
- **Konsumsi sumber daya**: batas ukuran berdasarkan `Content-Length` menolak body besar lebih awal,
  tetapi body *chunked* tidak memiliki header ini — batas tetap harus ditegakkan saat membaca.

## Konsekuensi salah konfigurasi

- Komponen yang toleran terhadap header ganda atau tidak valid membuka peluang ketidakkonsistenan framing.
- Server yang hanya memeriksa `Content-Length` dapat kebobolan body *chunked* berukuran besar.

## Rekomendasi konfigurasi defensif

- Gunakan server dan proxy yang mematuhi RFC 9112 dan tolak pesan dengan framing ambigu.
- Terapkan batas ukuran body di proxy dan aplikasi, termasuk saat membaca data *streaming*.
- Selaraskan versi dan konfigurasi komponen di sepanjang rantai proxy.

## Relevansi untuk website

`Content-Length` adalah *forbidden request-header*: browser menghitungnya sendiri.

## Relevansi untuk Android native

Dokumentasi Android menyatakan bahwa ketika `HttpURLConnection` mendekompresi gzip secara otomatis,
header `Content-Length` response dikosongkan — jangan mengandalkannya untuk indikator progres dalam
kondisi itu. Untuk unggahan, nyatakan panjang body bila diketahui agar library tidak perlu
menampung seluruh body di memori.

## Relevansi untuk WebView

Rendah; dihitung dan diproses mesin WebView.

## Referensi resmi

- RFC 9110 §8.6 — Content-Length: https://www.rfc-editor.org/rfc/rfc9110.html#section-8.6
- RFC 9112 §6.3 — Message Body Length: https://www.rfc-editor.org/rfc/rfc9112.html#section-6.3
- RFC 9112 §11.2 — Request Smuggling: https://www.rfc-editor.org/rfc/rfc9112.html#section-11.2
- Android Developers — HttpURLConnection: https://developer.android.com/reference/java/net/HttpURLConnection
- MDN Web Docs — Content-Length: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Length

Terakhir diverifikasi: 2026-12-23.
