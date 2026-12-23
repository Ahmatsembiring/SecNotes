---
header: Permissions-Policy
description: "Response header yang mengatur fitur browser mana (kamera, mikrofon, geolokasi, dan lainnya) yang boleh dipakai dokumen dan frame di dalamnya. Spesifikasinya masih Working Draft dan dukungan browser belum merata."
kinds: [security, response]
example: "Permissions-Policy: camera=(), microphone=(), geolocation=()"
relevance:
  web: sedang
  android: tidak relevan
  webview: sedang
lifecycle: experimental
spec:
  - label: "W3C Permissions Policy (Working Draft)"
    url: "https://www.w3.org/TR/permissions-policy-1/"
  - label: "MDN: Permissions-Policy"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy"
  - label: "Android: WebChromeClient (permintaan izin dari halaman)"
    url: "https://developer.android.com/reference/android/webkit/WebChromeClient"
---

# Permissions-Policy

| Atribut | Nilai |
|---|---|
| Nama header | `Permissions-Policy` (pengganti header lama `Feature-Policy`) |
| Jenis | Security header — response |
| Pengirim | Server aplikasi web |
| Pemroses | Browser yang mendukung |
| Status | Eksperimental — W3C Working Draft (22 Desember 2026); MDN menandainya *Limited availability* dan *Experimental* |

## Definisi

`Permissions-Policy` memungkinkan situs **mengizinkan atau menolak** pemakaian fitur browser
tertentu oleh dokumen itu sendiri dan oleh frame yang disematkannya.

## Fungsi utama

Menerapkan prinsip *least privilege* pada fitur sensitif: bila situs katalog tidak pernah memakai
kamera, fitur kamera dimatikan untuk seluruh halaman dan iframe pihak ketiga.

## Mengapa header ini ada

Skrip atau iframe pihak ketiga dapat meminta akses fitur sensitif. Kebijakan ini membatasi apa yang
bahkan dapat diminta.

## Sintaks

```text
Permissions-Policy: <fitur>=<allowlist>, <fitur>=<allowlist>
```

`<allowlist>` berupa daftar dalam tanda kurung: `()`, `(self)`, `(self "https://mitra.example")`, atau `*`.

## Contoh nilai yang valid

```http
Permissions-Policy: camera=(), microphone=(), geolocation=()
Permissions-Policy: geolocation=(self), fullscreen=(self "https://video.perpustakaan.example")
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `camera=()` | Fitur dimatikan di konteks tingkat atas dan semua frame |
| `geolocation=(self)` | Hanya origin dokumen sendiri yang boleh memakai |
| `(self "https://...")` | Origin sendiri dan origin yang disebut |
| `*` | Semua origin |

## Mekanisme internal

Browser menyimpan kebijakan untuk dokumen dan menurunkannya ke frame. Saat kode meminta fitur yang
tidak diizinkan, permintaan ditolak tanpa menampilkan dialog izin.

## Hubungan dengan header lain

- **Atribut `allow` pada `<iframe>`** — memberi izin per frame dalam batas kebijakan induk.
- **`Content-Security-Policy`** — mengatur sumber konten, bukan fitur perangkat.

## Relevansi keamanan

Mengurangi dampak skrip pihak ketiga atau konten sisipan yang mencoba mengakses fitur sensitif.

## Konsekuensi salah konfigurasi

Kebijakan terlalu ketat mematikan fitur yang dibutuhkan (misalnya pemindai kode buku memakai kamera);
kebijakan `*` meniadakan manfaatnya. Karena dukungan belum merata, jangan menjadikannya satu-satunya
kontrol.

## Rekomendasi konfigurasi defensif

Matikan fitur yang tidak dipakai (`camera=()`, `microphone=()`, `geolocation=()`, dan lainnya);
izinkan hanya origin yang membutuhkan. Periksa tabel kompatibilitas MDN sebelum mengandalkannya.

## Relevansi untuk website

Sedang — bermanfaat untuk situs yang menyematkan konten pihak ketiga.

## Relevansi untuk Android native

Tidak relevan; izin aplikasi native diatur sistem izin Android.

## Relevansi untuk WebView

Halaman di WebView yang meminta fitur seperti kamera atau geolokasi diteruskan ke aplikasi melalui
callback `WebChromeClient`: `onPermissionRequest` (API 21) — bila tidak di-override, izin **ditolak** — dan
`onGeolocationPermissionsShowPrompt` (API 5), yang menurut dokumentasi otomatis menolak permintaan dari
origin tidak aman. Aplikasi bertanggung jawab memberi izin hanya untuk origin tepercaya.

## Referensi resmi

- W3C Permissions Policy: https://www.w3.org/TR/permissions-policy-1/
- MDN Web Docs — Permissions-Policy: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy
- Android Developers — WebChromeClient: https://developer.android.com/reference/android/webkit/WebChromeClient

Terakhir diverifikasi: 2026-12-23.
