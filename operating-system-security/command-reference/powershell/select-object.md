---
command: "Select-Object"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "PowerShell inti"
description: "Memilih property, jumlah object, atau nilai unik."
synopsis: "<object> | Select-Object [[-Property] <Object[]>] [-First <Int32>] [-Last <Int32>] [-Unique] [-ExpandProperty <String>]"
params: ["-First N", "-Last N", "-Unique", "-ExpandProperty", "-Skip N"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  linux: "cut ; head"
  cmd: "for /f"
spec:
  - { label: "Microsoft Learn: Select-Object", url: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/select-object" }
---

# Select-Object — Memilih property, jumlah object, atau nilai unik

Memilih property, jumlah object, atau nilai unik.

| Identitas | Keterangan |
|---|---|
| Nama command | `Select-Object` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | PowerShell inti |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Membentuk hasil: kolom yang dibutuhkan, beberapa teratas, atau kolom hitungan.

## Cara kerja internal

Membuat object baru yang hanya berisi property terpilih. *Calculated property* `@{n='Nama';e={...}}` menghitung kolom dari `$_`.

## Sintaks

```text
<object> | Select-Object [[-Property] <Object[]>] [-First <Int32>] [-Last <Int32>] [-Unique] [-ExpandProperty <String>]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-First N`, `-Last N` | Jumlah. |
| `-Unique` | Nilai unik. |
| `-ExpandProperty` | Ambil nilai mentah, bukan object berisi satu property. |
| `-Skip N` | Lewati. |

**Argument:** nama property.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> Import-Csv data\pegawai.csv | Select-Object -First 3
id     : 101
nama   : Andi Pratama
divisi : Infrastruktur
kota   : Lampung
gaji   : 8500000

id     : 102
nama   : Bunga Lestari
divisi : Keamanan
kota   : Jakarta
gaji   : 9200000

id     : 103
nama   : Cahyo Nugroho
divisi : Aplikasi
kota   : Bandung
gaji   : 8800000
```

Setiap baris CSV menjadi object.

```powershell
PS C:\LatihanOS> Import-Csv data\pegawai.csv | Select-Object -Unique -ExpandProperty kota
Lampung
Jakarta
Bandung
Surabaya
```

Nilai mentah tanpa header.

## Membaca output

Tabel atau daftar berisi property yang dipilih.

## Exit code dan hak akses

- **Exit code:** Tidak memakai exit code.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memakai `Format-Table` sebelum `Export-Csv` | `Format-*` menghasilkan instruksi tampilan. Gunakan `Select-Object`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Kolom kosong | Nama property salah; periksa dengan `Get-Member`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Pilih hanya kolom yang diperlukan agar data pribadi tidak ikut terekspor.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `cut`, `head` |
| Windows (Command Prompt) | `for /f` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan nama dan gaji dalam juta rupiah dari `pegawai.csv`.

<details><summary>Buka pembahasan latihan</summary>

`Import-Csv data\pegawai.csv | Select-Object nama, @{n='GajiJuta';e={[int]$_.gaji/1e6}}`.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-select-object
type: single
level: fundamental
question: "Kapan memakai `-ExpandProperty`?"
options:
  - text: "Ketika membutuhkan nilai saja, misalnya untuk disambung ke command lain"
    correct: true
    why: "Tanpa itu hasilnya object berisi satu property."
  - text: "Untuk memperlebar kolom"
    why: "Itu urusan `Format-Table -AutoSize`."
  - text: "Untuk menambah property"
    why: "Gunakan calculated property."
  - text: "Untuk membaca file"
    why: "Gunakan `Get-Content`."
ref: "Halaman Select-Object: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman Select-Object, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: Select-Object](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/select-object)
- Materi terkait: [modul](../../windows/powershell/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
