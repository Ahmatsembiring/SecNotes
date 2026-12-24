---
description: "Konsep keamanan lintas platform untuk satu backend API yang dipakai website, aplikasi Android native, dan Android WebView: perbedaan pembuatan request, cookie, sesi, caching, kebijakan keamanan browser vs Network Security Configuration, CORS, HTTP client, penanganan JSON dan error jaringan, HTTPS/TLS, penyimpanan data sensitif, serta kontrol akses sisi server, dilengkapi tabel perbandingan tujuh kolom dan studi kasus fiktif."
related:
  - http-reference/cors-headers/INDEX.md
  - api-security/05-authentication/01-identifikasi-autentikasi-dan-sesi.md
  - api-security/07-owasp-api-security/API8-security-misconfiguration.md
---

# Cross-Platform Security Concepts: Website, Android Native, WebView, dan Backend API

Perpustakaan Nusantara melayani anggotanya melalui tiga pintu: **website** di
`https://perpustakaan.example`, **aplikasi Android native**, dan **halaman bantuan** yang ditampilkan
di dalam aplikasi melalui **WebView**. Ketiganya memanggil backend API yang sama di
`https://api.perpustakaan.example`. Setiap lingkungan memiliki perlindungan bawaan yang berbeda. Bila tim
tidak memahami perbedaan itu, mereka akan mengandalkan perlindungan yang ternyata tidak ada di
lingkungan lain.

Artikel ini adalah peta penghubung. Setiap bagian merangkum perbedaannya, lalu menautkan ke materi yang
lebih dalam di modul lain.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menjelaskan siapa yang
> menegakkan kebijakan keamanan di browser, Android native, WebView, dan backend, (2) membandingkan
> pengelolaan cookie, sesi, dan cache di ketiga client, (3) menjelaskan mengapa CORS berlaku di browser
> dan WebView tetapi tidak di HTTP client native, (4) merancang penanganan response JSON dan error
> jaringan yang benar di JavaScript maupun Kotlin, (5) memilih penyimpanan data sensitif yang tepat di
> setiap lingkungan, serta (6) menjelaskan mengapa kontrol akses hanya dapat ditegakkan di server.

> **Prasyarat:** [Identifikasi, autentikasi, dan sesi](../05-authentication/01-identifikasi-autentikasi-dan-sesi.md),
> [Cookie, API key, Basic, dan Bearer](../05-authentication/02-cookie-api-key-basic-bearer.md),
> [CORS](../../http-reference/cors-headers/INDEX.md), dan
> [API8:2023 Security Misconfiguration](../07-owasp-api-security/API8-security-misconfiguration.md).

> **Batas cakupan:** Semua contoh bersifat statis dan konseptual, memakai sistem fiktif Perpustakaan
> Nusantara. Artikel ini membahas desain dan konfigurasi yang aman, bukan analisis aplikasi milik pihak
> lain.

## Fundamental: empat lingkungan, satu sumber kebenaran

| Lingkungan | Apa itu | Siapa yang mengendalikan kodenya |
|---|---|---|
| Website | Halaman HTML dan JavaScript yang berjalan di browser pengguna | Tim web menulisnya, tetapi pengguna dapat mengubah perilakunya di perangkat sendiri |
| Android native | Aplikasi Kotlin/Java yang memanggil API dengan HTTP client | Tim Android menulisnya, tetapi APK yang terpasang dapat dianalisis dan dimodifikasi pemilik perangkat |
| Android WebView | Komponen `android.webkit.WebView` yang merender konten web **di dalam** aplikasi | Aplikasi menentukan konfigurasinya; kontennya adalah halaman web |
| Backend API | Layanan di server yang memproses semua request | Hanya tim backend |

> **Analogi:** Bayangkan gedung perpustakaan dengan tiga pintu masuk. Pintu depan dijaga sistem keamanan
> gedung yang dipasang pemilik gedung, yaitu browser dengan Same-Origin Policy, CORS, dan aturan
> cookie. Pintu samping dikelola sendiri oleh tim aplikasi Android dengan aturan yang mereka tulis.
> Jendela loket di dalam ruang baca adalah WebView: tampilannya seperti pintu depan, tetapi pengaturannya
> ditentukan pengelola ruang baca. Ketiga pintu menuju satu ruang arsip yang dijaga pustakawan, yaitu
> backend. Pustakawan tidak boleh berasumsi bahwa pengunjung sudah diperiksa di pintu mana pun. Ia
> memeriksa **setiap** permintaan.

```mermaid
flowchart LR
  subgraph PERANGKAT["Perangkat pengguna (di luar kendali server)"]
    WEB["Website di browser<br/>SOP, CORS, cookie jar, CSP"]
    subgraph APP["Aplikasi Android"]
      NAT["Kode native<br/>HTTP client, NSC, Keystore"]
      WV["WebView<br/>WebSettings, WebViewClient, CookieManager"]
    end
  end
  subgraph SERVER["Server (dalam kendali tim)"]
    GW["API gateway"]
    API["Backend API<br/>autentikasi, otorisasi, validasi"]
  end
  WEB -->|"cookie sesi"| GW
  NAT -->|"Authorization: Bearer"| GW
  WV -->|"cookie milik WebView"| GW
  GW --> API
```

## Mekanisme internal: siapa menegakkan apa

Perlindungan bawaan setiap lingkungan memiliki **tujuan yang berbeda**:

| Penegak | Melindungi siapa | Dari ancaman apa | Tidak melindungi |
|---|---|---|---|
| Browser (SOP, CORS, atribut cookie, CSP) | Pengguna browser | Situs lain yang mencoba membaca data atau bertindak atas nama pengguna | API dari client yang bukan browser |
| Android (sandbox aplikasi, NSC, Keystore) | Data aplikasi di perangkat | Aplikasi lain di perangkat yang sama, jaringan yang tidak aman | API dari aplikasi yang sudah dimodifikasi |
| Konfigurasi WebView | Aplikasi dan pengguna | Konten web yang tidak tepercaya | API dari client lain |
| Backend API | **Data dan fungsi bisnis** | Semua client, termasuk yang dimodifikasi | — (inilah lapisan terakhir) |

