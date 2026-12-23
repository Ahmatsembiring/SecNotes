---
description: "Perjalanan sebuah request sebelum sampai ke API: anatomi URL, origin, DNS, IP dan port, TCP/QUIC, TLS dan HTTPS, validasi sertifikat di browser dan Android, serta perbedaan HTTP/1.1, HTTP/2, dan HTTP/3."
related:
  - http-reference/security-headers/strict-transport-security.md
---

# Dari Domain ke Koneksi Aman

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menguraikan
> setiap bagian URL dan menentukan origin-nya, (2) menjelaskan peran DNS, IP, port, dan
> TCP/QUIC dalam membuka koneksi, (3) menjelaskan apa yang dijamin dan **tidak** dijamin
> oleh TLS/HTTPS, dan (4) membandingkan cara browser dan aplikasi Android memvalidasi
> koneksi aman.

> **Prasyarat:** [API, client, server, dan resource](01-api-client-server-dan-resource.md).

## Perjalanan sebelum request dikirim

Saat aplikasi Perpustakaan Nusantara memanggil
`https://api.perpustakaan.example/v1/books?q=laut`, request HTTP **belum** dapat dikirim
begitu saja. Client lebih dulu harus mengetahui alamat server, membuka saluran, dan
mengamankannya. Urutannya:

```mermaid
flowchart LR
  U["URL<br/>https://api.perpustakaan.example/v1/books"] --> P["1. Urai URL<br/>scheme, host, port, path"]
  P --> D["2. DNS<br/>nama → alamat IP"]
  D --> T["3. Koneksi transport<br/>TCP (HTTP/1.1, HTTP/2)<br/>atau QUIC (HTTP/3)"]
  T --> S["4. TLS handshake<br/>verifikasi sertifikat,<br/>sepakati kunci"]
  S --> H["5. Kirim HTTP request<br/>terenkripsi"]
```

Setiap tahap punya tujuan, pemilik tanggung jawab, dan cara gagal yang berbeda.
Memahaminya membantu Anda membedakan masalah **jaringan** dari masalah **aplikasi** —
dan mencegah anggapan keliru bahwa "HTTPS sudah menyelesaikan semuanya".

## Anatomi URL

URL (Uniform Resource Locator) adalah alamat resource. Sintaksnya didefinisikan oleh
RFC 3986. Mari urai contoh berikut:

```text
https://api.perpustakaan.example:443/v1/books?q=laut&page=2#hasil
└─┬─┘   └──────────┬───────────┘└┬┘└───┬───┘└──────┬─────┘└─┬──┘
scheme            host          port  path       query    fragment
```

| Bagian | Nilai contoh | Fungsi | Catatan keamanan |
|---|---|---|---|
| Scheme | `https` | Menentukan protokol dan port default (443). | `http` berarti tanpa enkripsi; data dapat dibaca dan diubah di jalan. |
| Host | `api.perpustakaan.example` | Nama server yang dituju; diterjemahkan oleh DNS. | Bagian dari origin dan dicocokkan dengan sertifikat TLS. |
| Port | `443` | Nomor "pintu" layanan di server. Bila tidak ditulis, memakai default scheme. | Layanan internal di port lain tidak boleh terekspos ke internet. |
| Path | `/v1/books` | Mengidentifikasi resource di server. | ID di path dikendalikan client; selalu periksa hak akses. |
| Query | `q=laut&page=2` | Parameter tambahan, umumnya filter, pencarian, paginasi. | Tercatat di log server, riwayat browser, dan dapat bocor melalui `Referer`. Jangan taruh token atau data sensitif. |
| Fragment | `hasil` | Penanda posisi di dalam halaman, diproses oleh client. | **Tidak dikirim ke server** dalam request HTTP. |

Ada juga bagian *userinfo* (`https://nama@host`) yang jarang dipakai. RFC 3986 menyatakan
format `user:password` di bagian ini sudah **deprecated** karena menaruh kata sandi di
URL adalah praktik yang tidak aman.

### Origin

**Origin** adalah kombinasi **scheme + host + port** (RFC 6454). Dua URL memiliki origin
yang sama hanya bila ketiganya identik.

| URL | Origin sama dengan `https://perpustakaan.example`? | Alasan |
|---|---|---|
| `https://perpustakaan.example/katalog` | Ya | Path tidak memengaruhi origin. |
| `http://perpustakaan.example` | Tidak | Scheme berbeda. |
| `https://api.perpustakaan.example` | Tidak | Host berbeda (subdomain dihitung berbeda). |
| `https://perpustakaan.example:8443` | Tidak | Port berbeda. |

