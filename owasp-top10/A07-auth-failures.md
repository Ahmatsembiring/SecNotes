# A07:2021 — Identification and Authentication Failures

> Pembahasan tuntas gaya Senior Penetration Tester/Bug Bounty Hunter:
> root cause teknis, pemetaan fitur/endpoint, metodologi eksploitasi
> step-by-step + payload/bypass, studi kasus PoC, dan remediasi. Murni
> belajar — eksekusi nyata tetap ikut `AGENTS.md` (auth/session masuk
> rotasi §4.3, JWT-key-confusion & SSO-SAML punya playbook §19).
>
> **Catatan kejujuran**: PoC di kelas yang **belum** punya temuan nyata
> (brute-force, password-reset, session-fixation, MFA bypass) ditandai
> **ilustratif** dengan domain `target.tld` fiktif. PoC untuk hardcoded
> credential dan OAuth code leak memakai bukti nyata dari target
> internal kita (Telenor, MAF Fashion) — sudah dikonfirmasi live.

---

## 0. Taksonomi Sub-Kelas A07

A07 (dulu "Broken Authentication" di edisi 2017) menggabungkan semua
kegagalan di **lapisan identitas**: siapa yang login, bagaimana sesi
dikelola setelah login, dan bagaimana identitas itu bisa dipalsukan.

| Sub-kelas | Inti Masalah |
|---|---|
| **Credential stuffing / brute force** | Tidak ada pembatas jumlah percobaan login |
| **Weak session management** | Session ID predictable, tidak di-invalidate saat logout, tidak di-rotate saat privilege berubah |
| **Password reset flaws** | Token reset predictable/tidak expire/bisa di-replay, atau bisa diarahkan ke domain attacker |
| **MFA bypass / missing enforcement** | MFA bisa dilewati lewat endpoint alternatif, atau tidak benar-benar wajib |
| **Hardcoded/default credentials** | Credential tertanam di kode/config yang accessible, atau password default tidak pernah diganti |
| **OAuth/SSO misconfiguration** | `redirect_uri` tidak divalidasi ketat, `state`/PKCE tidak diimplementasi, `code`/token bocor ke pihak ketiga |
| **JWT weaknesses** | Lihat `_catatan-belajar/celah-kritis-dan-sinyal-arsitektur.md` §3 — dibahas detail di sana, di sini hanya disinggung singkat agar tidak duplikat |

---

# BAGIAN I — Credential Stuffing & Brute Force

## 1. Mekanisme & Root Cause

Terjadi ketika endpoint login **tidak membatasi jumlah percobaan**
(rate-limit) berdasarkan akun, IP, atau kombinasi keduanya, sehingga
attacker bisa mencoba ribuan/jutaan kombinasi password secara otomatis.

**Kode rentan (Node.js/Express — tidak ada rate limiting sama sekali):**

```javascript
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await db.findUser(username);
  if (user && await bcrypt.compare(password, user.hash)) {
    req.session.userId = user.id;
    return res.json({ success: true });
  }
  return res.status(401).json({ success: false }); // tidak ada counter kegagalan apapun
});
```

Tidak ada penalti setelah percobaan gagal ke-1, ke-100, atau ke-10.000 —
attacker bebas mencoba sebanyak yang mau.

## 2. Pemetaan Target

| Fitur | Kenapa Rawan | Indikator Recon |
|---|---|---|
| Login form utama | Endpoint paling sering jadi sasaran brute-force otomatis | Tidak ada CAPTCHA, tidak ada lockout setelah banyak gagal |
| "Lupa password"/forgot-password (cek email terdaftar) | Sering jadi oracle user-enumeration kalau respons beda untuk email ada vs tidak ada | Response time/pesan error berbeda |
| API login mobile (endpoint beda dari web) | Mobile API kadang **lupa** diberi rate-limit yang sama dengan web | Endpoint `/api/mobile/login`, `/v2/auth` |
| Endpoint verifikasi OTP/MFA | OTP 6 digit = 1 juta kombinasi, kalau tidak dibatasi percobaan bisa brute-force dalam waktu wajar | Field OTP pendek, tidak ada lockout |
| Endpoint "switch account"/re-auth untuk aksi sensitif | Kadang tidak diberi rate-limit sama ketat dengan login utama | Endpoint re-konfirmasi password sebelum aksi sensitif |

