---
command: "ping"
os: cmd
shells: ["cmd.exe"]
category: "Jaringan"
description: "Menguji keterjangkauan host dengan ICMP."
synopsis: "ping [-t] [-n JUMLAH] [-l UKURAN] [-w MS] [-4 | -6] [-a] TUJUAN"
params: ["-n N", "-t", "-w MS", "-l N", "-f", "-a"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  linux: "ping -c 4"
  powershell: "Test-Connection"
spec:
  - { label: "Windows Commands: ping", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ping" }
---

# ping — Menguji keterjangkauan host dengan ICMP

Menguji keterjangkauan host dengan ICMP.

| Identitas | Keterangan |
|---|---|
| Nama command | `ping` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Jaringan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memisahkan masalah jaringan dari masalah layanan.

## Cara kerja internal

Mengirim ICMP Echo Request; bawaannya empat kali. Windows Defender Firewall secara bawaan dapat membuang ping masuk, sehingga komputer sehat pun bisa tidak menjawab.

## Sintaks

```text
ping [-t] [-n JUMLAH] [-l UKURAN] [-w MS] [-4 | -6] [-a] TUJUAN
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-n N` | Jumlah. |
| `-t` | Terus-menerus sampai Ctrl+C. |
| `-w MS` | Batas tunggu. |
| `-l N` | Ukuran data. |
| `-f` | Larang fragmentasi (IPv4). |
| `-a` | Resolusi nama balik. |

**Argument:** nama host atau IP.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> ping -n 2 127.0.0.1
Pinging 127.0.0.1 with 32 bytes of data:
Reply from 127.0.0.1: bytes=32 time<1ms TTL=128
Reply from 127.0.0.1: bytes=32 time<1ms TTL=128

Ping statistics for 127.0.0.1:
    Packets: Sent = 2, Received = 2, Lost = 0 (0% loss),
Approximate round trip times in milli-seconds:
    Minimum = 0ms, Maximum = 0ms, Average = 0ms
```

Loopback menguji tumpukan TCP/IP lokal.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Reply from ...` | Ada jawaban |
| `Request timed out.` | Tidak ada jawaban dalam batas waktu |
| `Destination host unreachable.` | Tidak ada rute atau ARP tidak dijawab |
| `TTL` | Sisa lompatan |

## Exit code dan hak akses

- **Exit code:** `0` ada balasan; `1` tidak ada. Balasan "Destination host unreachable" dari host sendiri dapat dihitung sebagai `0`, jadi periksa teksnya.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menyimpulkan komputer mati dari timeout | Uji port: `Test-NetConnection HOST -Port 443`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Ping request could not find host` | Masalah DNS; coba alamat IP. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Gunakan hanya ke sistem sendiri atau yang diizinkan.
- **Relevansi keamanan:** Pesan *unreachable* mengungkap rute; batasi ICMP seperlunya, jangan seluruhnya.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `ping -c 4` |
| Windows (PowerShell) | `Test-Connection` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Kirim 10 ping dengan batas tunggu 500 ms ke gateway Anda.

<details><summary>Buka pembahasan latihan</summary>

`ping -n 10 -w 500 ALAMAT_GATEWAY` (lihat gateway di `ipconfig`).

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-ping
type: single
level: fundamental
question: "Padanan `ping -c 4` Linux di Windows?"
options:
  - text: "`ping -t 4`"
    why: "`-t` berjalan terus."
  - text: "`ping -l 4`"
    why: "`-l` mengatur ukuran data."
  - text: "`ping -n 4`"
    correct: true
    why: "`-n` menentukan jumlah; 4 juga bawaannya."
  - text: "`ping -c 4`"
    why: "Di Windows `-c` untuk *routing compartment*."
ref: "Halaman ping: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman ping, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: ping](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ping)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
