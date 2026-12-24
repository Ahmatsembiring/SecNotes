---
command: "Get-Process"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "Sistem & proses"
description: "Mengambil object proses yang berjalan."
synopsis: "Get-Process [[-Name] <String[]>] [-Id <Int32[]>] [-IncludeUserName] [-Module] [-FileVersionInfo]"
params: ["-Name", "-Id", "-IncludeUserName", "-FileVersionInfo"]
privilege: "Pengguna biasa; rincian proses lain terbatas tanpa Administrator"
verified: tested
equivalents:
  linux: "ps"
  cmd: "tasklist"
spec:
  - { label: "Microsoft Learn: Get-Process", url: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-process" }
---

# Get-Process — Mengambil object proses yang berjalan

Mengambil object proses yang berjalan.

| Identitas | Keterangan |
|---|---|
| Nama command | `Get-Process` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | Sistem & proses |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memeriksa proses dan resource, lalu menyaring atau menghentikannya melalui pipeline.

## Cara kerja internal

Mengembalikan object `System.Diagnostics.Process`. Property `CPU` adalah total detik CPU sejak proses dimulai, bukan persentase.

## Sintaks

```text
Get-Process [[-Name] <String[]>] [-Id <Int32[]>] [-IncludeUserName] [-Module] [-FileVersionInfo]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-Name` | Nama tanpa `.exe`; wildcard diizinkan. |
| `-Id` | PID. |
| `-IncludeUserName` | Pemilik proses (Administrator di 5.1). |
| `-FileVersionInfo` | Versi program. |

**Argument:** nama proses. Alias: `ps`, `gps`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> Get-Process -Id $PID | Select-Object Name, Id, @{n='MemoriMB';e={[int]($_.WorkingSet64/1MB)}}, Path
Name         Id MemoriMB Path
----         -- -------- ----
powershell 9256       77 C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe
```

`$PID` adalah proses PowerShell ini; kolom memori dihitung sendiri.

```powershell
PS C:\LatihanOS> Get-Process | Measure-Object WorkingSet64 -Sum | Select-Object Count, @{n='TotalGB';e={[math]::Round($_.Sum/1GB,1)}}
Count TotalGB
----- -------
  376    12.9
```

Jumlah proses dan total working set (halaman bersama terhitung ganda).

## Membaca output

| Bagian output | Arti |
|---|---|
| `Handles` | Jumlah handle terbuka |
| `NPM(K)`, `PM(K)`, `WS(K)` | Memori nonpaged, paged, dan working set |
| `CPU(s)` | Total detik CPU |
| `SI` | Session ID; `0` untuk layanan |

## Exit code dan hak akses

- **Exit code:** Kesalahan bila nama atau PID tidak ditemukan.
- **Hak akses:** Pengguna biasa; rincian proses lain terbatas tanpa Administrator.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menulis `Get-Process notepad.exe` | Tanpa ekstensi: `Get-Process notepad`. |
| Membaca `CPU` sebagai persen | Itu detik; bandingkan dua sampel atau gunakan `Get-Counter`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Path` kosong | Proses dilindungi atau hak kurang. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca; berhati-hati saat meneruskannya ke `Stop-Process`. Uji dengan `-WhatIf`.
- **Relevansi keamanan:** `Get-Process | Where-Object Path -like 'C:\Users\*'` menyoroti program dari folder pengguna, yang lebih layak ditinjau.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `ps` |
| Windows (Command Prompt) | `tasklist` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan lima proses dengan working set terbesar.

<details><summary>Buka pembahasan latihan</summary>

`Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 5 Name, Id, WorkingSet64`.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-get-process
type: single
level: fundamental
question: "Kolom `CPU(s)` bernilai 1200. Artinya?"
options:
  - text: "Proses telah memakai total 1200 detik CPU sejak dimulai"
    correct: true
    why: "Nilai kumulatif, bukan pemakaian sekarang."
  - text: "CPU terpakai 1200%"
    why: "Bukan persentase."
  - text: "Proses berjalan 1200 detik"
    why: "Umur proses dihitung dari `StartTime`."
  - text: "Proses memakai 1200 thread"
    why: "Jumlah thread ada di property `Threads`."
ref: "Halaman Get-Process: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman Get-Process, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: Get-Process](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-process)
- Materi terkait: [modul](../../windows/processes/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
