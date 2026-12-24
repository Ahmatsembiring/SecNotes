---
command: "Export-Csv"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "Teks"
description: "Menyimpan object ke file CSV."
synopsis: "<object> | Export-Csv [-Path] <String> [-NoTypeInformation] [-Append] [-Encoding <Encoding>] [-Delimiter <Char>]"
params: ["-NoTypeInformation", "-Append", "-Encoding utf8", "-Delimiter ';'", "-NoClobber"]
privilege: "Hak tulis di tujuan"
verified: tested
equivalents:
  linux: "awk"
  cmd: "—"
spec:
  - { label: "Microsoft Learn: Export-Csv", url: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/export-csv" }
---

# Export-Csv — Menyimpan object ke file CSV

Menyimpan object ke file CSV.

| Identitas | Keterangan |
|---|---|
| Nama command | `Export-Csv` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | Teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menyimpan hasil audit atau inventaris untuk diolah lebih lanjut.

## Cara kerja internal

Header diambil dari property object pertama. Windows PowerShell 5.1 menulis baris `#TYPE` kecuali memakai `-NoTypeInformation`; PowerShell 6 ke atas tidak lagi menulisnya.

## Sintaks

```text
<object> | Export-Csv [-Path] <String> [-NoTypeInformation] [-Append] [-Encoding <Encoding>] [-Delimiter <Char>]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-NoTypeInformation` | Tanpa baris `#TYPE`. |
| `-Append` | Tambahkan ke file. |
| `-Encoding utf8` | Encoding. |
| `-Delimiter ';'` | Pemisah. |
| `-NoClobber` | Jangan menimpa. |

**Argument:** path tujuan.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> Get-ChildItem log | Select-Object Name, Length | Export-Csv ukuran.csv -NoTypeInformation; Get-Content ukuran.csv
"Name","Length"
"akses.log","1513"
"aplikasi.log","482"
"auth.log","962"
```

Pilih kolom dengan `Select-Object`, bukan `Format-Table`.

## Membaca output

Tidak ada di layar; file berisi header dan baris berkutip.

## Exit code dan hak akses

- **Exit code:** Kesalahan bila file tidak dapat ditulis.
- **Hak akses:** Hak tulis di tujuan.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `Format-Table | Export-Csv` | Isi file menjadi data format yang tidak berguna. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Excel menampilkan semuanya di satu kolom | Pemisah regional berbeda; gunakan `-UseCulture`. |
| Kolom hilang | Object pertama tidak memiliki property itu; tetapkan dengan `Select-Object`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Menimpa file yang ada tanpa bertanya.
- **Relevansi keamanan:** Laporan dapat memuat data pribadi; batasi kolom dan simpan di lokasi terlindung. Nilai berawalan `=` dapat dieksekusi Excel sebagai formula.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `awk` |
| Windows (Command Prompt) | — |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Ekspor layanan yang berjalan ke `layanan.csv` dengan nama dan jenis start.

<details><summary>Buka pembahasan latihan</summary>

`Get-Service | Where-Object Status -eq 'Running' | Select-Object Name, StartType | Export-Csv layanan.csv -NoTypeInformation`.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-export-csv
type: single
level: fundamental
question: "File CSV berisi kolom seperti `ClassId2e4f51ef21dd47e99d3c952918aff9cd`. Penyebabnya?"
options:
  - text: "`-NoTypeInformation` terlupa"
    why: "Hanya menambah baris `#TYPE`."
  - text: "`Format-Table` atau `Format-List` dipakai sebelum `Export-Csv`"
    correct: true
    why: "Yang diekspor adalah object format."
  - text: "Encoding salah"
    why: "Encoding hanya memengaruhi karakter."
  - text: "File terenkripsi"
    why: "Tidak ada enkripsi."
ref: "Halaman Export-Csv: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman Export-Csv, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: Export-Csv](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/export-csv)
- Materi terkait: [modul](../../windows/powershell/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
