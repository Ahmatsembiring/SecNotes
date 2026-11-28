# A01:2021 — Broken Access Control (BAC)

> Pembahasan tuntas: definisi, arsitektur yang wajib dipetakan, fitur
> tempat BAC biasanya ditemukan, teknik deteksi/pembuktian, jebakan umum
> (false-positive), dan studi kasus nyata dari target internal kita.
> Murni belajar — eksekusi tetap ikut `AGENTS.md` §1-§4.

---

## 1. Posisi A01 di OWASP Top 10

| Fakta | Detail |
|---|---|
| Ranking 2021 | **#1** (naik dari #5 di edisi 2017) |
| Prevalensi | 94% aplikasi yang diuji OWASP punya minimal 1 instance BAC |
| Kenapa paling sering | Authorization adalah logika **custom per-aplikasi** — tidak ada satu library/framework yang otomatis benar untuk semua kasus bisnis, beda dengan misalnya SQL injection yang sudah punya mitigasi standar (prepared statement) |
| Severity tipikal | Medium–Critical, tergantung blast radius (1 user vs seluruh tenant) |

### Tiga pertanyaan inti yang selalu harus dijawab untuk setiap endpoint

| Pertanyaan | Kelas BAC yang relevan kalau jawabannya "tidak divalidasi" |
|---|---|
| **Siapa** yang memanggil (role apa)? | BFLA, vertical-privesc |
| **Object/resource** mana yang diakses — apakah milik pemanggil? | BOLA/IDOR, horizontal-privesc |
| **Tenant/organisasi** mana yang punya object ini — sama dengan tenant pemanggil? | Multitenant-isolation |

Kalau ketiga pertanyaan ini dijawab dengan benar oleh server di **setiap**
endpoint, BAC tidak ada. Hampir semua bug BAC adalah kasus di mana satu
dari tiga pertanyaan ini lolos tanpa dicek — biasanya di endpoint yang
"terasa sekunder" sehingga dianggap tidak perlu recheck seketat endpoint
utama.

---

## 2. Taksonomi 8 Sub-Kategori (Katalog Internal)

| Sub-kategori | Pembeda Utama | Pertanyaan yang Gagal Dijawab |
|---|---|---|
| **BAC-IDOR** | Resource umum (file, invoice, laporan, link publik/sekali-pakai) — ID langsung dimanipulasi di URL/parameter | Object |
| **BAC-BOLA** | Spesifik API terstruktur (REST/GraphQL) — gagal di level resolver/controller, termasuk cross-user DAN cross-tenant | Object |
| **BAC-BFLA** | Bukan soal objek, tapi soal **fungsi** — endpoint admin dipanggil role biasa karena role-check hilang total | Siapa |
| **BAC-horizontal-privesc** | User A ambil aksi/lihat data user B yang **setara level role** — fokus ke account takeover parsial/fungsional, bukan sekadar baca 1 object | Object (tapi fokus pada aksi, bukan baca) |
| **BAC-vertical-privesc** | Role rendah dapat kapabilitas lebih tinggi — rutenya lewat **ubah atribut role/permission milik sendiri** (token/session/parameter `role`) | Siapa |
| **BAC-multitenant-isolation** | Isolasi antar organisasi gagal — butuh **2 tenant independen** untuk bukti, bukan 2 user di tenant sama | Tenant |
| **BAC-mass-assignment-auth** | Field otorisasi (`role`, `isAdmin`, `ownerId`, `tenantId`) diselipkan di body dan diproses walau tidak ada di form resmi | Siapa / Tenant (lewat injeksi field) |
| **BAC-workflow-authz-bypass** | Otorisasi hilang di titik transisi state (approval/cancel/disbursement) — bisa terjadi walau object-level & function-level check individual lolos | Urutan proses / siapa boleh approve punya siapa |

---

## 3. Deep-Dive per Sub-Kategori

### 3.1 BAC-IDOR

