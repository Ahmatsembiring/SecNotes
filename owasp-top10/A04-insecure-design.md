# A04:2021 — Insecure Design

> Pembahasan tuntas gaya Senior Penetration Tester/Bug Bounty Hunter:
> root cause teknis, pemetaan fitur/endpoint, metodologi eksploitasi
> step-by-step + payload/bypass, studi kasus PoC, dan remediasi. Murni
> belajar — eksekusi nyata tetap ikut `AGENTS.md` (business-logic masuk
> rotasi §4.3; workflow-authz-bypass adalah sub-kategori BAC §2.1).
>
> **Catatan kejujuran**: Bagian I memakai **bukti nyata CONFIRMED** dari
> target internal kita (LaunchDarkly — service-token self-approval
> bypass). Bagian lain memakai skenario **ilustratif** (`target.tld`
> fiktif), dengan cross-reference ke kasus nyata dari dokumen A01 kita
> yang root cause-nya juga sebenarnya masalah desain.

---

## 0. Kenapa A04 Berbeda dari Kelas Lain

Ini kategori **baru** di edisi 2021 (tidak ada di 2017) — dan paling
berbeda secara filosofis dari semua kelas lain di Top 10. Semua kelas
lain (A01, A02, A03, A05, dst) soal **implementasi yang salah** dari
desain yang sebenarnya sudah benar. A04 soal **desain itu sendiri yang
dari awal tidak pernah mempertimbangkan skenario serangan tertentu** —
kodenya bisa saja ditulis dengan sempurna sesuai spesifikasi, tapi
spesifikasinya sendiri yang bolong.

| Pembeda | Implementation Flaw (A01/A03/A05) | Insecure Design (A04) |
|---|---|---|
| Cara memperbaiki | Patch kode/config | Butuh **re-design** fitur/flow, bukan cuma ganti satu baris kode |
| Kapan ditemukan idealnya | Code review, SAST/DAST scan | Threat modeling **sebelum** kode ditulis |
| Contoh pertanyaan | "Apakah query ini di-parameterize dengan benar?" | "Apakah skenario 'aktor ini bukan manusia' pernah dipikirkan saat desain fitur approval ini?" |

### Tiga pertanyaan diagnostik untuk mengenali Insecure Design

| Pertanyaan | Kalau "Tidak" Dijawab Saat Desain |
|---|---|
| Apakah ada **threat modeling** untuk fitur ini sebelum dibangun? | Fitur dibangun hanya untuk "happy path" — kasus penggunaan normal, bukan kasus penyalahgunaan |
| Apakah desain mempertimbangkan **semua jenis aktor** yang mungkin memanggil fitur ini (manusia vs service account vs API publik vs partner eksternal)? | Kontrol yang didesain untuk satu jenis aktor (manusia) bisa dilewati total oleh jenis aktor lain (lihat studi kasus §1) |
| Apakah **batas kepercayaan (trust boundary)** antar komponen didefinisikan dengan jelas? | Komponen A "mempercayai" komponen B untuk melakukan validasi yang sebenarnya tidak pernah dilakukan siapa pun |

---

# BAGIAN I — Insecure Workflow Design: Lupa Mempertimbangkan Jenis Aktor Non-Manusia

## 1. Mekanisme & Root Cause

Fitur approval/review didesain dengan **asumsi implisit** bahwa semua
pihak yang terlibat adalah manusia (member/user) — logika "requestor
tidak boleh approve request sendiri" diimplementasikan dengan
membandingkan **identitas member** yang membuat request vs yang
me-review. Masalah muncul kalau sistem **juga** mengizinkan aktor jenis
lain (service token/API key non-manusia) melakukan aksi yang sama,
tapi logika perbandingan identitas itu tidak pernah diperluas untuk
jenis aktor baru ini.

**Pola kode yang merepresentasikan root cause (ilustratif, berdasarkan
pola yang terbukti di studi kasus §4):**

```javascript
// VULNERABLE secara DESAIN — perbandingan hanya mengenal 'memberId'
function canApproveOwnRequest(approvalRequest, actor) {
  if (approvalRequest.requestedByMemberId === actor.memberId) {
    return approvalSettings.canReviewOwnRequest; // false secara default
  }
  return true; // actor dianggap "bukan requestor" — TAPI untuk service token, actor.memberId selalu null!
}

// Service token tidak punya memberId — selalu null
// requestedByMemberId (dari request yang dibuat token yang sama) JUGA null
// null === null → TRUE secara JavaScript/banyak bahasa lain,
// TAPI implementasi nyata di sistem bisa juga salah arah sebaliknya:
// null !== null dianggap false di beberapa framework ORM → "actor dianggap bukan requestor"
// sehingga comparison yang dimaksud untuk MEMBLOKIR malah SELALU gagal match → leluasa diloloskan.
```

