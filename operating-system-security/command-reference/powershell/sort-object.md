---
command: "Sort-Object"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "PowerShell inti"
description: "Mengurutkan object menurut property."
synopsis: "<object> | Sort-Object [[-Property] <Object[]>] [-Descending] [-Unique]"
params: ["-Descending", "-Unique", "-Top N", "-Bottom N"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  linux: "sort"
  cmd: "sort"
spec:
  - { label: "Microsoft Learn: Sort-Object", url: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/sort-object" }
---

# Sort-Object — Mengurutkan object menurut property

Mengurutkan object menurut property.

| Identitas | Keterangan |
|---|---|
| Nama command | `Sort-Object` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | PowerShell inti |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menemukan yang terbesar, terbaru, atau menyusun laporan.

## Cara kerja internal

Mengurutkan sesuai jenis data: angka secara numerik, tanggal secara kronologis. Semua object dikumpulkan di memori sebelum hasil keluar.

## Sintaks

```text
<object> | Sort-Object [[-Property] <Object[]>] [-Descending] [-Unique]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-Descending` | Menurun. |
| `-Unique` | Buang duplikat. |
| `-Top N`, `-Bottom N` | Hanya PowerShell 6 ke atas. |

**Argument:** satu atau beberapa property, atau script block.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> Import-Csv data\pegawai.csv | Sort-Object { [int]$_.gaji } -Descending | Select-Object -First 3 nama, gaji
nama            gaji
----            ----
Dewi Anggraini  9500000
Bunga Lestari   9200000
Fitri Handayani 9100000
```

Script block mengubah teks menjadi angka untuk pengurutan.

## Membaca output

Object yang sama dalam urutan baru.

## Exit code dan hak akses

- **Exit code:** Tidak memakai exit code.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Angka dari CSV terurut `10, 100, 9` | Ubah ke `[int]` dalam script block. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Lambat pada data sangat besar | Saring lebih dulu. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Urutkan kejadian menurut `TimeCreated` saat menyusun timeline.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `sort` |
| Windows (Command Prompt) | `sort` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Urutkan `pegawai.csv` menurut kota, lalu gaji menurun.

<details><summary>Buka pembahasan latihan</summary>

`Import-Csv data\pegawai.csv | Sort-Object kota, @{e={[int]$_.gaji};Descending=$true}`.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-sort-object
type: single
level: fundamental
question: "Mengapa `Import-Csv data.csv | Sort-Object nilai` dapat menghasilkan `10, 100, 9`?"
options:
  - text: "Semua kolom CSV berupa teks"
    correct: true
    why: "Diurutkan secara alfabetis sampai diubah ke angka."
  - text: "`Sort-Object` tidak mendukung angka"
    why: "Mendukung bila jenisnya angka."
  - text: "File CSV rusak"
    why: "Isinya wajar."
  - text: "Perlu `-Descending`"
    why: "Hanya membalik urutan."
ref: "Halaman Sort-Object: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman Sort-Object, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: Sort-Object](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/sort-object)
- Materi terkait: [modul](../../windows/powershell/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
