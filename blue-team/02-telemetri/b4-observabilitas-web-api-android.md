---
description: "Request ID, korelasi client–gateway–backend, arti error di tiap lapisan, jam perangkat, data sensitif, dan penyamaran log."
moduleId: B4
competency: "Melacak satu transaksi lintas klien, gateway, dan backend serta menyamarkan log yang memuat rahasia."
level: B
prerequisites: [B3]
readMinutes: 18
practiceMinutes: 75
tools: ["Tabel di browser","Python"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "OWASP Logging Cheat Sheet; W3C Trace Context; dokumentasi Android Developers"
verified: 2026-12-24
evidence: "Jejak satu request_id dan versi log yang sudah disamarkan."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related:
  - api-security/11-logging-monitoring/01-logging-dan-monitoring-api.md
  - api-security/09-web-android-integration/01-cross-platform-security-concepts.md
  - owasp-mobile-top10/M06-inadequate-privacy-controls.md
---

# B4 — Observabilitas web, API, dan Android

Aplikasi Android menampilkan "Gagal memuat nilai". Tim Android melihat timeout. Tim gateway melihat 429. Tim backend melihat DB_TIMEOUT. Masing-masing yakin menemukan penyebabnya.

**Mungkinkah ketiganya benar?** Apa yang Anda minta untuk membuktikannya?

<details><summary>Bandingkan jawaban Anda

Mungkin, karena ketiganya bisa membicarakan permintaan berbeda. Mintalah `request_id` dan waktu dari setiap tim. Satu ID yang sama harus dilacak dari klien ke backend sebelum menyebut penyebab.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) melacak request ID lintas tiga lapisan, (2) menentukan lapisan kegagalan, (3) mengoreksi jam perangkat, (4) mengenali dan menyamarkan data yang tidak boleh dicatat.

> **Prasyarat:** [B3](../02-telemetri/b3-jaringan-wireshark-dan-zeek.md).  Membaca sekitar 18 menit; praktik sekitar 75 menit. Keduanya perkiraan penulis.

## Satu ID untuk satu perjalanan

[Logging dan monitoring API](../../api-security/11-logging-monitoring/01-logging-dan-monitoring-api.md) menjelaskan apa yang dicatat dan bagaimana ID korelasi dirancang. Modul ini memakainya untuk menyelidiki.

```mermaid
sequenceDiagram
    participant C as Android
    participant G as Gateway
    participant B as Backend
    C->>G: request_id=req-91
    G->>B: request_id=req-91
    B-->>G: error DB_TIMEOUT
    G-->>C: 500
    Note over C,B: ID sama di tiga log
```

Versi teks: klien membuat `request_id`, gateway meneruskannya, backend mencatat ID yang sama. Titik ID berhenti muncul menunjukkan lapisan yang perlu diperiksa.

| Pola | Lapisan yang diperiksa | Contoh tindakan |
|---|---|---|
| Ada di klien, tidak di gateway | Perangkat, jaringan, DNS, TLS | Bandingkan jaringan lain, periksa log load balancer |
| Ada di gateway, tidak di backend | Kebijakan gateway | Lihat status, misalnya [429](../../http-reference/status-codes/429-too-many-requests.md) atau [401](../../http-reference/status-codes/401-unauthorized.md) |
| Ada di ketiganya, gagal di backend | Backend dan ketergantungannya | Lihat kode internal dan metrik basis data |
| Ada di backend, tidak di klien | Pengiriman log klien | Klien mungkin offline atau pengguna tidak menyetujui diagnosis |

> **Analogi:** nomor resi paket. Kurir, gudang, dan penerima memakai nomor yang sama, sehingga tempat paket berhenti dapat ditemukan. Batas analoginya: klien dapat membuat resi apa pun. ID dari klien berguna untuk pelacakan, tetapi tidak membuktikan identitas dan harus divalidasi panjang serta formatnya.

## Jam ponsel tidak dapat dijadikan patokan

Pengguna dapat mengubah jam ponsel. Hitung selisihnya dari ID yang sama:

- Klien: 10.00.47 WIB. Gateway: 03:00:17,4 UTC = 10.00.17,4 WIB.
- Selisih: +29,6 detik, sudah termasuk waktu perjalanan. Ulangi pada beberapa permintaan dan ambil median.
- Pakai waktu gateway untuk mengurutkan. Simpan waktu asli klien di kolom lain.

## Contoh dikerjakan