Origin adalah dasar **Same-Origin Policy** di browser, yang menjadi alasan CORS ada.
Topik ini dibahas mendalam di [HTTP Reference — CORS](../../http-reference/cors-headers/INDEX.md).
Aplikasi Android native tidak menerapkan konsep origin untuk request HTTP-nya.

## Domain dan DNS

Komputer berkomunikasi memakai **alamat IP**, sedangkan manusia lebih mudah mengingat
nama. **DNS (Domain Name System)** menerjemahkan nama domain menjadi alamat IP.

```mermaid
sequenceDiagram
    participant C as Client (perangkat)
    participant R as Recursive resolver
    participant Root as Root server
    participant TLD as Server TLD
    participant Auth as Authoritative server
    C->>R: Berapa IP api.perpustakaan.example?
    R->>Root: Siapa yang mengelola TLD ini?
    Root-->>R: Rujukan ke server TLD
    R->>TLD: Siapa yang mengelola perpustakaan.example?
    TLD-->>R: Rujukan ke authoritative server
    R->>Auth: IP api.perpustakaan.example?
    Auth-->>R: A 192.0.2.10 (TTL 300 detik)
    R-->>C: 192.0.2.10 (disimpan di cache sesuai TTL)
```

Beberapa jenis record yang sering ditemui:

| Record | Isi | Contoh |
|---|---|---|
| `A` | Alamat IPv4 | `api.perpustakaan.example → 192.0.2.10` |
| `AAAA` | Alamat IPv6 | `api.perpustakaan.example → 2001:db8::10` |
| `CNAME` | Alias ke nama lain | `cdn.perpustakaan.example → penyedia-cdn.example` |
| `TXT` | Teks bebas, sering untuk verifikasi kepemilikan domain | Bukti kepemilikan untuk layanan email atau sertifikat |

Alamat `192.0.2.10` dan `2001:db8::10` di atas berasal dari blok alamat yang memang
dicadangkan untuk dokumentasi.

**Aspek keamanan DNS.** DNS klasik tidak dienkripsi, sehingga pihak di jaringan yang sama
dapat melihat — dan dalam kondisi tertentu memalsukan — jawabannya. Ada beberapa lapisan
perlindungan:

- **TLS dengan validasi sertifikat** adalah penyelamat utama: walaupun client diarahkan
  ke IP palsu, server palsu tidak dapat menunjukkan sertifikat sah untuk
  `api.perpustakaan.example`, sehingga koneksi ditolak.
- **DNS over HTTPS (RFC 8484)** dan **DNS over TLS (RFC 7858)** mengenkripsi pertanyaan
  DNS dari client ke resolver.
- **DNSSEC** (RFC 4033 dan seterusnya) menandatangani record secara kriptografis sehingga
  pemalsuan dapat dideteksi.

Dari sisi tim operasional, risiko yang paling sering terjadi justru konfigurasi:
record `CNAME` yang masih menunjuk ke layanan yang sudah tidak dipakai dapat membuat
subdomain diambil alih pihak lain. Ini terkait erat dengan pengelolaan inventaris API
([API9:2023](../07-owasp-api-security/API9-improper-inventory-management.md)).

## IP address dan port

Alamat IP menentukan **mesin** tujuan; **port** menentukan **layanan** di mesin tersebut.
HTTPS memakai port 443 secara default, HTTP memakai port 80. Satu server dapat
menjalankan banyak layanan di port berbeda — misalnya API publik di 443, panel
administrasi di 8443, database di 5432.

Prinsip keamanannya sederhana: **hanya port yang memang untuk publik yang boleh terbuka
ke internet.** Database, panel admin, endpoint metrik, dan layanan internal lain
seharusnya hanya dapat dijangkau dari jaringan internal. Layanan yang terekspos tanpa
sengaja adalah bentuk *security misconfiguration*
([API8:2023](../07-owasp-api-security/API8-security-misconfiguration.md)).

## TCP dan QUIC: saluran yang andal

Setelah IP diketahui, client membuka saluran transport.

- **TCP** (RFC 9293) menyediakan aliran byte yang andal dan berurutan. Sebelum data
  mengalir, kedua pihak melakukan *three-way handshake* (SYN, SYN-ACK, ACK). HTTP/1.1 dan
  HTTP/2 berjalan di atas TCP.
- **QUIC** (RFC 9000) berjalan di atas UDP dan sudah menyertakan enkripsi TLS 1.3 di
  dalam protokolnya. HTTP/3 berjalan di atas QUIC.

