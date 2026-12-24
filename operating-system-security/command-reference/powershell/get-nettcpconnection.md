---
command: "Get-NetTCPConnection"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "Jaringan"
description: "Menampilkan koneksi TCP beserta proses pemiliknya."
synopsis: "Get-NetTCPConnection [-State <State[]>] [-LocalPort <UInt16[]>] [-RemoteAddress <String[]>] [-OwningProcess <UInt32[]>]"
params: ["-State", "-LocalPort", "-RemotePort", "-RemoteAddress"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  linux: "ss -tnp"
  cmd: "netstat -ano"
spec:
  - { label: "Microsoft Learn: Get-NetTCPConnection", url: "https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-nettcpconnection" }
---

# Get-NetTCPConnection — Menampilkan koneksi TCP beserta proses pemiliknya

Menampilkan koneksi TCP beserta proses pemiliknya.

| Identitas | Keterangan |
|---|---|
| Nama command | `Get-NetTCPConnection` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | Jaringan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menghubungkan port, alamat, dan proses tanpa mengurai teks.

## Cara kerja internal

Membaca tabel TCP lewat CIM. `OwningProcess` berisi PID yang dapat digabungkan dengan `Get-Process`.

## Sintaks

```text
Get-NetTCPConnection [-State <State[]>] [-LocalPort <UInt16[]>] [-RemoteAddress <String[]>] [-OwningProcess <UInt32[]>]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-State` | `Listen`, `Established`, `TimeWait`, dan lainnya. |
| `-LocalPort`, `-RemotePort` | Saring port. |
| `-RemoteAddress` | Saring lawan bicara. |

**Argument:** tidak ada.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> Get-NetTCPConnection -State Listen -LocalPort 135, 445 | Sort-Object LocalPort | Select-Object LocalAddress, LocalPort, OwningProcess, @{n='Proses';e={(Get-Process -Id $_.OwningProcess).Name}}
LocalAddress LocalPort OwningProcess Proses
------------ --------- ------------- ------
0.0.0.0            135          1652 svchost
::                 135          1652 svchost
::                 445             4 System
```

Kolom `Proses` dihitung dengan mencocokkan PID.

## Membaca output

| Bagian output | Arti |
|---|---|
| `LocalAddress` | `0.0.0.0` atau `::` berarti semua adapter |
| `State` | Keadaan TCP |
| `OwningProcess` | PID pemilik |

## Exit code dan hak akses

- **Exit code:** Kesalahan bila tidak ada koneksi yang cocok.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mencari UDP | Gunakan `Get-NetUDPEndpoint`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `No matching MSFT_NetTCPConnection objects found` | Tidak ada yang cocok; bukan kerusakan. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Simpan daftar port sebagai baseline dan bandingkan secara berkala.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `ss -tnp` |
| Windows (Command Prompt) | `netstat -ano` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Hitung koneksi per alamat tujuan.

<details><summary>Buka pembahasan latihan</summary>

`Get-NetTCPConnection -State Established | Group-Object RemoteAddress | Sort-Object Count -Descending`.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-get-nettcpconnection
type: single
level: fundamental
question: "Bagaimana mendapatkan nama program di balik sebuah koneksi?"
options:
  - text: "Tidak mungkin tanpa Administrator"
    why: "PID tersedia untuk pengguna biasa."
  - text: "Cocokkan `OwningProcess` dengan `Get-Process -Id`"
    correct: true
    why: "`OwningProcess` adalah PID."
  - text: "Property `ProgramName`"
    why: "Tidak ada property itu."
  - text: "Tambahkan `-Name`"
    why: "Parameter tidak tersedia."
ref: "Halaman Get-NetTCPConnection: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman Get-NetTCPConnection, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: Get-NetTCPConnection](https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-nettcpconnection)
- Materi terkait: [modul](../../windows/powershell/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