Kesimpulannya: perlindungan di client melindungi **pengguna dan perangkat**, sedangkan perlindungan
**API** hanya dapat ditegakkan di server.

### Siapa yang menyusun request

Request dari browser dan dari aplikasi native untuk operasi yang sama terlihat berbeda. Contoh statis
berikut menunjukkan permintaan perpanjangan pinjaman.

Dari website, browser menambahkan `Origin`, `Cookie`, dan header Fetch Metadata secara otomatis.
Fetch Standard menggolongkan header seperti `Cookie`, `Origin`, dan header berawalan `Sec-` sebagai
*forbidden header* yang tidak dapat diatur JavaScript:

```http
POST /v1/loans/L-2041/renewals HTTP/1.1
Host: api.perpustakaan.example
Origin: https://perpustakaan.example
Cookie: __Host-sesi=k7Qm2xPz9vR4tL8w
Sec-Fetch-Site: same-site
Sec-Fetch-Mode: cors
Idempotency-Key: "3c9b1e7a-52d4-4f0e-8a61-0d2f7b9c4e15"
Content-Length: 0
```

Dari aplikasi Android native, **kode aplikasi** menyusun setiap header. Tidak ada `Origin` atau
`Sec-Fetch-*` kecuali aplikasi sendiri yang menambahkannya:

```http
POST /v1/loans/L-2041/renewals HTTP/1.1
Host: api.perpustakaan.example
User-Agent: PerpustakaanNusantara/3.4.0 (Android 15)
Authorization: Bearer <token-akses-M-77>
Idempotency-Key: "b04d2f6e-1a7c-4e93-9c58-6e3a0f1d2b87"
Content-Length: 0
```

Bagi backend, kedua request ini adalah **input yang tidak tepercaya**. `Origin` hanya bermakna sebagai
jaminan di dalam browser. `User-Agent` dari aplikasi native dapat diisi apa saja oleh siapa pun.

## Browser vs Android native client

| Aspek | Browser | Android native |
|---|---|---|
| Header otomatis | `Origin`, `Cookie`, `Sec-Fetch-*`, `User-Agent` | Hanya yang ditambahkan HTTP client atau kode aplikasi |
| Aturan lintas origin | SOP dan CORS ditegakkan browser | Tidak ada; HTTP client native tidak menerapkan SOP maupun CORS |
| Kredensial | Umumnya cookie sesi, dikirim otomatis | Umumnya header `Authorization`, ditambahkan kode |
| Ancaman khas | XSS, CSRF, *clickjacking* | Token bocor lewat log atau penyimpanan, aplikasi dimodifikasi |
| Bukti "client resmi" | `Origin` dapat dipercaya **dari sudut pandang browser** | Tidak dapat dibuktikan dengan rahasia statis di dalam APK |

## Browser vs WebView

WebView merender konten web dengan mesin browser, tetapi **bukan browser**. WebView tidak memiliki
bilah alamat yang dapat diperiksa pengguna, dan aplikasi menentukan konfigurasinya. Nilai bawaan
`WebSettings` dan `WebViewClient` menurut dokumentasi referensi Android:

| Pengaturan | Nilai bawaan | Implikasi |
|---|---|---|
| `setJavaScriptEnabled` | `false` | Aktifkan hanya bila konten membutuhkan JavaScript |
| `setDomStorageEnabled` | `false` | `localStorage` konten web tidak tersedia kecuali diaktifkan |
| `setAllowFileAccess` | `true` untuk target Android 10 (Q) ke bawah, `false` untuk Android 11 (R) ke atas | Nilai bawaan bergantung `targetSdkVersion`; tetapkan secara eksplisit |
| `setAllowContentAccess` | `true` untuk target `CINNAMON_BUN` ke bawah, `false` untuk target yang lebih baru | Nilai bawaan berubah antarversi; tetapkan secara eksplisit |
| `setMixedContentMode` | `MIXED_CONTENT_ALWAYS_ALLOW` untuk target KitKat ke bawah, `MIXED_CONTENT_NEVER_ALLOW` untuk target Lollipop ke atas | Jangan melonggarkan ke mode yang mengizinkan konten HTTP |
| Cookie pihak ketiga (`CookieManager`) | Diizinkan untuk target KitKat ke bawah, ditolak untuk Lollipop ke atas | Jangan bergantung pada cookie pihak ketiga |
| `onReceivedSslError` | Membatalkan pemuatan | Dokumentasi: aplikasi *"should always call SslErrorHandler#cancel() and never proceed past errors"* |

Tiga risiko WebView yang perlu dipahami:

1. **Jembatan JavaScript ke native.** Panduan risiko Android menyatakan bahwa `addJavascriptInterface`
   menyuntikkan objek Java ke **setiap frame** WebView, termasuk iframe. Panduan itu menganjurkan:
   *"Avoid using JavaScript interfaces for any sensitive operations or user data."*
2. **Konten yang dimuat.** WebView yang memuat URL apa pun membuka jalan bagi konten tidak tepercaya.
   Batasi navigasi ke domain sendiri dan buka tautan lain di browser.
3. **Halaman login.** RFC 8252 mensyaratkan aplikasi native tidak memakai *embedded user-agent* seperti
   WebView untuk permintaan otorisasi OAuth. Gunakan browser eksternal atau Custom Tabs
   ([OAuth 2.0 dan OpenID Connect](../05-authentication/04-oauth2-dan-openid-connect.md)).

Contoh konfigurasi WebView untuk halaman bantuan Perpustakaan Nusantara:

