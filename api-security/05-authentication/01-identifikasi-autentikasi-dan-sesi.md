---
description: "Membedakan identifikasi, autentikasi, otorisasi, dan audit; siapa yang diautentikasi (pengguna, aplikasi, layanan, perangkat); proses login yang aman; siklus hidup sesi; serta perbedaan identitas di browser, aplikasi Android native, dan WebView."
related:
  - http-reference/status-codes/401-unauthorized.md
  - http-reference/request-headers/cookie.md
---

# Identifikasi, Autentikasi, dan Sesi

Hampir setiap kerentanan akses berawal dari kebingungan sederhana: sistem **mengira** sudah
tahu siapa pemanggilnya, atau **mengira** bahwa tahu siapa pemanggilnya sama dengan tahu apa yang
boleh ia lakukan. Artikel ini memisahkan konsep-konsep tersebut, lalu membahas bagaimana status
login dipertahankan di atas HTTP yang stateless.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) membedakan
> identifikasi, autentikasi, otorisasi, dan audit, (2) menyebutkan entitas yang perlu
> diautentikasi dalam sistem API beserta mekanisme yang cocok, (3) menjelaskan langkah login yang
> aman, (4) menjelaskan siklus hidup sesi dari pembuatan hingga pengakhiran, dan (5) membandingkan
> cara identitas dikelola di browser, aplikasi Android native, dan WebView.

> **Prasyarat:** [Siklus request–response dan state](../01-fundamentals/04-siklus-request-response-dan-state.md),
> [Anatomi HTTP request](../03-http-request/01-anatomi-http-request.md), dan status code
> [401 Unauthorized](../../http-reference/status-codes/401-unauthorized.md).

## Empat pertanyaan yang berbeda

| Konsep | Pertanyaan | Contoh di Perpustakaan Nusantara | Sinyal HTTP yang lazim |
|---|---|---|---|
| **Identification** (identifikasi) | "Anda mengaku siapa?" | Anggota mengetik nomor anggota `M-77` | — (belum ada keputusan) |
| **Authentication** (autentikasi) | "Buktikan." | Anggota memakai passkey atau kata sandi yang benar | `401` bila bukti tidak ada atau tidak valid |
| **Authorization** (otorisasi) | "Bolehkah Anda melakukan ini terhadap objek ini?" | `M-77` hanya boleh membaca pinjaman miliknya sendiri | `403` (atau `404`) bila tidak boleh |
| **Accountability** (audit) | "Siapa melakukan apa, kapan?" | Log: `M-77` memperpanjang pinjaman `L-2041` pukul 10.02 | — (tidak tampak bagi client) |

> **Analogi:** Check-in hotel. Menyebut nama di resepsionis adalah **identifikasi**. Menunjukkan
> KTP yang cocok adalah **autentikasi**. Kartu kamar yang hanya membuka kamar 512 adalah
> **otorisasi**. Catatan elektronik setiap kali pintu dibuka adalah **audit**. Hotel yang hanya
> memeriksa KTP di lobi, lalu membiarkan tamu membuka kamar mana pun, sudah melakukan autentikasi
> dengan benar — tetapi gagal total dalam otorisasi.

```mermaid
flowchart LR
  R["Request masuk"] --> I["Ekstrak kredensial<br/>(cookie, header Authorization)"]
  I --> A{"Autentikasi:<br/>kredensial valid?"}
  A -->|Tidak| E401["401 + WWW-Authenticate"]
  A -->|Ya| P["Identitas terverifikasi<br/>(principal)"]
  P --> Z{"Otorisasi:<br/>boleh aksi ini pada objek ini?"}
  Z -->|Tidak| E403["403 atau 404"]
  Z -->|Ya| H["Handler menjalankan aksi"]
  H --> L["Audit log"]
  E401 --> L
  E403 --> L
```

Diagram ini menunjukkan dua hal penting. Pertama, autentikasi dan otorisasi adalah **dua langkah
terpisah** yang dijalankan pada **setiap** request. Kedua, kegagalan pun dicatat — log kegagalan
autentikasi dan otorisasi adalah bahan utama deteksi penyalahgunaan (lihat
[Logging dan monitoring API](../11-logging-monitoring/01-logging-dan-monitoring-api.md)).

## Siapa yang diautentikasi?

Dalam sistem API, "pemanggil" tidak selalu manusia.

