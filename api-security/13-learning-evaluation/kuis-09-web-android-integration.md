---
description: "Kuis Modul 09 — Web & Android Integration: CORS dan client native, perilaku fetch, penyimpanan per lingkungan, header browser pada API untuk aplikasi native, error SSL di WebView, data offline, Network Security Configuration, dan header yang dapat diisi client."
related:
  - api-security/09-web-android-integration/01-cross-platform-security-concepts.md
  - api-security/09-web-android-integration/02-peta-keterkaitan-web-android-api.md
---

# Kuis 09 — Web & Android Integration

Kuis ini menguji pemahaman Modul 09. Materi yang diuji:
[Cross-Platform Security Concepts](../09-web-android-integration/01-cross-platform-security-concepts.md) dan
[Peta keterkaitan Web, Android, dan API](../09-web-android-integration/02-peta-keterkaitan-web-android-api.md).

```quiz
id: api-m09-q01
type: truefalse
level: dasar
statement: "Konfigurasi CORS yang ketat di server mencegah aplikasi Android yang sudah dimodifikasi memanggil API."
answer: false
explanation: "CORS ditegakkan oleh browser dan WebView. HTTP client native tidak menerapkan CORS, dan client non-browser dapat mengisi header `Origin` dengan nilai apa pun. Pembatasan akses dilakukan dengan autentikasi dan otorisasi di server."
```

```quiz
id: api-m09-q02
type: single
level: dasar
question: "Kode JavaScript menampilkan 'Berhasil' setiap kali `await fetch(...)` tidak melempar error. Mengapa ini keliru?"
options:
  - text: "`fetch` hanya reject untuk kegagalan seperti error jaringan; response dengan status `4xx` atau `5xx` tetap dianggap selesai, sehingga `response.ok` atau `response.status` harus diperiksa."
    correct: true
    why: "MDN menjelaskan bahwa promise `fetch` tidak reject untuk status error seperti `404` atau `504`."
  - text: "`fetch` selalu reject untuk status selain `200`."
    why: "Itu perilaku sebagian pustaka lain, bukan `fetch`."
  - text: "`fetch` tidak dapat dipakai untuk request `POST`."
    why: "`fetch` mendukung semua method."
  - text: "Masalahnya hanya karena tidak ada timeout."
    why: "Timeout penting, tetapi tidak menjelaskan mengapa status error dianggap berhasil."
explanation: "Bedakan kegagalan jaringan, yaitu tidak ada response, dari response dengan status error."
```

```quiz
id: api-m09-q03
type: matching
level: menengah
question: "Cocokkan lingkungan dengan cara menyimpan kredensial atau data sensitif yang dianjurkan."
pairs:
  - left: "Website (ID sesi)"
    right: "Cookie HttpOnly yang tidak dapat dibaca JavaScript"
  - left: "Android native (token)"
    right: "Dienkripsi dengan kunci dari Android Keystore"
  - left: "WebView halaman bantuan"
    right: "Tidak membawa token; hanya memuat konten publik"
  - left: "Backend API"
    right: "Hanya mengirim properti yang dibutuhkan client"
explanation: "OWASP HTML5 Security Cheat Sheet melarang menyimpan ID sesi di local storage karena data itu selalu dapat diakses JavaScript."
```

```quiz
id: api-m09-q04
type: http
level: menengah
question: "API berikut hanya dipakai aplikasi Android native. Response-nya tidak memiliki header CORS maupun Content-Security-Policy. Pernyataan mana yang benar?"
code: |
  HTTP/1.1 200 OK
  Content-Type: application/json
  Cache-Control: no-store

  {"loanId": "L-2041", "dueDate": "2027-01-21"}
lang: http
options:
  - text: "Ketiadaan header CORS dan CSP tidak membuat API ini rentan, karena header tersebut adalah arahan untuk browser; `Content-Type` dan `Cache-Control` tetap relevan."
    correct: true
    why: "REST Security Cheat Sheet menyatakan header untuk browser tidak berpengaruh pada client non-browser. Tidak semua header wajib untuk semua API."
  - text: "API ini pasti rentan karena tidak memiliki semua header keamanan."
    why: "Status keamanan dinilai dari desain dan kontrol, bukan dari jumlah header."
  - text: "Aplikasi Android akan menolak response ini karena tidak ada header CORS."
    why: "HTTP client native tidak memeriksa CORS."
  - text: "`Cache-Control: no-store` tidak berarti apa pun bagi aplikasi Android."
    why: "Bila aplikasi memasang cache HTTP, cache itu menghormati `Cache-Control`."
explanation: "Pilih header berdasarkan jenis response dan jenis client yang memakainya."
```