```kotlin
val webView = WebView(this)
webView.settings.apply {
    javaScriptEnabled = true            // halaman bantuan membutuhkannya; bawaannya false
    domStorageEnabled = false           // tidak dibutuhkan; bawaannya false
    allowFileAccess = false             // eksplisit, tidak bergantung targetSdkVersion
    allowContentAccess = false          // eksplisit, tidak bergantung targetSdkVersion
    mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
}
webView.webViewClient = object : WebViewClient() {
    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
        val url = request.url
        return when {
            url.scheme == "https" && url.host == "perpustakaan.example" -> false  // muat di WebView
            url.scheme == "https" -> {                                           // buka di browser
                startActivity(Intent(Intent.ACTION_VIEW, url))
                true
            }
            else -> true                                                         // skema lain diabaikan
        }
    }
    // onReceivedSslError sengaja tidak di-override: perilaku bawaannya membatalkan pemuatan
}
webView.loadUrl("https://perpustakaan.example/bantuan")
```

## Penyimpanan cookie: browser vs aplikasi mobile

| Lingkungan | Siapa yang menyimpan cookie | Catatan keamanan |
|---|---|---|
| Browser | Cookie jar browser | Atribut `HttpOnly` mencegah pembacaan oleh JavaScript; `Secure`, `SameSite`, dan prefiks `__Host-` memperketat pengiriman |
| Android native | Tidak ada cookie jar kecuali aplikasi memasangnya; `HttpURLConnection` baru mengelola cookie bila ada `CookieHandler` | API untuk aplikasi native umumnya memakai header `Authorization`, bukan cookie |
| WebView | `CookieManager`, yang *"Manages the cookies used by an application's `WebView` instances"* | Terpisah dari cookie jar browser pengguna; berlaku untuk seluruh WebView di aplikasi |

Konsekuensi desainnya: atribut cookie seperti `HttpOnly` dan `SameSite` adalah perlindungan **browser**.
Bila backend memakai cookie untuk client native, perlindungan itu bergantung pada implementasi cookie jar
di aplikasi. Detail atribut cookie dibahas di
[Cookie, API key, Basic, dan Bearer](../05-authentication/02-cookie-api-key-basic-bearer.md) dan
[Set-Cookie](../../http-reference/response-headers/set-cookie.md).

## Sesi browser vs sesi mobile

| Aspek | Website | Android native | WebView |
|---|---|---|---|
| Bentuk umum | Cookie sesi yang menunjuk data sesi di server | Access token berumur pendek dan refresh token | Cookie sesi milik WebView |
| Masa berlaku | Pendek; *idle timeout* | Sesi lebih panjang lazim, dengan *step-up* untuk aksi sensitif | Mengikuti cookie |
| Pembaruan | Server memperpanjang sesi | Refresh token dirotasi atau terikat pengirim (RFC 9700) | Mengikuti website |
| Logout | Server menghapus sesi | Server mencabut refresh token; aplikasi menghapus token lokal | Hapus cookie WebView |
| Risiko khas | CSRF, pencurian cookie melalui XSS | Token di log atau penyimpanan yang tidak dienkripsi | Token disuntikkan ke halaman web |

```mermaid
sequenceDiagram
  autonumber
  participant W as Website
  participant A as Aplikasi Android
  participant S as Backend API
  W->>S: POST /login (kredensial)
  S-->>W: Set-Cookie __Host-sesi (HttpOnly, Secure)
  W->>S: Request berikutnya dengan Cookie
  A->>S: Alur OAuth melalui browser eksternal
  S-->>A: Access token pendek dan refresh token
  A->>S: Request dengan Authorization Bearer
  A->>S: Refresh token saat access token kedaluwarsa
  S-->>A: Token baru, refresh token lama dicabut
```

Prinsip yang sama untuk semua client: **server yang memutuskan** sesi mana yang sah. Sediakan pencabutan
sesi per perangkat dan "keluar dari semua perangkat". Detail siklus token ada di
[Siklus token, MFA, dan identitas perangkat](../05-authentication/05-siklus-token-mfa-dan-identitas-perangkat.md).

## Caching: browser vs mobile

| Lingkungan | Cache HTTP | Data yang disimpan aplikasi sendiri |
|---|---|---|
| Browser | Aktif otomatis dan mengikuti `Cache-Control` | `localStorage`, IndexedDB, yang dikelola kode halaman |
| Android native | Hanya bila dipasang. Untuk `HttpURLConnection`, dokumentasi menyebut *"Enable caching of all of your application's HTTP requests by installing the cache at application startup."* | Basis data atau file untuk mode *offline* yang **tidak** diatur header HTTP |
| WebView | Cache mesin web, dengan mode yang dapat diatur melalui `setCacheMode` | DOM storage bila diaktifkan |
| Backend | Menentukan `Cache-Control`, `Vary`, `ETag` | — |

Hal yang sering terlewat: data yang disimpan aplikasi Android untuk mode *offline* (misalnya riwayat
pinjaman di basis data lokal) berada **di luar** jangkauan `Cache-Control: no-store`. Header itu hanya
mengatur cache HTTP. Aplikasi harus memutuskan sendiri apa yang disimpan, mengenkripsinya bila sensitif,
dan menghapusnya saat logout. Kebijakan cache untuk API dibahas di
[Redirect, caching, dan pagination](../04-http-response/02-redirect-caching-dan-pagination.md) dan
[Cache-Control](../../http-reference/caching-headers/cache-control.md).

## Kebijakan keamanan browser vs kebijakan jaringan Android