| Aspek | Detail |
|---|---|
| **Root cause arsitektur** | Server menganggap "kalau ID-nya tahu, berarti boleh akses" — tidak ada ownership check sama sekali, atau ownership check ada tapi ID predictable (sequential/base64 numerik) sehingga ID valid lain bisa ditebak. |
| **Fitur tipikal** | Invoice/laporan PDF, link download sekali-pakai, notifikasi, pesan, lampiran dokumen, kupon/voucher dengan ID di route. |
| **Bentuk ID yang rawan** | Numerik sequential (`/invoice/1023`), UUID yang predictable (timestamp-based, bukan random cryptographic), hash pendek, composite key yang bisa ditebak sebagian. |
| **Cara deteksi** | Ambil 2 resource ID dari 2 akun berbeda, bandingkan incrementnya — kalau predictable, enumerasi feasible. Ganti ID punya sendiri dengan ID korban di parameter/path/body. |
| **Red flag di recon** | ID muncul di response endpoint lain (list), di URL yang dibagikan/di-share, di export file, atau di notifikasi email. |

### 3.2 BAC-BOLA

| Aspek | Detail |
|---|---|
| **Root cause arsitektur** | Authorization check ada di level **route/middleware umum**, tapi resolver/controller spesifik untuk object tertentu tidak re-cek ownership — atau authz diterapkan **tidak konsisten** antar versi API/jalur akses yang return object sama. |
| **Fitur tipikal** | REST endpoint `/api/v1/order/{id}`, GraphQL resolver `order(id)`, endpoint v2 yang lupa diberi check yang sudah ada di v1. |
| **Pola inkonsistensi klasik** | `/api/v1/order/{id}` dicek ownership, tapi `/api/v2/orders/{id}` (endpoint baru, dibuat tim/waktu berbeda) tidak — root cause: dua implementasi berbeda untuk konsep yang sama. |
| **Cara deteksi** | Uji **semua versi** endpoint yang mengarah ke object sama (REST lama vs baru, GraphQL vs REST, mobile API vs web API). Uji **semua method** (GET sering dicek, PUT/PATCH/DELETE kerap lupa). |
| **Red flag di recon** | Ada 2+ jalur API untuk konsep resource yang sama (lihat Swagger/OpenAPI untuk versi paralel), atau app punya mobile + web dengan backend sama. |

### 3.3 BAC-BFLA

| Aspek | Detail |
|---|---|
| **Root cause arsitektur** | Middleware/route guard untuk "siapa boleh akses fungsi ini" **tidak ada di level backend resolver**, hanya ada di level UI (tombol/menu disembunyikan secara kondisional berdasarkan role di client-side). Backend memproses request apa pun yang formatnya valid, tanpa cek role pemanggil. |
| **Fitur tipikal** | Halaman admin settings, bulk operation admin, export semua data, user management, audit log viewer, fitur konfigurasi global (schemes, templates, workflow rules). |
| **Sinyal arsitektur spesifik (Atlassian Forge/Connect)** | `contextToken`/JWT yang di-mint untuk invocation tetap **valid secara kriptografis** untuk accountId non-admin, tapi `moduleKey` di dalam token menyatakan modul itu admin-only (`ils-admin-schemes`, dll) — platform tidak menolak minting token untuk modul admin ke user non-admin; **tanggung jawab cek role sepenuhnya ada di tangan resolver app sendiri**, dan kalau app lupa, bobol total. |
| **Cara deteksi** | Load halaman admin sebagai user biasa — kalau UI blank/error tapi network request ke backend tetap kembali 200 dengan data, itu **bukti BFLA**, bukan "aman karena UI gagal render" (ini jebakan klasik, backend yang menentukan keamanan, bukan tampilan). |
| **Red flag di recon** | Route admin ada di JS bundle (React Router/Vue Router string) tapi tidak linked dari navigasi manapun untuk role biasa — dicoba akses langsung via URL. |

### 3.4 BAC-Horizontal-Privesc