| Entitas | Contoh | Mekanisme yang lazim | Catatan |
|---|---|---|---|
| Pengguna akhir | Anggota, pustakawan | Passkey, kata sandi + MFA, login federasi (OpenID Connect) | Menghasilkan sesi atau token atas nama pengguna |
| Aplikasi client | Aplikasi Android, website | Identitas client OAuth (`client_id`), Origin (khusus browser) | Aplikasi yang berjalan di perangkat pengguna adalah **public client** |
| Layanan (*service-to-service*) | Layanan katalog memanggil layanan stok | Client credentials OAuth, mutual TLS | Rahasia disimpan di server, bukan di perangkat pengguna |
| Perangkat | Ponsel yang terdaftar untuk DompetKu | Kunci di Android Keystore, sinyal Play Integrity | Sinyal tambahan, bukan pengganti autentikasi pengguna |

RFC 6749 membedakan **confidential client** — mampu menjaga rahasia, misalnya backend di server —
dari **public client**, yaitu client yang berjalan di perangkat pengguna seperti aplikasi native atau
aplikasi berbasis browser. Konsekuensinya penting: **rahasia apa pun yang ditanam di APK dapat
diekstrak**. Panduan keamanan Android menegaskan agar kata sandi pengguna tidak disimpan di perangkat
dan API key tidak pernah di-commit ke repositori kode sumber. Server tidak boleh mempercayai sebuah
request hanya karena request itu tampak berasal dari "aplikasi resmi".

## Faktor autentikasi

| Kategori | Contoh | Kelemahan umum |
|---|---|---|
| Sesuatu yang **diketahui** | Kata sandi, PIN | Dapat ditebak, dipakai ulang di situs lain, atau dicuri melalui phishing |
| Sesuatu yang **dimiliki** | Ponsel terdaftar, kunci keamanan, passkey | Dapat hilang; harus ada prosedur pemulihan yang aman |
| Sesuatu yang **melekat** | Sidik jari, wajah | Diverifikasi lokal di perangkat; tidak dapat "diganti" bila bocor |

**Passkey** menggabungkan kepemilikan (kunci privat di perangkat atau pengelola kredensial) dengan
verifikasi lokal (biometrik atau kunci layar). Di Android, **Credential Manager** menyediakan satu API
untuk passkey, kata sandi tersimpan, dan login federasi seperti Sign in with Google, dan ditujukan
menggantikan API autentikasi Android lama. Kombinasi beberapa kategori faktor dibahas di
[Siklus token, MFA, dan identitas perangkat](05-siklus-token-mfa-dan-identitas-perangkat.md).

## Proses login yang aman

```mermaid
sequenceDiagram
  participant U as Pengguna
  participant C as Client (web/Android)
  participant S as API Perpustakaan
  U->>C: Memasukkan bukti identitas
  C->>S: Kirim bukti melalui TLS
  S->>S: Batasi laju percobaan per akun dan per sumber
  S->>S: Verifikasi bukti (hash kata sandi / tanda tangan passkey)
  alt Gagal
    S-->>C: Pesan generik yang sama untuk semua penyebab
  else Berhasil
    S->>S: Buat sesi atau token BARU
    S-->>C: Session ID (cookie) atau token (body, no-store)
  end
  S->>S: Catat peristiwa login (berhasil/gagal) tanpa menyimpan rahasia
```

Langkah-langkah yang perlu diperhatikan:

1. **Kanal aman.** Bukti identitas hanya dikirim melalui HTTPS.
2. **Pembatasan percobaan.** Batasi laju per akun dan per sumber, dengan respons bertahap (jeda,
   tantangan tambahan) daripada hanya mengunci akun — penguncian permanen dapat dipakai pihak lain
   untuk mengganggu pemilik akun.
3. **Verifikasi yang benar.** Kata sandi disimpan sebagai *hash* menggunakan fungsi khusus
   penyimpanan kata sandi, bukan hash cepat biasa; perbandingan dilakukan oleh library yang tepat.
4. **Pesan error generik.** OWASP Authentication Cheat Sheet meminta aplikasi memberi pesan error
   generik, apa pun penyebabnya: kata sandi salah, akun tidak ada, atau akun terkunci. Pesan yang
   berbeda memungkinkan pihak lain mengetahui nomor anggota mana yang terdaftar.
5. **Sesi atau token baru.** Setelah login berhasil, server selalu membuat pengenal sesi **baru**.
6. **Audit.** Catat peristiwa login tanpa pernah menulis kata sandi, token, atau kode OTP ke log.