| Aspek | Browser | Android native |
|---|---|---|
| Sumber kebijakan | Mesin browser ditambah header dari server (CSP, HSTS, CORS) | Konfigurasi di dalam aplikasi: Network Security Configuration (NSC) |
| Lalu lintas tanpa enkripsi | *Mixed content* diblokir di halaman HTTPS; HSTS memaksa HTTPS | Sejak Android 9 (API level 28), *cleartext* nonaktif secara bawaan |
| Sertifikat tepercaya | *Trust store* yang dikelola browser atau sistem | Aplikasi yang menargetkan API 24 ke atas secara bawaan hanya memercayai CA sistem |
| Pengecualian untuk pengembangan | Tidak ada mekanisme khusus | `debug-overrides` hanya berlaku bila aplikasi *debuggable* |
| Siapa yang mengubah | Server melalui header, pengguna melalui pengaturan browser | Tim aplikasi melalui rilis baru |

Perbedaan pentingnya: header keamanan dari server **mengatur browser**, tetapi tidak mengatur aplikasi
native. REST Security Cheat Sheet menyatakan bahwa untuk client non-browser, header seperti itu *"will have
no effect since they are directives for browsers"*. Keamanan jaringan aplikasi Android ditentukan oleh
konfigurasi aplikasi itu sendiri. Tabel penerapan header per jenis client ada di
[API8 §16](../07-owasp-api-security/API8-security-misconfiguration.md).

## CORS di browser vs komunikasi Android native

CORS adalah cara server **memberi izin kepada browser** untuk membiarkan JavaScript dari origin lain
membaca response. Yang menegakkan aturannya adalah browser (dan WebView), bukan server.

```mermaid
sequenceDiagram
  autonumber
  participant B as JavaScript di perpustakaan.example
  participant N as Aplikasi Android native
  participant S as api.perpustakaan.example
  B->>S: OPTIONS (preflight) dengan Origin dan Access-Control-Request-Headers
  S-->>B: 204 dengan Access-Control-Allow-Origin persis
  B->>S: POST /v1/loans/L-2041/renewals dengan Cookie
  S-->>B: 201 dan browser mengizinkan skrip membaca response
  N->>S: POST /v1/loans/L-2041/renewals dengan Authorization
  S-->>N: 201 tanpa preflight dan tanpa pemeriksaan CORS
```

Tiga konsekuensi:

- API yang **hanya** dipakai aplikasi native atau antarlayanan tidak membutuhkan header CORS.
- Konten web di WebView yang memanggil API lintas origin **tetap** terkena CORS.
- CORS bukan mekanisme otorisasi. Client non-browser dapat mengisi `Origin` dengan nilai apa pun.

Pembahasan lengkap ada di [modul CORS](../../http-reference/cors-headers/INDEX.md).

## HTTP client JavaScript vs Android

| Aspek | `fetch` di browser | HTTP client di Android |
|---|---|---|
| Kapan dianggap gagal | MDN: *"A fetch() promise only rejects when the request fails"*, misalnya URL rusak atau error jaringan | Pengecualian (misalnya `IOException`) untuk kegagalan jaringan; status HTTP diperiksa kode |
| Status error HTTP | *"A fetch() promise does not reject if the server responds with HTTP status codes that indicate errors"* | Status `4xx`/`5xx` tetap response yang harus diperiksa |
| Timeout | Diatur dengan `AbortSignal` | Diatur pada HTTP client; tetapkan secara eksplisit |
| Redirect | Diikuti secara bawaan | `HttpURLConnection` mengikuti hingga lima redirect dan tidak mengikuti redirect lintas protokol |
| Kredensial | Cookie dikelola browser | Header ditambahkan kode, misalnya melalui *interceptor* |

Pola yang benar di JavaScript: periksa `response.ok` atau `response.status`, dan bedakan kegagalan
jaringan dari status error:

```js
async function perpanjangPinjaman(loanId) {
  let res;
  try {
    res = await fetch(`https://api.perpustakaan.example/v1/loans/${encodeURIComponent(loanId)}/renewals`, {
      method: "POST",
      credentials: "include",
      headers: { "Idempotency-Key": `"${crypto.randomUUID()}"` },
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    // Hanya kegagalan jaringan, URL rusak, atau timeout yang sampai ke sini
    return { jenis: "jaringan" };
  }
  if (res.ok) return { jenis: "sukses", data: await res.json() };
  const tipe = res.headers.get("Content-Type") ?? "";
  const problem = tipe.startsWith("application/problem+json") ? await res.json() : null;
  return { jenis: "http", status: res.status, judul: problem?.title };
}
```

## Penanganan response JSON

| Langkah | Website | Android native | Backend |
|---|---|---|---|
| Periksa tipe | `Content-Type` adalah `application/json` atau `application/problem+json` | Sama | Mengirim `Content-Type` yang benar |
| Parsing | `response.json()`; jangan pernah mengeksekusi data sebagai kode | Pemetaan ke model bertipe (misalnya *data class*) | — |
| Validasi | Field wajib ada dan bertipe benar | Field wajib ada; nilai di luar rentang ditangani | Hanya mengirim properti yang diperlukan ([API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md)) |
| Menampilkan | Teks disisipkan sebagai teks, bukan HTML | Tampilkan sebagai teks | — |
| Ukuran | Pagination | Pagination; hindari memuat response besar sekaligus | Batas `pageSize` ([API4](../07-owasp-api-security/API4-unrestricted-resource-consumption.md)) |

Data dari API tetap **data**. Bila judul buku berisi teks yang terlihat seperti markup HTML, website harus
menampilkannya sebagai teks biasa. Prinsip ini berlaku dua arah: backend juga memperlakukan data dari
API pihak ketiga sebagai tidak tepercaya
([API10](../07-owasp-api-security/API10-unsafe-consumption-of-apis.md)).

## Penanganan error jaringan

Client perlu membedakan dua keadaan: **tidak ada response** (jaringan putus, timeout) dan **ada response
dengan status error**.

```mermaid
flowchart TD
  R["Request dikirim"] --> Q{"Ada response?"}
  Q -->|"Tidak (jaringan, timeout)"| N["Tawarkan coba lagi.<br/>Ulangi otomatis hanya untuk operasi<br/>idempotent atau ber-Idempotency-Key"]
  Q -->|"Ya"| S{"Status"}
  S -->|"2xx"| OK["Proses data"]
  S -->|"401"| A["Perbarui token sekali,<br/>bila gagal minta login"]
  S -->|"403"| F["Tampilkan tidak diizinkan,<br/>jangan ulangi"]
  S -->|"404 / 409 / 422"| M["Tampilkan pesan dari problem details"]
  S -->|"429 / 503"| W["Tunggu sesuai Retry-After"]
  S -->|"5xx lain"| E["Pesan gangguan umum,<br/>coba lagi nanti"]