| Aspek | Detail |
|---|---|
| **Root cause arsitektur** | Endpoint yang melakukan **aksi** (bukan cuma baca) atas nama user tidak memvalidasi bahwa `actor` dari sesi sama dengan `subject` dari resource yang diaksi. |
| **Fitur tipikal** | Update profil, kirim pesan "sebagai", ubah pengaturan notifikasi, hapus/ubah komentar user lain, collaborator/share flow. |
| **Beda dengan BOLA** | BOLA sering cuma soal *membaca* 1 object; horizontal-privesc fokus ke *kapabilitas fungsional* — attacker bisa jadi berperilaku sebagai korban (kirim pesan, ubah data) bukan sekadar lihat. |
| **Cara deteksi** | Dari akun A, coba aksi (bukan cuma GET) terhadap resource/profil akun B — kirim pesan, update field, hapus item milik B. |

### 3.5 BAC-Vertical-Privesc

| Aspek | Detail |
|---|---|
| **Root cause arsitektur** | Role/permission disimpan di tempat yang **bisa dimanipulasi client-side** (token yang tidak signature-verified dengan benar, cookie, parameter form) **dan** server tidak re-validasi klaim itu ke sumber kebenaran (database) setiap request. |
| **Fitur tipikal** | Parameter `role`/`isAdmin` di request registrasi/update profil, klaim JWT yang di-trust penuh, session yang di-cache lama setelah role diubah admin. |
| **Dua rute eksploitasi khas** | (1) Manipulasi langsung klaim di token (lihat file JWT-key-confusion untuk teknik forge), (2) mass-assignment field role saat create/update (lihat §3.7). |
| **Cara deteksi (re-validasi token)** | Ubah role user itu dari sisi admin → cek apakah sesi lama user tersebut (token belum di-refresh) langsung ikut berubah kapabilitasnya atau tidak. Kalau *tidak* berubah sampai re-login, berarti server re-validasi role dari DB per request (baik). Kalau token lama tetap bisa klaim role baru tanpa refresh dari server, berarti ada state-trust issue. |

### 3.6 BAC-Multitenant-Isolation

| Aspek | Detail |
|---|---|
| **Root cause arsitektur** | Tenant identifier (ID/subdomain/klaim token) dipercaya dari **sisi yang dikontrol client** tanpa re-validasi terhadap identity tenant si pemanggil. |
| **Fitur tipikal** | Semua fitur multi-org SaaS: switch-organization, feature flag API, WebSocket channel, SCIM provisioning, export job. |
| **Prasyarat pembuktian** | **2 tenant independen**, bukan 2 user 1 tenant — ini pembeda keras dari BOLA biasa. |
| **Cara deteksi** | Lihat pembahasan detail teknik di dokumen JWT & arsitektur (`_catatan-belajar/celah-kritis-dan-sinyal-arsitektur.md` §2) — rangkasan: substitusi tenant ID di semua jalur (header/body/query/subdomain), forge klaim token, uji endpoint switch-organization tanpa validasi membership. |

### 3.7 BAC-Mass-Assignment-Auth

| Aspek | Detail |
|---|---|
| **Root cause arsitektur** | Backend binding body request langsung ke model/object (ORM auto-binding, `Object.assign(model, req.body)`) tanpa whitelist field yang boleh diterima dari client. Field yang "cuma" ada di schema database tapi tidak dimaksudkan untuk diterima dari form tetap diproses kalau diselipkan di body. |
| **Fitur tipikal** | Endpoint create/update profil, create resource (session/order/dokumen) yang punya field `ownerId`/`moderatorId`/`tenantId` di model data. |
| **Aturan wajib sebelum uji (AGENTS.md §2.1)** | **Hanya uji field yang terbukti diproses** — field itu harus muncul di response GET, schema API, atau dokumentasi dulu. Jangan tembak buta nama field umum (`role`, `isAdmin`) tanpa bukti field itu memang dikenal aplikasi. |
| **Cara deteksi** | Lihat response GET endpoint yang sama — field apa yang muncul di situ tapi tidak ada di form resmi create/update? Sisipkan field itu di body POST/PUT/PATCH, lihat apakah diterima dan diterapkan. |

