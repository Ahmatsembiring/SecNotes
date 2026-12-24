---
command: "Get-Help"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "PowerShell inti"
description: "Menampilkan dokumentasi cmdlet, parameter, dan konsep."
synopsis: "Get-Help [[-Name] <String>] [-Examples | -Detailed | -Full | -Online | -Parameter <String>]"
params: ["-Examples", "-Full", "-Parameter NAMA", "-Online"]
privilege: "Pengguna biasa; `Update-Help` di Windows PowerShell 5.1 memerlukan Administrator"
verified: tested
equivalents:
  linux: "man"
  cmd: "help ; COMMAND /?"
spec:
  - { label: "Microsoft Learn: Get-Help", url: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/get-help" }
---

# Get-Help — Menampilkan dokumentasi cmdlet, parameter, dan konsep

Menampilkan dokumentasi cmdlet, parameter, dan konsep.

| Identitas | Keterangan |
|---|---|
| Nama command | `Get-Help` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | PowerShell inti |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Titik awal mempelajari cmdlet apa pun langsung dari terminal.

## Cara kerja internal

Bantuan lengkap tidak disertakan bersama Windows. `Update-Help` mengunduhnya; sebelum itu yang tampil adalah sintaks yang dibuat otomatis dari definisi cmdlet.

## Sintaks

```text
Get-Help [[-Name] <String>] [-Examples | -Detailed | -Full | -Online | -Parameter <String>]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-Examples` | Contoh pemakaian. |
| `-Full` | Semua rincian termasuk jenis input dan output. |
| `-Parameter NAMA` | Satu parameter. |
| `-Online` | Buka halaman Microsoft Learn. |

**Argument:** nama cmdlet, wildcard, atau topik `about_*`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> (Get-Help Get-FileHash | Out-String -Width 100).Trim()
NAME
    Get-FileHash

SYNTAX
    Get-FileHash [-Path] <string[]> [-Algorithm {SHA1 | SHA256 | SHA384 | SHA512 | MACTripleDES |
    MD5 | RIPEMD160}]  [<CommonParameters>]

    Get-FileHash -LiteralPath <string[]> [-Algorithm {SHA1 | SHA256 | SHA384 | SHA512 |
    MACTripleDES | MD5 | RIPEMD160}]  [<CommonParameters>]

    Get-FileHash -InputStream <Stream> [-Algorithm {SHA1 | SHA256 | SHA384 | SHA512 | MACTripleDES
    | MD5 | RIPEMD160}]  [<CommonParameters>]
… (dipotong)
```

Sintaks selalu tersedia walau bantuan lengkap belum diunduh.

```powershell
PS C:\LatihanOS> Get-Command -Noun Help | Select-Object Name, Source
Name        Source
----        ------
Get-Help    Microsoft.PowerShell.Core
Save-Help   Microsoft.PowerShell.Core
Update-Help Microsoft.PowerShell.Core
```

Cmdlet lain yang berkaitan dengan bantuan.

## Membaca output

| Bagian output | Arti |
|---|---|
| `[-Name]` | Parameter opsional |
| `<string[]>` | Jenis nilai; `[]` berarti boleh banyak |
| `[<CommonParameters>]` | Mendukung `-Verbose`, `-ErrorAction`, dan lainnya |

## Exit code dan hak akses

- **Exit code:** Tidak memakai exit code; `$?` bernilai `False` bila topik tidak ditemukan.
- **Hak akses:** Pengguna biasa; `Update-Help` di Windows PowerShell 5.1 memerlukan Administrator.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menganggap bantuan memang sependek itu | Jalankan `Update-Help` sekali, atau `-Online`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Update-Help` gagal untuk sebagian modul | Wajar bila modul tidak menyediakan bantuan; cmdlet lain tetap diperbarui. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Membaca `-Full` sebelum memakai cmdlet yang mengubah sistem; periksa apakah mendukung `-WhatIf`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `man` |
| Windows (Command Prompt) | `help`, `COMMAND /?` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan hanya contoh untuk `Get-WinEvent`.

<details><summary>Buka pembahasan latihan</summary>

`Get-Help Get-WinEvent -Examples`.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-get-help
type: single
level: fundamental
question: "`Get-Help` hanya menampilkan sintaks singkat. Apa langkah selanjutnya?"
options:
  - text: "Ubah execution policy"
    why: "Hanya memengaruhi skrip."
  - text: "Pakai `man`"
    why: "`man` adalah fungsi yang memanggil `Get-Help`."
  - text: "Jalankan `Update-Help` atau gunakan `-Online`"
    correct: true
    why: "Bantuan lengkap diunduh terpisah."
  - text: "Pasang ulang PowerShell"
    why: "Tidak diperlukan."
ref: "Halaman Get-Help: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman Get-Help, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: Get-Help](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/get-help)
- Materi terkait: [modul](../../windows/powershell/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