```

Versi Kotlin dari keputusan yang sama, ditulis tanpa bergantung pada pustaka HTTP tertentu:

```kotlin
sealed interface HasilApi<out T> {
    data class Sukses<T>(val data: T) : HasilApi<T>
    data class GagalHttp(val status: Int, val judul: String?, val retryAfterDetik: Long?) : HasilApi<Nothing>
    data class GagalJaringan(val penyebab: java.io.IOException) : HasilApi<Nothing>
}

sealed interface Tindakan {
    data object TampilkanData : Tindakan
    data object TawarkanCobaLagi : Tindakan
    data object PerbaruiTokenLaluLogin : Tindakan
    data object TampilkanTidakDiizinkan : Tindakan
    data class TampilkanPesan(val judul: String?) : Tindakan
    data class CobaLagiSetelah(val detik: Long?) : Tindakan
    data object TampilkanGangguanUmum : Tindakan
}

fun tindakanUntuk(hasil: HasilApi<*>): Tindakan = when (hasil) {
    is HasilApi.Sukses -> Tindakan.TampilkanData
    is HasilApi.GagalJaringan -> Tindakan.TawarkanCobaLagi
    is HasilApi.GagalHttp -> when (hasil.status) {
        401 -> Tindakan.PerbaruiTokenLaluLogin
        403 -> Tindakan.TampilkanTidakDiizinkan
        404, 409, 422 -> Tindakan.TampilkanPesan(hasil.judul)
        429, 503 -> Tindakan.CobaLagiSetelah(hasil.retryAfterDetik)
        in 500..599 -> Tindakan.TampilkanGangguanUmum
        else -> Tindakan.TampilkanPesan(hasil.judul)
    }
}
```

> **Penting:** Status code memberi tahu client **bagaimana bereaksi**, bukan membuktikan ada atau
> tidaknya kerentanan. `404` dapat berarti objek tidak ada atau objek ada tetapi tidak boleh diakses, dan
> keduanya memang sengaja dibuat sama ([API1](../07-owasp-api-security/API1-broken-object-level-authorization.md)).

Desain error di sisi server dibahas di
[Desain penanganan error API](../10-error-handling/01-desain-penanganan-error-api.md).

## HTTPS/TLS di setiap lingkungan

| Lingkungan | Validasi sertifikat | Yang harus dihindari |
|---|---|---|
| Website | Dilakukan browser; HSTS memaksa HTTPS untuk host itu | Memuat sumber daya HTTP di halaman HTTPS |
| Android native | Dilakukan platform berdasarkan *trust anchor* di NSC | Kode yang menerima semua sertifikat atau semua *hostname*; *cleartext* di build rilis |
| WebView | Error SSL membatalkan pemuatan secara bawaan | Meng-override `onReceivedSslError` untuk melanjutkan; menanyakan keputusan itu kepada pengguna |
| Backend | Mengelola sertifikat, versi TLS, dan HSTS untuk client browser | TLS hanya di tepi, lalu *cleartext* di jaringan internal |

Dokumentasi `WebViewClient` menegaskan dua hal: aplikasi *"should always call SslErrorHandler#cancel() and
never proceed past errors"*, dan *"Do not prompt the user about SSL errors."* Pengguna tidak memiliki
informasi untuk membuat keputusan itu dengan benar. Spesifikasi TLS 1.3 terbaru adalah RFC 9846 (Juli
2026), yang menggantikan RFC 8446.

## Android Network Security Configuration

NSC adalah berkas XML di dalam aplikasi yang mengatur kebijakan jaringan tanpa mengubah kode. Konfigurasi
dasar yang aman untuk Perpustakaan Nusantara:

```xml
<!-- res/xml/network_security_config.xml -->
<network-security-config>
    <base-config cleartextTrafficPermitted="false">
        <trust-anchors>
            <certificates src="system" />
        </trust-anchors>
    </base-config>
    <debug-overrides>
        <trust-anchors>
            <certificates src="user" />
        </trust-anchors>
    </debug-overrides>
