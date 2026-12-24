---
command: "ipconfig"
os: cmd
shells: ["cmd.exe"]
category: "Jaringan"
description: "Menampilkan konfigurasi TCP/IP dan mengelola cache DNS."
synopsis: "ipconfig [/all | /release | /renew | /flushdns | /displaydns]"
params: ["/all", "/release", "/renew", "/flushdns", "/displaydns"]
privilege: "Pengguna biasa; `/release`, `/renew` sebaiknya sebagai Administrator"
verified: tested
equivalents:
  linux: "ip address ; resolvectl"
  powershell: "Get-NetIPConfiguration ; Get-DnsClientCache"
spec:
  - { label: "Windows Commands: ipconfig", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig" }
---

# ipconfig — Menampilkan konfigurasi TCP/IP dan mengelola cache DNS

Menampilkan konfigurasi TCP/IP dan mengelola cache DNS.

| Identitas | Keterangan |
|---|---|
| Nama command | `ipconfig` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Jaringan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Pemeriksaan pertama saat jaringan bermasalah: apakah ada alamat, gateway, dan DNS.

## Cara kerja internal

Membaca konfigurasi adapter dari tumpukan jaringan Windows. `/renew` meminta ulang lease dari server DHCP.

## Sintaks

```text
ipconfig [/all | /release | /renew | /flushdns | /displaydns]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/all` | Lengkap: MAC, DHCP, DNS, lease. |
| `/release`, `/renew` | Lepas / minta ulang alamat DHCP. |
| `/flushdns` | Kosongkan cache DNS. |
| `/displaydns` | Isi cache DNS. |

**Argument:** nama adapter opsional (boleh wildcard).

## Contoh penggunaan dan output

> **Catatan:** Output berikut berasal dari eksekusi nyata pada 2026-12-24, lalu dipotong; nama komputer, akun, dan alamat diganti dengan nilai fiktif.

### Penggunaan dasar

```bat
C:\LatihanOS> ipconfig

Windows IP Configuration

Wireless LAN adapter Wi-Fi:

   Connection-specific DNS Suffix  . :
   IPv4 Address. . . . . . . . . . . : 192.0.2.10
   Subnet Mask . . . . . . . . . . . : 255.255.255.0
   Default Gateway . . . . . . . . . : 192.0.2.1
```

Alamat diganti dengan rentang dokumentasi; di jaringan rumah biasanya `192.168.x.x`.

## Membaca output

| Bagian output | Arti |
|---|---|
| `IPv4 Address` | Alamat adapter |
| `Default Gateway` | Kosong berarti tidak ada jalur ke luar |
| `169.254.x.x` | APIPA: DHCP tidak menjawab |
| `Media disconnected` | Kabel/Wi-Fi tidak terhubung |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` gagal.
- **Hak akses:** Pengguna biasa; `/release`, `/renew` sebaiknya sebagai Administrator.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Membaca adapter virtual sebagai adapter utama | Cari yang memiliki Default Gateway. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Alamat `169.254.x.x` | Periksa koneksi dan server DHCP, lalu `ipconfig /renew`. |
| Situs berpindah server tetapi masih ke alamat lama | `ipconfig /flushdns`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** `/release` memutus jaringan, termasuk sesi Remote Desktop.
- **Relevansi keamanan:** `/displaydns` memperlihatkan nama yang baru saja dicari komputer, berguna saat investigasi.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `ip address`, `resolvectl` |
| Windows (PowerShell) | `Get-NetIPConfiguration`, `Get-DnsClientCache` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Komputer mendapat `169.254.10.5`. Jelaskan dan sebutkan dua pemeriksaan.

<details><summary>Buka pembahasan latihan</summary>

Tidak ada jawaban DHCP. Periksa sambungan fisik/Wi-Fi, lalu `ipconfig /renew` dan pastikan server DHCP berjalan.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-ipconfig
type: single
level: fundamental
question: "Apa arti alamat `169.254.33.7`?"
options:
  - text: "DNS salah"
    why: "DNS tidak menentukan alamat adapter."
  - text: "Komputer gagal memperoleh alamat dari DHCP"
    correct: true
    why: "Windows memilih sendiri alamat link-local (APIPA)."
  - text: "Alamat publik dari ISP"
    why: "Rentang ini tidak dirutekan."
  - text: "Alamat loopback"
    why: "Loopback adalah `127.0.0.0/8`."
ref: "Halaman ipconfig: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman ipconfig, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: ipconfig](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