## 3. Metodologi & Eksploitasi

**Deteksi — kirim banyak percobaan gagal, amati apakah ada pembatas:**

```bash
for i in $(seq 1 50); do
  curl -s -o /dev/null -w "%{http_code}\n" -X POST https://target.tld/login \
    -d "username=admin&password=wrong$i"
done
# Kalau semua tetap 401 tanpa 429/captcha setelah 50x → tidak ada rate-limit
```

**Otomasi credential stuffing (Burp Intruder / ffuf):**

```bash
ffuf -w passwords.txt -X POST -d "username=admin&password=FUZZ" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -u https://target.tld/login -mc 200 -fc 401
```

**Teknik bypass rate-limit (kalau ada tapi lemah):**

| Teknik | Contoh | Kenapa Lolos |
|---|---|---|
| Rotasi header IP-spoofing | `X-Forwarded-For: 1.2.3.4` (nilai random setiap request) | Rate-limit yang naif berbasis header ini (bukan koneksi TCP asli) bisa dikelabui |
| Null byte / case variasi pada username | `Admin` vs `admin` vs `ADMIN` | Kalau counter lockout per-string-exact, variasi case bisa reset counter |
| Parameter pollution | `username=admin&username=admin2` | Backend ambil nilai berbeda dari counter lockout vs dari proses login |
| Race condition pada counter | Kirim banyak request **paralel** dalam window sebelum counter di-update | Kalau increment counter tidak atomic, beberapa request bisa lolos sebelum counter "melihat" mereka |

## 4. Studi Kasus (Ilustratif)

```http
POST /login HTTP/1.1
Host: target.tld
Content-Type: application/x-www-form-urlencoded

username=victim@example.com&password=Password123!

HTTP/1.1 401 Unauthorized
{"error": "Invalid credentials"}
```

Diulang 10.000x dengan wordlist password umum (`rockyou.txt` subset) —
tidak ada 429, tidak ada CAPTCHA, tidak ada lockout — sampai akhirnya
satu kombinasi berhasil (`Summer2024!`) → akun diambil alih.

**Chaining**: akun yang diambil alih lewat brute-force → kalau akun itu
admin/punya akses ke data sensitif → privilege escalation penuh tanpa
perlu bug teknis lain sama sekali.

## 5. Remediasi

```javascript
// Patched — rate-limit per akun + per IP, lockout progresif
const rateLimit = require('express-rate-limit');
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // maksimal 5 percobaan per 15 menit per IP
  message: 'Too many login attempts, try again later',
});
app.post('/login', loginLimiter, async (req, res) => { /* ... */ });
```

| Lapisan | Mitigasi |
|---|---|
| Aplikasi | Rate-limit per-akun DAN per-IP (bukan salah satu saja), lockout progresif (delay makin lama), CAPTCHA setelah N percobaan gagal |
| Kebijakan | Deteksi password breach (cek terhadap database "Have I Been Pwned" saat registrasi/ganti password) |
| Monitoring | Alert untuk pola percobaan login gagal masif dari IP/range yang sama |

---

# BAGIAN II — Password Reset Flaws

## 1. Mekanisme & Root Cause

**Kode rentan (token reset predictable):**

```python
import time
def generate_reset_token(user_id):
    return hashlib.md5(f"{user_id}{int(time.time())}".encode()).hexdigest()
    # VULNERABLE — MD5 dari user_id + timestamp, keduanya bisa ditebak/diketahui attacker
```

**Kode rentan (Host Header Injection pada link reset — SANGAT umum di real world):**

```python
def send_reset_email(request, user):
    host = request.headers.get('Host')  # VULNERABLE — dipercaya dari request, bukan config
    reset_link = f"https://{host}/reset-password?token={generate_token(user)}"
    send_email(user.email, f"Click here: {reset_link}")
```