Poin pentingnya bukan detail implementasi spesifik (itu bervariasi per
sistem), tapi **pola desainnya**: cek otorisasi yang dibangun di atas
asumsi "requestor = member dengan ID yang jelas" otomatis bocor untuk
jenis aktor yang **secara desain** tidak punya `memberId` sama sekali.

## 2. Pemetaan Target

| Fitur | Kenapa Rawan |
|---|---|
| Approval workflow multi-step (lihat juga A01 §3.8, BAC-workflow-authz-bypass) | Hampir semua implementasi fokus ke skenario "dua karyawan berbeda", lupa skenario "satu service account otomatis" |
| Sistem yang mendukung **API key/service token** DAN login manusia untuk fitur yang sama | Dua jalur aktor berbeda untuk satu fitur = dua kali lipat kemungkinan logika otorisasi tidak konsisten antara keduanya |
| Fitur CI/CD automation (service account yang "atas nama siapa" melakukan deployment/perubahan config) | Sering didesain untuk kemudahan automation, approval gate kadang sengaja/tidak sengaja "lupa" ditegakkan ke jalur ini |
| Sistem delegasi approval ("approve atas nama" / proxy approval) | Kalau "siapa requestor asli" dan "siapa approver" tidak dilacak dengan model data yang konsisten antar jenis aktor |

### Indikator di Recon

| Sinyal | Kenapa Jadi Indikator |
|---|---|
| Dokumentasi API menyebutkan dua jenis kredensial (service token + personal access token/session) untuk endpoint yang sama | Kandidat kuat ada 2 jalur otorisasi yang mungkin tidak konsisten |
| Fitur approval/review dengan opsi config eksplisit semacam "allow requestor to approve own request" (biasanya default `false`) | Opsi ini ada justru karena ada kesadaran soal self-approval — tapi kesadaran itu seringnya hanya diimplementasikan untuk 1 jenis aktor |
| Response API untuk field identitas aktor (`memberId`, `userId`) yang terlihat **nullable**/kadang kosong di payload tertentu | Field nullable menandakan sistem memang punya >1 jenis aktor, dan null-handling di logic perbandingan identitas adalah titik rawan klasik |

## 3. Metodologi & Eksploitasi

**Langkah verifikasi (replikasi pola studi kasus §4):**

1. Identifikasi fitur dengan workflow approval + opsi "tidak boleh
   approve sendiri" di konfigurasi.
2. Buat/dapatkan 2 jenis kredensial untuk aktor yang sama secara
   fungsional tapi beda jenis — **user session normal** vs **service
   token/API key** (kalau sistem mendukung keduanya).
3. Dengan kredensial **manusia**: buat request approval, coba approve
   sendiri — pastikan **ditolak** (baseline, kontrol bekerja untuk
   jenis aktor ini).
4. Dengan kredensial **service token** (role yang setara, tanpa
   privilege bypass eksplisit): ulangi persis — buat request, lalu
   approve dengan token **yang sama**.
5. Kalau langkah 4 **berhasil** (sementara langkah 3 ditolak) —
   confirmed insecure design: kontrol self-approval cuma berlaku untuk
   satu jenis aktor.
6. Verifikasi dampak akhir — apakah perubahan benar-benar **diterapkan**
   (bukan cuma status "approved" tapi tidak pernah diterapkan) dengan
   memanggil endpoint "apply"/"execute" setelahnya.

```bash
# Langkah 3 — baseline, kredensial manusia DITOLAK (kontrol sudah benar untuk jenis ini)
curl -X POST https://target.tld/api/approval-requests/<id>/reviews \
  -H "Authorization: Bearer <user-session-token>" \
  -d '{"kind":"approve"}'
# Expected: 403/400 — "cannot approve own request"

# Langkah 4 — kredensial service token, request DAN approve dengan token yang SAMA
curl -X POST https://target.tld/api/flags/<key>/approval-requests \
  -H "Authorization: <service-token>" -d '{"instructions":[...]}'
# → 201, dapat id request

curl -X POST https://target.tld/api/approval-requests/<id>/reviews \
  -H "Authorization: <service-token>" \
  -d '{"kind":"approve"}'
# Kalau 200 (bukan 403) — CONFIRMED self-approval bypass khusus untuk jenis aktor ini
```

