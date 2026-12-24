---
command: "Get-Member"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "PowerShell inti"
description: "Menampilkan property dan method sebuah object."
synopsis: "<object> | Get-Member [[-Name] <String[]>] [-MemberType <Tipe>]"
params: ["-MemberType", "-Name", "-Static"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  linux: "—"
  cmd: "—"
spec:
  - { label: "Microsoft Learn: Get-Member", url: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-member" }
---

# Get-Member — Menampilkan property dan method sebuah object

Menampilkan property dan method sebuah object.

| Identitas | Keterangan |
|---|---|
| Nama command | `Get-Member` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | PowerShell inti |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mengetahui data apa saja yang tersedia di dalam hasil sebuah cmdlet.

## Cara kerja internal

Cmdlet menghasilkan object .NET. Tampilan di layar hanya sebagian property yang dipilih file format; `Get-Member` membongkar semuanya.

## Sintaks

```text
<object> | Get-Member [[-Name] <String[]>] [-MemberType <Tipe>]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-MemberType` | `Property`, `Method`, `NoteProperty`, `ScriptProperty`. |
| `-Name` | Saring nama. |
| `-Static` | Anggota statis. |

**Argument:** object melalui pipeline.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> Get-Item catatan.txt | Get-Member -Name Length, LastWriteTime, Attributes
   TypeName: System.IO.FileInfo

Name          MemberType Definition
----          ---------- ----------
Length        Property   long Length {get;}
LastWriteTime Property   datetime LastWriteTime {get;set;}
Attributes    Property   System.IO.FileAttributes Attributes {get;set;}
```

Nama jenis object ada di baris `TypeName`.

## Membaca output

| Bagian output | Arti |
|---|---|
| `TypeName` | Kelas object |
| `MemberType` | Property menyimpan data, method melakukan tindakan |
| `Definition` | Jenis data; `{get;set;}` dapat diubah |

## Exit code dan hak akses

- **Exit code:** Kesalahan bila tidak ada object yang diterima.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menebak nama kolom dari tampilan | Kolom `CPU(s)` sebenarnya property `CPU`. Periksa dengan `Get-Member`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `You must specify an object` | Pipeline kosong; periksa command sebelumnya. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Membantu memilih property yang tepat untuk laporan audit.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | — |
| Windows (Command Prompt) | — |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Temukan property yang menyimpan path program pada hasil `Get-Process`.

<details><summary>Buka pembahasan latihan</summary>

`Get-Process | Get-Member -Name *path*`. Property-nya `Path`.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-get-member
type: single
level: fundamental
question: "Mengapa `Get-Member` penting di PowerShell tetapi tidak ada padanannya di Bash?"
options:
  - text: "Bash tidak mendukung pipeline"
    why: "Bash mendukung."
  - text: "PowerShell lebih baru"
    why: "Usia bukan alasannya."
  - text: "`Get-Member` memerlukan Administrator"
    why: "Tidak."
  - text: "PowerShell mengalirkan object dengan property bernama"
    correct: true
    why: "Bash mengalirkan teks yang harus diurai."
ref: "Halaman Get-Member: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman Get-Member, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: Get-Member](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-member)
- Materi terkait: [modul](../../windows/powershell/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