### 3.8 BAC-Workflow-Authz-Bypass

| Aspek | Detail |
|---|---|
| **Root cause arsitektur** | Authorization check ada di **UI flow** (step 1 → step 2 → step 3 lewat form berurutan) tapi tidak ada di **level API** — API step-N bisa dipanggil langsung tanpa lewat step 1..N-1, atau approver tidak divalidasi scope-nya (departemen/region) terhadap resource yang di-approve. |
| **Fitur tipikal** | Approval multi-level, cancellation, disbursement, invite-acceptance flow, "login as user"/impersonation tool. |
| **Dua pola kegagalan** | (1) Skip-step: panggil endpoint approval langsung tanpa melalui submission resmi. (2) Scope-mismatch: approver role benar (dia memang approver), tapi resource yang di-approve di luar scope departemen/wilayahnya dan server tidak cek itu. |
| **Cara deteksi** | Panggil endpoint step akhir (approve/disburse) langsung dari state awal (belum submit) menggunakan akun yang seharusnya hanya "mengajukan". Uji approver A terhadap resource yang seharusnya scope approver B (beda departemen/region). |

---

## 4. Arsitektur yang Wajib Dipetakan SEBELUM Menyentuh Satu Endpoint

Ini bukan opsional — tanpa peta ini, testing jadi tembak acak (lihat
AGENTS.md §4.1). Checklist:

| Yang Dipetakan | Pertanyaan yang Dijawab | Kenapa Penting |
|---|---|---|
| Jenis autentikasi | Session cookie? JWT? API key? OAuth token? Klaim role/tenant disimpan di token atau di-query ulang ke DB? | Menentukan apakah vertical-privesc via token manipulation feasible |
| Role yang tersedia & hierarkinya | admin > manager > member > guest? Dari mana diketahui (UI, API docs, nama field response)? | Menentukan berapa akun test diperlukan (A/B untuk horizontal, +C untuk vertical) |
| Hubungan user↔resource | Siapa "memiliki" tiap jenis object — user sendiri, tim, organisasi, project? | Menentukan jenis BAC apa yang mungkin exist untuk tiap fitur |
| Mekanisme ownership validation | Query filter by `user_id`? Middleware role-check? Keduanya di endpoint sama? | Endpoint yang cuma punya satu dari dua mekanisme ini biasanya lebih rawan |
| RBAC vs ABAC vs tidak ada pola jelas | Tulis "belum diketahui" kalau memang belum ada sinyal — jangan tebak | Mencegah asumsi salah yang mengarahkan testing ke arah salah |
| Tenant isolation mechanism | Subdomain per tenant? Header `X-Tenant-Id`? Tenant tersirat dari token? | Menentukan jalur mana yang perlu diuji substitusi tenant ID |
| Daftar endpoint auth vs non-auth, dan hak akses khusus | Endpoint mana admin-only/owner-only? | Jadi baseline untuk matrix otorisasi (§5 di bawah) |

---

## 5. Checklist Fitur yang Jarang Dites (Prioritas Tinggi — Cek SEBELUM CRUD Generik)

Fitur-fitur ini konsisten jadi titik authz bocor karena dianggap "fitur
sekunder"/"internal only" oleh tim dev, dan jarang ditest pentester lain
yang fokus ke CRUD utama.

### Kelompok 1 — Fitur sekunder dengan authz lebih lemah dari resource utamanya

