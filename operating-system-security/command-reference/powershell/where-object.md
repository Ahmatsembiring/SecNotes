---
command: "Where-Object"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "PowerShell inti"
description: "Menyaring object berdasarkan kondisi."
synopsis: "<object> | Where-Object {<ScriptBlock>} | Where-Object <Property> <-operator> <Nilai>"
params: ["-eq", "-ne", "-gt", "-ge", "-lt", "-le", "-like", "-match", "-in", "-contains"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  linux: "grep ; awk"
  cmd: "findstr"
spec:
  - { label: "Microsoft Learn: Where-Object", url: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/where-object" }
---

# Where-Object — Menyaring object berdasarkan kondisi

Menyaring object berdasarkan kondisi.

| Identitas | Keterangan |
|---|---|
| Nama command | `Where-Object` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | PowerShell inti |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mengambil hanya object yang memenuhi syarat.

## Cara kerja internal

Menjalankan kondisi untuk setiap object; `$_` adalah object saat ini. Karena membandingkan property bertipe, tidak ada masalah pemisahan kolom seperti pada teks.

## Sintaks

```text
<object> | Where-Object {<ScriptBlock>} | Where-Object <Property> <-operator> <Nilai>
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-eq`, `-ne`, `-gt`, `-ge`, `-lt`, `-le` | Perbandingan. |
| `-like` | Wildcard. |
| `-match` | Regex. |
| `-in`, `-contains` | Keanggotaan. |

**Argument:** script block atau bentuk singkat. Alias: `where`, `?`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> Import-Csv data\pegawai.csv | Where-Object { $_.kota -eq 'Lampung' -and [int]$_.gaji -gt 7000000 }
id     : 101
nama   : Andi Pratama
divisi : Infrastruktur
kota   : Lampung
gaji   : 8500000

id     : 104
nama   : Dewi Anggraini
divisi : Keamanan
kota   : Lampung
gaji   : 9500000
```

CSV berisi teks, sehingga `gaji` diubah ke angka lebih dulu.

```powershell
PS C:\LatihanOS> Get-ChildItem -Recurse -File | Where-Object Length -lt 100 | Select-Object Name, Length
Name                Length
----                ------
laporan-2026-11.txt     22
laporan-2026-12.txt     22
.env.contoh             45
README.txt              41
config.ini              88
sapa.sh                 94
```

Bentuk singkat untuk satu kondisi.

## Membaca output

Object yang lolos, tanpa perubahan bentuk.

## Exit code dan hak akses

- **Exit code:** Tidak memakai exit code.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memakai `>` atau `==` | `>` mengalihkan ke file! Gunakan `-gt` dan `-eq`. |
| Membandingkan angka dari CSV sebagai teks | `'900' -gt '1000'` bernilai True. Tambahkan `[int]`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Tidak ada hasil | Periksa jenis dan ejaan nilai; perbandingan teks tidak membedakan huruf besar kecuali `-ceq`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hasil saringan yang diteruskan ke cmdlet penghapus harus diperiksa dulu dengan `-WhatIf`.
- **Relevansi keamanan:** Menyaring kejadian atau proses mencurigakan dengan kondisi yang jelas dan dapat ditinjau.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `grep`, `awk` |
| Windows (Command Prompt) | `findstr` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan layanan yang namanya diawali `Win` dan sedang berjalan.

<details><summary>Buka pembahasan latihan</summary>

`Get-Service -Name Win* | Where-Object Status -eq 'Running'`. Penyaringan nama dilakukan lebih dulu oleh cmdlet.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-where-object
type: single
level: fundamental
question: "Apa akibat `Where-Object { $_.Length > 100 }`?"
options:
  - text: "Menghapus file 100 byte"
    why: "Tidak ada penghapusan."
  - text: "Membuat file bernama `100` dan tidak menyaring seperti yang diharapkan"
    correct: true
    why: "`>` adalah operator pengalihan."
  - text: "Menyaring file di atas 100 byte"
    why: "Itu `-gt`."
  - text: "Kesalahan sintaks"
    why: "Sintaksnya sah, itulah bahayanya."
ref: "Halaman Where-Object: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman Where-Object, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: Where-Object](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/where-object)
- Materi terkait: [modul](../../windows/powershell/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