### Contoh response login yang gagal

Endpoint login yang menerima bukti di body bukan bagian dari skema autentikasi HTTP, sehingga ada dua
konvensi yang lazim:

- **`401 Unauthorized`** — RFC 9110 mewajibkan response ini membawa `WWW-Authenticate` dengan minimal
  satu challenge.
- **`400 Bad Request` dengan `error: invalid_grant`** — pola token endpoint OAuth 2.0 (RFC 6749 §5.2)
  untuk *grant* yang tidak valid, kedaluwarsa, atau dicabut.

Apa pun pilihannya, pesan harus generik, konsisten untuk semua penyebab, dan terdokumentasi:

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer realm="perpustakaan"
Content-Type: application/problem+json
Cache-Control: no-store

{
  "type": "https://perpustakaan.example/problems/login-failed",
  "title": "Login gagal",
  "status": 401,
  "detail": "Nomor anggota atau kata sandi salah."
}
```

## Sesi: mempertahankan status login

HTTP bersifat stateless, sehingga setelah login server perlu cara untuk mengenali request berikutnya.
[Modul 01](../01-fundamentals/04-siklus-request-response-dan-state.md) sudah membandingkan session di
server dengan token mandiri. Di sini kita membahas **siklus hidup** sesi dan risikonya.

```mermaid
stateDiagram-v2
  [*] --> Anonim
  Anonim --> Terautentikasi: Login berhasil (pengenal BARU)
  Terautentikasi --> Terautentikasi: Request valid (perbarui waktu aktivitas)
  Terautentikasi --> Ditingkatkan: Step-up (MFA) untuk aksi sensitif
  Ditingkatkan --> Terautentikasi: Masa berlaku tingkat tinggi habis
  Terautentikasi --> Kedaluwarsa: Idle timeout atau absolute timeout
  Terautentikasi --> Diakhiri: Logout (hapus di server)
  Terautentikasi --> Diakhiri: Dicabut (ganti kata sandi, akun diblokir)
  Kedaluwarsa --> [*]
  Diakhiri --> [*]
