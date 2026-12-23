---
header: Accept-Language
description: "Request header berisi bahasa alami yang disukai pengguna dalam bentuk language tag (BCP 47) beserta bobot `q`, dipakai server untuk memilih bahasa representation."
kinds: [request]
example: "Accept-Language: id-ID, id;q=0.9, en;q=0.8"
relevance:
  web: rendah
  android: rendah
  webview: rendah
lifecycle: standard
spec:
  - label: "RFC 9110 §12.5.4 — Accept-Language"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-12.5.4"
  - label: "RFC 5646 (BCP 47) — Tags for Identifying Languages"
    url: "https://www.rfc-editor.org/rfc/rfc5646.html"
  - label: "MDN: Accept-Language"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Accept-Language"
---

# Accept-Language

| Atribut | Nilai |
|---|---|
| Nama header | `Accept-Language` |
| Jenis | Request header (negosiasi konten) |
| Pengirim | Browser/WebView (dari pengaturan bahasa), aplikasi native bila ditetapkan |
| Pemroses | Server asal, framework internasionalisasi (i18n) |
| Status | Standar aktif (RFC 9110) |

## Definisi

RFC 9110 §12.5.4: `Accept-Language` dipakai user agent untuk menyatakan **bahasa alami** yang
disukai dalam response.

## Fungsi utama

Memilih bahasa pesan, label, atau konten — misalnya pesan error API dalam Bahasa Indonesia
untuk pengguna berbahasa Indonesia.

## Mengapa header ini ada

Pengguna sebuah layanan berbicara bahasa berbeda. Header ini memungkinkan server memilih
bahasa tanpa pengguna harus memilih secara manual di setiap kunjungan.

## Sintaks

```text
Accept-Language: <language-range>[;q=<bobot>], ...
```

`<language-range>` adalah language tag BCP 47 (misalnya `id`, `id-ID`, `en-US`) atau `*`.

## Contoh nilai yang valid

```http
Accept-Language: id-ID, id;q=0.9, en;q=0.8
Accept-Language: en
Accept-Language: *
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `id-ID` | Bahasa Indonesia, varian Indonesia (preferensi tertinggi, `q=1`) |
| `id;q=0.9` | Bahasa Indonesia tanpa varian wilayah |
| `en;q=0.8` | Bahasa Inggris sebagai alternatif |
| `*` | Bahasa apa pun |

## Mekanisme internal

Server mencocokkan daftar bahasa client dengan bahasa yang tersedia (aturan pencocokan
language tag dijelaskan di RFC 4647), memilih yang paling sesuai, dan sebaiknya menyertakan
`Vary: Accept-Language` bila response berbeda per bahasa.

## Hubungan dengan header lain

- **`Content-Language`** (response) — bahasa yang benar-benar dipakai representation.
- **`Vary`** — agar cache menyimpan versi per bahasa.
- **CORS** — termasuk *CORS-safelisted request-header* selama nilainya memenuhi batasan
  Fetch Standard.

## Relevansi keamanan

Nilainya dikendalikan client. Risiko muncul bila aplikasi memakai nilai ini **langsung**
untuk membentuk path berkas terjemahan (misalnya memuat `i18n/<nilai>.json`): nilai yang tidak
divalidasi dapat mengarah ke berkas di luar folder yang dimaksud. Kombinasi `Accept-Language`
dengan header lain juga menambah informasi untuk *fingerprinting* pengguna.

## Konsekuensi salah konfigurasi

- Pembacaan berkas yang tidak diharapkan bila nilai header dipakai sebagai path.
- Cache menyajikan bahasa yang salah karena `Vary: Accept-Language` tidak ada.

## Rekomendasi konfigurasi defensif

- Cocokkan dengan **allowlist** bahasa yang didukung; abaikan nilai lain dan pakai bahasa bawaan.
- Batasi panjang nilai yang diproses.
- Sertakan `Vary: Accept-Language` bila response bergantung pada bahasa.

## Relevansi untuk website

Browser mengirim nilai dari pengaturan bahasa pengguna. Bila situs menyediakan pilihan bahasa
eksplisit, pilihan itu biasanya lebih diutamakan daripada header.

## Relevansi untuk Android native

Aplikasi mengirim header ini hanya bila kode aplikasi atau library menambahkannya, biasanya
berdasarkan bahasa perangkat atau pilihan di aplikasi.

## Relevansi untuk WebView

Mesin WebView menetapkan nilainya berdasarkan konfigurasi bahasa; dampak keamanannya rendah.

## Referensi resmi

- RFC 9110 §12.5.4 — Accept-Language: https://www.rfc-editor.org/rfc/rfc9110.html#section-12.5.4
- RFC 5646 (BCP 47) — Tags for Identifying Languages: https://www.rfc-editor.org/rfc/rfc5646.html
- RFC 4647 — Matching of Language Tags: https://www.rfc-editor.org/rfc/rfc4647.html
- MDN Web Docs — Accept-Language: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Accept-Language

Terakhir diverifikasi: 2026-12-23.
