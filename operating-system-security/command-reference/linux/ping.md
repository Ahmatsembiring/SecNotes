---
command: "ping"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Jaringan"
description: "Menguji keterjangkauan dan waktu tempuh ke sebuah host dengan ICMP."
synopsis: "ping [OPSI] TUJUAN"
params: ["-c N", "-i DETIK", "-W DETIK", "-s BYTE", "-4", "-6", "-n"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "ping"
  powershell: "Test-Connection"
spec:
  - { label: "ping(8) — Linux manual page", url: "https://man7.org/linux/man-pages/man8/ping.8.html" }
---

# ping — Menguji keterjangkauan dan waktu tempuh ke sebuah host dengan ICMP

Menguji keterjangkauan dan waktu tempuh ke sebuah host dengan ICMP.

| Identitas | Keterangan |
|---|---|
| Nama command | `ping` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Jaringan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Langkah awal memisahkan masalah jaringan dari masalah layanan.

## Cara kerja internal

Mengirim ICMP Echo Request dan menunggu Echo Reply. RTT dihitung dari cap waktu. Tidak ada jawaban tidak membuktikan host mati, karena banyak firewall membuang ICMP.

## Sintaks

```text
ping [OPSI] TUJUAN
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-c N` | Berhenti setelah `N` paket. Tanpa ini berjalan terus. |
| `-i DETIK` | Jeda antarpaket. |
| `-W DETIK` | Batas tunggu jawaban. |
| `-s BYTE` | Ukuran data. |
| `-4`, `-6` | Paksa IPv4/IPv6. |
| `-n` | Tanpa resolusi nama balik. |

**Argument:** nama host atau alamat IP.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ ping -c 3 127.0.0.1
PING 127.0.0.1 (127.0.0.1) 56(84) bytes of data.
64 bytes from 127.0.0.1: icmp_seq=1 ttl=64 time=0.457 ms
64 bytes from 127.0.0.1: icmp_seq=2 ttl=64 time=0.105 ms
64 bytes from 127.0.0.1: icmp_seq=3 ttl=64 time=0.061 ms

--- 127.0.0.1 ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2049ms
rtt min/avg/max/mdev = 0.061/0.207/0.457/0.177 ms
```

Menguji tumpukan TCP/IP lokal.

### Penggunaan lanjutan yang aman

```console
$ ping -c 1 -W 1 172.30.0.99; echo "exit=$?"
PING 172.30.0.99 (172.30.0.99) 56(84) bytes of data.

--- 172.30.0.99 ping statistics ---
1 packets transmitted, 0 received, 100% packet loss, time 0ms

exit=1
```

Alamat kosong di jaringan laboratorium: tidak ada jawaban sampai batas waktu `-W 1` habis.

## Membaca output

| Bagian output | Arti |
|---|---|
| `icmp_seq` | Nomor urut; yang hilang berarti paket hilang |
| `ttl` | Sisa lompatan |
| `time` | Waktu pulang-pergi (ms) |
| `packet loss` | Persentase paket tanpa jawaban |
| `mdev` | Variasi RTT (*jitter*) |

## Exit code dan hak akses

- **Exit code:** `0` ada jawaban; `1` tidak ada jawaban; `2` error lain, misalnya nama tidak dikenal.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menyimpulkan server mati karena ping gagal | Uji port layanannya: `curl` atau `nc -zv host 443`. |
| Lupa `-c` di skrip | Skrip tidak pernah selesai. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Name or service not known` | Masalah DNS, bukan konektivitas; coba langsung alamat IP. |
| `Destination Host Unreachable` | Tidak ada jawaban ARP atau rute; periksa `ip route` dan `ip neigh`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Jangan mengirim ping agresif ke sistem pihak lain. Gunakan localhost dan jaringan sendiri.
- **Relevansi keamanan:** Memblokir semua ICMP menyulitkan diagnosis dan merusak Path MTU Discovery. Batasi lajunya, bukan menutup seluruhnya.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `ping` |
| Windows (PowerShell) | `Test-Connection` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Bedakan gangguan DNS dari gangguan jaringan dengan dua command.

<details><summary>Buka pembahasan latihan</summary>

`ping -c 2 ALAMAT_IP` lalu `ping -c 2 NAMA`. IP berhasil tetapi nama gagal berarti masalah DNS.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-ping
type: single
level: fundamental
question: "`ping server` gagal, tetapi `curl https://server` berhasil. Kesimpulan?"
options:
  - text: "DNS rusak"
    why: "Nama berhasil di-resolve oleh `curl`."
  - text: "Kabel jaringan putus"
    why: "Koneksi TCP terbukti berjalan."
  - text: "ICMP disaring, layanan tetap sehat"
    correct: true
    why: "Kedua command memakai protokol berbeda."
  - text: "Server mati"
    why: "Server menjawab HTTPS."
ref: "Halaman ping: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman ping, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [ping(8) — Linux manual page](https://man7.org/linux/man-pages/man8/ping.8.html)
- Materi terkait: [modul](../../linux/networking/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