Untuk keperluan keamanan aplikasi, Anda tidak perlu menghafal detail paketnya. Yang
penting dipahami: transport menjamin **data sampai utuh dan berurutan**, bukan **data
itu aman** atau **pengirimnya berhak**.

## TLS dan HTTPS

**HTTPS** adalah HTTP yang dikirim melalui koneksi **TLS (Transport Layer Security)**.
Spesifikasi TLS 1.3 terbaru adalah RFC 9846 (Juli 2026), yang menggantikan RFC 8446.

### Apa yang dijamin TLS

| Jaminan | Arti | Tanpa jaminan ini |
|---|---|---|
| **Confidentiality** | Isi komunikasi terenkripsi; pihak di jaringan tidak dapat membacanya. | Token, kata sandi, dan data pribadi terbaca di Wi-Fi publik. |
| **Integrity** | Perubahan data di perjalanan terdeteksi. | Response dapat dimodifikasi, misalnya disisipi skrip. |
| **Server authentication** | Client yakin sedang berbicara dengan pemilik sah domain. | Client dapat tertipu server palsu. |

### Cara kerja ringkas TLS 1.3

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server api.perpustakaan.example
    C->>S: ClientHello (versi, cipher suite, key share, SNI = api.perpustakaan.example)
    S->>C: ServerHello (pilihan cipher, key share)
    S->>C: Certificate + CertificateVerify + Finished (terenkripsi)
    C->>C: Validasi sertifikat: rantai ke CA tepercaya, nama host cocok, masih berlaku
    C->>S: Finished
    Note over C,S: Kunci sesi disepakati — HTTP request dikirim terenkripsi
```

Langkah terpenting dari sudut pandang keamanan adalah **validasi sertifikat** oleh client:

1. **Rantai kepercayaan** — sertifikat server harus ditandatangani (langsung atau melalui
   perantara) oleh *Certificate Authority* yang ada di daftar tepercaya client.
2. **Kecocokan nama** — nama di sertifikat harus cocok dengan host yang dituju.
3. **Masa berlaku** — sertifikat belum kedaluwarsa dan sudah mulai berlaku.

Bila salah satu gagal, koneksi **harus** dibatalkan. Kode yang "mengabaikan error
sertifikat agar aplikasi jalan" menghapus seluruh manfaat TLS.

### Apa yang tidak dijamin TLS

- TLS **tidak mengautentikasi pengguna**. Ia membuktikan identitas server, bukan bahwa
  pemanggil adalah anggota yang sah (kecuali dipakai *mutual TLS*, yang jarang untuk
  aplikasi konsumen).
- TLS **tidak memeriksa otorisasi**. Request sah yang meminta data milik orang lain tetap
  terenkripsi dengan sempurna — dan tetap berbahaya.
- TLS **tidak melindungi data di ujung**. Setelah sampai di server atau perangkat, data
  dilindungi oleh mekanisme lain (enkripsi penyimpanan, kontrol akses).
- Metadata seperti alamat IP tujuan tetap terlihat, dan nama domain umumnya masih dapat
  diamati melalui SNI.

> **Analogi:** TLS seperti mobil lapis baja pengangkut dokumen. Isinya aman selama
> perjalanan dan pengirim yakin mobil sampai ke kantor yang benar. Tetapi mobil lapis
> baja tidak memeriksa apakah dokumen yang dikirim boleh diserahkan kepada pemohonnya —
> itu tugas petugas di kantor tujuan.

### HTTPS di browser

Browser menerapkan beberapa perlindungan tambahan:

- **Validasi sertifikat** dengan peringatan yang menghalangi pengguna.
- **Pemblokiran mixed content**: halaman HTTPS yang memuat skrip melalui HTTP akan diblokir.
- **HSTS** (`Strict-Transport-Security`): server dapat memerintahkan browser untuk
  selalu memakai HTTPS ke domainnya. Lihat
  [Strict-Transport-Security](../../http-reference/security-headers/strict-transport-security.md).

### HTTPS di aplikasi Android

Aplikasi Android mengatur kebijakan TLS melalui **Network Security Configuration**:

- **Cleartext (HTTP) dinonaktifkan secara default** untuk aplikasi yang menargetkan
  API level 28 (Android 9) ke atas.
- Aplikasi yang menargetkan API level 24 ke atas, secara default, hanya memercayai **CA
  sistem**, bukan CA yang dipasang pengguna.
- `<debug-overrides>` hanya berlaku ketika aplikasi dalam mode *debuggable*, sehingga
  konfigurasi khusus pengembangan tidak terbawa ke rilis.
- **Certificate pinning** dapat dikonfigurasi dengan `<pin-set>` berisi hash SPKI
  (SHA-256). Dokumentasi resmi menekankan untuk **selalu menyertakan pin cadangan** dan
  menetapkan atribut `expiration`, agar aplikasi tidak terkunci ketika kunci server
  berganti.
- Dukungan **Certificate Transparency** (`<certificateTransparency>`) tersedia mulai
  Android 16 (API 36) dan tidak aktif secara default di versi tersebut; dokumentasi
  menyebutkan menjadi aktif secara default mulai Android 17 (API 37).

Contoh konfigurasi defensif (nilai pin hanyalah placeholder):

```xml
<!-- res/xml/network_security_config.xml -->
<network-security-config>
    <!-- Tolak HTTP tanpa enkripsi untuk semua domain -->
    <base-config cleartextTrafficPermitted="false" />

    <domain-config>
        <domain includeSubdomains="true">api.perpustakaan.example</domain>
        <!-- Pinning opsional: wajib ada pin cadangan dan tanggal kedaluwarsa -->
        <pin-set expiration="2027-12-31">
            <pin digest="SHA-256">PIN_UTAMA_BASE64_PLACEHOLDER=</pin>
            <pin digest="SHA-256">PIN_CADANGAN_BASE64_PLACEHOLDER=</pin>
        </pin-set>
    </domain-config>