```

| Tahap | Praktik yang dianjurkan |
|---|---|
| **Pembuatan** | Pengenal dibuat oleh generator acak yang aman secara kriptografis. OWASP Session Management Cheat Sheet mensyaratkan entropi minimal **64 bit**. |
| **Pengiriman** | Browser: cookie dengan prefiks `__Host-`, atribut `Secure`, `HttpOnly`, dan `SameSite`. Android: token di header `Authorization`, disimpan terenkripsi dengan kunci Android Keystore. Jangan pernah meletakkan pengenal sesi di URL. |
| **Pemakaian** | Setiap request divalidasi di server: sesi ada, belum kedaluwarsa, belum dicabut, dan terikat pada pengguna yang benar. |
| **Pembaruan** | Buat pengenal baru setelah login dan setiap perubahan tingkat hak (OWASP: *Renew the Session ID After Any Privilege Level Change*). |
| **Kedaluwarsa** | Gunakan *idle timeout* (tanpa aktivitas) dan *absolute timeout* (batas total). Nilainya ditentukan dari tingkat risiko aplikasi. |
| **Pengakhiran** | Logout menghapus sesi **di server**, bukan hanya menghapus cookie di client. Sediakan "keluar dari semua perangkat" dan cabut sesi saat kata sandi diganti. |

### Risiko sesi (konseptual)

| Risiko | Apa yang terjadi | Kontrol utama |
|---|---|---|
| *Session fixation* | Pengenal yang sudah diketahui pihak lain tetap dipakai setelah korban login | Pengenal baru setiap login dan setiap perubahan hak |
| *Session hijacking* | Pengenal dicuri — misalnya melalui XSS, log, atau kanal tidak terenkripsi — lalu dipakai pihak lain | `HttpOnly`, `Secure`, HTTPS, tidak ada pengenal di URL atau log, umur sesi terbatas |
| CSRF | Browser mengirim cookie sesi secara otomatis pada request yang dipicu situs lain | `SameSite`, token anti-CSRF, pemeriksaan `Origin`/Fetch Metadata |
| Sesi abadi | Pengenal yang bocor tetap berlaku berbulan-bulan | Idle dan absolute timeout, pencabutan terpusat |

## Sesi di server atau token: keputusan desain

| Pertimbangan | Session ID di cookie (stateful) | Access token + refresh token |
|---|---|---|
| Pencabutan seketika | Mudah: hapus data sesi | Access token tetap berlaku sampai kedaluwarsa, kecuali ada introspeksi atau daftar pencabutan |
| Pengiriman | Otomatis oleh browser → perlu perlindungan CSRF | Eksplisit oleh kode → tidak terpapar CSRF klasik |
| Paparan terhadap XSS | Cookie `HttpOnly` tidak dapat dibaca skrip | Token yang dapat dibaca JavaScript dapat dicuri bila ada XSS |
| Client utama | Website di domain yang sama | Aplikasi native, layanan lain, API publik |
| Skalabilitas | Butuh penyimpanan sesi bersama | Validasi lokal (JWT) atau terpusat (introspeksi) |

Banyak arsitektur memakai keduanya. Contohnya, website Perpustakaan Nusantara memakai cookie sesi
`HttpOnly`, dan server web-nya memegang token untuk memanggil API internal — token tidak pernah
sampai ke JavaScript. Aplikasi Android memakai access token berumur pendek dan refresh token yang
dirotasi.

## Identitas di browser, Android native, dan WebView

| Aspek | Browser | Android native | WebView |
|---|---|---|---|
| Penyimpanan kredensial sesi | Cookie jar browser (`HttpOnly` tidak terbaca skrip) | Penyimpanan aplikasi; token dienkripsi dengan kunci Android Keystore | `android.webkit.CookieManager` milik aplikasi, terpisah dari browser |
| Pengiriman | Cookie dikirim otomatis | Header `Authorization` ditambahkan kode, misalnya oleh *interceptor* HTTP client | Cookie dikirim otomatis untuk konten web |
| Login yang dianjurkan | Form atau passkey di situs sendiri; login federasi melalui redirect | Credential Manager (passkey, kata sandi tersimpan, login federasi), atau OAuth melalui browser eksternal | Jangan dipakai untuk halaman login penyedia identitas pihak ketiga |
| Bukti "client resmi" | Origin (ditegakkan browser untuk CORS) | Tidak dapat dibuktikan dengan rahasia statis; Play Integrity hanya sinyal tambahan | Origin konten web |
| Risiko utama | XSS, CSRF | Token bocor lewat log, backup, atau perangkat yang dikompromikan; client yang dimodifikasi | Gabungan: XSS di konten web, jembatan JavaScript, campuran cookie dan token |

> **Penting:** RFC 8252 (OAuth 2.0 for Native Apps) mensyaratkan agar aplikasi native **tidak**
> memakai *embedded user-agent* (seperti WebView) untuk permintaan otorisasi. Aplikasi dapat membaca
> isi WebView miliknya sendiri, termasuk kata sandi yang diketik pengguna, sehingga pengguna tidak
> dapat membedakan halaman login asli dari tiruan. Gunakan browser eksternal atau Custom Tabs, yang
> berbagi cookie jar dengan browser pengguna — sesuatu yang tidak dilakukan WebView.

### Contoh: membangun status login di website dan Android

Website — sesi melalui cookie setelah form login:

```http
HTTP/1.1 303 See Other
Location: /beranda
Set-Cookie: __Host-sid=Yk3v9QhT0aP2xL7c; Secure; HttpOnly; SameSite=Lax; Path=/
Cache-Control: no-store
```

Aplikasi Android — token di body, tidak boleh disimpan cache (data fiktif):

```http
HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: no-store