</network-security-config>
```

| Elemen | Makna |
|---|---|
| `cleartextTrafficPermitted="false"` | Menolak HTTP tanpa enkripsi. Nilai ini sudah menjadi bawaan sejak Android 9, tetapi menuliskannya membuat niat jelas |
| `certificates src="system"` | Hanya memercayai CA sistem |
| `debug-overrides` | Hanya berlaku bila aplikasi *debuggable*; di build rilis bagian ini diabaikan sepenuhnya |

Berkas ini didaftarkan di manifest dengan atribut `android:networkSecurityConfig`. NSC juga mendukung
*certificate pinning* melalui `pin-set`, tetapi dokumentasinya mengingatkan risiko aplikasi tidak dapat
terhubung bila kunci server berganti. Siapkan kunci cadangan dan tanggal kedaluwarsa bila memakainya.
Contoh lengkap dan kesalahan konfigurasi umum dibahas di
[API8 §14](../07-owasp-api-security/API8-security-misconfiguration.md).

## Penyimpanan data sensitif

| Lingkungan | Pilihan | Catatan dari sumber resmi |
|---|---|---|
| Website | `localStorage` | MDN: dipartisi per origin dan *"persists even when the browser is closed and reopened"*. OWASP: *"Do not store session identifiers in local storage as the data is always accessible by JavaScript."* |
| Website | `sessionStorage` | Dipartisi per tab dan origin. OWASP menganjurkannya bila penyimpanan persisten tidak dibutuhkan |
| Website | Cookie `HttpOnly` | OWASP: *"Cookies can mitigate this risk using the httpOnly flag."* |
| Android native | Penyimpanan internal aplikasi | *"Other apps cannot access files stored within internal storage."* Sejak Android 10 lokasi ini dienkripsi |
| Android native | Android Keystore | Material kunci tidak dapat diekspor; *"Key material never enters the application process."* |
| Android native | Penyimpanan eksternal | Tidak untuk data sensitif; aplikasi lain dengan izin tertentu dapat mengaksesnya |
| WebView | DOM storage | Nonaktif secara bawaan; bila diaktifkan, data dapat dibaca JavaScript konten web |
| Backend | Response API | Kirim data minimum; jangan kirim rahasia yang tidak dibutuhkan client |

Dua catatan untuk Android:

- **Log adalah penyimpanan.** Panduan risiko Android menganjurkan *"Don't log sensitive data. Only log
  compile-time constants whenever possible."* Token di `logcat` sama bocornya dengan token di file.
- **Pustaka `security-crypto` sudah deprecated.** Catatan rilis AndroidX untuk `security-crypto` mencatat:
  *"Deprecated all APIs in favour of existing platform APIs and direct use of Android Keystore."* Gunakan
  API platform dengan kunci dari Android Keystore untuk mengenkripsi token.

## Kontrol akses sisi server

Semua client berada di perangkat yang dikuasai pengguna. Akibatnya:

| Kontrol di client | Nilai sebenarnya |
|---|---|
| Tombol "Hapus" disembunyikan untuk anggota | Hanya pengalaman pengguna; request tetap dapat dikirim |
| Aplikasi Android memeriksa `role == "admin"` sebelum membuka menu | Dapat diubah pada aplikasi yang dimodifikasi |
| Endpoint hanya dipanggil aplikasi Android | Bukan rahasia; alamatnya ada di dalam APK |
| Validasi form di JavaScript | Kenyamanan pengguna; validasi tetap diulang di server |
| Header `X-Client: android` | Dapat diisi siapa pun |

Satu kebijakan otorisasi di server berlaku untuk **semua** client: otorisasi fungsi
([API5](../07-owasp-api-security/API5-broken-function-level-authorization.md)), objek
([API1](../07-owasp-api-security/API1-broken-object-level-authorization.md)), dan properti
([API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md)). Sinyal seperti Play
Integrity dapat menjadi masukan penilaian risiko, tetapi tidak menggantikan otorisasi. Detailnya ada di
[Otorisasi sisi server](../06-authorization/02-otorisasi-sisi-server.md).

```mermaid
flowchart LR
  W["Website"] --> P{"Kebijakan otorisasi<br/>di backend"}
  N["Android native"] --> P
  V["WebView"] --> P
  X["Client lain atau<br/>aplikasi yang dimodifikasi"] --> P
  P -->|"diizinkan"| R[("Resource")]
  P -->|"ditolak"| D["403 / 404"]