| Fitur | Kelas BAC | Kenapa |
|---|---|---|
| Export/report job async — download hasil (`/exports/{jobId}/download`) | IDOR | Authz dicek saat *create* job, endpoint *download* sering lupa re-cek ownership; job ID sering predictable. **[Prioritas tinggi]** |
| Bookmark/favorite/recently-viewed | IDOR | Create-bookmark kadang tidak verifikasi akses current ke object yang dibookmark |
| Comments/activity feed/audit log | BOLA | Filter tenant/user lebih longgar dari resource utama, kadang leak field yang di endpoint utama sudah di-redact |
| Duplicate/clone/"save as template" | IDOR + multitenant-isolation | Clone object orang lain, nested reference di dalam clone tidak ter-isolasi ulang |
| Soft-delete/trash/restore | IDOR/BOLA | Jalur kode sekunder, authz jarang sejajar dengan endpoint utama |

### Kelompok 2 — Operasi bulk/batch (loop yang lupa re-check per item)

| Fitur | Kelas BAC | Kenapa |
|---|---|---|
| Bulk delete/update/export (array of ID) pada endpoint yang versi single-ID-nya sudah `tested-clean` | BOLA | **[Prioritas tertinggi — paling murah dicoba, paling sering lolos]** Sering cuma cek item pertama di array |
| GraphQL batching/aliasing + nested resolver, endpoint generic `node(id: base64)` | BOLA | Bypass type-specific authz |

### Kelompok 3 — Jalur arsitektur yang dipercaya secara implisit

| Fitur | Kelas BAC | Kenapa |
|---|---|---|
| PDF/report rendering microservice internal (service-to-service call) | BFLA | ID polos tanpa re-pass auth context |
| Admin/ops subdomain yang berbagi session/JWT issuer dengan app utama | BFLA/vertical-privesc | Function-level check lebih lemah di admin subdomain |
| API mobile-only vs API web untuk backend sama | BOLA | **[Prioritas tinggi kalau ada app mobile]** Authz drift klasik antar tim/versi |
| Draft object di multi-step wizard | IDOR | ID dibuat sebelum ownership final di-set, ada window accessible/enumerable |

### Kelompok 4 — Kolaborasi/delegasi (scope creep)

| Fitur | Kelas BAC | Kenapa |
|---|---|---|
| Share/collaborator/invite flow | Horizontal-privesc | **[Prioritas tinggi]** Scope yang diberikan lebih lebar dari dimaksud, atau remove-collaborator tidak revoke akses yang sudah terbit |
| Invite acceptance endpoint | Vertical-privesc + workflow-authz-bypass | Tidak verifikasi `inviteToken` terkait ke email akun yang login → hijack pending invite org lain |
| "Login as user"/impersonation tool | Vertical-privesc | Severity tertinggi kalau kena — cek scope non-support bisa akses, atau impersonation staff tidak dibatasi ke tenant yang ditugaskan |

### Kelompok 5 — Entitlement/billing/feature-flag

| Fitur | Kelas BAC | Kenapa |
|---|---|---|
| Feature flag/entitlement API (`/api/features?orgId=X`) | BFLA | **[Prioritas tinggi]** Bocorkan flag org lain, atau client percaya response flag untuk gate UI tanpa server re-check |
| Usage/quota/billing endpoint | BOLA | Key dari account/subscription ID predictable, bukan session |
| SCIM/directory-sync | Multitenant-isolation | Jarang dites, butuh akun enterprise |

### Kelompok 6 — Real-time & token-berbasis

| Fitur | Kelas BAC | Kenapa |
|---|---|---|
| WebSocket channel subscription (Pusher/Ably/Socket.io) | Multitenant-isolation | Nama channel predictable, server cuma validasi JWT saat connect, tidak validasi channel spesifik |
| Share-link dengan token "scoped/expiring" | IDOR | Expiry/scope dicek di client saja, token lama masih diterima server setelah rename/move |

### Kelompok 7 — Workflow bisnis bertahap

| Fitur | Kelas BAC | Kenapa |
|---|---|---|
| Approval/disbursement multi-step | Workflow-authz-bypass | Panggil endpoint step-N langsung, atau approver menyetujui resource luar scope-nya |
| GDPR "export my data"/"delete my account" | IDOR | **[Kandidat severity critical paling realistis]** Endpoint menerima parameter user ID eksplisit tanpa verifikasi itu ID sesi yang memanggil → full PII dump. Cek ini di SETIAP target yang punya fitur data-export |

