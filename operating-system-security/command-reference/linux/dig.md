---
command: "dig"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Jaringan"
description: "Menanyakan DNS secara rinci."
synopsis: "dig [@SERVER] [NAMA] [TIPE] [+OPSI]"
params: ["@SERVER", "+short", "+trace", "+noall +answer", "-x IP", "+tcp", "+dnssec"]
privilege: "Pengguna biasa"
verified: docs
equivalents:
  cmd: "nslookup"
  powershell: "Resolve-DnsName"
spec:
  - { label: "dig — BIND 9 manual pages", url: "https://bind9.readthedocs.io/en/latest/manpages.html" }
---

# dig — Menanyakan DNS secara rinci

Menanyakan DNS secara rinci.

| Identitas | Keterangan |
|---|---|
| Nama command | `dig` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Jaringan |
| Status contoh | Diverifikasi dari dokumentasi (belum diuji) |

## Definisi dan fungsi utama

Alat utama mendiagnosis DNS: jawaban, server yang menjawab, TTL, dan rantai delegasi.

## Cara kerja internal

Menyusun query DNS dan mengirimnya langsung ke server, tanpa melewati `/etc/hosts` maupun `nsswitch.conf`. Karena itu hasil `dig` bisa berbeda dari yang dilihat aplikasi; gunakan `getent hosts` untuk melihat sudut pandang aplikasi.

## Sintaks

```text
dig [@SERVER] [NAMA] [TIPE] [+OPSI]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `@SERVER` | Server yang ditanya. |
| `+short` | Hanya jawaban. |
| `+trace` | Telusuri dari root server. |
| `+noall +answer` | Hanya bagian jawaban. |
| `-x IP` | Reverse lookup (PTR). |
| `+tcp` | Paksa TCP. |
| `+dnssec` | Minta catatan DNSSEC. |

**Argument:** nama dan tipe: `A`, `AAAA`, `MX`, `TXT`, `NS`, `CNAME`, `SOA`, `CAA`.

## Contoh penggunaan dan output

> **Catatan:** **Simulasi** — output berikut disusun berdasarkan format pada dokumentasi resmi, bukan hasil rekaman. Pakai untuk belajar membaca struktur, bukan sebagai nilai acuan.

### Penggunaan dasar

```console
$ dig www.contoh.example A
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 41234
;; flags: qr rd ra; QUERY: 1, ANSWER: 2, AUTHORITY: 0, ADDITIONAL: 1

;; QUESTION SECTION:
;www.contoh.example.        IN  A

;; ANSWER SECTION:
www.contoh.example.  300    IN  CNAME  web.contoh.example.
web.contoh.example.  300    IN  A      192.0.2.10

;; Query time: 12 msec
;; SERVER: 127.0.0.53#53(127.0.0.53) (UDP)
```

Domain `.example` dan alamat `192.0.2.0/24` dicadangkan untuk dokumentasi.

### Penggunaan lanjutan yang aman

```console
$ dig +short MX contoh.example
10 mail.contoh.example.
```

Angka di depan adalah prioritas; yang terkecil didahulukan.

```console
$ dig @198.51.100.53 www.contoh.example +norecurse
;; ->>HEADER<<- opcode: QUERY, status: REFUSED, id: 5120
```

Server menolak karena tidak melayani zona itu bagi Anda.

## Membaca output

| Bagian output | Arti |
|---|---|
| `status: NOERROR` | Query berhasil (jawaban tetap bisa kosong) |
| `NXDOMAIN` | Nama tidak ada |
| `SERVFAIL` | Server gagal menjawab, mis. validasi DNSSEC gagal |
| `REFUSED` | Server menolak |
| `flags: aa` | Jawaban otoritatif |
| Angka sebelum `IN` | TTL dalam detik |

## Exit code dan hak akses

- **Exit code:** `0` mendapat balasan (termasuk `NXDOMAIN`); `9` tidak ada balasan; `10` error internal.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menganggap `NOERROR` selalu berarti ada alamat | Periksa `ANSWER: 0`: namanya ada, tipe itu tidak ada. |
| Memeriksa perubahan DNS lewat resolver yang masih menyimpan cache | Tanyakan server otoritatif: `dig @ns1.domain nama`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `communications error ... timed out` | Port 53 tertutup atau server salah; coba server lain. |
| `dig` benar tetapi aplikasi salah | Periksa `/etc/hosts` dan `getent hosts NAMA`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya query. Jangan mencoba zone transfer pada domain milik pihak lain.
- **Relevansi keamanan:** Berguna memeriksa SPF/DKIM/DMARC (`TXT`), `CAA`, dan CNAME yatim yang dapat diambil alih.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `nslookup` |
| Windows (PowerShell) | `Resolve-DnsName` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Anda memindahkan situs ke IP baru, tetapi sebagian pengguna masih ke server lama. Apa yang diperiksa?

<details><summary>Buka pembahasan latihan</summary>

TTL. Bandingkan `dig @ns-otoritatif nama` dengan `dig nama`: bila berbeda, resolver masih menyimpan jawaban lama sampai TTL habis. Turunkan TTL sebelum migrasi berikutnya.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-dig
type: single
level: fundamental
question: "`dig` mengembalikan `status: NXDOMAIN`. Artinya?"
options:
  - text: "Nama tersebut tidak ada di DNS"
    correct: true
    why: "Jawaban sah dari server."
  - text: "Server DNS mati"
    why: "Server mati menghasilkan timeout."
  - text: "Website sedang down"
    why: "DNS tidak memeriksa layanan web."
  - text: "Tipe catatan tidak ada, namanya ada"
    why: "Itu `NOERROR` dengan `ANSWER: 0`."
ref: "Halaman dig: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman dig, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [dig — BIND 9 manual pages](https://bind9.readthedocs.io/en/latest/manpages.html)
- Materi terkait: [modul](../../linux/networking/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
