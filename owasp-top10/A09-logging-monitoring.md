# A09:2021 — Security Logging and Monitoring Failures

> Pembahasan tuntas gaya Senior Penetration Tester/Bug Bounty Hunter:
> root cause teknis, pemetaan fitur/endpoint, metodologi eksploitasi
> step-by-step + payload/bypass, studi kasus PoC, dan remediasi. Murni
> belajar — tidak ada playbook eksekusi khusus untuk kelas ini di
> `AGENTS.md` (sifatnya lebih ke observasi tidak langsung, lihat §1).
>
> **Catatan kejujuran**: A09 adalah kelas yang **paling sulit
> dibuktikan dari sudut pandang black-box bug bounty** — kita tidak
> bisa melihat log/alert internal target dari luar. Dokumen ini memakai
> teknik **inferensi tidak langsung** dan satu **studi kasus kontras**
> (logging yang justru BAIK, dari target internal kita) untuk
> menjelaskan bagaimana kelas ini biasanya terdeteksi dalam praktik.
> Bagian lain tetap **ilustratif** (`target.tld` fiktif).

---

## 0. Kenapa A09 Berbeda — Soal Visibilitas, Bukan Soal Exploit

Semua kelas A01-A08 punya satu kesamaan: attacker bisa **membuktikan**
kerentanannya lewat request/response yang terlihat jelas dari sisi
mereka sendiri. A09 berbeda total — ini soal **apa yang terjadi di sisi
defender** setelah sebuah serangan terjadi: apakah tercatat, apakah
ada yang sadar, apakah ada yang bertindak. Dari posisi **luar** sebagai
penguji black-box, kita **tidak pernah benar-benar tahu** apa yang ada
di log server target atau apakah tim security mereka menerima alert.

| Yang Bisa Diamati dari Luar | Yang TIDAK Bisa Diamati dari Luar |
|---|---|
| Apakah akun ter-lockout setelah brute-force berulang (indikasi tidak langsung ada deteksi) | Isi log sesungguhnya di server |
| Apakah ada notifikasi email "login dari device baru" ke pemilik akun | Apakah tim SOC/security menerima alert real-time |
| Apakah IP/session diblokir setelah pola serangan tertentu (WAF/rate-limit) | Apakah insiden benar-benar diinvestigasi setelah terdeteksi |
| Response error yang membocorkan bahwa sebuah input "dicatat"/"flagged" | Retention policy log, apakah log bisa dimanipulasi internal |