Attacker kirim request `forgot-password` dengan header `Host:
attacker.com` → link reset yang dikirim ke **email korban sungguhan**
berisi domain attacker. Kalau korban klik, token reset valid terkirim
ke server attacker — password reset hijacking tanpa butuh akses email
korban sama sekali.

## 2. Pemetaan Target

| Fitur | Kenapa Rawan |
|---|---|
| Forgot-password flow | Lihat §1 — host header injection sangat sering ditemukan karena developer percaya `Host` header untuk build link |
| Reset-password dengan token di query string | Token di URL bisa tersimpan di browser history, server log, Referer header — bocor ke pihak ketiga |
| "Magic link" login (passwordless) | Token yang sama rawannya dengan reset token — predictability dan expiry jadi kunci |
| Endpoint resend-OTP/resend-reset tanpa rate-limit | Bisa dipakai spam korban, atau brute-force kombinasi token pendek |

## 3. Metodologi & Eksploitasi

**Deteksi host header injection:**

```http
POST /forgot-password HTTP/1.1
Host: attacker.com
X-Forwarded-Host: attacker.com

email=victim@example.com
```

Cek email yang diterima korban — kalau link reset mengandung
`attacker.com`, confirmed. Coba juga header alternatif (`X-Forwarded-
Host`, `X-Original-Host`, `Forwarded`) karena aplikasi kadang baca dari
header proxy, bukan `Host` langsung.

**Deteksi token predictability:**

1. Request reset beberapa kali berturutan, catat token yang dihasilkan.
2. Analisis pola — apakah berbasis timestamp (bisa ditebak rentang
   waktu kecil), sequential, atau hash dari data yang attacker juga
   tahu (email, user ID, timestamp request)?
3. Kalau token = `hash(user_id + timestamp)` dan timestamp bisa
   di-brute-force dalam rentang detik (dari header `Date` response
   server), token bisa direkonstruksi.

## 4. Studi Kasus (Ilustratif — Host Header Injection)

```http
POST /forgot-password HTTP/1.1
Host: evil-attacker.com
Content-Type: application/x-www-form-urlencoded

email=victim@target.tld

HTTP/1.1 200 OK
{"message": "Reset link sent to your email"}
```

Email yang diterima `victim@target.tld`:

```
Click here to reset your password:
https://evil-attacker.com/reset-password?token=a1b2c3d4e5f6...
```

Korban (percaya ini email asli dari target.tld, karena memang dikirim
dari sistem mereka) klik link → request mendarat di server attacker
dengan token reset valid di query string → attacker pakai token itu
langsung ke endpoint asli `target.tld/reset-password?token=...` untuk
set password baru korban.

**Chaining**: Host header injection → password reset hijack → full
account takeover, tanpa perlu bug teknis lain, cukup satu email
phishing-less (korban tidak perlu curiga karena ini memang email asli
dari sistem target).

## 5. Remediasi

```python
# Patched — pakai domain dari config, BUKAN dari header request
RESET_DOMAIN = settings.APP_DOMAIN  # hardcoded/config, tidak pernah dari request

def send_reset_email(request, user):
    reset_link = f"https://{RESET_DOMAIN}/reset-password?token={generate_secure_token(user)}"
    send_email(user.email, f"Click here: {reset_link}")

def generate_secure_token(user):
    return secrets.token_urlsafe(32)  # random cryptographic, bukan hash predictable
```

| Lapisan | Mitigasi |
|---|---|
| Aplikasi | Token reset harus **random cryptographic** (`secrets.token_urlsafe`), expire pendek (15-30 menit), single-use (invalidate setelah dipakai sekali), domain link dari config bukan header |
| Infra | Web server/load balancer validasi `Host` header terhadap whitelist domain yang dikenal, reject request dengan Host tidak dikenal sebelum sampai ke application layer |

---

# BAGIAN III — Weak Session Management

## 1. Mekanisme & Root Cause

| Masalah | Contoh Kode Rentan |
|---|---|
| Session ID tidak di-rotate setelah login (session fixation) | `req.session.id` tetap sama sebelum dan sesudah autentikasi — attacker set session ID korban sebelum login, lalu pakai session ID yang sama setelah korban login |
| Session tidak di-invalidate saat logout | Endpoint logout cuma hapus cookie di client, tidak hapus session record di server — token lama masih valid kalau dipakai ulang |
| Session ID predictable | `session_id = base64(user_id + ":" + timestamp)` — bisa direkonstruksi tanpa brute-force |

