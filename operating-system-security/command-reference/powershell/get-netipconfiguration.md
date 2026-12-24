---
command: "Get-NetIPConfiguration"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "Jaringan"
description: "Menampilkan alamat, gateway, dan DNS setiap adapter."
synopsis: "Get-NetIPConfiguration [[-InterfaceAlias] <String>] [-All] [-Detailed]"
params: ["-InterfaceAlias", "-All", "-Detailed"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  linux: "ip address ; ip route"
  cmd: "ipconfig /all"
spec:
  - { label: "Microsoft Learn: Get-NetIPConfiguration", url: "https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-netipconfiguration" }
---

# Get-NetIPConfiguration — Menampilkan alamat, gateway, dan DNS setiap adapter

Menampilkan alamat, gateway, dan DNS setiap adapter.

| Identitas | Keterangan |
|---|---|
| Nama command | `Get-NetIPConfiguration` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | Jaringan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Pemeriksaan jaringan awal, padanan ringkas `ipconfig /all`.

## Cara kerja internal

Menggabungkan data dari modul NetTCPIP dan DnsClient menjadi satu object per adapter.

## Sintaks

```text
Get-NetIPConfiguration [[-InterfaceAlias] <String>] [-All] [-Detailed]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-InterfaceAlias` | Nama adapter. |
| `-All` | Termasuk adapter terputus dan loopback. |
| `-Detailed` | Rincian tambahan. |

**Argument:** nama adapter. Alias: `gip`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut berasal dari eksekusi nyata pada 2026-12-24, lalu dipotong; nama komputer, akun, dan alamat diganti dengan nilai fiktif.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> Get-NetIPConfiguration

InterfaceAlias       : Wi-Fi
InterfaceIndex       : 9
InterfaceDescription : Intel(R) Wi-Fi 6 AX201 160MHz
NetProfile.Name      : JaringanLatihan
IPv4Address          : 192.0.2.10
IPv4DefaultGateway   : 192.0.2.1
DNSServer            : 192.0.2.53
```

## Membaca output

| Bagian output | Arti |
|---|---|
| `NetProfile.Name` | Nama jaringan |
| `IPv4DefaultGateway` | Kosong berarti tidak ada jalur keluar |
| `DNSServer` | Server DNS adapter |

## Exit code dan hak akses

- **Exit code:** Tidak memakai exit code.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mencari property `IPv4Address` sebagai teks | Isinya object; gunakan `.IPv4Address.IPAddress`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Gateway kosong | DHCP gagal atau konfigurasi statis belum lengkap. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Server DNS yang tidak dikenal perlu ditelusuri; pembelokan DNS dapat mengarahkan pengguna ke situs palsu.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `ip address`, `ip route` |
| Windows (Command Prompt) | `ipconfig /all` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Ambil hanya alamat gateway yang aktif.

<details><summary>Buka pembahasan latihan</summary>

`(Get-NetIPConfiguration | Where-Object IPv4DefaultGateway).IPv4DefaultGateway.NextHop`.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-get-netipconfiguration
type: single
level: fundamental
question: "Adapter mana yang biasanya dipakai untuk internet?"
options:
  - text: "Yang bernama paling pendek"
    why: "Nama tidak menentukan."
  - text: "Yang indeksnya 1"
    why: "Biasanya loopback."
  - text: "Semua adapter bergantian"
    why: "Dipilih menurut rute dan metric."
  - text: "Yang memiliki `IPv4DefaultGateway`"
    correct: true
    why: "Lalu lintas keluar melewati gateway."
ref: "Halaman Get-NetIPConfiguration: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman Get-NetIPConfiguration, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: Get-NetIPConfiguration](https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-netipconfiguration)
- Materi terkait: [modul](../../windows/powershell/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
