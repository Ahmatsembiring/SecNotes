---
header: Sec-Fetch-Dest
description: "Fetch Metadata request header yang menyatakan tujuan pemakaian response di browser, misalnya `document`, `image`, `script`, atau `empty` untuk fetch/XHR. Server dapat menolak pemuatan yang tidak sesuai, seperti JSON yang dimuat sebagai skrip."
kinds: [request, fetch-metadata]
example: "Sec-Fetch-Dest: empty"
relevance:
  web: tinggi
  android: tidak relevan
  webview: sedang
lifecycle: standard
spec:
  - label: "W3C Fetch Metadata Request Headers (Working Draft)"
    url: "https://www.w3.org/TR/fetch-metadata/"
  - label: "MDN: Sec-Fetch-Dest"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Sec-Fetch-Dest"
---

# Sec-Fetch-Dest

| Atribut | Nilai |
|---|---|
| Nama header | `Sec-Fetch-Dest` |
| Jenis | Request header — Fetch Metadata |
| Pengirim | Browser (otomatis; tidak dapat diatur JavaScript) |
| Pemroses | Server atau middleware kebijakan isolasi resource |
| Status | W3C Working Draft (21 September 2026) |

## Definisi

`Sec-Fetch-Dest` menyatakan **ke mana** response akan dipakai: sebagai dokumen, gambar, skrip,
stylesheet, font, atau sebagai data untuk JavaScript (`empty`).

## Fungsi utama

Memungkinkan server memastikan resource dipakai sesuai maksudnya — misalnya endpoint JSON hanya
dipanggil melalui `fetch()`.

## Mengapa header ini ada

Browser dapat memuat URL apa pun melalui elemen `<script>`, `<img>`, atau `<iframe>` dari situs
lain. Mengetahui tujuan pemakaian membantu server menolak pemuatan yang tidak semestinya.

## Sintaks

```text
Sec-Fetch-Dest: <tujuan>
```

## Contoh nilai yang valid

```http
Sec-Fetch-Dest: empty
Sec-Fetch-Dest: document
Sec-Fetch-Dest: image
```

## Penjelasan setiap nilai

MDN mendaftar 25 nilai: `audio`, `audioworklet`, `document`, `embed`, `empty`, `fencedframe`,
`font`, `frame`, `iframe`, `image`, `json`, `manifest`, `object`, `paintworklet`, `report`,
`script`, `serviceworker`, `sharedworker`, `style`, `text`, `track`, `video`, `webidentity`,
`worker`, dan `xslt`. Yang paling sering ditemui:

| Nilai | Arti |
|---|---|
| `empty` | Request dari `fetch()` atau `XMLHttpRequest` |
| `document` | Navigasi dokumen tingkat atas |
| `iframe` / `frame` | Dokumen di dalam frame |
| `script` | Dimuat sebagai skrip |
| `image` / `style` / `font` | Dimuat sebagai gambar, stylesheet, atau font |

Server sebaiknya mengabaikan header ini bila nilainya tidak dikenal.

## Mekanisme internal

Browser menetapkan tujuan berdasarkan elemen atau API pemicu, lalu menambahkan header ke request.

## Hubungan dengan header lain

- **`Sec-Fetch-Site`**, **`Sec-Fetch-Mode`** — dikombinasikan dalam kebijakan isolasi resource.
- **`X-Content-Type-Options: nosniff`** — mencegah browser memakai response sebagai skrip atau
  stylesheet bila tipe MIME-nya tidak sesuai.
- **`Cross-Origin-Resource-Policy`** — mencegah resource dimuat lintas origin/situs dalam mode `no-cors`.

## Relevansi keamanan

Endpoint JSON yang berisi data pengguna dapat menolak request `cross-site` dengan tujuan
`script`, `image`, atau `iframe`, sehingga data tidak dapat "ditarik" melalui elemen HTML di situs lain.

## Konsekuensi salah konfigurasi

Memblokir tujuan yang sah (misalnya gambar publik yang memang disematkan situs mitra).

## Rekomendasi konfigurasi defensif

Untuk endpoint API: terima `empty` (dan header yang tidak ada untuk client non-browser), tolak
tujuan lain bila `Sec-Fetch-Site` bernilai `cross-site`.

## Relevansi untuk website

Tinggi untuk melindungi endpoint data dari penyalahgunaan lintas situs.

## Relevansi untuk Android native

Tidak dikirim oleh HTTP library aplikasi native.

## Relevansi untuk WebView

Lihat catatan pada [Sec-Fetch-Site](sec-fetch-site.md): jangan bergantung pada kehadirannya.

## Referensi resmi

- W3C Fetch Metadata Request Headers: https://www.w3.org/TR/fetch-metadata/
- MDN Web Docs — Sec-Fetch-Dest: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Sec-Fetch-Dest

Terakhir diverifikasi: 2026-12-23.