**Kode rentan (logout tidak invalidate server-side):**

```javascript
app.post('/logout', (req, res) => {
  res.clearCookie('session_id'); // VULNERABLE — cuma hapus cookie di browser
  res.json({ success: true });
  // Tidak ada req.session.destroy() atau hapus record session di DB/Redis
});
```

Kalau attacker sudah mencuri session token itu (misal lewat XSS/MITM
sebelumnya), logout korban **tidak** mencabut akses attacker — token
lama tetap valid dipakai attacker kapan saja.

## 2. Pemetaan Target

| Fitur | Kenapa Rawan |
|---|---|
| Logout | Paling sering lupa invalidate server-side, cuma clear cookie client |
| "Logout dari semua device" | Fitur ini seharusnya invalidate SEMUA session user, sering cuma invalidate session current |
| Perubahan password/role oleh admin | Session lama user yang di-downgrade/dinonaktifkan seharusnya langsung invalid — sering tidak, token lama tetap berfungsi sampai expire natural |
| Endpoint "remember me"/persistent login | Token persistent yang terlalu panjang masa berlakunya tanpa re-validasi |

## 3. Metodologi & Eksploitasi

**Deteksi session fixation:**

1. Attacker buka halaman login target, catat session ID yang diberikan
   SEBELUM login (`Set-Cookie` di response pertama).
2. Attacker kirim session ID itu ke korban (lewat link dengan parameter
   session ID, atau set cookie via subdomain lain kalau scope cookie
   luas).
3. Korban login memakai session ID yang sudah attacker ketahui.
4. Attacker pakai session ID yang sama → otomatis sudah login sebagai
   korban, tanpa perlu curi apapun setelah login — **jika** server tidak
   men-generate session ID baru setelah autentikasi berhasil.

**Deteksi logout tidak invalidate server-side:**

```bash
# 1. Login, simpan session cookie
SESSION=$(curl -s -c - https://target.tld/login -d "user=x&pass=y" | grep session_id | awk '{print $7}')

# 2. Logout
curl -s https://target.tld/logout -H "Cookie: session_id=$SESSION"

# 3. Pakai session cookie yang SAMA setelah logout
curl -s https://target.tld/api/profile -H "Cookie: session_id=$SESSION"
# Kalau masih mengembalikan data profil (bukan 401) → logout tidak invalidate server-side
```

## 4. Remediasi

```javascript
// Patched — regenerate session ID setelah login
app.post('/login', async (req, res) => {
  // ... validasi credential ...
  req.session.regenerate((err) => {
    req.session.userId = user.id;
    res.json({ success: true });
  });
});

// Patched — logout invalidate server-side
app.post('/logout', (req, res) => {
  req.session.destroy(); // hapus record session di server (Redis/DB), bukan cuma cookie client
  res.clearCookie('session_id');
  res.json({ success: true });
});
```

| Lapisan | Mitigasi |
|---|---|
| Aplikasi | Regenerate session ID setiap kali privilege level berubah (login, ganti role); invalidate server-side saat logout; session ID random cryptographic panjang (≥128 bit entropy) |
| Arsitektur | Simpan session state di server (Redis/DB), bukan stateless-trust-penuh ke client, supaya invalidation benar-benar efektif |

---

# BAGIAN IV — Hardcoded/Default Credentials

## 1. Mekanisme & Root Cause

Credential (API key, client secret, password admin default) tertanam
langsung di source code, config file, atau — paling sering ditemukan
oleh red team — di **bundle JavaScript production** yang dikirim ke
browser siapa saja.

## 2. Pemetaan Target & Indikator Recon