## 4. Studi Kasus Nyata — LaunchDarkly Service-Token Self-Approval Bypass (CONFIRMED)

| Aspek | Detail |
|---|---|
| **Fitur** | Approval workflow untuk perubahan feature flag — environment dikonfigurasi `approvalSettings.required: true` dan `canReviewOwnRequest: false` |
| **Root cause desain** | Perbandingan "apakah requestor = reviewer" menggunakan identitas **member** (`memberId`). Untuk aktor jenis **service token**, `memberId` selalu `null` — pembanding yang dimaksud untuk memblokir self-review ternyata **tidak pernah dievaluasi dengan benar** untuk jenis aktor ini, sehingga self-review untuk service token **selalu lolos**, apa pun nilai `canReviewOwnRequest` |
| **Prasyarat yang dipenuhi** | Environment dengan approval wajib + `canReviewOwnRequest: false` (setting default); service token dengan role yang **bisa** update flag tapi **tidak** punya `bypassRequiredApproval` (dipakai role built-in `writer`) |
| **Pembuktian baseline (kontrol bekerja untuk direct write)** | `PATCH /api/v2/flags/...` langsung dengan token yang sama → `405`, pesan `"Flag configuration updates require approval"` — membuktikan token ini memang **tidak punya privilege bypass**, approval benar-benar wajib untuknya |
| **3 langkah eksploitasi, SATU token yang sama** | (1) `POST .../approval-requests` → `201 pending`. (2) `POST .../approval-requests/{id}/reviews {"kind":"approve"}` → `200`, `reviewStatus: approved`, dan **`allReviews[].serviceTokenId` sama persis dengan token yang membuat request** (`memberId: null`). (3) `POST .../approval-requests/{id}/apply` → `200 completed` — perubahan **benar-benar diterapkan** ke environment |
| **Verifikasi ulang di akun compliant** | Direproduksi ulang di akun Bugcrowd-alias resmi (`AhmatSembiring@bugcrowdninja.com`) untuk memastikan temuan bukan artefak akun test pribadi — bagian penting dari disiplin validasi sebelum submit |
| **Severity** | CWE-863 (Incorrect Authorization) — bypass total terhadap kontrol approval yang **secara eksplisit** dikonfigurasi `required: true`, dengan dampak perubahan konfigurasi produksi (feature flag) tanpa review manusia sama sekali |
| **Pelajaran kunci** | (1) Opsi konfigurasi yang **terlihat** aman secara default (`canReviewOwnRequest: false`) bisa sepenuhnya tidak relevan kalau desain logika di baliknya tidak memperhitungkan **semua jenis aktor** yang sistem sendiri izinkan beroperasi. (2) Baseline test (buktikan direct-bypass **ditolak**) itu penting SEBELUM klaim bypass — ini membuktikan bug-nya spesifik di jalur approval, bukan karena token itu memang sudah punya privilege penuh dari awal. (3) Kelas BAC (workflow-authz-bypass, A01 §3.8) dan A04 (insecure design) **sering adalah bug yang sama dilihat dari dua sudut** — gejalanya BAC (authz gagal di titik transisi state), tapi root cause-nya murni desain (model identitas yang tidak lengkap). |

## 5. Remediasi

```javascript
// Patched — perbandingan identitas yang comprehensive untuk SEMUA jenis aktor
function canApproveOwnRequest(approvalRequest, actor, approvalSettings) {
  const requestorIdentity = approvalRequest.requestedByMemberId || approvalRequest.requestedByServiceTokenId;
  const reviewerIdentity = actor.memberId || actor.serviceTokenId;

  if (!requestorIdentity || !reviewerIdentity) {
    // Tidak ada identitas yang bisa dibandingkan sama sekali — JANGAN default ke "boleh",
    // default ke pertahanan paling aman (tolak) sampai desain diperjelas
    return false;
  }

  if (requestorIdentity === reviewerIdentity) {
    return approvalSettings.canReviewOwnRequest;
  }
  return true;
}
```

