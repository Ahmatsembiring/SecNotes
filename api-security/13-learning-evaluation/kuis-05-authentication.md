---
description: "Kuis Modul 05 — Authentication: 401 vs 403, API key di aplikasi, klaim JWT, challenge step-up RFC 9470, atribut cookie sesi, ID token vs access token, PKCE, dan login OAuth di aplikasi Android."
related:
  - api-security/05-authentication/01-identifikasi-autentikasi-dan-sesi.md
  - api-security/05-authentication/04-oauth2-dan-openid-connect.md
---

# Kuis 05 — Authentication

Kuis ini menguji pemahaman Modul 05. Materi yang diuji:
[Identifikasi, autentikasi, dan sesi](../05-authentication/01-identifikasi-autentikasi-dan-sesi.md),
[Cookie, API key, Basic, dan Bearer](../05-authentication/02-cookie-api-key-basic-bearer.md),
[JSON Web Token](../05-authentication/03-json-web-token.md),
[OAuth 2.0 dan OpenID Connect](../05-authentication/04-oauth2-dan-openid-connect.md), serta
[Siklus token, MFA, dan identitas perangkat](../05-authentication/05-siklus-token-mfa-dan-identitas-perangkat.md).

```quiz
id: api-m05-q01
type: single
level: dasar
question: "Apa perbedaan utama `401 Unauthorized` dan `403 Forbidden`?"
options:
  - text: "`401` berarti kredensial tidak ada atau tidak sah; `403` berarti identitas sudah diketahui tetapi tidak berhak atas aksi itu."
    correct: true
    why: "`401` menjawab pertanyaan siapa Anda, sedangkan `403` menjawab apakah Anda boleh. Hanya `401` yang dapat diselesaikan dengan kredensial baru."
  - text: "Keduanya sama dan dapat dipakai bergantian."
    why: "Client bereaksi berbeda: memperbarui token untuk `401`, tidak mengulang untuk `403`."
  - text: "`401` untuk error server, `403` untuk error client."
    why: "Keduanya termasuk kelas `4xx`, yaitu error di sisi client."
  - text: "`403` dipakai saat token kedaluwarsa."
    why: "Token kedaluwarsa adalah masalah autentikasi, sehingga dijawab `401`."
explanation: "RFC 9110 juga mewajibkan response `401` membawa header `WWW-Authenticate`."
```

```quiz
id: api-m05-q02
type: truefalse
level: dasar
statement: "API key yang disimpan di dalam APK dapat dianggap rahasia asalkan kode aplikasi sudah di-obfuscate."
answer: false
explanation: "Semua yang dikirim bersama aplikasi dapat diekstrak oleh pemilik perangkat. Obfuscation hanya memperlambat analisis. API key mengidentifikasi aplikasi client, bukan pengguna, sehingga tidak boleh menjadi satu-satunya dasar akses ke data pengguna."
```

```quiz
id: api-m05-q03
type: matching
level: menengah
question: "Cocokkan klaim JWT terdaftar (RFC 7519) dengan maknanya."
pairs:
  - left: "iss"
    right: "Pihak yang menerbitkan token"
  - left: "sub"
    right: "Subjek yang diwakili token"
  - left: "aud"
    right: "Penerima yang dituju token"
  - left: "exp"
    right: "Waktu setelah token tidak boleh diterima"
  - left: "jti"
    right: "Pengenal unik token"
explanation: "Resource server memvalidasi tanda tangan, `iss`, `aud`, dan `exp` sebelum mempercayai klaim lain."
```

```quiz
id: api-m05-q04
type: http
level: lanjut
question: "Aplikasi DompetKu menerima response berikut saat mencoba transfer bernilai besar. Apa yang harus dilakukan client?"
code: |
  HTTP/1.1 401 Unauthorized
  WWW-Authenticate: Bearer error="insufficient_user_authentication", error_description="Transfer di atas batas memerlukan verifikasi tambahan", acr_values="urn:dompetku:acr:mfa", max_age=300
  Cache-Control: no-store
lang: http
options:
  - text: "Meminta pengguna mengautentikasi ulang di authorization server dengan tingkat `acr_values` yang diminta, lalu mengulang request dengan token baru."
    correct: true
    why: "Ini challenge step-up RFC 9470. Token yang ada sah, tetapi autentikasi yang menyertainya belum memenuhi syarat operasi ini."
  - text: "Memakai refresh token untuk mendapatkan token baru tanpa melibatkan pengguna."
    why: "Refresh token tidak menaikkan tingkat autentikasi pengguna."
  - text: "Menampilkan pesan bahwa akun pengguna diblokir."
    why: "Response ini meminta verifikasi tambahan, bukan menyatakan akun diblokir."
  - text: "Mengulang request yang sama setelah 300 detik."
    why: "`max_age` adalah batas waktu sejak autentikasi terakhir, bukan waktu tunggu."
explanation: "`acr_values` menyebut tingkat autentikasi yang diminta, `max_age` menyebut batas waktu sejak autentikasi aktif terakhir."
```

