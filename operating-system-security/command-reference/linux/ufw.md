---
command: "ufw"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Server & keamanan"
description: "Antarmuka firewall sederhana untuk Ubuntu dan Debian."
synopsis: "ufw [--dry-run] {enable|disable|status|allow|deny|limit|delete|default} [ATURAN]"
params: ["default deny incoming", "allow 22/tcp", "allow from IP to any port N", "limit ssh", "status numbered", "delete N", "logging on"]
privilege: "Root"
verified: tested
equivalents:
  cmd: "netsh advfirewall"
  powershell: "Get-NetFirewallRule ; New-NetFirewallRule"
spec:
  - { label: "ufw(8) — Ubuntu manpages", url: "https://manpages.ubuntu.com/manpages/noble/man8/ufw.8.html" }
  - { label: "Ubuntu Server: Firewall", url: "https://documentation.ubuntu.com/server/how-to/security/firewalls/" }
---

# ufw — Antarmuka firewall sederhana untuk Ubuntu dan Debian

Antarmuka firewall sederhana untuk Ubuntu dan Debian.

| Identitas | Keterangan |
|---|---|
| Nama command | `ufw` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Server & keamanan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mengatur akses masuk ke server dengan perintah yang mudah dibaca.

## Cara kerja internal

UFW menerjemahkan aturan menjadi `iptables` (pada sistem modern dijalankan oleh backend nftables). Paket diperiksa berurutan; aturan pertama yang cocok berlaku, dan sisanya memakai kebijakan bawaan. Koneksi yang sudah terbentuk diizinkan lewat pelacakan status.

## Sintaks

```text
ufw [--dry-run] {enable|disable|status|allow|deny|limit|delete|default} [ATURAN]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `default deny incoming` | Tolak semua yang tidak diizinkan. |
| `allow 22/tcp` | Izinkan port. |
| `allow from IP to any port N` | Batasi sumber. |
| `limit ssh` | Batasi percobaan koneksi berulang. |
| `status numbered` | Aturan bernomor. |
| `delete N` | Hapus aturan. |
| `logging on` | Catat paket. |

**Argument:** aturan sederhana (`80/tcp`) atau lengkap (`from ... to ... port ...`).

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ sudo ufw allow 22/tcp; sudo ufw allow from 172.30.0.0/24 to any port 80 proto tcp; sudo ufw show added
Rules updated
Rules updated (v6)
Rules updated
Added user rules (see 'ufw status' for running firewall):
ufw allow 22/tcp
ufw allow from 172.30.0.0/24 to any port 80 proto tcp
```

Aturan ditambahkan sebelum firewall diaktifkan, dimulai dari SSH.

### Penggunaan lanjutan yang aman

```console
$ sudo ufw --force enable; sudo ufw status verbose; sudo ufw --force reset >/dev/null; sudo ufw status
Firewall is active and enabled on system startup
Status: active
Logging: on (low)
Default: deny (incoming), allow (outgoing), deny (routed)
New profiles: skip

To                         Action      From
--                         ------      ----
22/tcp                     ALLOW IN    Anywhere                  
80/tcp                     ALLOW IN    172.30.0.0/24             
22/tcp (v6)                ALLOW IN    Anywhere (v6)             

Status: inactive
```

`--force` melewati konfirmasi. Contoh diakhiri dengan mengembalikan laboratorium ke keadaan awal.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Status: active` | Firewall bekerja |
| `Default: deny (incoming)` | Kebijakan untuk yang tidak cocok |
| `ALLOW IN` / `DENY IN` / `LIMIT IN` | Tindakan |
| `(v6)` | Aturan IPv6 |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` gagal.
- **Hak akses:** Root.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `ufw enable` sebelum mengizinkan SSH | Sesi baru ditolak dan Anda terkunci. Izinkan SSH dulu. |
| Mengira UFW melindungi port Docker | Docker menulis aturan NAT sendiri sehingga port `-p` melewati UFW. Publikasikan ke `127.0.0.1:` bila tidak perlu diakses luar. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Layanan tidak dapat diakses | `ufw status numbered`, lalu `ss -tln` untuk memastikan layanan mendengarkan. |
| `problem running ufw-init` | Modul kernel tidak tersedia, umum pada container terbatas. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Dapat memutus akses jarak jauh. Siapkan konsol cadangan.
- **Relevansi keamanan:** Terapkan *default deny* dan buka hanya yang dibutuhkan dari sumber yang dibutuhkan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `netsh advfirewall` |
| Windows (PowerShell) | `Get-NetFirewallRule`, `New-NetFirewallRule` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Izinkan PostgreSQL (5432) hanya dari `172.30.0.20`.

<details><summary>Buka pembahasan latihan</summary>

`sudo ufw allow from 172.30.0.20 to any port 5432 proto tcp`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-ufw
type: single
level: fundamental
question: "Urutan aman mengaktifkan UFW melalui SSH?"
options:
  - text: "Matikan SSH, aktifkan UFW"
    why: "Memutus akses sepenuhnya."
  - text: "Set default allow lalu aktifkan"
    why: "Firewall tidak menyaring apa pun."
  - text: "Izinkan SSH, set default deny, aktifkan, uji sesi baru sebelum menutup yang lama"
    correct: true
    why: "Sesi lama menjadi jalan kembali bila ada kesalahan."
  - text: "Aktifkan dulu, baru tambahkan aturan SSH"
    why: "Sesi baru langsung ditolak."
ref: "Halaman ufw: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman ufw, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [ufw(8) — Ubuntu manpages](https://manpages.ubuntu.com/manpages/noble/man8/ufw.8.html)
- [Ubuntu Server: Firewall](https://documentation.ubuntu.com/server/how-to/security/firewalls/)
- Materi terkait: [modul](../../linux-server/firewall/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