---

## 6. Teknik Diferensial Eksekusi (Prinsip Umum, Berlaku Lintas Sub-Kategori)

| # | Teknik | Detail |
|---|---|---|
| 1 | **Jangan berhenti di status code permukaan** | Kirim 3 variasi: (a) ID sendiri, (b) ID milik B (valid), (c) ID tidak ada — bandingkan respons byte-per-byte. (b)==(c) → anti-enumeration (bagus). (b) beda dari (c) (403 vs 404, atau leak sebagian field) → oracle existence/partial-BOLA, minimal `suspicious`. |
| 2 | **Uji semua method** | GET sering dicek, PUT/PATCH/DELETE kerap lupa — endpoint nested (`/org/{id}/user/{id2}`) paling rawan karena validasi ownership biasanya hanya cek level pertama. |
| 3 | **Uji semua versi/jalur alternatif ke object sama** | REST lama vs baru, GraphQL vs REST, mobile API vs web API — otorisasi sering diterapkan tidak konsisten antar jalur. |
| 4 | **Uji re-validasi token/session** | Ubah role di server (lewat admin) → cek apakah sesi lama langsung berubah (re-validasi ke DB) atau tetap trust token lama (token-trust penuh = celah vertical-privesc). |
| 5 | **Uji workflow step-skip** | Panggil endpoint step-N langsung tanpa lewat step 1..N-1; coba approve/cancel resource milik user lain dari akun yang seharusnya hanya "mengajukan". |
| 6 | **Uji mass-assignment hanya pada field terbukti** | Field harus muncul di response GET/schema API dulu sebelum disisipkan di body PUT/POST/PATCH. |
| 7 | **Uji tenant ID di semua jalur** | Header, body, query param — untuk multitenant-isolation. |

---

## 7. Jebakan Umum — Verifikasi Identitas SEBELUM Klaim "Non-Admin"

Ini pelajaran paling mahal dari target internal kita — **dua laporan BAC
yang sudah ditulis lengkap (jaanga-bulklinker dan saasjet versi awal)
ternyata false positive** karena akun test yang diklaim "non-admin"
ternyata sudah jadi anggota grup admin di tengah sesi pengujian, tanpa
disadari:

| Kasus | Apa yang Terjadi | Pelajaran |
|---|---|---|
| `jaanga-bulklinker` (2026-11-17 → dibatalkan 2026-11-24) | Akun test "Elena" diklaim non-admin, bisa akses "Issue Link Schemes" admin-only. Audit log Jira menunjukkan akun itu sudah masuk grup `jira-admins-*` **sejak 2026-11-17T17:11:23Z** — sebelum testing dilakukan. Seluruh bukti berasal dari sesi admin yang sah, bukan BFLA. | **Selalu cek audit log/membership grup akun test di waktu yang sama dengan testing**, bukan asumsi dari setup awal sesi. |
| `saasjet-recurring-checklists` (2026-11-20 → dikoreksi 2026-11-25) | Laporan awal klaim "ordinary non-admin member" bisa CRUD template global. Audit log membuktikan akun yang sama (`Elena`) masuk grup admin pada 2026-11-17T17:11:23Z — SEBELUM pengujian 2026-11-18. Role dicabut 2026-11-25, diuji ulang dari akun yang **benar-benar** non-admin secara live — ternyata bug tetap ada (dan malah lebih parah: update+delete lintas pemilik, bukan cuma create+read). | Temuan yang di-retest dengan identitas benar-benar diverifikasi bisa **lebih kuat** dari klaim awal — tapi proses verifikasi itu wajib dilakukan dulu sebelum submit, bukan setelah ditolak triage. |

### Aturan praktis yang diturunkan dari kasus ini (selaras AGENTS.md §4.6.1 poin 2)