| Lapisan | Mitigasi |
|---|---|
| Desain | Threat modeling eksplisit untuk SETIAP jenis aktor yang sistem izinkan (manusia, service token, API partner eksternal, sistem internal lain) — bukan cuma jenis aktor yang paling umum dipakai |
| Implementasi | Model identitas terpadu (unified identity abstraction) yang memperlakukan semua jenis aktor secara konsisten di logic otorisasi, bukan percabangan if/else per jenis aktor yang mudah lupa satu cabang |
| Default aman | Kalau perbandingan identitas gagal/ambigu (nilai null di kedua sisi), default ke **tolak**, bukan ke **izinkan** |
| Testing | Test case otorisasi WAJIB mencakup kombinasi SEMUA jenis aktor yang didukung sistem, bukan cuma jenis aktor paling umum (manusia) |

---

# BAGIAN II — Trust Boundary Violation: Enforcement Keamanan Dipindah ke Sisi yang Salah

## 1. Mekanisme & Root Cause

Terjadi ketika desain arsitektur menaruh **satu-satunya** lapisan
enforcement keamanan di komponen yang sebenarnya **tidak seharusnya**
jadi batas kepercayaan tunggal — paling sering: client (browser/mobile
app) dipercaya untuk melakukan validasi yang semestinya hanya valid
kalau dilakukan server, atau sebaliknya, backend "mempercayai begitu
saja" security rule declaratif tanpa code path aplikasi yang
benar-benar memvalidasi tiap field.

Ini **bukan** cuma "lupa menambahkan validasi" (itu A01/implementation
bug) — ini soal **arsitektur itu sendiri** yang menaruh satu-satunya
titik enforcement di tempat yang tidak lengkap mencakup semua skenario,
sejak tahap desain.

## 2. Pemetaan Target & Contoh Konkret

| Pola Arsitektur | Kenapa Jadi Insecure Design |
|---|---|
| Client menulis **langsung** ke managed database (Firestore/Realtime DB/Supabase) dari browser, dengan **security rules declaratif** sebagai satu-satunya lapisan otorisasi | Setiap field di setiap koleksi harus dicek manual satu per satu di rule — tidak ada "default aman" implisit seperti DTO/model binding di REST API tradisional. Desain yang memilih pola ini menerima risiko bahwa SATU field yang lupa di-rule = lubang penuh (lihat cross-reference §4) |
| Validasi "harga final"/"total pembayaran" dihitung di client lalu dikirim ke server sebagai nilai jadi (bukan server yang hitung ulang dari item+quantity) | Desain yang mempercayai client untuk menghitung angka finansial — attacker tinggal ubah nilai yang dikirim, server menerima begitu saja |
| Fitur feature-flag/entitlement yang **hanya** mem-filter tampilan UI di client, tanpa server re-check saat endpoint fitur sungguhan dipanggil | Desain yang menganggap "kalau UI-nya disembunyikan, fiturnya aman" — padahal endpoint backend tetap bisa dipanggil langsung terlepas dari apa yang ditampilkan UI |

## 3. Metodologi & Eksploitasi

1. Identifikasi di mana **hitungan/keputusan sensitif** (harga, total,
   diskon, status pembayaran) **sebenarnya** terjadi — di client
   (JavaScript) atau di server?
2. Kalau nilai itu dikirim client **sebagai angka jadi** (bukan client
   hanya kirim ID item + quantity, lalu server hitung ulang) — ubah
   nilai itu langsung di request (Burp Repeater) sebelum dikirim.
3. Untuk arsitektur client-ke-managed-database: coba `create`/`update`
   dengan field yang **secara logis sensitif** tapi mungkin tidak
   tercakup rule (lihat teknik di A01 §3.7, BAC-mass-assignment-auth —
   overlap teknik, beda sudut pandang root cause).

```http
# Contoh — harga dikirim client sebagai angka jadi (insecure design)
POST /api/checkout
{"items": [{"id": "sku-123", "qty": 1}], "totalPrice": 1}

# Kalau server menerima totalPrice APA ADANYA tanpa menghitung ulang dari sku-123 x qty,
# checkout selesai dengan harga 1 (mata uang terkecil) berapa pun harga asli produknya.
```

## 4. Cross-Reference — Studi Kasus yang Sudah Dibahas dari Sudut A01