</network-security-config>
```

Pinning bukan kewajiban. Ia menambah perlindungan terhadap CA yang disalahgunakan,
tetapi juga menambah risiko operasional: pin yang salah kelola dapat membuat seluruh
pengguna tidak bisa terhubung. Putuskan bersama tim backend yang mengelola sertifikat.

## Versi HTTP: 1.1, 2, dan 3

Ketiga versi memakai **semantik yang sama** — method, status code, dan header
didefinisikan sekali di RFC 9110. Yang berbeda adalah cara pesan dikemas di jaringan.

| Aspek | HTTP/1.1 (RFC 9112) | HTTP/2 (RFC 9113) | HTTP/3 (RFC 9114) |
|---|---|---|---|
| Transport | TCP | TCP | QUIC (di atas UDP) |
| Format pesan | Teks per baris | Biner (frame) | Biner (frame) |
| Banyak request sekaligus | Satu per koneksi pada satu waktu | Multiplexing dalam satu koneksi | Multiplexing tanpa saling menghambat antar-stream |
| Kompresi header | Tidak ada | HPACK | QPACK |
| Enkripsi | Opsional (HTTPS bila memakai TLS) | Praktis selalu TLS di browser | Selalu (TLS 1.3 bagian dari QUIC) |

Contoh pesan di materi ini ditulis dalam format teks HTTP/1.1 karena paling mudah
dibaca. Alat pengembang di browser juga menampilkan HTTP/2 dan HTTP/3 dalam bentuk teks
serupa, walaupun di jaringan bentuknya biner.

**Catatan keamanan untuk arsitektur berlapis.** Bila sebuah proxy dan backend menafsirkan
batas pesan HTTP/1.1 secara berbeda — misalnya karena header `Content-Length` dan
`Transfer-Encoding` yang saling bertentangan — dapat terjadi penyelundupan request
(*request smuggling*). RFC 9112 memberi aturan tegas untuk kondisi ambigu ini.
Pencegahannya bersifat konfigurasi: pakai komponen yang mematuhi RFC, tolak pesan yang
ambigu, dan gunakan versi protokol yang konsisten antara proxy dan backend.

## Siapa bertanggung jawab

| Lapisan | Pemilik utama | Tanggung jawab |
|---|---|---|
| DNS | Tim infrastruktur | Record benar, tidak ada record menggantung, akses panel DNS dilindungi MFA |
| Sertifikat TLS | Tim infrastruktur / platform | Sertifikat valid, diperbarui otomatis, konfigurasi protokol modern |
| Kebijakan HTTPS di website | Tim web + backend | HSTS, tidak ada mixed content |
| Kebijakan HTTPS di Android | Tim Android | Network Security Configuration, tanpa kode yang menonaktifkan validasi sertifikat |
| Port dan layanan terekspos | Tim infrastruktur | Hanya port publik yang terbuka, layanan internal di jaringan privat |

## Pertimbangan keamanan

- Selalu gunakan HTTPS untuk API — termasuk endpoint yang "hanya mengembalikan data
  publik", karena integritas response tetap penting.
- Jangan pernah menonaktifkan validasi sertifikat, termasuk "sementara untuk testing"
  yang ikut terbawa ke rilis.
- Jangan menaruh token, kata sandi, atau data pribadi di query string.
- Kelola DNS dan sertifikat sebagai bagian dari inventaris aset; hapus record untuk
  layanan yang sudah dimatikan.

## Kesalahan pemahaman umum

- **"HTTPS berarti API aman."** HTTPS hanya melindungi perjalanan data; otorisasi tetap
  tanggung jawab aplikasi.
- **"Fragment `#...` ikut terkirim ke server."** Tidak; fragment hanya diproses client.
- **"Subdomain dianggap origin yang sama."** Tidak; `api.perpustakaan.example` dan
  `perpustakaan.example` adalah origin berbeda.