| Lokasi | Cara Menemukan |
|---|---|
| Bundle JS production (`main-*.js`, `app.*.chunk.js`) | Grep pola `Basic `, `btoa(`, `api_key`, `client_secret`, `Authorization:` di bundle yang ditarik langsung (bukan lewat Proxy History yang nge-filter `.js` secara default — AGENTS.md §4.6.1 poin 6) |
| Source map (`.js.map`) yang tidak sengaja ikut deploy ke publik | Ekspansi besar — nama variabel asli, kadang komentar developer |
| Mobile app APK/IPA (decompiled) | String credential sering tertanam di `strings.xml`/resource file atau langsung di kode Java/Kotlin/Swift |
| Git history repo publik (kalau target punya repo open source/leaked) | Commit lama yang menghapus kredensial tapi masih ada di history |
| Config file yang accessible (`.env`, `config.json`) kalau web server misconfigured | Directory listing atau path traversal yang expose file config |

## 3. Metodologi & Eksploitasi

```bash
# Tarik bundle JS production langsung (jangan andalkan Proxy History)
curl -s https://target.tld/main-XXXXXX.js -o bundle.js

# Grep pola credential
grep -oE "btoa\(\"[^\"]+\"\)" bundle.js
grep -oE "(api_key|client_secret|Authorization)[\"']?\s*[:=]\s*[\"'][^\"']+[\"']" bundle.js

# Kalau ketemu base64 — decode dan verifikasi validitas (HANYA verifikasi, sesuai RoE data-handling)
echo "<base64-string>" | base64 -d
```

## 4. Studi Kasus Nyata — Telenor OneX/Switchboard (CONFIRMED)

| Aspek | Detail |
|---|---|
| **Fitur** | Switchboard call-center app `onex.telenor.se` — production bundle JS publik, tidak perlu login untuk mengakses file-nya |
| **Lokasi kredensial** | Satu baris di `main-2XENRVKU.js`: `o["Api-Client"] = \`Basic ${btoa("izG7RfQFyVK2bP1fqI1ZxcoquZ0GDG8b:9XjqBGnggUdjn3Lh")}\`` — client_id:client_secret dalam bentuk Base64 Basic Auth, dikirim ke setiap request API production |
| **Root cause** | Credential client authentication yang dimaksudkan untuk membedakan "aplikasi resmi" dari client lain ditempatkan di kode yang **dikirim ke browser setiap pengguna** — begitu sampai ke browser, otomatis bukan rahasia lagi, siapa pun yang buka DevTools/tarik bundle bisa membacanya |
| **Verifikasi (bukan eksploitasi lanjutan, sesuai RoE)** | Request tanpa credential → `401 ERR025 Missing the header Api-Client`. Request DENGAN credential dari bundle → lolos validasi `Api-Client`, lanjut ke layer berikutnya (`500 Header is missing Access-Token` untuk endpoint yang butuh user token tambahan, tapi untuk `/tsg-csta` request **benar-benar sampai** ke service internal) |
| **Severity realistis** | Medium (bukan Critical) — credential ini melewati *client authentication* gateway, tapi **akses data pengguna sesungguhnya tetap butuh access-token user** yang terpisah. Bukan langsung full data breach, tapi tetap "exposed secret valid" yang qualify sesuai scope program |
| **Pelajaran kunci** | (1) Credential untuk **membedakan aplikasi** (client credential) secara arsitektur **tidak pernah bisa jadi rahasia** kalau ditempatkan di kode yang jalan di browser/device pengguna — ini bukan "kebocoran", ini kesalahan model keamanan dari awal. (2) Verifikasi validitas secret **tanpa mengeksploitasi lebih jauh** (sesuai data-handling rules program) tetap menghasilkan temuan qualify — tidak perlu curi data nyata untuk membuktikan dampak. |

## 5. Remediasi

| Lapisan | Mitigasi |
|---|---|
| Arsitektur | Client credential untuk app yang jalan di browser/device TIDAK BOLEH jadi rahasia statis — pakai flow OAuth yang didesain untuk public client (PKCE, tanpa client_secret), atau pindahkan logic yang butuh secret ke backend sendiri (BFF pattern) |
| Operasional | Rotate credential yang pernah sempat exposed, audit bundle JS production secara berkala untuk pola `btoa`/`Basic`/API key hardcoded sebelum deploy |
| Build pipeline | Secret scanning otomatis di CI/CD (`gitleaks`, `trufflehog`) sebelum build production di-deploy |