```quiz
id: api-m05-q05
type: http
level: menengah
question: "Pernyataan mana yang benar tentang cookie berikut?"
code: |
  HTTP/1.1 204 No Content
  Set-Cookie: __Host-sesi=k7Qm2xPz9vR4tL8w; Path=/; Secure; HttpOnly; SameSite=Lax
lang: http
options:
  - text: "Cookie tidak dapat dibaca JavaScript, hanya dikirim melalui HTTPS, dan terikat ke host yang menetapkannya tanpa atribut `Domain`."
    correct: true
    why: "`HttpOnly` mencegah akses skrip, `Secure` membatasi ke HTTPS, dan prefiks `__Host-` mensyaratkan `Secure`, `Path=/`, serta tanpa `Domain`."
  - text: "Cookie ini juga dikirim otomatis oleh HTTP client aplikasi Android native."
    why: "HTTP client native baru mengelola cookie bila aplikasi memasang cookie handler."
  - text: "`SameSite=Lax` membuat cookie tidak pernah dikirim pada request dari situs lain dalam kondisi apa pun."
    why: "`Lax` masih mengizinkan pengiriman pada navigasi tingkat atas dengan method aman."
  - text: "Prefiks `__Host-` hanyalah konvensi penamaan tanpa makna bagi browser."
    why: "Browser yang mendukung prefiks ini menolak cookie `__Host-` yang tidak memenuhi syaratnya."
explanation: "Atribut cookie adalah perlindungan yang ditegakkan browser. Perilakunya berbeda di client native."
```

```quiz
id: api-m05-q06
type: truefalse
level: menengah
statement: "ID token OpenID Connect boleh dikirim sebagai bearer token untuk memanggil API resource server."
answer: false
explanation: "ID token ditujukan kepada client untuk memberi tahu siapa pengguna yang login; audiensnya adalah client. Untuk memanggil API dipakai access token dengan audiens resource server tersebut."
```

```quiz
id: api-m05-q07
type: single
level: menengah
question: "Apa fungsi PKCE pada authorization code flow?"
options:
  - text: "Authorization code yang dicegat tidak dapat ditukar menjadi token tanpa `code_verifier` yang hanya dimiliki client yang memulai alur."
    correct: true
    why: "Client mengirim `code_challenge` di awal dan membuktikan `code_verifier` saat menukar code. Pihak lain yang hanya mendapat code tidak dapat menyelesaikannya."
  - text: "Mengenkripsi access token agar tidak dapat dibaca."
    why: "PKCE tidak mengenkripsi token."
  - text: "Menggantikan kebutuhan akan HTTPS."
    why: "Seluruh alur OAuth tetap wajib memakai TLS."
  - text: "Membuat refresh token tidak pernah kedaluwarsa."
    why: "PKCE tidak berhubungan dengan masa berlaku refresh token."
explanation: "RFC 9700 mewajibkan PKCE untuk public client seperti aplikasi Android dan aplikasi browser."
```

```quiz
id: api-m05-q08
type: case
level: lanjut
question: "Desain login mana yang paling tepat?"
scenario: "Aplikasi Android Perpustakaan Nusantara ingin menyediakan login dengan akun penyedia identitas pihak ketiga. Tim mengusulkan menampilkan halaman login penyedia itu di WebView di dalam aplikasi agar pengalaman pengguna terasa mulus."
options:
  - text: "Memakai browser eksternal atau Custom Tabs dengan authorization code flow dan PKCE."
    correct: true
    why: "RFC 8252 mensyaratkan aplikasi native tidak memakai embedded user-agent seperti WebView untuk permintaan otorisasi. Custom Tabs berbagi cookie jar dengan browser dan tidak dapat dibaca aplikasi."
  - text: "Memakai WebView, tetapi menonaktifkan JavaScript."
    why: "Halaman login memerlukan JavaScript, dan masalah utamanya tetap ada: aplikasi dapat membaca isi WebView miliknya."
  - text: "Meminta pengguna mengetik kata sandi akun pihak ketiga langsung di form aplikasi."
    why: "Itu pola resource owner password credentials yang dilarang RFC 9700 dan membuat aplikasi memegang kata sandi pihak lain."
  - text: "Menyimpan kata sandi pengguna agar tidak perlu login ulang."
    why: "Menyimpan kata sandi menambah risiko kebocoran tanpa manfaat keamanan."
explanation: "Pengguna dapat memverifikasi halaman login di browser sungguhan, sesuatu yang tidak mungkin di WebView."
```

Terakhir diverifikasi: 2026-12-24.
