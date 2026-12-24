---
command: "type"
os: cmd
shells: ["cmd.exe"]
category: "Teks"
description: "Menampilkan isi file teks."
synopsis: "type [DRIVE:][PATH]FILE [...]"
params: []
privilege: "Hak baca pada file"
verified: tested
equivalents:
  linux: "cat"
  powershell: "Get-Content"
spec:
  - { label: "Windows Commands: type", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/type" }
---

# type — Menampilkan isi file teks

Menampilkan isi file teks.

| Identitas | Keterangan |
|---|---|
| Nama command | `type` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Membaca file kecil dan menjadi sumber pipeline.

## Cara kerja internal

Command internal yang menyalin isi file ke standard output. Teks UTF-16 dengan BOM dikenali; UTF-8 tanpa penyesuaian code page dapat tampil rusak.

## Sintaks

```text
type [DRIVE:][PATH]FILE [...]
```

## Parameter

Command ini tidak memerlukan parameter untuk pemakaian sehari-hari.

**Argument:** satu atau beberapa file.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> type data\jabatan.csv
101,Administrator Linux
102,Analis SOC
103,Pengembang Backend
104,Insinyur Keamanan
105,Administrator Jaringan
106,Pengembang Frontend
```

Isi file apa adanya.

```bat
C:\LatihanOS> type arsip\*.txt
laporan november 2026
laporan desember 2026

arsip\laporan-2026-11.txt

arsip\laporan-2026-12.txt
```

Untuk beberapa file, nama setiap file ikut ditampilkan (ditulis ke stderr).

## Membaca output

Isi file.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` file tidak ditemukan.
- **Hak akses:** Hak baca pada file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Membuka file biner | Karakter kendali merusak tampilan. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Huruf tampil sebagai `Ã©` | Ganti code page: `chcp 65001`. |
| File panjang bergulir cepat | `type file | more`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Aman untuk melihat isi skrip `.bat` atau `.ps1` sebelum menjalankannya.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `cat` |
| Windows (PowerShell) | `Get-Content` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Gabungkan dua laporan di `arsip` menjadi `gabung.txt` tanpa nama file di dalamnya.

<details><summary>Buka pembahasan latihan</summary>

`type arsip\*.txt > gabung.txt 2>nul`. Nama file ditulis ke stderr sehingga tidak masuk ke hasil.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-type
type: single
level: fundamental
question: "Cara aman memeriksa isi `pasang.bat` dari internet?"
options:
  - text: "`call pasang.bat`"
    why: "Juga menjalankan."
  - text: "`start pasang.bat`"
    why: "Menjalankan di jendela baru."
  - text: "`type pasang.bat | more`"
    correct: true
    why: "Menampilkan isi tanpa menjalankannya."
  - text: "`pasang.bat`"
    why: "Langsung menjalankan."
ref: "Halaman type: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman type, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: type](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/type)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
