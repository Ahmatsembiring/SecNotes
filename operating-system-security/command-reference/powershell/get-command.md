---
command: "Get-Command"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "PowerShell inti"
description: "Menemukan cmdlet, fungsi, alias, dan program yang tersedia."
synopsis: "Get-Command [[-Name] <String[]>] [-Verb <String[]>] [-Noun <String[]>] [-Module <String[]>] [-Syntax]"
params: ["-Verb", "-Noun", "-Module", "-Syntax", "-All", "-CommandType"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  linux: "type ; command -v"
  cmd: "where"
spec:
  - { label: "Microsoft Learn: Get-Command", url: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/get-command" }
---

# Get-Command — Menemukan cmdlet, fungsi, alias, dan program yang tersedia

Menemukan cmdlet, fungsi, alias, dan program yang tersedia.

| Identitas | Keterangan |
|---|---|
| Nama command | `Get-Command` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | PowerShell inti |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mencari command yang tepat ketika namanya belum diketahui.

## Cara kerja internal

Menelusuri sesi, modul di `$env:PSModulePath`, dan `PATH`. Pola penamaan *Verb-Noun* membuat pencarian mudah ditebak.

## Sintaks

```text
Get-Command [[-Name] <String[]>] [-Verb <String[]>] [-Noun <String[]>] [-Module <String[]>] [-Syntax]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-Verb`, `-Noun` | Saring menurut bagian nama. |
| `-Module` | Isi sebuah modul. |
| `-Syntax` | Hanya sintaks. |
| `-All` | Semua yang bernama sama sesuai urutan prioritas. |
| `-CommandType` | `Cmdlet`, `Function`, `Alias`, `Application`. |

**Argument:** nama atau wildcard.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> Get-Command -Noun Service | Select-Object Name, Version
Name            Version
----            -------
Get-Service     3.1.0.0
New-Service     3.1.0.0
Restart-Service 3.1.0.0
Resume-Service  3.1.0.0
Set-Service     3.1.0.0
Start-Service   3.1.0.0
Stop-Service    3.1.0.0
Suspend-Service 3.1.0.0
```

Semua tindakan terhadap layanan.

```powershell
PS C:\LatihanOS> Get-Command curl, where | Select-Object CommandType, Name, Definition
CommandType Name  Definition
----------- ----  ----------
      Alias curl  Invoke-WebRequest
      Alias where Where-Object
```

Di Windows PowerShell 5.1 keduanya adalah alias, bukan program.

## Membaca output

| Bagian output | Arti |
|---|---|
| `CommandType` | Jenis command |
| `Name` | Nama |
| `Source` | Modul atau path program |

## Exit code dan hak akses

- **Exit code:** `$?` bernilai `False` bila tidak ditemukan.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mencari program lewat `where` | Di PowerShell itu alias `Where-Object`; gunakan `Get-Command` atau `where.exe`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `The term ... is not recognized` | Modul belum terpasang, atau salah ketik. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** `Get-Command NAMA -All` memperlihatkan alias atau fungsi yang menutupi program asli.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `type`, `command -v` |
| Windows (Command Prompt) | `where` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Cari semua cmdlet berkata kerja `Get` yang berhubungan dengan firewall.

<details><summary>Buka pembahasan latihan</summary>

`Get-Command -Verb Get -Noun *Firewall*`.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-get-command
type: single
level: fundamental
question: "Cmdlet mana yang paling mungkin menghentikan layanan, menurut pola Verb-Noun?"
options:
  - text: "`Stop-Service`"
    correct: true
    why: "Kata kerja *Stop* dan kata benda *Service*."
  - text: "`Kill-Service`"
    why: "*Kill* bukan kata kerja yang disetujui."
  - text: "`Service-Stop`"
    why: "Urutannya terbalik."
  - text: "`End-Services`"
    why: "Kata benda memakai bentuk tunggal."
ref: "Halaman Get-Command: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman Get-Command, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: Get-Command](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/get-command)
- Materi terkait: [modul](../../windows/powershell/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
