---
header: Access-Control-Allow-Origin
description: "Response header CORS yang menyatakan origin mana yang boleh membaca response melalui JavaScript di browser: satu origin spesifik, atau `*` untuk semua origin pada request tanpa kredensial."
kinds: [cors, response]
example: "Access-Control-Allow-Origin: https://perpustakaan.example"
relevance:
  web: tinggi
  android: tidak relevan
  webview: tinggi
lifecycle: standard
spec:
  - label: "Fetch Standard — Access-Control-Allow-Origin"
    url: "https://fetch.spec.whatwg.org/#http-access-control-allow-origin"
  - label: "MDN: Access-Control-Allow-Origin"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Allow-Origin"
  - label: "MDN: Cross-Origin Resource Sharing (CORS)"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS"
related:
  - http-reference/request-headers/origin.md
  - http-reference/caching-headers/vary.md
---

# Access-Control-Allow-Origin

| Atribut | Nilai |
|---|---|
| Nama header | `Access-Control-Allow-Origin` (ACAO) |
| Jenis | CORS — response header (response preflight dan response sebenarnya) |
| Pengirim | Server API, middleware CORS, API gateway |
| Pemroses | Browser dan WebView |
| Status | Standar aktif (Fetch Standard) |

## Definisi

ACAO menyatakan apakah response **boleh dibagikan** kepada kode dari origin pemanggil. Nilainya
berupa satu origin, `*`, atau `null`.

## Fungsi utama

Membuka akses **baca** lintas origin secara terkendali: halaman di `https://perpustakaan.example`
boleh membaca response dari `https://api.perpustakaan.example`.

## Mengapa header ini ada

Same-Origin Policy melarang JavaScript membaca response dari origin lain. Arsitektur modern
(frontend dan API di origin berbeda) membutuhkan cara bagi server untuk **mengizinkan** origin tertentu.

## Sintaks

```text
Access-Control-Allow-Origin: *
Access-Control-Allow-Origin: <origin>
Access-Control-Allow-Origin: null
```

## Contoh nilai yang valid

```http
Access-Control-Allow-Origin: https://perpustakaan.example
Access-Control-Allow-Origin: *
```

## Penjelasan setiap nilai

| Nilai | Arti | Catatan |
|---|---|---|
| `<origin>` | Hanya origin ini yang boleh membaca | Satu origin saja; daftar dipisah koma **tidak valid** |
| `*` | Semua origin boleh membaca | Tidak berlaku untuk request berkredensial |
| `null` | Origin opaque | **Hindari**: banyak konteks menghasilkan origin `null` |

## Mekanisme internal

Setelah menerima response lintas origin, browser membandingkan ACAO dengan origin pemanggil. Bila
tidak cocok (atau header tidak ada), JavaScript **tidak dapat membaca** response dan menerima error
jaringan tanpa detail; detail pelanggaran hanya tampil di konsol pengembang. Pada request
berkredensial, MDN menegaskan server **tidak boleh** memakai `*` dan harus menyebut origin eksplisit;
bila tidak, browser memblokir akses ke response.

## Hubungan dengan header lain

- **`Origin`** — nilai yang dibandingkan.
- **`Access-Control-Allow-Credentials`** — mengizinkan pembacaan response untuk request berkredensial.
- **`Vary: Origin`** — wajib dipertimbangkan bila ACAO dipilih dinamis per origin.

## Relevansi keamanan

ACAO yang terlalu longgar membuat situs mana pun dapat **membaca data pengguna** dari API yang
memakai cookie — terutama bila server memantulkan `Origin` apa pun bersama
`Access-Control-Allow-Credentials: true`.

## Konsekuensi salah konfigurasi

- Memantulkan `Origin` tanpa allowlist → setiap situs dapat membaca response berkredensial.
- Mengizinkan `null` → dokumen ber-origin opaque yang dikendalikan pihak lain ikut diizinkan.
- Pencocokan longgar (awalan/akhiran/regex tanpa jangkar) → domain mirip ikut diizinkan.
- Tidak mengirim `Vary: Origin` → cache menyajikan ACAO untuk origin yang salah.

## Rekomendasi konfigurasi defensif

- Allowlist origin lengkap (skema + host + port), dibandingkan persis.
- Gunakan `*` hanya untuk data yang benar-benar publik dan tanpa kredensial.
- Kirim `Vary: Origin` bila nilai dipilih dinamis.
- Jangan aktifkan CORS untuk API yang tidak pernah dipanggil dari browser lintas origin.

## Relevansi untuk website

Tinggi — menentukan apakah frontend dapat memakai API lintas origin dan apakah situs lain dapat membaca data.

## Relevansi untuk Android native

Tidak relevan: HTTP library tidak menerapkan Same-Origin Policy maupun CORS. ACAO **tidak**
membatasi siapa yang dapat memanggil API dari luar browser.

## Relevansi untuk WebView

Tinggi: JavaScript di halaman WebView tunduk pada CORS seperti di browser. Konten lokal yang dimuat
dari `file:` memiliki origin `null`; Android menganjurkan `WebViewAssetLoader` agar konten lokal memiliki
origin HTTPS yang dapat dimasukkan ke allowlist secara spesifik.

## Referensi resmi

- Fetch Standard — Access-Control-Allow-Origin: https://fetch.spec.whatwg.org/#http-access-control-allow-origin
- MDN Web Docs — CORS: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS
- MDN Web Docs — Access-Control-Allow-Origin: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Allow-Origin
- OWASP REST Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html

Terakhir diverifikasi: 2026-12-23.
