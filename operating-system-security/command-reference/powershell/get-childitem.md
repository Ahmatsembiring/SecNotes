---
command: "Get-ChildItem"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "File & direktori"
description: "Menampilkan isi folder, registry, atau provider lain."
synopsis: "Get-ChildItem [[-Path] <String[]>] [[-Filter] <String>] [-Recurse] [-File | -Directory] [-Force] [-Depth <UInt32>]"
params: ["-Recurse", "-Depth N", "-Filter", "-File", "-Directory", "-Force", "-Name"]
privilege: "Pengguna biasa dengan hak baca"
verified: tested
equivalents:
  linux: "ls ; find"
  cmd: "dir"
spec:
  - { label: "Microsoft Learn: Get-ChildItem", url: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-childitem" }
---

# Get-ChildItem — Menampilkan isi folder, registry, atau provider lain

Menampilkan isi folder, registry, atau provider lain.

| Identitas | Keterangan |
|---|---|
| Nama command | `Get-ChildItem` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | File & direktori |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menjelajah dan mencari file, dengan hasil berupa object yang dapat disaring dan diurutkan.

## Cara kerja internal

Bekerja melalui *provider*, sehingga cara yang sama berlaku untuk filesystem, registry (`HKLM:`), sertifikat (`Cert:`), dan environment (`Env:`). `-Filter` diproses filesystem sehingga lebih cepat daripada `-Include`.

## Sintaks

```text
Get-ChildItem [[-Path] <String[]>] [[-Filter] <String>] [-Recurse] [-File | -Directory] [-Force] [-Depth <UInt32>]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-Recurse` | Termasuk subfolder. |
| `-Depth N` | Batas kedalaman. |
| `-Filter` | Pola nama, cepat. |
| `-File`, `-Directory` | Hanya file / folder. |
| `-Force` | Termasuk tersembunyi dan sistem. |
| `-Name` | Hanya nama. |

**Argument:** path. Alias: `ls`, `dir`, `gci`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> Get-ChildItem log
    Directory: C:\LatihanOS\log

Mode                 LastWriteTime         Length Name
----                 -------------         ------ ----
-a----        12/24/2026  10:41 AM           1513 akses.log
-a----        12/24/2026  10:41 AM            482 aplikasi.log
-a----        12/24/2026  10:41 AM            962 auth.log
```

`Mode`, waktu, ukuran, dan nama.

```powershell
PS C:\LatihanOS> Get-ChildItem -Recurse -File | Sort-Object Length -Descending | Select-Object -First 3 Name, Length
Name        Length
----        ------
akses.log     1513
auth.log       962
server.json    535
```

Tiga file terbesar, tanpa mengurai teks.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Mode` | `d` folder, `a` archive, `r` read-only, `h` hidden, `s` system, `l` link |
| `Length` | Ukuran byte |

## Exit code dan hak akses

- **Exit code:** Kesalahan *non-terminating* untuk path yang tidak dapat dibaca; `$?` menjadi `False`.
- **Hak akses:** Pengguna biasa dengan hak baca.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memakai opsi Linux: `ls -la` | `ls` hanyalah alias; gunakan `-Force`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Access to the path ... is denied` | Tambahkan `-ErrorAction SilentlyContinue` hanya bila memang ingin melewatinya. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** `Get-ChildItem -Force` menampakkan file tersembunyi; `Cert:\LocalMachine\My` membantu memeriksa sertifikat kedaluwarsa.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `ls`, `find` |
| Windows (Command Prompt) | `dir` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Cari file `.csv` yang diubah dalam 7 hari terakhir.

<details><summary>Buka pembahasan latihan</summary>

`Get-ChildItem -Recurse -Filter *.csv | Where-Object LastWriteTime -gt (Get-Date).AddDays(-7)`.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-get-childitem
type: single
level: fundamental
question: "Mengapa `-Filter *.log` lebih disukai daripada `Where-Object Name -like *.log`?"
options:
  - text: "Penyaringan dilakukan filesystem sebelum object dibuat"
    correct: true
    why: "*Filter left* mengurangi kerja pipeline."
  - text: "Hasilnya berbeda"
    why: "Untuk pola sederhana ini hasilnya sama."
  - text: "`Where-Object` tidak mendukung wildcard"
    why: "`-like` mendukungnya."
  - text: "`-Filter` menerima regex"
    why: "Hanya wildcard."
ref: "Halaman Get-ChildItem: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman Get-ChildItem, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: Get-ChildItem](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-childitem)
- Materi terkait: [modul](../../windows/powershell/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