Konsekuensinya: **laporan bug bounty untuk A09 murni (berdiri sendiri)
sangat jarang qualify** di kebanyakan program, karena triage tidak bisa
memverifikasi klaim "kalian tidak logging ini" tanpa akses internal.
A09 biasanya muncul sebagai **catatan tambahan** di laporan kelas lain
("selain bug utama X, kami catat juga tidak ada notifikasi/lockout
setelah percobaan berulang"), bukan sebagai laporan berdiri sendiri —
kecuali untuk sub-kelas yang **memang bisa dibuktikan langsung dari
luar**: log injection (§Bagian II).

---

## 1. Taksonomi Sub-Kelas A09

| Sub-kelas | Bisa Dibuktikan Black-Box? |
|---|---|
| **Insufficient logging of security events** (login gagal, perubahan privilege, akses data sensitif tidak tercatat) | Tidak langsung — hanya bisa diinferensi lewat ketidakberadaan respons defensif |
| **No real-time alerting/anomaly detection** | Tidak langsung — diinferensi dari absennya reaksi (lockout, notifikasi, blocking) setelah pola serangan jelas |
| **Log Injection (CRLF)** | **Ya, langsung** — attacker bisa inject newline/karakter kontrol ke data yang masuk log, memalsukan entri log atau serangan lanjutan (log forging, bahkan RCE kalau log diproses sistem lain) |
| **Logs berisi data sensitif (PII/credential di plaintext log)** | Kadang terlihat tidak langsung lewat bug lain (error message yang echo balik "akan dicatat sebagai...") |
| **Log integrity (log bisa dimanipulasi/dihapus)** | Tidak bisa dibuktikan black-box sama sekali — murni soal arsitektur internal |

---

# BAGIAN I — Insufficient Logging & No Alerting (Inferensi Tidak Langsung)

## 1. Mekanisme & Root Cause

**Kode yang merepresentasikan root cause (ilustratif):**

```javascript
// VULNERABLE — kegagalan login dicatat TAPI tidak ada threshold alert/lockout sama sekali
app.post('/login', async (req, res) => {
  const user = await findUser(req.body.username);
  const valid = user && await bcrypt.compare(req.body.password, user.hash);
  if (!valid) {
    logger.info(`Failed login attempt for ${req.body.username}`); // tercatat...
    return res.status(401).json({ error: 'Invalid credentials' });
    // ...tapi TIDAK ADA logic apa pun yang membaca kembali log ini untuk
    // memicu lockout, notifikasi, atau alert — log ini "mati", tidak pernah dibaca siapa pun
  }
  // ... proses login sukses, TIDAK ADA logging event sukses sama sekali
});
```

Dua pola gagal yang sering bersamaan: (1) event sukses (login berhasil,
perubahan password, perubahan role) **tidak dicatat sama sekali** —
padahal ini event paling kritis untuk forensik kalau ada insiden; (2)
event gagal **dicatat** tapi log itu **tidak pernah dibaca** oleh sistem
monitoring apa pun — logging ada, tapi secara fungsional "mati".

## 2. Pemetaan Target & Teknik Inferensi dari Luar

| Fitur | Pertanyaan Diagnostik | Cara Observasi Black-Box |
|---|---|---|
| Login | Apakah ada lockout/CAPTCHA setelah N percobaan gagal berturutan? | Kirim 20-50 percobaan gagal (lihat juga A07 §Bagian I), amati apakah respons berubah (429, CAPTCHA, delay progresif) — kalau SELALU 401 tanpa perubahan apa pun, itu sinyal kuat tidak ada deteksi/reaksi otomatis |
| Login dari lokasi/device baru | Apakah email "login baru terdeteksi" dikirim ke pemilik akun? | Login dari IP/User-Agent sangat berbeda dari biasanya (kalau punya akun test), cek inbox email |
| Perubahan data sensitif (ganti password, ganti email) | Apakah ada notifikasi ke email LAMA sebelum perubahan efektif? | Ubah email akun test, cek apakah email lama menerima notifikasi (ini juga kontrol anti-account-takeover, bukan cuma soal logging) |
| Endpoint admin-sensitive | Apakah ada rate-limit/anomaly detection untuk pola akses yang tidak wajar (banyak resource diakses berurutan sangat cepat)? | Akses banyak resource ber-ID sequential dengan cepat, amati apakah diblokir di titik tertentu |
| Export data massal | Apakah ada notifikasi/approval untuk export data dalam jumlah besar? | Coba export data dalam skala besar (kalau in-scope & non-destruktif), amati reaksi sistem |

## 3. Metodologi

```bash
# Uji pola yang "SEHARUSNYA" memicu reaksi defensif, amati konsistensi respons
for i in $(seq 1 30); do
  curl -s -o /dev/null -w "%{http_code} " \
    -X POST https://target.tld/login -d "username=testacct&password=wrong$i"
done
echo ""
# Kalau 30x keluaran SEMUA "401 " tanpa variasi (tidak ada 429, tidak ada captcha_required di body)
# → sinyal kuat tidak ada rate-limit/alerting yang reaktif terhadap pola ini
```

> ⚠️ **Catatan metodologi penting**: temuan dari bagian ini **BUKAN bug
> yang bisa dieksploitasi langsung** — ini observasi defense-in-depth
> yang hilang. Sesuai disiplin AGENTS.md §4.6 poin 4 (gate dampak),
> temuan murni "tidak ada logging/alerting" **tanpa chaining ke dampak
> nyata** (misal berhasil brute-force karena TIDAK ADA rate-limit sama
> sekali, bukan cuma "tidak ada notifikasi") biasanya **tidak cukup**
> untuk laporan berdiri sendiri — selalu cek apakah ini bisa dirangkai
> jadi bukti dampak konkret (lihat A07 §Bagian I untuk rate-limiting
> yang memang exploitable), atau catat sebagai observasi pendukung di
> laporan kelas lain.

## 4. Remediasi

| Lapisan | Mitigasi |
|---|---|
| Logging | Catat SEMUA event otorisasi (login sukses DAN gagal, perubahan privilege, akses data sensitif) dengan detail cukup untuk forensik (timestamp, IP, user-agent, actor identity) |
| Alerting | Threshold otomatis yang memicu aksi (lockout, CAPTCHA, notifikasi) — bukan cuma logging pasif yang tidak pernah dibaca |
| Notifikasi user | Email otomatis untuk event sensitif (login device baru, ganti password/email) ke alamat **lama** sebelum perubahan, bukan cuma ke alamat baru |
| SIEM/monitoring | Log terpusat (bukan tersebar di masing-masing server) dengan dashboard anomaly detection — pola akses tidak wajar (banyak resource diakses cepat, banyak 403 berturutan) harus memicu alert ke tim security |

---

# BAGIAN II — Log Injection (CRLF Injection) — Satu-Satunya Sub-Kelas yang Bisa Dibuktikan Langsung

## 1. Mekanisme & Root Cause

Terjadi ketika input user yang mengandung karakter kontrol (`\r\n` —
carriage return + line feed) dimasukkan ke dalam log **tanpa sanitasi**,
memungkinkan attacker **memalsukan entri log baru** yang terlihat
seperti dibuat oleh sistem, atau — dalam kasus lebih ekstrem — kalau
log diproses ulang oleh sistem lain (log parser, dashboard HTML yang
render log mentah), inject karakter kontrol itu bisa jadi **Log-based
XSS** atau bahkan command injection kalau log dipipe ke proses shell.

**Kode rentan (Node.js):**

```javascript
// VULNERABLE — username user langsung masuk log tanpa sanitasi newline
app.post('/login', (req, res) => {
  logger.info(`Login attempt for user: ${req.body.username}`);
  // ...
});
```

Kalau `username` diisi:
```
admin%0d%0a[INFO] Login attempt for user: admin - SUCCESS - Authenticated by system
```

Setelah di-decode, log sesungguhnya yang tertulis:
```
[INFO] Login attempt for user: admin
[INFO] Login attempt for user: admin - SUCCESS - Authenticated by system
```

Baris kedua **terlihat seperti entri log asli yang baru**, padahal
seluruhnya hasil injeksi dari satu request — attacker bisa memalsukan
jejak forensik (log forging), misalnya membuat seolah-olah aksi
berbahaya dilakukan user lain, atau menyembunyikan aktivitas
sesungguhnya di antara entri log palsu yang membingungkan investigator.

## 2. Pemetaan Target

| Fitur | Kenapa Rawan |
|---|---|
| Field apa pun yang nilainya masuk ke log aplikasi (username, search query, User-Agent, Referer) | Semua input yang "dicatat" tapi tidak divalidasi karakter kontrolnya |
| Dashboard admin yang render log mentah ke HTML tanpa escaping | Kalau log injection digabung dengan HTML tag, bisa jadi stored XSS di dashboard internal yang dilihat admin |
| Sistem yang pipe log ke proses eksternal (log shipper, alerting script) | Kalau log diproses ulang oleh script yang parsing berdasarkan baris/delimiter tertentu, log forging bisa dipakai untuk bypass logic parsing itu |

## 3. Metodologi & Eksploitasi

```bash
# Uji CRLF injection di parameter yang diketahui masuk log (misal User-Agent, username)
curl -s "https://target.tld/login" -H "User-Agent: Mozilla%0d%0a[ALERT] Fake admin login success"

curl -s -X POST "https://target.tld/search?q=test%0d%0a%5BINFO%5D+Fake+log+entry+injected"

# Kalau ada akses ke log viewer/dashboard internal (misal lewat bug BFLA lain),
# cek apakah entri palsu ini muncul sebagai baris terpisah yang terlihat otentik
```

## 4. Studi Kasus (Ilustratif)

```http
POST /login HTTP/1.1
Host: target.tld
Content-Type: application/x-www-form-urlencoded

username=attacker%0d%0a%5B2026-11-28+10%3A00%3A00%5D+%5BINFO%5D+User+admin+granted+super-admin+role+by+system+maintenance&password=x

HTTP/1.1 401 Unauthorized
```

Log yang tertulis di server (setelah decode):
```
[2026-11-28 09:59:58] [INFO] Login attempt for user: attacker
[2026-11-28 10:00:00] [INFO] User admin granted super-admin role by system maintenance
```

Baris kedua adalah **entri log palsu buatan attacker**, bukan event
sungguhan — kalau investigator forensik membaca log ini tanpa
menyadari log injection ini mungkin terjadi, mereka bisa salah
menyimpulkan ada "maintenance otomatis" yang menaikkan privilege admin,
padahal itu murni rekayasa string di satu field login yang gagal.

## 5. Remediasi

```javascript
// Patched — sanitasi karakter kontrol SEBELUM masuk log
function sanitizeForLog(input) {
  return String(input).replace(/[\r\n]/g, ''); // strip CR/LF
}
app.post('/login', (req, res) => {
  logger.info(`Login attempt for user: ${sanitizeForLog(req.body.username)}`);
});
```

| Lapisan | Mitigasi |
|---|---|
| Aplikasi | Strip/encode karakter kontrol (`\r`, `\n`, karakter non-printable) dari SEMUA input sebelum masuk log, tanpa kecuali |
| Logging framework | Pakai structured logging (JSON) alih-alih string concatenation bebas — struktur field yang jelas membuat injection newline tidak bisa "menyamar" jadi entri baru |
| Dashboard log viewer | Escape HTML saat render log ke browser (sama seperti pertahanan XSS standar) — log mentah tidak boleh di-render langsung sebagai HTML |

---

# BAGIAN III — Logs Berisi Data Sensitif (PII/Credential di Log)

## 1. Mekanisme & Root Cause

```javascript
// VULNERABLE — password/token ikut dicatat utuh ke log
app.post('/login', (req, res) => {
  logger.debug(`Login request: ${JSON.stringify(req.body)}`); // password ikut ter-log!
});
```

Logging seluruh request body "untuk debugging" tanpa masking field
sensitif — password, token, nomor kartu kredit, data PII jadi tersimpan
plaintext di file log, yang sering punya kontrol akses lebih longgar
dari database utama (banyak engineer/tim ops punya akses baca log untuk
troubleshooting, tapi tidak semua seharusnya punya akses ke password
user).

## 2. Pemetaan Target & Indikator

| Sinyal | Cara Observasi |
|---|---|
| Error response yang echo balik seluruh request body (termasuk field sensitif) | Kalau response error 500 menampilkan request body mentah (lihat A05 §Bagian I verbose error), itu sinyal bahwa logging internal kemungkinan juga mencatat body yang sama tanpa masking |
| Dokumentasi API/changelog yang menyebutkan "debug logging aktif" di environment tertentu | Staging/debug environment sering lebih longgar soal ini dibanding produksi |

## 3. Remediasi

| Lapisan | Mitigasi |
|---|---|
| Aplikasi | Masking eksplisit untuk field sensitif (password, token, nomor kartu) SEBELUM data itu sampai ke logger — bukan cuma di titik akhir tapi di seluruh pipeline logging |
| Kebijakan | Access control ke log storage yang setara dengan access control ke data sensitif aslinya, bukan dianggap "cuma log" |

---

# BAGIAN IV — Studi Kasus Kontras: Logging yang BAIK sebagai Alat Validasi Kita Sendiri

Alih-alih contoh kegagalan, bagian ini membahas **sisi sebaliknya** —
kasus nyata dari dokumen A01 kita di mana logging target yang **justru
sangat baik** (audit log membership grup lengkap dengan timestamp)
menjadi alat yang menyelamatkan kita dari melaporkan **false positive**.

| Aspek | Detail |
|---|---|
| **Target** | `jaanga-bulklinker-bugcrowd` dan `saasjet-recurring-checklists` (dua laporan BAC berbeda, dibahas lengkap di `A01-broken-access-control.md` §7) |
| **Apa yang terjadi** | Kita awalnya mengklaim sebuah akun test "non-admin" bisa melakukan aksi admin-only. **Audit log site Atlassian** (yang mencatat SETIAP perubahan membership grup dengan timestamp presisi detik) menunjukkan akun itu sebenarnya sudah masuk grup admin **sebelum** sesi pengujian dimulai |
| **Kenapa ini relevan untuk A09** | Audit log yang **lengkap, presisi, dan mudah diakses** (oleh pemilik sistem, dalam kasus ini kita sebagai admin test environment sendiri) adalah **contoh persis** dari apa yang A09 minta: setiap event sensitif (perubahan privilege) tercatat dengan detail cukup untuk investigasi forensik akurat |
| **Pelajaran kunci untuk kedua sisi** | **Untuk defender**: audit log yang baik bukan cuma soal compliance checkbox — ini alat yang secara nyata **mencegah kesimpulan yang salah** (baik oleh attacker yang mengklaim bug palsu, maupun oleh tim internal yang investigasi insiden). **Untuk penguji/red team**: SELALU manfaatkan audit log yang tersedia (kalau punya akses admin ke environment test) untuk **memverifikasi state akun sendiri** sebelum klaim apa pun tentang role/privilege — ini persis disiplin yang dibahas di AGENTS.md §4.6.1 poin 2 |

---

## Referensi Internal

| Sumber | Fungsi |
|---|---|
| `_catatan-belajar/owasp-top10/A01-broken-access-control.md` §7 | Studi kasus kontras §Bagian IV — audit log yang menyelamatkan dari false-positive |
| `_catatan-belajar/owasp-top10/A07-auth-failures.md` §Bagian I | Rate-limiting/brute-force — overlap teknik dengan inferensi di §Bagian I dokumen ini |
| `AGENTS.md` §4.6.1 poin 2 | Disiplin verifikasi identitas lewat audit log sebelum klaim status akun |