{
  "access_token": "mF_9.B5f-4.1JqM",
  "token_type": "Bearer",
  "expires_in": 600,
  "refresh_token": "tGzv3JOkF0XG5Qx2TlKWIA"
}
```

Request berikutnya dari kedua client membawa kredensial dengan cara berbeda: website mengandalkan
cookie yang dikirim otomatis, sedangkan aplikasi Android menambahkan
`Authorization: Bearer mF_9.B5f-4.1JqM` secara eksplisit.

## Pertimbangan keamanan

- Autentikasi **sekali** saat login; validasi sesi atau token pada **setiap** request; otorisasi pada
  **setiap** request.
- Jangan pernah menurunkan identitas dari data yang dikirim client, misalnya `memberId` di body atau
  header `X-User-Id`. Identitas berasal dari sesi atau token yang divalidasi server.
- Kredensial, token, dan pengenal sesi tidak boleh muncul di URL, log, pesan error, atau analytics.
- Setiap response yang membawa token atau data sesi diberi `Cache-Control: no-store`.
- Perubahan sensitif — email, kata sandi, nomor ponsel, perangkat tepercaya — memerlukan autentikasi
  ulang atau faktor tambahan, dan mencabut sesi lain bila perlu.
- Rujukan kontrol yang dapat diverifikasi: OWASP ASVS 5.0.0 bab **V6 Authentication** dan
  **V7 Session Management**.

## Kesalahan pemahaman umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "Sudah login berarti boleh mengakses data." | Login hanya membuktikan identitas. Hak atas setiap objek diputuskan otorisasi, per request. |
| "Logout cukup menghapus cookie atau token di aplikasi." | Bila sesi atau refresh token masih valid di server, salinan yang bocor tetap dapat dipakai. Logout harus mengakhiri sesi di server. |
| "Pesan 'akun tidak ditemukan' lebih ramah pengguna." | Pesan yang berbeda membocorkan akun mana yang terdaftar. Gunakan pesan generik. |
| "API key aplikasi membuktikan bahwa request berasal dari aplikasi resmi." | Rahasia di APK dapat diekstrak. API key adalah pengenal, bukan bukti identitas. |
| "WebView cocok untuk halaman login OAuth agar pengguna tidak keluar aplikasi." | RFC 8252 melarangnya; gunakan browser eksternal atau Custom Tabs. |
| "Header `Authorization` berarti otorisasi." | Header itu membawa kredensial untuk **autentikasi**; keputusan otorisasi tetap dibuat server. |

## Poin kunci

> **Poin kunci:**
> - Identifikasi menyatakan, autentikasi membuktikan, otorisasi memutuskan, audit mencatat.
> - Aplikasi Android dan aplikasi browser adalah *public client*: rahasia di dalamnya tidak rahasia.
> - Login aman: kanal TLS, pembatasan percobaan, verifikasi yang benar, pesan generik, pengenal baru, dan audit.
> - Sesi memiliki siklus hidup: pembuatan, pemakaian, pembaruan, kedaluwarsa, dan pengakhiran **di server**.
> - Browser mengirim cookie otomatis (waspadai CSRF); Android mengirim token secara eksplisit
>   (waspadai kebocoran dan penyimpanan); WebView bukan tempat untuk login pihak ketiga.

## Pertanyaan evaluasi

1. Jelaskan perbedaan respons `401` dan `403` menggunakan contoh anggota `M-77` yang meminta pinjaman
   milik anggota lain.
2. Mengapa server harus membuat pengenal sesi baru tepat setelah login berhasil? Risiko apa yang dicegah?
3. Tim mobile mengusulkan agar server mempercayai header `X-App-Signature` berisi rahasia statis untuk
   membedakan aplikasi resmi. Apa tanggapan Anda?
4. Bandingkan cara website dan aplikasi Android Perpustakaan Nusantara mengirim kredensial pada setiap
   request, dan sebutkan satu risiko khas masing-masing.
5. Mengapa halaman login penyedia identitas tidak boleh dibuka di WebView aplikasi?
6. Rancang perilaku logout "keluar dari semua perangkat" untuk arsitektur sesi di server dan untuk
   arsitektur access token + refresh token.

## Referensi

- OWASP Authentication Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
- OWASP Session Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- OWASP Password Storage Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- OWASP ASVS 5.0.0 — V6 Authentication, V7 Session Management: https://github.com/OWASP/ASVS/tree/v5.0.0/5.0/en
- RFC 9110 §11 — HTTP Authentication: https://www.rfc-editor.org/rfc/rfc9110.html#section-11
- RFC 6749 §2.1 (Client Types) dan §5.2 (Error Response): https://www.rfc-editor.org/rfc/rfc6749.html
- RFC 8252 — OAuth 2.0 for Native Apps (§8.12 Embedded User Agents): https://www.rfc-editor.org/rfc/rfc8252.html
- RFC 6265 — HTTP State Management Mechanism: https://www.rfc-editor.org/rfc/rfc6265.html
- Android Developers — Credential Manager: https://developer.android.com/identity/sign-in/credential-manager
- Android Developers — Security tips: https://developer.android.com/privacy-and-security/security-tips
- Chrome for Developers — Custom Tabs: https://developer.chrome.com/docs/android/custom-tabs

Terakhir diverifikasi: 2026-12-24.