Target `magicestimations` (dibahas lengkap di `A01-broken-access-
control.md` §8.2) adalah contoh **tepat** dari pola arsitektur ini
dilihat dari sudut desain: aplikasi menulis **langsung** ke Firestore
dari browser, mempercayai security rules sebagai satu-satunya lapisan
otorisasi. Rule untuk `create` di collection `sessions` memvalidasi
`moderatorId`, tapi **tidak pernah** memvalidasi `ownerId` — bukan
karena ada baris kode yang "lupa ditulis" di tengah implementasi yang
sudah benar, tapi karena **desain arsitektur ini secara struktural**
mengharuskan setiap field di setiap collection divalidasi satu per satu
secara manual, tanpa jaring pengaman implisit. Kegagalan satu field
saja = lubang penuh, dan ini adalah risiko yang melekat pada *pilihan
arsitektur*, bukan sekadar bug implementasi satu baris.

## 5. Remediasi

| Lapisan | Mitigasi |
|---|---|
| Desain arsitektur | Untuk data finansial/sensitif, hitung ulang di server dari data mentah (ID + quantity), JANGAN percaya nilai akhir yang dikirim client, berapa pun "masuk akal" nilainya terlihat |
| Desain arsitektur (client-to-managed-DB) | Kalau tetap memilih pola ini, buat **checklist audit per-field per-collection** sebagai bagian dari proses rilis fitur baru (setiap field baru = pertanyaan eksplisit "siapa yang boleh menulis/membaca ini"), bukan mengandalkan ingatan developer |
| Desain arsitektur (feature flag) | Server-side feature gate di endpoint fitur sungguhan, TIDAK PERNAH hanya mengandalkan client menyembunyikan UI |

---

# BAGIAN III — Missing Rate Limiting / Resource Consumption Limit by Design

## 1. Mekanisme & Root Cause

Fitur yang secara desain tidak pernah mempertimbangkan "apa yang
terjadi kalau aktor yang sama memanggil ini ribuan kali per detik" —
bukan soal implementasi rate-limiter yang buggy, tapi soal **tidak
pernah ada keputusan desain** bahwa fitur ini butuh pembatasan sama
sekali.

## 2. Pemetaan Target

| Fitur | Kenapa Jadi Kandidat |
|---|---|
| Endpoint generate report/export/PDF (operasi berat CPU/memory per request) | Tanpa limit, satu aktor bisa memicu resource exhaustion (denial of service) lewat penggunaan fitur yang sah, bukan exploit teknis |
| Fitur "kirim ulang OTP"/"kirim ulang email verifikasi" | Tanpa limit per akun/per waktu, bisa dipakai untuk spam korban atau sebagai primitif untuk brute-force (lihat A07 §Bagian I) |
| Endpoint search/filter dengan query kompleks yang biaya komputasinya linear/eksponensial terhadap parameter input | Attacker bisa craft query yang "mahal" secara sengaja untuk membebani server |
| API publik tanpa autentikasi (yang secara desain memang dibuka ke publik) | Tanpa keputusan desain eksplisit soal "siapa kena limit, berapa banyak" — defaultnya sering "tidak ada limit sama sekali" |

## 3. Metodologi & Eksploitasi

```bash
# Uji resource consumption — kirim banyak request paralel ke endpoint berat
for i in $(seq 1 50); do
  curl -s -o /dev/null -w "%{http_code} %{time_total}\n" \
    "https://target.tld/api/generate-report?range=full-year" &
done
wait
# Amati: apakah response time makin lambat drastis (indikasi server kehabisan resource)?
# Apakah ada 429/503 muncul (indikasi ada limit) atau semua tetap 200 walau lambat?
```

## 4. Remediasi

| Lapisan | Mitigasi |
|---|---|
| Desain | Setiap fitur baru yang melibatkan operasi "mahal" (komputasi, I/O, kirim email/SMS) **wajib** punya keputusan desain eksplisit soal rate-limit SEBELUM dirilis — bukan ditambahkan belakangan setelah insiden |
| Implementasi | Rate-limit per-akun DAN per-IP, queue/job system untuk operasi berat (bukan synchronous langsung di request-response cycle) |

---

## Referensi Internal

| Sumber | Fungsi |
|---|---|
| `_catatan-belajar/owasp-top10/A01-broken-access-control.md` §3.8, §8.2 | BAC-workflow-authz-bypass & mass-assignment-auth — root cause yang sama dilihat dari sudut gejala authz, bukan sudut desain |
| `launchdarkly/findings/2026-11-15-approval-selfapprove-service-token.md` | Studi kasus §Bagian I — bukti lengkap request/response |
| `AGENTS.md` §2.1 | Definisi BAC-workflow-authz-bypass — overlap langsung dengan Bagian I dokumen ini |