```

## Tabel perbandingan menyeluruh

| Konsep | Website | Android Native | Android WebView | Backend API | Tanggung jawab keamanan | Rekomendasi implementasi |
|---|---|---|---|---|---|---|
| Pembuatan request | Browser menambah `Origin`, `Cookie`, `Sec-Fetch-*` | Kode aplikasi menyusun semua header | Seperti browser untuk konten web | Menerima semua request sebagai input tidak tepercaya | Backend | Jangan memakai header yang dapat diisi client untuk keputusan akses |
| Penyimpanan cookie | Cookie jar browser dengan `HttpOnly`, `Secure`, `SameSite` | Tidak ada kecuali dipasang (`CookieHandler`) | `CookieManager` milik aplikasi | Menetapkan atribut cookie | Backend dan client | Cookie `__Host-` + `HttpOnly` untuk web; `Authorization` untuk native |
| Sesi | Cookie sesi, *idle timeout* | Access token pendek + refresh token dirotasi | Cookie WebView; jangan suntikkan token | Satu mekanisme pencabutan | Backend | Pencabutan per perangkat; *step-up* untuk aksi sensitif |
| Caching | Cache HTTP otomatis | Hanya bila dipasang; data *offline* dikelola aplikasi | Cache mesin web (`setCacheMode`) | Menentukan `Cache-Control` | Backend dan client | `no-store` untuk data pribadi; enkripsi data *offline*, hapus saat logout |
| Kebijakan keamanan bawaan | SOP, CORS, CSP, *mixed content*, HSTS | Sandbox aplikasi, NSC | Aturan web + `WebSettings` | Mengirim header kebijakan yang relevan | Platform dan backend | Header sesuai jenis response dan client (API8) |
| CORS | Ditegakkan browser | Tidak berlaku | Ditegakkan untuk JavaScript | Mengirim header CORS bila perlu | Backend | Allow-list origin persis; CORS bukan otorisasi |
| HTTP client | `fetch` tidak reject untuk status error | `HttpURLConnection` atau pustaka; timeout dan *interceptor* diatur sendiri | `fetch` di konten web | — | Client | Periksa status, tetapkan timeout, batasi retry |
| Response JSON | `response.json()`, tampilkan sebagai teks | Model bertipe, validasi field wajib | Seperti web; hati-hati dengan jembatan | Properti minimum, `Content-Type` tepat | Backend dan client | Periksa `Content-Type`; jangan tampilkan JSON sebagai HTML |
| Error jaringan | `fetch` reject hanya untuk kegagalan jaringan | Pengecualian jaringan, timeout | Halaman error WebView | Error konsisten (RFC 9457) | Backend dan client | Bedakan error jaringan dan status HTTP; hormati `Retry-After` |
| HTTPS/TLS | Validasi oleh browser, HSTS | Validasi oleh platform; *cleartext* nonaktif sejak API 28 | Error SSL membatalkan pemuatan | Sertifikat, versi TLS, HSTS | Backend dan platform | Jangan pernah melewati error sertifikat |
| Konfigurasi jaringan | Ditentukan browser | NSC per aplikasi | Konten mengikuti `setMixedContentMode` | — | Client Android | `cleartextTrafficPermitted="false"`; CA pengguna hanya di `debug-overrides` |
| Data sensitif | `localStorage` dapat dibaca JavaScript | Penyimpanan internal + kunci Keystore | DOM storage nonaktif secara bawaan | Data minimum di response | Client dan backend | Jangan simpan ID sesi di `localStorage`; jangan tulis token ke log |
| Kontrol akses | Menyembunyikan tombol hanya UX | Pemeriksaan di aplikasi dapat diubah | Sama seperti web | Satu-satunya penegak otorisasi | Backend | Otorisasi fungsi, objek, dan properti di server pada setiap request |
| Identitas client | `Origin` bermakna di dalam browser | Tidak dapat dibuktikan dengan rahasia statis | Origin konten web | Menilai sinyal, bukan mempercayai klaim | Backend | API key aplikasi bukan autentikasi pengguna |
| Login pihak ketiga | Redirect penuh | Browser eksternal atau Custom Tabs | Jangan dipakai (RFC 8252) | Authorization server mendukung PKCE | Backend dan client | Authorization code + PKCE |

## Studi kasus konseptual: satu fitur, tiga client

**Konteks.** Perpustakaan Nusantara merilis fitur "perpanjang pinjaman" di website, aplikasi Android, dan
halaman bantuan WebView. Review desain lintas tim menemukan tujuh masalah. Semua temuan dan data
bersifat fiktif.

| No | Lingkungan | Temuan | Dampak | Perbaikan |
|---|---|---|---|---|
| 1 | Website | Access token disimpan di `localStorage` | Satu XSS dapat membaca token | Cookie sesi `HttpOnly`; server web memegang token |
| 2 | Website | Kode menganggap `fetch` yang tidak reject berarti sukses | `409` ditampilkan sebagai "Berhasil diperpanjang" | Periksa `response.ok` dan tampilkan problem details |
| 3 | Android | Interceptor menulis seluruh request, termasuk header `Authorization`, ke `logcat` | Token terbaca dari log | Log hanya konstanta dan ID korelasi; matikan log rinci di build rilis |
| 4 | Android | `certificates src="user"` berada di `base-config` | Build rilis memercayai CA yang dipasang pengguna | Pindahkan ke `debug-overrides` |
| 5 | WebView | Semua tautan dibuka di dalam WebView, termasuk situs luar | Konten tidak tepercaya tampil di dalam aplikasi | Allow-list host di `shouldOverrideUrlLoading` |
| 6 | Backend | Rate limit dilewati untuk `User-Agent` berawalan `PerpustakaanNusantara/` | Siapa pun dapat menghindari rate limit | Rate limit berdasarkan identitas, bukan header client |
| 7 | Backend | Endpoint `/v1/loans/{id}/renewals` hanya memeriksa token, tanpa kepemilikan pinjaman | Anggota dapat memperpanjang pinjaman orang lain | Kebijakan otorisasi objek untuk semua client |

**Pelajaran.** Temuan 1 sampai 5 adalah urusan client: masing-masing melemahkan perlindungan **pengguna
di lingkungannya sendiri**. Temuan 6 dan 7 adalah urusan backend dan berdampak pada **semua** client
sekaligus. Kedua kelompok perlu diperbaiki, tetapi hanya perbaikan di backend yang melindungi API dari
client yang dimodifikasi.

## Desain keamanan lintas platform

1. **Server adalah sumber kebenaran.** Autentikasi, otorisasi, validasi, dan batas sumber daya berada di
   backend dan berlaku sama untuk setiap client.
2. **Client melindungi penggunanya.** Setiap client memakai perlindungan terbaik di lingkungannya: cookie
   `HttpOnly` di web, Keystore dan NSC di Android, konfigurasi WebView yang ketat.
3. **Satu kontrak, beberapa client.** Dokumentasikan perbedaan perilaku per client di kontrak API
   ([OpenAPI](../08-secure-api-design/02-membaca-dokumentasi-api-dan-openapi.md)), misalnya cookie untuk
   web dan bearer token untuk Android.
4. **Header sesuai kebutuhan.** Kirim header keamanan browser untuk response yang dapat dirender
   browser; jangan menganggap header itu melindungi client native.
5. **Error yang konsisten.** Gunakan format problem details yang sama untuk semua client, agar setiap
   client dapat bereaksi dengan benar.

## Mitigasi: daftar periksa per peran

| Peran | Daftar periksa |
|---|---|
| Backend | Otorisasi di setiap request; tidak memakai header client untuk keputusan akses; `Cache-Control: no-store` untuk data pribadi; CORS allow-list persis bila dibutuhkan; problem details yang konsisten; pencabutan sesi per perangkat |
| Web | Cookie sesi `HttpOnly`, `Secure`, `__Host-`; tidak menyimpan token di `localStorage`; memeriksa `response.ok`; menampilkan data API sebagai teks; CSP untuk halaman |
| Android native | NSC tanpa *cleartext* dan tanpa CA pengguna di rilis; token dienkripsi dengan kunci Keystore; tidak ada data sensitif di log; timeout eksplisit; retry hanya untuk operasi aman; login melalui browser eksternal atau Custom Tabs |
| WebView | Hanya memuat domain sendiri; JavaScript dan akses file sesuai kebutuhan; tidak ada jembatan JavaScript untuk operasi sensitif; tidak meng-override error SSL; hapus cookie WebView saat logout |

## Pertimbangan keamanan

- **Perlindungan bawaan berbeda tujuannya.** Browser melindungi pengguna dari situs lain, Android
  melindungi data aplikasi dari aplikasi lain, dan backend melindungi data serta fungsi bisnis.
- **Nilai bawaan berubah antarversi.** Beberapa nilai bawaan WebView bergantung pada
  `targetSdkVersion`. Tetapkan pengaturan penting secara eksplisit.
- **Data *offline* adalah tanggung jawab aplikasi.** Header HTTP tidak mengatur basis data lokal.
- **Jangan menyamaratakan header.** Header keamanan browser tidak berpengaruh pada client native, dan
  tidak semua header wajib untuk semua API.

## Kesalahan pemahaman umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "CORS melindungi API dari aplikasi Android yang tidak resmi." | CORS ditegakkan browser dan WebView; HTTP client native tidak memeriksanya. |
| "WebView sama amannya dengan browser." | WebView tidak memiliki bilah alamat, dan keamanannya bergantung pada konfigurasi aplikasi. |
| "`fetch` yang tidak error berarti request berhasil." | `fetch` hanya reject untuk kegagalan jaringan; status `4xx`/`5xx` harus diperiksa. |
| "`Cache-Control: no-store` mencegah semua penyimpanan di aplikasi." | Header itu hanya mengatur cache HTTP, bukan basis data atau file yang ditulis aplikasi. |
| "Endpoint khusus aplikasi Android tidak diketahui orang lain." | Alamatnya ada di dalam APK; keamanan tidak boleh bergantung pada kerahasiaannya. |
| "Header `HttpOnly` melindungi cookie di aplikasi native." | `HttpOnly` adalah perlindungan browser terhadap JavaScript. |
| "Status `404` membuktikan objek tidak ada." | `404` dapat sengaja dipakai untuk menyembunyikan objek; status code saja tidak membuktikan kerentanan. |

## Poin kunci

> **Poin kunci:**
> - Perlindungan client melindungi pengguna dan perangkat; perlindungan API hanya dapat ditegakkan di
>   server.
> - Browser menambahkan `Origin`, `Cookie`, dan `Sec-Fetch-*` secara otomatis; aplikasi native menyusun
>   semua header sendiri.
> - CORS berlaku di browser dan WebView, tidak di HTTP client native, dan bukan mekanisme otorisasi.
> - `fetch` tidak reject untuk status error; client harus membedakan error jaringan dan status HTTP.
> - Simpan token Android dengan kunci Keystore, jangan menulisnya ke log, dan pakai NSC tanpa
>   *cleartext*.
> - WebView perlu konfigurasi eksplisit: batasi navigasi, jangan melewati error SSL, dan hindari jembatan
>   JavaScript untuk operasi sensitif.

## Pertanyaan evaluasi

1. Jelaskan dengan analogi tiga pintu mengapa otorisasi tidak boleh bergantung pada perlindungan di
   client.
2. Sebuah API hanya dipakai aplikasi Android native. Apakah API itu memerlukan header CORS? Apakah
   memerlukan `X-Content-Type-Options`? Jelaskan.
3. Kode JavaScript menampilkan "Berhasil" setiap kali `await fetch(...)` tidak melempar error. Skenario
   apa yang membuat kode ini menyesatkan pengguna, dan bagaimana memperbaikinya?
4. Mengapa data riwayat pinjaman yang disimpan aplikasi Android untuk mode *offline* tidak terlindungi
   oleh `Cache-Control: no-store`? Apa yang harus dilakukan aplikasi?
5. Bandingkan penyimpanan access token di `localStorage`, cookie `HttpOnly`, dan Android Keystore.
6. Mengapa dokumentasi Android melarang aplikasi menanyakan kepada pengguna apakah ingin melanjutkan
   setelah error SSL di WebView?
7. Tim mengusulkan agar rate limit tidak berlaku untuk `User-Agent` aplikasi resmi. Apa risikonya?

## Referensi

- MDN Web Docs — `Window.fetch()`: https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch
- MDN Web Docs — Web Storage API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API
- OWASP HTML5 Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html
- OWASP REST Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
- WHATWG Fetch Standard: https://fetch.spec.whatwg.org/
- Android Developers — `WebSettings`: https://developer.android.com/reference/android/webkit/WebSettings
- Android Developers — `WebViewClient`: https://developer.android.com/reference/android/webkit/WebViewClient
- Android Developers — `CookieManager`: https://developer.android.com/reference/android/webkit/CookieManager
- Android Developers — `HttpURLConnection`: https://developer.android.com/reference/java/net/HttpURLConnection
- Android Developers — `HttpResponseCache`: https://developer.android.com/reference/android/net/http/HttpResponseCache
- Android Developers — Network security configuration: https://developer.android.com/privacy-and-security/security-config
- Android Developers — Android Keystore system: https://developer.android.com/privacy-and-security/keystore
- Android Developers — Access app-specific files: https://developer.android.com/training/data-storage/app-specific
- Android Developers — Insecure WebView native bridges: https://developer.android.com/privacy-and-security/risks/insecure-webview-native-bridges
- Android Developers — Log info disclosure: https://developer.android.com/privacy-and-security/risks/log-info-disclosure
- AndroidX Security release notes: https://developer.android.com/jetpack/androidx/releases/security
- RFC 8252 — OAuth 2.0 for Native Apps: https://www.rfc-editor.org/rfc/rfc8252.html
- RFC 9700 — Best Current Practice for OAuth 2.0 Security: https://www.rfc-editor.org/rfc/rfc9700.html
- RFC 9846 — TLS 1.3 (Juli 2026, menggantikan RFC 8446): https://www.rfc-editor.org/rfc/rfc9846.html

Terakhir diverifikasi: 2026-12-24.