1. **Sebelum klaim sebuah akun "non-admin"**, panggil endpoint yang
   secara independen menyatakan role/grup akun itu (`/me`, user search
   API, atau — kalau punya akses admin — audit log membership) di waktu
   yang sama dengan sesi testing, bukan sekadar "saya ingat waktu setup
   awal akun ini saya buat sebagai non-admin".
2. **Akun test yang dipakai berulang kali lintas sesi** (seperti Elena
   di dua target di atas) **berisiko tinggi** status role-nya berubah
   di antara sesi (sengaja atau tidak) — re-verifikasi role tiap kali
   sebelum menulis klaim "non-admin" di laporan baru.
3. Kalau triage menolak laporan dengan alasan "akun yang dipakai
   ternyata admin" — itu **bukan otomatis bug-nya salah**, re-test dari
   akun yang benar-benar diverifikasi non-admin sebelum menyerah pada
   temuan itu.

---

## 8. Studi Kasus Nyata dari Target Internal

### 8.1 BAC-BFLA — SaaSJet "Issue Checklist Template" (CONFIRMED, setelah koreksi)

| Aspek | Detail |
|---|---|
| **Fitur** | Modul Forge "Issue Checklist Template and Report" — top-navigation Jira, kelola template checklist site-global |
| **Arsitektur** | Forge `generalPage`, dipanggil lewat relay GraphQL Forge (`useInvokeExtensionRelayMutation`). Display condition cuma `user_is_logged_in` — bukan pembatas role. Backend eksternal (`checklists.saasjet.com`) menerima `contextToken` (JWT ditandatangani Atlassian, berisi `accountId`) tapi **tidak pernah cek role dari situ**. |
| **Endpoint vulnerable** | `GET/POST/PUT/DELETE /api/forms`, `/api/form`, `/api/form/{id}` — tidak ada role/ownership check di keempatnya |
| **Dampak terbukti** | User non-admin biasa: create template global baru, read semua template (termasuk admin), **update** nama template admin, **delete** template admin |
| **Pelajaran kunci** | (1) `contextToken` valid secara kriptografis TIDAK berarti backend app sudah cek role — platform Forge cuma menjamin identitas, bukan otorisasi fungsional. (2) Display condition UI (`user_is_logged_in`) sering disalahartikan tim dev sebagai "sudah ada kontrol akses" — padahal itu cuma visibility, bukan authorization. |

### 8.2 BAC-mass-assignment-auth — Magic Estimations `sessions.create` ownerId forgery

| Aspek | Detail |
|---|---|
| **Fitur** | Buat sesi planning poker baru di app Magic Estimations (Jira Marketplace) |
| **Arsitektur** | Frontend React menulis **langsung** ke Google Cloud Firestore dari browser pakai Firebase ID token per-user (bukan lewat backend API custom) — authorization sepenuhnya didelegasikan ke **Firestore Security Rules** |
| **Root cause** | Rule `create` pada koleksi `sessions` cuma validasi `moderatorId == request.auth.uid`. Field `ownerId` — field terpisah yang ditampilkan ke semua peserta sebagai "Owner" — **tidak pernah divalidasi** oleh rule apa pun |
| **Dampak terbukti** | User non-admin bisa membuat sesi dengan `ownerId` diisi `accountId` Jira **real** milik orang lain (didapat dari endpoint publik `/rest/api/3/users/search`) — forge atribusi kepemilikan, sesi itu persisten dan muncul di query instance-wide |
| **Catatan status** | Triager awal menolak "Not Applicable" karena submission sebelumnya cuma klaim teks tanpa PoC visual — pelajaran: **mass-assignment pada field display/atribusi (bukan field permission langsung) tetap butuh bukti visual dampak nyata** (screenshot kolom Owner yang salah), bukan cuma penjelasan teknis rule yang bolong. |
| **Pelajaran kunci** | Arsitektur "client menulis langsung ke database managed (Firestore/Realtime DB) dengan security rules sebagai satu-satunya authz layer" adalah pola berisiko tinggi untuk mass-assignment — **setiap field di schema dokumen harus dicek rule-nya satu per satu**, karena tidak ada "backend code" yang implisit menyaring field tidak dikenal seperti REST API tradisional biasanya punya (DTO/model binding). |

