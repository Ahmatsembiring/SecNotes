---
command: "Measure-Object"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "PowerShell inti"
description: "Menghitung jumlah, total, rata-rata, dan nilai ekstrem."
synopsis: "<object> | Measure-Object [[-Property] <String[]>] [-Sum] [-Average] [-Maximum] [-Minimum] [-Line] [-Word] [-Character]"
params: ["-Sum", "-Average", "-Maximum", "-Minimum", "-Line", "-Word", "-Character"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  linux: "wc ; awk"
  cmd: "find /c"
spec:
  - { label: "Microsoft Learn: Measure-Object", url: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/measure-object" }
---

# Measure-Object — Menghitung jumlah, total, rata-rata, dan nilai ekstrem

Menghitung jumlah, total, rata-rata, dan nilai ekstrem.

| Identitas | Keterangan |
|---|---|
| Nama command | `Measure-Object` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | PowerShell inti |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Statistik ringkas untuk angka maupun teks.

## Cara kerja internal

Memproses object satu per satu dan mengembalikan satu object hasil. Teks yang berbentuk angka diubah otomatis.

## Sintaks

```text
<object> | Measure-Object [[-Property] <String[]>] [-Sum] [-Average] [-Maximum] [-Minimum] [-Line] [-Word] [-Character]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-Sum`, `-Average` | Total dan rata-rata. |
| `-Maximum`, `-Minimum` | Nilai ekstrem. |
| `-Line`, `-Word`, `-Character` | Statistik teks seperti `wc`. |

**Argument:** nama property.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> Import-Csv data\pegawai.csv | Measure-Object gaji -Sum -Average -Maximum
Count    : 8
Average  : 8275000
Sum      : 66200000
Maximum  : 9500000
Minimum  :
Property : gaji
```

Semua perhitungan sekaligus.

## Membaca output

Object dengan `Count`, `Sum`, `Average`, `Maximum`, `Minimum`. Yang tidak diminta kosong.

## Exit code dan hak akses

- **Exit code:** Tidak memakai exit code.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menganggap `Sum` tersedia tanpa diminta | Tambahkan `-Sum`; bawaannya hanya `Count`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Input object ... is not numeric` | Ada nilai bukan angka; saring lebih dulu. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Membuat ringkasan volume kejadian atau ukuran log.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `wc`, `awk` |
| Windows (Command Prompt) | `find /c` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Hitung total ukuran folder `log` dalam KB.

<details><summary>Buka pembahasan latihan</summary>

`(Get-ChildItem log -File | Measure-Object Length -Sum).Sum / 1KB`.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-measure-object
type: single
level: fundamental
question: "Bagaimana memperoleh hanya angka totalnya?"
options:
  - text: "`... | Sum-Object`"
    why: "Cmdlet itu tidak ada."
  - text: "`... | Measure-Object | Out-File`"
    why: "Hanya menyimpan tampilan."
  - text: "`(... | Measure-Object Length -Sum).Sum`"
    correct: true
    why: "Mengambil property `Sum` dari object hasil."
  - text: "`... | Measure-Object -Total`"
    why: "Parameter itu tidak ada."
ref: "Halaman Measure-Object: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman Measure-Object, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: Measure-Object](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/measure-object)
- Materi terkait: [modul](../../windows/powershell/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
