---
command: "Get-Item"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "File & direktori"
description: "Mengambil object sebuah file, folder, atau kunci registry."
synopsis: "Get-Item [-Path] <String[]> [-Force] [-Stream <String[]>]"
params: ["-Force", "-Stream *"]
privilege: "Hak baca"
verified: tested
equivalents:
  linux: "stat ; file"
  cmd: "dir"
spec:
  - { label: "Microsoft Learn: Get-Item", url: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-item" }
---

# Get-Item — Mengambil object sebuah file, folder, atau kunci registry

Mengambil object sebuah file, folder, atau kunci registry.

| Identitas | Keterangan |
|---|---|
| Nama command | `Get-Item` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | File & direktori |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Membaca metadata satu objek: ukuran, waktu, dan atribut.

## Cara kerja internal

Mengembalikan objek itu sendiri. Berbeda dari `Get-ChildItem`, folder tidak dibuka isinya.

## Sintaks

```text
Get-Item [-Path] <String[]> [-Force] [-Stream <String[]>]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-Force` | Termasuk objek tersembunyi. |
| `-Stream *` | Daftar alternate data stream. |

**Argument:** path; `.` untuk folder saat ini.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> Get-Item data\pegawai.csv | Format-List Name, Length, LastWriteTime, IsReadOnly
Name          : pegawai.csv
Length        : 380
LastWriteTime : 12/24/2026 10:41:30 AM
IsReadOnly    : False
```

Metadata satu file.

```powershell
PS C:\LatihanOS> Get-Item catatan.txt -Stream * | Select-Object Stream, Length
Stream Length
------ ------
:$DATA    260
```

`:$DATA` adalah isi utama; file unduhan sering memiliki `Zone.Identifier`.

## Membaca output

Object `FileInfo`, `DirectoryInfo`, atau kunci registry.

## Exit code dan hak akses

- **Exit code:** Kesalahan bila tidak ditemukan.
- **Hak akses:** Hak baca.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengharapkan isi folder | Gunakan `Get-ChildItem`, atau `Get-Item folder\*`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Could not find item` untuk file tersembunyi | Tambahkan `-Force`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Stream `Zone.Identifier` menunjukkan file berasal dari internet (*Mark of the Web*).

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `stat`, `file` |
| Windows (Command Prompt) | `dir` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan umur file `catatan.txt` dalam hari.

<details><summary>Buka pembahasan latihan</summary>

`((Get-Date) - (Get-Item catatan.txt).LastWriteTime).Days`.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-get-item
type: single
level: fundamental
question: "Apa beda `Get-Item data` dan `Get-ChildItem data`?"
options:
  - text: "Yang pertama mengembalikan folder itu sendiri, yang kedua isinya"
    correct: true
    why: "Berguna saat yang dibutuhkan metadata folder."
  - text: "Tidak ada bedanya"
    why: "Hasilnya berbeda untuk folder."
  - text: "`Get-Item` hanya untuk file"
    why: "Berlaku untuk folder dan registry."
  - text: "`Get-ChildItem` menghapus hasil"
    why: "Keduanya hanya membaca."
ref: "Halaman Get-Item: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman Get-Item, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: Get-Item](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-item)
- Materi terkait: [modul](../../windows/powershell/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