| Sumber | Catatan |
|---|---|
| Android | req-91, 10.02.05 (jam ponsel), gagal |
| Gateway | req-91, 03:01:35Z, 500, upstream 2.904 ms |
| Backend | req-91, 03:01:35Z, error, DB_TIMEOUT |

**Fakta:** permintaan sampai ke backend dan gagal setelah hampir tiga detik. **Dugaan:** basis data lambat atau koneksinya habis. **Belum diketahui:** apakah permintaan lain pada menit yang sama ikut gagal. **Keputusan:** tanyakan ke pemilik backend dengan ID dan waktu. Tim Android tidak perlu memeriksa jaringan untuk ID ini.

## Data yang tidak boleh ada

OWASP menyarankan agar data seperti access token, ID sesi, kata sandi, dan kunci enkripsi tidak dicatat langsung. [Android Developers](https://developer.android.com/privacy-and-security/risks/log-info-disclosure) memberi peringatan serupa untuk Logcat.

| Bentuk buruk | Bentuk berguna | Yang tetap dapat dijawab |
|---|---|---|
| `Authorization: Bearer abc…` | `auth_header=ada` | Apakah token dikirim? |
| `nim=12345678` | `user_ref=u_7f3a` (HMAC dengan kunci terpisah) | Apakah pengguna sama? |
| `GET /reset?token=…` | `GET /reset?token=[dihapus]` | Halaman mana? |
| Isi respons nilai | `jumlah_baris=8` | Apakah respons kosong? |

Hash biasa untuk NIM mudah ditebak karena kemungkinan nilainya sedikit. HMAC memakai kunci rahasia, sehingga penebakan memerlukan kunci itu.

Bila rahasia telanjur tercatat: batasi akses ke log, beri tahu pemilik, cabut rahasia, perbaiki kode, lalu tentukan nasib salinannya. Menghapus baris saja tidak membatalkan token yang sudah terbaca. Jangan pernah mencoba tokennya.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| Mencocokkan berdasarkan waktu saja | Banyak permintaan terjadi pada detik sama | Pakai request_id, lalu waktu sebagai pemeriksa | ID tidak diteruskan antar layanan |
| Menempelkan log mentah ke tiket | Token ikut tersebar | Samarkan dulu, simpan asli dengan akses terbatas | Token sudah tersebar |
| Menganggap semua error punya satu sebab | Timeout, 429, dan 500 berbeda pemilik | Kelompokkan per lapisan | Satu lapisan mendominasi |

## Tugas terpandu dan mandiri

**Terpandu:** pada set contoh, lacak req-c01 sampai req-c05 dan isi tabel tiga kolom: klien, gateway, backend. **Mandiri:**

- **[BT-B4 — Satu transaksi, tiga sumber log](/blue-team/lab/bt-b4)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Mengapa request ID dari klien tidak boleh dipakai sebagai bukti identitas?
2. Token muncul di log. Mengapa mencabut token lebih penting daripada menghapus log?
3. Bagaimana log tetap berguna setelah disamarkan?

**Jelaskan kembali dalam 90 detik:** jelaskan kepada tim Android mengapa keluhan mereka mungkin tidak berasal dari server, tanpa menyalahkan.

<details><summary>Kunci dan alasannya

1. Klien dapat mengirim nilai apa saja, termasuk ID orang lain. Identitas berasal dari autentikasi di server.
2. Token mungkin sudah terbaca atau tersalin. Pencabutan membuatnya tidak berguna di mana pun salinannya berada.
3. Simpan pertanyaan yang perlu dijawab: ada atau tidak, sama atau berbeda, jumlah, dan jenis. Nilainya sendiri jarang diperlukan.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: bagaimana satu ID menunjukkan lapisan yang gagal.

</details>

## Ringkasan keputusan

- Lacak satu ID dari luar ke dalam sebelum menyebut penyebab.
- Urutkan dengan jam server; koreksi jam perangkat.
- Cabut rahasia yang bocor, lalu perbaiki pencatatannya.

**Berikutnya:** [C1](../03-operasi-soc/c1-pengumpulan-dan-mutu-log.md).

## Bacaan beranotasi

- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html). Bagian data yang dikecualikan sangat relevan.
- [W3C Trace Context](https://www.w3.org/TR/trace-context/). Standar header untuk meneruskan ID jejak.
- [Android Developers, Log Info Disclosure](https://developer.android.com/privacy-and-security/risks/log-info-disclosure). Risiko dan mitigasi log pada aplikasi.
- [Android Developers, Logcat](https://developer.android.com/tools/logcat). Cara membaca log perangkat saat pengembangan.

Semua tautan di atas diakses 24 Desember 2026.