### 8.3 BAC-BOLA — RedStorm child-comment API (nested resource, endpoint berbeda beda ketat)

| Aspek | Detail |
|---|---|
| **Fitur** | Sistem komentar pada submission bug bounty privat (balasan/child comment) |
| **Arsitektur** | Dua endpoint untuk "level" komentar berbeda: `comment-submissions/{submissionId}` (parent-level) dan `child-comment-submissions/{parentCommentId}` (nested reply) |
| **Root cause** | Endpoint parent (`comment-submissions`) **benar** menolak akses cross-user (403 Forbidden). Endpoint child (`child-comment-submissions`) — **secara arsitektur seharusnya mewarisi pembatasan privasi yang sama** karena isinya balasan dalam submission privat yang sama — **tidak punya ownership check sendiri**, cuma dicek "apakah komentar/reply ID-nya ada" |
| **Dampak terbukti** | Akun B (bukan pemilik submission, bukan peserta thread) berhasil `GET` isi balasan privat akun A lewat endpoint child, walau endpoint parent-nya sendiri menolak B dengan tegas |
| **Pelajaran kunci** | Ini **inkonsistensi otorisasi antar-endpoint untuk resource yang secara logis terkait** (§3.2) dalam bentuk paling jelas: satu endpoint "dijaga ketat", endpoint sibling-nya (nested, "terasa kecil") tidak diberi penjagaan yang sama sama sekali — padahal secara bisnis seharusnya warisi privasi yang identik. |

### 8.4 BAC-vertical-privesc (lesson dari false-positive) — Jaanga Bulklinker "Issue Link Schemes"

| Aspek | Detail |
|---|---|
| **Fitur yang diklaim vulnerable** | Halaman admin "Issue Link Schemes" di app Ultimate Links Manager — kelola scheme link antar-issue type, site-wide |
| **Klaim awal** | User non-admin bisa read/create/delete scheme admin-only; `contextToken` JWT yang diterima untuk non-admin **tetap valid** untuk modul `ils-admin-schemes` (platform Forge tidak menolak minting token untuk modul admin ke accountId non-admin — backend app-lah yang seharusnya menolak) |
| **Yang sebenarnya terjadi** | Akun test sudah masuk grup `jira-admins-*` sejak sebelum sesi pengujian — klaim "non-admin" tidak berdasar, seluruh request sah datang dari sesi admin |
| **Pelajaran kunci** | Pola arsitektur yang dicurigai (`contextToken` valid lintas modul admin/non-admin, tanggung jawab authz sepenuhnya di app) **tetap valid sebagai teori** dan **layak diuji ulang di target Forge lain** — tapi butuh akun yang **benar-benar** diverifikasi non-admin di waktu testing, bukan diasumsikan dari histori setup akun. |

---

## Referensi Internal

| Sumber | Fungsi |
|---|---|
| `AGENTS.md` §1-§4 | Metodologi eksekusi BAC wajib (akun A/B, matrix otorisasi, validasi §4.6) |
| `_catatan-belajar/celah-kritis-dan-sinyal-arsitektur.md` §2 | Pendalaman teknis BAC-multitenant-isolation (mekanisme & teknik bypass) |
| `_catatan-belajar/celah-kritis-dan-sinyal-arsitektur.md` §3 | JWT key confusion — enabler umum untuk vertical-privesc & multitenant-isolation |
| `jaanga-bulklinker-bugcrowd/`, `saasjet-recurring-checklists/`, `magicestimations/`, `redstorm/` | Target asal studi kasus §8 — baca `TRACKING-MATRIX.md` masing-masing untuk detail penuh |