---

# BAGIAN V — OAuth/SSO Misconfiguration

## 1. Mekanisme & Root Cause

OAuth 2.0 Authorization Code Flow melibatkan pertukaran `code` jadi
`token` — kalau `code` ini bocor ke pihak ketiga **dan** tidak ada
mekanisme tambahan (PKCE) yang mengikat `code` ke client yang memulai
flow, `code` yang bocor bisa langsung diredeem attacker untuk dapat
akses token korban.

**Jalur kebocoran paling umum: analytics/marketing script di halaman
callback.**

```html
<!-- Halaman callback OAuth, URL: https://target.tld/callback?code=XXX&state=YYY -->
<script>
  gtag('config', 'AW-XXXXXXX', {
    'page_location': window.location.href // VULNERABLE — seluruh URL termasuk ?code=XXX ikut terkirim ke Google Ads
  });
</script>
```

Google Tag Manager/Analytics by default sering mengirim **full URL
halaman** (termasuk query string) sebagai bagian dari event beacon ke
server pihak ketiga (Google Ads/DoubleClick) — kalau `code` OAuth masih
ada di URL saat script itu jalan, `code` ikut terkirim ke pihak ketiga
yang sama sekali tidak seharusnya melihatnya.

## 2. Pemetaan Target

| Fitur | Kenapa Rawan | Indikator |
|---|---|---|
| Halaman callback OAuth/SSO (`/callback`, `/ls`, `/oauth/complete`) | Satu-satunya halaman di mana `code`/`token` ada literal di URL — titik paling sensitif dalam seluruh flow | URL dengan parameter `code=`/`access_token=` di query string |
| Script analytics/ads di halaman callback yang sama | GTM/Google Ads/Facebook Pixel yang terpasang global di semua halaman termasuk callback | Cek Network tab — apakah ada beacon request ke domain analytics yang membawa `page_location`/`page_referrer` berisi URL lengkap |
| `redirect_uri` yang tidak divalidasi ketat server-side (open redirect ke endpoint OAuth) | Attacker bisa daftarkan/arahkan `redirect_uri` ke domain yang mereka kontrol | Coba variasi `redirect_uri` (subdomain lain, path tambahan, domain mirip) di parameter `/authorize` |
| `state` parameter hilang/tidak divalidasi | CSRF pada flow OAuth — attacker bisa paksa korban login dengan akun attacker (account linking abuse) | `/authorize` tanpa parameter `state`, atau `state` tidak dicek saat callback |
| PKCE (`code_challenge`/`code_verifier`) tidak diimplementasikan | Kalau `code` bocor DAN tidak ada PKCE, bocor itu langsung = token (lihat §4 kenapa ini krusial) | Cek parameter `/authorize` — ada `code_challenge_method=S256` atau tidak |

## 3. Metodologi & Eksploitasi

**Langkah verifikasi kebocoran `code` via analytics (manual, via browser DevTools/proxy):**

1. Mulai flow login OAuth, intercept request ke halaman callback.
2. Buka tab Network, filter request ke domain analytics/ads
   (`google-analytics.com`, `doubleclick.net`, `facebook.com/tr`).
3. Periksa parameter `url=`/`dl=`/`page_location` di body/query request
   beacon itu — apakah berisi full URL callback termasuk `code=`.
4. **Cek apakah PKCE aktif** di request `/authorize` awal — kalau
   `code_challenge_method=S256` ada, kebocoran `code` **tidak otomatis**
   berarti ATO (lihat catatan kejujuran di §4).

**Kenapa PKCE krusial dicek SEBELUM klaim Account Takeover:**

Tanpa PKCE: `code` yang bocor → attacker langsung `POST /oauth/token`
dengan `code` itu → dapat `access_token` korban → ATO penuh.

Dengan PKCE: redemption `code` butuh `code_verifier` yang **cuma
diketahui client asli** (disimpan di memory browser korban, tidak
pernah dikirim ke mana pun selain request token akhir) — `code` yang
bocor ke pihak ketiga **tidak cukup sendirian** untuk redeem token.
Dampaknya turun dari "Account Takeover" jadi "sensitive data exposure"
(kebocoran `code`/`state` tetap qualify sebagai temuan, tapi severity
dan klaimnya harus jujur direvisi ke bawah).

