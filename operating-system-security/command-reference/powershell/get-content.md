---
command: "Get-Content"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "Teks"
description: "Membaca isi file baris demi baris."
synopsis: "Get-Content [-Path] <String[]> [-TotalCount <Int64>] [-Tail <Int32>] [-Wait] [-Raw] [-Encoding <Encoding>]"
params: ["-TotalCount N", "-Tail N", "-Wait", "-Raw", "-Encoding utf8"]
privilege: "Hak baca"
verified: tested
equivalents:
  linux: "cat ; head ; tail"
  cmd: "type"
spec:
  - { label: "Microsoft Learn: Get-Content", url: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-content" }
---

# Get-Content — Membaca isi file baris demi baris

Membaca isi file baris demi baris.

| Identitas | Keterangan |
|---|---|
| Nama command | `Get-Content` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | Teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Membaca file teks dan memantau log.

## Cara kerja internal

Menghasilkan satu object string per baris, bukan satu teks panjang. `-Raw` membaca sekaligus. Bawaan encoding berbeda: Windows PowerShell 5.1 menganggap file tanpa BOM sebagai ANSI, PowerShell 7 sebagai UTF-8.

## Sintaks

```text
Get-Content [-Path] <String[]> [-TotalCount <Int64>] [-Tail <Int32>] [-Wait] [-Raw] [-Encoding <Encoding>]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-TotalCount N` | `N` baris pertama (alias `-Head`). |
| `-Tail N` | `N` baris terakhir. |
| `-Wait` | Pantau tambahan baris. |
| `-Raw` | Satu string utuh. |
| `-Encoding utf8` | Tentukan encoding. |

**Argument:** path file. Alias: `cat`, `type`, `gc`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> Get-Content log\aplikasi.log -Tail 3
2026-12-20T08:06:02 ERROR laporan id=79 status=503
2026-12-20T08:08:30 INFO  koneksi-db pulih host=db-01
2026-12-20T08:09:18 INFO  laporan id=80 status=200 durasi=412ms
```

Baris terakhir.

```powershell
PS C:\LatihanOS> (Get-Content log\akses.log).Count; (Get-Content log\akses.log -Raw).Length
16
1513
```

Jumlah baris, lalu jumlah karakter.

## Membaca output

Baris teks.

## Exit code dan hak akses

- **Exit code:** Kesalahan bila file tidak ada.
- **Hak akses:** Hak baca.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Huruf rusak di PowerShell 5.1 | Tambahkan `-Encoding utf8`. |
| Mengurai JSON tanpa `-Raw` di 5.1 | `Get-Content file.json -Raw | ConvertFrom-Json`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Lambat untuk file sangat besar | Gunakan `-ReadCount 1000` atau `[IO.File]::ReadLines()`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Setara `tail -f` untuk memantau log saat insiden: `-Tail 20 -Wait`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `cat`, `head`, `tail` |
| Windows (Command Prompt) | `type` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Pantau `aplikasi.log` mulai dari 10 baris terakhir.

<details><summary>Buka pembahasan latihan</summary>

`Get-Content log\aplikasi.log -Tail 10 -Wait`. Hentikan dengan Ctrl+C.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-get-content
type: single
level: fundamental
question: "Apa yang dikembalikan `(Get-Content file.txt).Count` untuk file 40 baris?"
options:
  - text: "40"
    correct: true
    why: "Setiap baris menjadi satu elemen."
  - text: "Jumlah karakter"
    why: "Itu `(Get-Content -Raw).Length`."
  - text: "1"
    why: "Itu bila memakai `-Raw`."
  - text: "Ukuran byte"
    why: "Itu `(Get-Item file.txt).Length`."
ref: "Halaman Get-Content: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman Get-Content, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: Get-Content](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-content)
- Materi terkait: [modul](../../windows/powershell/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
