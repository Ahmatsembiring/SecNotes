---
header: Strict-Transport-Security
description: "Response header (HSTS) yang meminta browser selalu menghubungi host hanya melalui HTTPS selama periode tertentu, sehingga upaya menurunkan koneksi ke HTTP dan pengabaian error sertifikat dapat dicegah."
kinds: [security, response]
example: "Strict-Transport-Security: max-age=31536000; includeSubDomains"
relevance:
  web: tinggi
  android: tidak relevan
  webview: sedang
lifecycle: standard
spec:
  - label: "RFC 6797 — HTTP Strict Transport Security (HSTS)"
    url: "https://www.rfc-editor.org/rfc/rfc6797.html"
  - label: "HSTS Preload List Submission"
    url: "https://hstspreload.org/"
  - label: "Android: Network security configuration"
    url: "https://developer.android.com/privacy-and-security/security-config"
  - label: "MDN: Strict-Transport-Security"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security"
---

# Strict-Transport-Security

| Atribut | Nilai |
|---|---|
| Nama header | `Strict-Transport-Security` (HSTS) |
| Jenis | Security header — response |
| Pengirim | Server, reverse proxy, CDN — **melalui HTTPS** |
| Pemroses | Browser (dan WebView sesuai kemampuan mesinnya) |
| Status | Standar aktif (RFC 6797, November 2012) |

## Definisi

RFC 6797 mendefinisikan HSTS: kebijakan yang dinyatakan host agar user agent **hanya** berinteraksi
dengannya melalui koneksi aman (HTTPS) selama periode tertentu.

## Fungsi utama

- Mengubah setiap upaya `http://` ke host tersebut menjadi `https://` **di dalam browser**, sebelum
  request dikirim.
- Membuat error sertifikat pada host tersebut **tidak dapat diabaikan** pengguna.

## Mengapa header ini ada

Pengguna sering mengetik alamat tanpa `https://` atau mengikuti tautan HTTP lama. Request HTTP
pertama itu dapat disadap atau dialihkan oleh pihak di jaringan yang sama. HSTS menghilangkan
request HTTP tersebut setelah browser "mengingat" kebijakan.

## Sintaks

```text
Strict-Transport-Security: max-age=<detik>[; includeSubDomains][; preload]
```

## Contoh nilai yang valid

```http
Strict-Transport-Security: max-age=31536000; includeSubDomains
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
```

## Penjelasan setiap nilai

| Direktif | Arti |
|---|---|
| `max-age=<detik>` | Lama browser mengingat bahwa host hanya boleh diakses lewat HTTPS |
| `includeSubDomains` | Kebijakan juga berlaku untuk semua subdomain |
| `preload` | Permintaan agar domain dimasukkan ke daftar *preload* browser — **bukan** bagian RFC 6797 |
| `max-age=0` | Menghapus kebijakan HSTS untuk host tersebut |

## Mekanisme internal

1. Browser menerima header melalui **HTTPS** — MDN mencatat browser **mengabaikan** header ini bila
   dikirim melalui HTTP biasa.
2. Host dicatat sebagai *Known HSTS Host* sampai `max-age` habis.
3. Request berikutnya ke `http://` diubah menjadi `https://` sebelum dikirim.
4. Bila terjadi error pada koneksi aman ke host tersebut, RFC 6797 meminta user agent memutus koneksi
   tanpa memberi pilihan melanjutkan.

**Masalah kunjungan pertama**: sebelum browser pernah menerima header, request HTTP pertama tetap
rentan. Daftar *preload* menutup celah ini dengan memasukkan domain ke daftar bawaan browser.

## Hubungan dengan header lain

- **`Location`** — redirect HTTP→HTTPS tetap diperlukan untuk kunjungan pertama.
- **`Content-Security-Policy: upgrade-insecure-requests`** — menaikkan sub-resource HTTP ke HTTPS di
  halaman; berbeda cakupan dengan HSTS.

## Relevansi keamanan

Melindungi kerahasiaan dan integritas lalu lintas dari penurunan protokol dan penyadapan,
termasuk cookie sesi yang mungkin terkirim pada request HTTP.

## Konsekuensi salah konfigurasi

- `includeSubDomains` diaktifkan padahal ada subdomain yang belum mendukung HTTPS → subdomain itu
  tidak dapat diakses browser selama `max-age`.
- Mengirim `preload` tanpa kesiapan → hstspreload.org memperingatkan bahwa keluar dari daftar preload
  sulit dan lama; situs tersebut menyarankan **tidak** menyertakan `preload` secara bawaan.

## Rekomendasi konfigurasi defensif

- Pastikan seluruh host dan subdomain mendukung HTTPS, lalu mulai dengan `max-age` kecil dan naikkan
  bertahap ke satu tahun atau lebih.
- Syarat daftar preload menurut hstspreload.org: sertifikat valid, redirect HTTP→HTTPS pada host yang
  sama, semua subdomain melalui HTTPS, dan header pada domain dasar dengan `max-age` minimal
  31536000, `includeSubDomains`, serta `preload` — dan syarat ini harus dipenuhi terus-menerus.

## Relevansi untuk website

Tinggi — pertahanan transport utama di browser.

## Relevansi untuk Android native

Tidak diproses oleh HTTP library aplikasi. Perlindungan setara untuk aplikasi native adalah
**Network Security Configuration**: sejak Android 9 (API 28), lalu lintas cleartext dinonaktifkan
secara bawaan (`cleartextTrafficPermitted="false"`). Pastikan aplikasi tidak mengaktifkannya kembali
tanpa alasan kuat.

## Relevansi untuk WebView

WebView memakai mesin berbasis Chromium, tetapi dokumentasi Android yang diverifikasi tidak membahas
perilaku HSTS di WebView. Jangan mengandalkannya: muat URL `https://` secara eksplisit dan tolak
navigasi ke `http://` di `shouldOverrideUrlLoading` bila tidak diperlukan.

## Referensi resmi

- RFC 6797 — HTTP Strict Transport Security: https://www.rfc-editor.org/rfc/rfc6797.html
- HSTS Preload List Submission: https://hstspreload.org/
- Android Developers — Network security configuration: https://developer.android.com/privacy-and-security/security-config
- MDN Web Docs — Strict-Transport-Security: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security

Terakhir diverifikasi: 2026-12-23.
