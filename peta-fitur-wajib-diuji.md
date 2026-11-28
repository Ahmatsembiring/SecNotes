# Peta Fitur Wajib Diuji — Dari Sudut Pandang Fitur, Bukan Kelas Kerentanan

> Dokumen ini melengkapi seri `owasp-top10/` kita. Bedanya: dokumen
> `owasp-top10/A0X-*.md` disusun **per kelas kerentanan** ("ini SSRF,
> di mana saja bisa muncul?"). Dokumen ini disusun **per fitur
> aplikasi** ("ini fitur login, kelas kerentanan apa saja yang relevan
> dan kenapa fitur ini secara teknis rawan?") — cara pakai yang lebih
> natural saat baru membuka target baru dan menyusuri menu/fitur satu
> per satu. Murni belajar/referensi — eksekusi nyata tetap ikut
> `AGENTS.md`.

---

## Cara Membaca Dokumen Ini

Tiap fitur punya 4 kolom:

- **Kenapa wajib diuji (root cause teknis)** — alasan struktural kenapa
  fitur ini secara konsisten jadi sumber bug, bukan cuma "biasanya ada
  bug di sini" tanpa penjelasan.
- **Kelas kerentanan relevan** — dipetakan ke file `owasp-top10/A0X-*`
  yang sudah kita bahas, supaya bisa lanjut baca detail teknik di sana.
- **Yang spesifik dicek** — pertanyaan konkret untuk diajukan ke fitur
  itu saat testing, bukan teori abstrak.
- **Sinyal recon** — tanda di UI/network traffic yang menunjukkan fitur
  ini ada dan worth diperiksa.

---

## 1. Autentikasi (Login / Register / Logout)

| | |
|---|---|
| **Kenapa wajib diuji** | Ini **satu-satunya** titik di mana identitas pertama kali ditetapkan — setiap keputusan otorisasi di seluruh aplikasi berakar dari sini. Bug di sini punya blast radius terbesar karena berdampak ke SEMUA fitur lain yang bergantung pada identitas, bukan cuma fitur ini sendiri. |
| **Kelas kerentanan relevan** | `A07` (brute-force, session management, password reset), `A03` (SQLi di query auth — titik paling klasik historically) |
| **Yang spesifik dicek** | Apakah ada rate-limit/lockout? Apakah pesan error beda untuk "user tidak ada" vs "password salah" (user enumeration oracle)? Apakah session ID di-regenerate setelah login (anti session-fixation)? Apakah "remember me" punya masa berlaku wajar? |
| **Sinyal recon** | Form login dengan field username+password sederhana (kandidat SQLi manual-query lama); redirect setelah login yang membawa parameter `returnUrl`/`next` (kandidat open-redirect, lihat juga §13) |

## 2. Lupa Password / Reset Password

| | |
|---|---|
| **Kenapa wajib diuji** | Fitur ini **secara desain** harus bisa memberi akses tanpa password — itu sendiri sudah risiko tinggi. Ditambah fitur ini sering dibangun belakangan (setelah login utama), kadang kualitas kodenya tidak sama ketat dengan flow login utama. |
| **Kelas kerentanan relevan** | `A07` §Bagian II (host header injection ke link reset, token predictability), `A02` §Bagian VI (insufficient randomness pada token) |
| **Yang spesifik dicek** | Dari mana domain di link reset diambil (header `Host` vs config server)? Apakah token expire? Apakah token single-use (invalid setelah dipakai sekali)? Apakah ada rate-limit pengiriman email reset? |
| **Sinyal recon** | Link reset dengan token di query string yang panjang/formatnya terlihat predictable (timestamp-based, bukan random panjang) |

## 3. Manajemen Sesi (Session/Token Lifecycle)

| | |
|---|---|
| **Kenapa wajib diuji** | Sesi adalah **representasi identitas yang bertahan** setelah login — kalau mekanismenya lemah, satu kali login sukses bisa "dibajak" berkali-kali tanpa perlu ulangi proses auth sama sekali. |
| **Kelas kerentanan relevan** | `A07` §Bagian III (session fixation, logout tidak invalidate server-side), `A02` §Bagian V (atribut cookie `HttpOnly`/`Secure`/`SameSite`), JWT key confusion (`celah-kritis-dan-sinyal-arsitektur.md` §3) |
| **Yang spesifik dicek** | Apakah logout benar-benar invalidate di server, atau cuma hapus cookie client? Apakah token bisa dipakai lagi setelah logout? Kalau JWT: `alg` apa, `jwks.json` publik atau tidak? |
| **Sinyal recon** | Format token — JWT (3 bagian dipisah titik, base64) vs session ID opaque; cookie flags di response `Set-Cookie` |

## 4. Profil & Pengaturan Akun

| | |
|---|---|
| **Kenapa wajib diuji** | Endpoint update profil hampir selalu menerima **banyak field sekaligus** dalam satu body request — kandidat utama mass assignment, karena developer sering bind seluruh body ke model tanpa whitelist eksplisit. |
| **Kelas kerentanan relevan** | `A01` §3.7 (BAC-mass-assignment-auth) |
| **Yang spesifik dicek** | Field apa saja yang muncul di response GET profil tapi TIDAK ada di form update resmi? Coba selipkan field itu (`role`, `isAdmin`, `tenantId`, `verified`) di body PUT/PATCH. |
| **Sinyal recon** | Response `GET /profile` yang field-nya lebih banyak dari yang ditampilkan di form edit UI |

## 5. Upload File

| | |
|---|---|
| **Kenapa wajib diuji** | Upload file adalah **satu-satunya** titik di mana attacker mengirim **konten biner mentah** ke server, bukan sekadar string di parameter — server harus memproses konten itu (parsing, konversi, storage) yang membuka banyak permukaan serangan berbeda sekaligus (path traversal di nama file, RCE via library pemrosesan, XXE kalau formatnya XML-based seperti DOCX/SVG). |
| **Kelas kerentanan relevan** | `A03` (RCE via file processing — §5.3 di `celah-kritis-dan-sinyal-arsitektur.md`), `A06` (library pemrosesan file versi lama dengan CVE) |
| **Yang spesifik dicek** | Validasi tipe file berdasarkan apa (ekstensi? MIME header dari client? magic byte sesungguhnya?)? Nama file dari user dipakai langsung untuk path penyimpanan (path traversal via `../../`)? Format file di-parsing library apa, versi berapa? |
| **Sinyal recon** | Fitur upload avatar/dokumen/import data; respons setelah upload yang menyebutkan nama tool pemrosesan (ImageMagick, LibreOffice) di error message |

## 6. Export / Generate Report (PDF, CSV, Excel)

| | |
|---|---|
| **Kenapa wajib diuji** | Ini kombinasi **dua risiko sekaligus**: (1) sering memakai **library rendering pihak ketiga** (wkhtmltopdf, Puppeteer, PhantomJS) yang kalau data user masuk ke dalam template render tanpa sanitasi = SSTI/SSRF; (2) **download hasilnya** (`/exports/{jobId}/download`) adalah fitur sekunder yang authz-nya sering lebih lemah dari endpoint create job-nya (lihat A01 §5, Kelompok 1). |
| **Kelas kerentanan relevan** | `A01` §5 Kelompok 1 (IDOR di endpoint download), `A03` (SSTI di template rendering), `A10` (SSRF kalau rendering engine fetch resource eksternal dari data user) |
| **Yang spesifik dicek** | Apakah `jobId` predictable/sequential? Apakah endpoint download re-cek ownership, atau cuma cek "job ini ada"? Kalau report berisi data yang user-controllable (nama, komentar), apakah bisa diselipkan payload template/HTML? |
| **Sinyal recon** | Tombol "Export to PDF/CSV", job async dengan polling status, URL download yang terpisah dari endpoint create |

## 7. Search / Filter / Sorting

| | |
|---|---|
| **Kenapa wajib diuji** | Fitur dengan **fleksibilitas tinggi** (banyak kombinasi filter, sorting dinamis) secara struktural lebih sering dibangun dengan query string-building manual dibanding endpoint CRUD sederhana yang bisa sepenuhnya diamankan ORM standar — fleksibilitas dan keamanan sering berbanding terbalik di sini. |
| **Kelas kerentanan relevan** | `A03` §Bagian I (SQLi, khususnya parameter `sort`/`order_by` yang sulit diparameterize dengan placeholder biasa) |
| **Yang spesifik dicek** | Parameter sorting menerima nama kolom langsung dari user? Filter kombinasi kompleks (operator `gt`/`lt`/`contains` di GraphQL/REST) divalidasi terhadap whitelist operator yang diizinkan? |
| **Sinyal recon** | Parameter `sort=`, `order=`, `filter[field]=`, query builder UI "advanced search" |

## 8. Pembayaran / Checkout / Keranjang Belanja

| | |
|---|---|
| **Kenapa wajib diuji** | Ini satu-satunya fitur di mana **logika bisnis = uang sungguhan** — bug yang di fitur lain "cuma" soal akses data, di sini langsung berarti kerugian finansial langsung terukur. Juga sering jadi contoh klasik **insecure design** (A04): harga/total dihitung di client lalu dipercaya server. |
| **Kelas kerentanan relevan** | `A04` §Bagian II (trust boundary violation — harga dihitung di client), business-logic (race condition pada redeem voucher — lihat `celah-kritis-dan-sinyal-arsitektur.md` §1 race condition) |
| **Yang spesifik dicek** | Apakah total harga dikirim client sebagai angka jadi, atau dihitung ulang server dari item+quantity+harga di database? Voucher/diskon bisa di-stack berkali-kali (replay request yang sama)? Quantity negatif/nol diterima? |
| **Sinyal recon** | Request checkout yang membawa field `totalPrice`/`finalAmount` sebagai angka eksplisit (bukan cuma `items: [{id, qty}]`) |

## 9. Admin Panel / Dashboard Internal

| | |
|---|---|
| **Kenapa wajib diuji** | Secara desain fitur ini **seharusnya** hanya bisa diakses role tertentu — satu-satunya pertahanan biasanya murni logic authz di backend (bukan ada "lapisan lain" seperti enkripsi atau rate-limit yang bisa jadi fallback). Kalau authz-nya gagal, dampaknya otomatis maksimal (akses penuh fungsi admin). |
| **Kelas kerentanan relevan** | `A01` §3.3 (BAC-BFLA) |
| **Yang spesifik dicek** | Kalau UI blank/error saat diakses role biasa — apakah network request ke backend tetap 200 dengan data (backend yang menentukan aman, bukan tampilan UI)? Route admin ada di JS bundle tapi tidak linked dari navigasi? |
| **Sinyal recon** | Route string di JS bundle (`/admin`, `ils-admin-*`) yang tidak pernah muncul di navigasi untuk role biasa |

## 10. Manajemen Role & Permission

| | |
|---|---|
| **Kenapa wajib diuji** | Ini fitur yang **mendefinisikan** seluruh model otorisasi aplikasi — bug di sini bukan cuma satu akses salah, tapi bisa merusak asumsi dasar seluruh sistem authz (misal: role baru yang dibuat user biasa ternyata punya permission admin secara default). |
| **Kelas kerentanan relevan** | `A01` §3.5 (BAC-vertical-privesc) |
| **Yang spesifik dicek** | Siapa yang boleh membuat/mengubah role custom? Apakah role baru bisa diberi permission yang melebihi permission si pembuat role sendiri (privilege escalation lewat role creation, bukan assignment langsung)? |
| **Sinyal recon** | Fitur "custom role"/"create permission group" di aplikasi B2B/enterprise |

## 11. Organisasi/Tenant & Workspace Management

| | |
|---|---|
| **Kenapa wajib diuji** | Satu-satunya fitur yang kalau bobol, dampaknya **seluruh pelanggan platform sekaligus**, bukan satu user — blast radius terbesar di kategori BAC (lihat pembahasan detail di `A01` §3.6). |
| **Kelas kerentanan relevan** | `A01` §3.6 (BAC-multitenant-isolation) |
| **Yang spesifik dicek** | Tenant ID dari mana (client-controlled vs server-derived dari session)? Endpoint "switch organization" validasi membership? |
| **Sinyal recon** | Fitur "switch workspace"/multi-organization di satu akun, subdomain per tenant |

## 12. Notifikasi & Messaging (Internal Chat, Komentar, Activity Feed)

| | |
|---|---|
| **Kenapa wajib diuji** | Fitur "sekunder" klasik — tim dev fokus hardening resource utama (misal "submission"/"order"), lalu fitur komentar/notifikasi di atasnya dibangun belakangan dengan asumsi "pasti sudah aman karena nested di resource yang sudah aman" — asumsi yang sering salah (lihat studi kasus RedStorm, A01 §8.3). |
| **Kelas kerentanan relevan** | `A01` §5 Kelompok 1, §8.3 (BAC-BOLA, inkonsistensi antar-endpoint nested) |
| **Yang spesifik dicek** | Apakah endpoint child/nested (reply komentar, notifikasi individual) punya ownership check SENDIRI, atau cuma "warisan" asumsi dari endpoint parent? |
| **Sinyal recon** | Dua endpoint berbeda untuk "resource utama" vs "sub-resource"-nya (comment vs child-comment, notification list vs notification detail) |

## 13. Fitur Share / Invite / Kolaborasi

| | |
|---|---|
| **Kenapa wajib diuji** | Fitur ini secara desain **memperluas** lingkup akses dari satu user ke user lain — titik di mana "scope creep" paling sering terjadi: scope yang diberikan lebih lebar dari yang dimaksud, atau akses yang sudah dicabut tidak benar-benar revoke. |
| **Kelas kerentanan relevan** | `A01` §5 Kelompok 4 (BAC-horizontal-privesc, workflow-authz-bypass untuk invite hijacking) |
| **Yang spesifik dicek** | Remove collaborator benar-benar revoke akses yang SUDAH terbit (link yang sudah dibagikan masih valid?), atau cuma hapus dari daftar tapi akses lama tetap jalan? Invite token terikat ke email spesifik, atau bisa diklaim akun manapun yang punya token? |
| **Sinyal recon** | Fitur "share link"/"invite by email" dengan token di URL |

## 14. Login Pihak Ketiga (OAuth/SSO)

| | |
|---|---|
| **Kenapa wajib diuji** | Flow ini melibatkan **pertukaran data sensitif (code/token) lewat URL**, satu-satunya titik di mana identitas datang dari sistem EKSTERNAL yang tidak sepenuhnya dikontrol aplikasi — titik integrasi seperti ini secara konsisten jadi tempat asumsi keamanan antar sistem berbeda saling bertabrakan. |
| **Kelas kerentanan relevan** | `A07` §Bagian V (OAuth/SSO misconfiguration — kebocoran code lewat analytics, pentingnya PKCE) |
| **Yang spesifik dicek** | Apakah PKCE aktif (`code_challenge_method=S256`)? Apakah halaman callback punya script analytics yang bisa membawa `code` di URL ke pihak ketiga? `redirect_uri` divalidasi exact-match? |
| **Sinyal recon** | URL callback dengan parameter `code=`/`state=` di query string, script GTM/Analytics terpasang global termasuk di halaman callback itu |

## 15. API Publik (REST/GraphQL) & Dokumentasi (Swagger/OpenAPI)

| | |
|---|---|
| **Kenapa wajib diuji** | Dokumentasi API yang terbuka adalah **peta attack surface gratis** — attacker tidak perlu crawl UI, tinggal baca schema untuk tahu semua endpoint termasuk yang tidak pernah dipakai UI publik (admin-only mutation, field sensitif). |
| **Kelas kerentanan relevan** | `A05` §Bagian III (unnecessary endpoint exposed), `A01` §3.2 (inkonsistensi authz antar versi API) |
| **Yang spesifik dicek** | Introspection GraphQL aktif? Endpoint v1 vs v2 untuk resource yang sama punya authz konsisten? Mobile API vs web API untuk backend sama? |
| **Sinyal recon** | `/swagger-ui.html`, `/api-docs`, `/graphql` dengan introspection berhasil |

## 16. Webhook & Integrasi Pihak Ketiga

| | |
|---|---|
| **Kenapa wajib diuji** | Server **menerima** callback dari luar DAN kadang **mengirim** request keluar (test webhook, konfirmasi URL) — dua arah ini sama-sama berisiko: masuk rawan spoofing (tidak ada verifikasi signature dari pengirim), keluar rawan SSRF (server fetch URL yang dikontrol attacker). |
| **Kelas kerentanan relevan** | `A10` (SSRF — konfigurasi URL webhook custom), `A08` §Bagian III (CI/CD-adjacent, verifikasi signature payload masuk) |
| **Yang spesifik dicek** | Webhook masuk — apakah signature payload diverifikasi (HMAC) sebelum diproses? Webhook keluar (test/konfirmasi URL) — apakah bisa diarahkan ke `127.0.0.1`/metadata cloud? |
| **Sinyal recon** | Halaman settings "Configure webhook URL", tombol "Test webhook"/"Send test event" |

## 17. Halaman Error & Endpoint Debug/Management

| | |
|---|---|
| **Kenapa wajib diuji** | Komponen ini **seharusnya** dimatikan sebelum produksi, tapi karena sifatnya "tidak terlihat di navigasi normal", sering lolos dari checklist pre-deploy — satu-satunya cara menemukannya adalah mencoba path yang dikenal secara eksplisit. |
| **Kelas kerentanan relevan** | `A05` §Bagian I & III (verbose error, Actuator/`.git`/`.env` exposed) |
| **Yang spesifik dicek** | Payload malformed yang sengaja memicu exception — bocorkan stack trace? Endpoint `/actuator/*`, `/.git/`, `/.env` accessible? |
| **Sinyal recon** | Framework terdeteksi dari header/error page (ASP.NET, Spring Boot, Django) — tiap framework punya path debug khas sendiri |

## 18. Subdomain Legacy / Staging / Hasil Akuisisi

| | |
|---|---|
| **Kenapa wajib diuji** | Aset yang **tidak dalam siklus deployment aktif** (staging lama, subdomain dari produk yang diakuisisi, API versi lama yang "katanya sudah mati") secara konsisten ketinggalan proses hardening ulang yang diterapkan ke aset utama — bukan karena sengaja dibiarkan rentan, tapi karena **tidak ada yang sadar aset itu masih hidup**. |
| **Kelas kerentanan relevan** | `A06` (komponen/versi EOL), `A05` (config lama yang tidak pernah direvisi) |
| **Yang spesifik dicek** | Subdomain `staging-`, `old-`, `legacy-`, `admin-` — masih live? Pakai kredensial/config yang sama longgarnya dengan saat development? |
| **Sinyal recon** | Hasil enumerasi subdomain yang variatif namanya (bukan cuma `www`/`api`), sertifikat TLS yang expired/self-signed di subdomain tertentu (indikasi tidak di-maintain) |

---

## Cara Memakai Peta Ini saat Membuka Target Baru

1. Susuri menu/navigasi aplikasi, cocokkan tiap fitur yang ditemukan
   dengan baris di tabel ini — tandai fitur yang ADA di target.
2. Untuk tiap fitur yang ada, baca kolom "yang spesifik dicek" sebagai
   pertanyaan awal, dan baca file `owasp-top10/A0X-*.md` yang
   direferensikan untuk teknik detail.
3. Prioritaskan fitur yang §5-§13 (mass-assignment, export, share/invite,
   multitenant) di atas CRUD generik — ini selaras dengan checklist
   prioritas `AGENTS.md` §4.1.2 yang sudah terbukti yield lebih tinggi
   dibanding menembak endpoint utama secara acak.
4. Fitur yang TIDAK ada di target — tandai `n/a`, jangan dipaksa cari.

---

## Referensi Internal

| Sumber | Fungsi |
|---|---|
| `owasp-top10/A01-broken-access-control.md` §4.1.2 (via AGENTS.md §4.1.2) | Checklist fitur under-tested versi lengkap per kelompok |
| `owasp-top10/A0X-*.md` | Detail teknik tiap kelas kerentanan yang direferensikan di tabel |
| `celah-kritis-dan-sinyal-arsitektur.md` | Peta teknologi/arsitektur → kelas kerentanan (komplemen dari peta fitur ini) |