```quiz
id: api-m09-q05
type: single
level: menengah
question: "Bagaimana aplikasi seharusnya menangani `onReceivedSslError` pada WebView?"
options:
  - text: "Tidak melanjutkan pemuatan; perilaku bawaannya membatalkan, dan dokumentasi Android melarang menanyakan keputusan itu kepada pengguna."
    correct: true
    why: "Dokumentasi `WebViewClient` menyatakan aplikasi selalu memanggil `cancel()` dan tidak pernah melanjutkan melewati error."
  - text: "Memanggil `proceed()` agar halaman tetap tampil."
    why: "Melanjutkan melewati error sertifikat menghilangkan perlindungan TLS."
  - text: "Menampilkan dialog dan membiarkan pengguna memilih."
    why: "Pengguna tidak memiliki informasi untuk memutuskan dengan benar, dan dokumentasi melarang pola ini."
  - text: "Memuat ulang halaman memakai `http://`."
    why: "Itu menghilangkan enkripsi sama sekali."
explanation: "Error sertifikat diperlakukan sebagai kegagalan, bukan peringatan yang dapat diabaikan."
```

```quiz
id: api-m09-q06
type: truefalse
level: menengah
statement: "Bila API mengirim `Cache-Control: no-store`, aplikasi Android otomatis tidak dapat menyimpan riwayat pinjaman di basis data lokalnya."
answer: false
explanation: "`Cache-Control` hanya mengatur cache HTTP. Data yang ditulis aplikasi ke basis data atau file untuk mode offline berada di luar jangkauan header itu, sehingga aplikasi harus memutuskan sendiri apa yang disimpan, mengenkripsinya, dan menghapusnya saat logout."
```

```quiz
id: api-m09-q07
type: single
level: lanjut
question: "Konfigurasi Network Security Configuration berikut dipakai di build rilis. Apa masalahnya?"
code: |
  <network-security-config>
      <base-config cleartextTrafficPermitted="false">
          <trust-anchors>
              <certificates src="system" />
              <certificates src="user" />
          </trust-anchors>
      </base-config>
  </network-security-config>
lang: xml
options:
  - text: "Build rilis ikut memercayai CA yang dipasang pengguna; elemen `certificates src=\"user\"` seharusnya hanya berada di `debug-overrides`."
    correct: true
    why: "`debug-overrides` hanya berlaku bila aplikasi debuggable, sehingga build rilis hanya memercayai CA sistem."
  - text: "`cleartextTrafficPermitted=\"false\"` membuat aplikasi tidak dapat memakai HTTPS."
    why: "Atribut itu menolak HTTP tanpa enkripsi, bukan HTTPS."
  - text: "Tidak ada masalah karena CA sistem tetap dipercaya."
    why: "Menambah CA pengguna memperluas pihak yang sertifikatnya diterima aplikasi."
  - text: "Konfigurasi ini hanya berlaku untuk WebView."
    why: "Network Security Configuration mengatur koneksi aplikasi melalui stack jaringan platform."
explanation: "Pisahkan konfigurasi pengembangan dan rilis agar kemudahan debugging tidak terbawa ke produksi."
```

```quiz
id: api-m09-q08
type: case
level: lanjut
question: "Bagaimana sebaiknya tim menanggapi usulan ini?"
scenario: "Tim mengusulkan agar rate limit tidak berlaku untuk request yang memiliki `User-Agent` berawalan `PerpustakaanNusantara/`, karena aplikasi resmi sering terkena batas saat sinkronisasi."
options:
  - text: "Menolak usulan; rate limit didasarkan pada identitas terverifikasi, dan batas untuk sinkronisasi disesuaikan secara terukur, misalnya dengan endpoint sinkronisasi yang lebih efisien."
    correct: true
    why: "`User-Agent` dapat diisi siapa pun. Pengecualian berdasarkan header client sama dengan membuka pengecualian untuk semua orang."
  - text: "Menerima usulan karena hanya aplikasi resmi yang mengetahui format `User-Agent` tersebut."
    why: "Format itu terlihat di setiap request dan di dalam APK."
  - text: "Menerima usulan asalkan `User-Agent` dienkripsi."
    why: "Nilai yang dikirim client tetap dapat ditiru."
  - text: "Menghapus rate limit untuk semua client."
    why: "Itu membuka risiko API4 dan API6 bagi seluruh API."
explanation: "Keputusan akses dan batas tidak boleh bergantung pada header yang dapat diisi client."
```

Terakhir diverifikasi: 2026-12-24.