- **"Certificate pinning wajib untuk semua aplikasi."** Pinning adalah pilihan dengan
  trade-off operasional. Validasi sertifikat standar sudah wajib; pinning adalah lapisan
  tambahan.
- **"HTTP/2 lebih aman daripada HTTP/1.1."** Versi protokol memengaruhi efisiensi dan
  beberapa kelas masalah parsing, tetapi tidak mengubah kebutuhan autentikasi,
  otorisasi, dan validasi di aplikasi.

## Poin kunci

> **Poin kunci:** Sebelum request HTTP dikirim, client mengurai URL, menanyakan IP lewat
> DNS, membuka koneksi TCP/QUIC, lalu membangun TLS dengan memvalidasi sertifikat.
> TLS menjamin kerahasiaan, integritas, dan keaslian **server** — bukan identitas
> pengguna dan bukan hak aksesnya. Origin = scheme + host + port dan merupakan konsep
> browser. Android mengatur kebijakan TLS lewat Network Security Configuration.

## Pertanyaan evaluasi

1. Urai URL `https://perpustakaan.example:8443/v1/members/me?fields=name#profil` menjadi
   bagian-bagiannya. Bagian mana yang tidak dikirim ke server?
2. Mengapa pemalsuan jawaban DNS umumnya gagal ketika client memvalidasi sertifikat TLS
   dengan benar?
3. Sebutkan tiga jaminan TLS dan satu hal penting yang **tidak** dijamin TLS. Berikan
   contoh dari Perpustakaan Nusantara.
4. Apa risiko menaruh token akses di query string, padahal koneksinya sudah HTTPS?
5. Jelaskan mengapa certificate pinning dapat menimbulkan risiko operasional, dan dua
   langkah yang direkomendasikan dokumentasi Android untuk menguranginya.
6. Mengapa contoh pesan HTTP/1.1 tetap relevan walaupun browser modern memakai HTTP/2 atau
   HTTP/3?

## Referensi

- RFC 3986 — URI Generic Syntax: https://www.rfc-editor.org/rfc/rfc3986.html
- RFC 6454 — The Web Origin Concept: https://www.rfc-editor.org/rfc/rfc6454.html
- RFC 1034 — Domain Names: Concepts and Facilities: https://www.rfc-editor.org/rfc/rfc1034.html
- RFC 8484 — DNS Queries over HTTPS (DoH): https://www.rfc-editor.org/rfc/rfc8484.html
- RFC 7858 — DNS over TLS: https://www.rfc-editor.org/rfc/rfc7858.html
- RFC 4033 — DNS Security Introduction and Requirements: https://www.rfc-editor.org/rfc/rfc4033.html
- RFC 9293 — Transmission Control Protocol: https://www.rfc-editor.org/rfc/rfc9293.html
- RFC 9000 — QUIC: https://www.rfc-editor.org/rfc/rfc9000.html
- RFC 9846 — TLS 1.3 (menggantikan RFC 8446): https://www.rfc-editor.org/info/rfc9846
- RFC 9112 (HTTP/1.1), RFC 9113 (HTTP/2), RFC 9114 (HTTP/3): https://www.rfc-editor.org/rfc/rfc9112.html · https://www.rfc-editor.org/rfc/rfc9113.html · https://www.rfc-editor.org/rfc/rfc9114.html
- Android Developers — Network security configuration: https://developer.android.com/privacy-and-security/security-config
- OWASP Transport Layer Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html
- RFC 5737 — IPv4 Address Blocks Reserved for Documentation: https://www.rfc-editor.org/rfc/rfc5737.html

Terakhir diverifikasi: 2026-12-23.