## 4. Studi Kasus Nyata — MAF Fashion OAuth Code Leak (CONFIRMED, severity dikoreksi)

| Aspek | Detail |
|---|---|
| **Fitur** | Halaman callback SSO `www.allsaints.me/ls?code=...&state=...` — titik akhir flow OAuth dengan provider identity MAF (`identity.majidalfuttaim.com`) |
| **Root cause** | GTM `gtag.config` di halaman callback mengirim beacon ke Google Ads/DoubleClick dengan parameter `url=` berisi **full URL halaman termasuk `code` dan `state` OAuth yang masih literal di query string** |
| **Proses validasi (penting sebagai pelajaran metodologi)** | Direproduksi **4 kali independen** — 1 historis, 1 live via network-log, 1 live dengan screenshot, dan **1 live khusus yang sengaja mencoba membantah temuan sendiri** sebelum submit (lihat §7 AGENTS.md soal validasi ketat) |
| **Koreksi krusial dari re-validasi** | Saat re-validasi, ditemukan **insidental** bahwa `/authorize` request live menunjukkan `code_challenge_method=S256` — **PKCE aktif**. Ini mengubah total klaim dampak: `code` yang bocor **tidak cukup sendirian** untuk redeem token — klaim awal yang mengarah ke kemungkinan ATO **diturunkan** jadi "sensitive data exposure" murni, tanpa klaim ATO eksplisit |
| **Severity final** | P3-P4 (bukan Critical/P1 seperti analogi awal ke kasus serupa di program lain yang **ternyata tidak PKCE-protected**) |
| **Pelajaran kunci** | (1) **Selalu cek status PKCE sebelum klaim dampak OAuth code leak** — ini pembeda tunggal antara "informational leak" dan "account takeover". (2) Proses validasi yang **secara aktif mencoba membantah temuan sendiri** sebelum submit (bukan cuma mencari bukti pendukung) adalah disiplin yang menyelamatkan dari over-claim — temuan tetap valid dan dilaporkan, tapi dengan klaim yang jujur dan proporsional, bukan dibesar-besarkan atau malah dibatalkan sama sekali. |

## 5. Remediasi

| Lapisan | Mitigasi |
|---|---|
| Aplikasi | **Selalu implementasi PKCE**, bahkan untuk confidential client (defense-in-depth, bukan cuma untuk public client/mobile) |
| Halaman callback | Redirect SEGERA (sisi server, HTTP 302) dari URL yang mengandung `code`/`token` ke URL bersih tanpa parameter sensitif, SEBELUM script analytics/ads apapun sempat jalan di halaman itu |
| Analytics config | Nonaktifkan `page_location`/opsi "send full URL" khusus untuk halaman callback OAuth, atau jangan pasang script analytics generik di halaman itu sama sekali |
| `redirect_uri` | Validasi exact-match terhadap whitelist terdaftar (bukan prefix-match/substring-match yang bisa dibypass subdomain takeover atau path traversal) |

---

## Referensi Internal

| Sumber | Fungsi |
|---|---|
| `AGENTS.md` §19 (`_playbooks/sso-saml-jwt.md`) | Playbook SSO-SAML + JWT-key-confusion — eksekusi nyata |
| `_catatan-belajar/celah-kritis-dan-sinyal-arsitektur.md` §3 | JWT key confusion lengkap (varian `alg:none`, RS256→HS256, `jwk`/`jku` injection) |
| `telenor-ywh/findings/F-01-hardcoded-apiclient-credential.md` | Studi kasus §Bagian IV — bukti lengkap request/response |
| `maf-fashion/TRACKING-MATRIX.md`, `maf-fashion/findings/oauth-code-leak-thirdparty-ads.md` | Studi kasus §Bagian V — bukti lengkap 4x reproduksi + koreksi PKCE |
| `jwt_tool.py` (`~/tools/jwt_tool/`) | Tool eksploitasi JWT — lihat dokumen JWT key confusion |
