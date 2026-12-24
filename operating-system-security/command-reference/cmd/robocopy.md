---
command: "robocopy"
os: cmd
shells: ["cmd.exe"]
category: "File & direktori"
description: "Menyalin dan menyelaraskan direktori secara andal."
synopsis: "robocopy SUMBER TUJUAN [FILE...] [OPSI]"
params: ["/e", "/mir", "/l", "/r:N", "/w:N", "/copyall", "/mt[:N]", "/z", "/xd", "/xf", "/log:FILE", "/njh", "/njs", "/ndl", "/np"]
privilege: "Hak baca dan tulis; `/copyall` dan `/b` memerlukan Administrator"
verified: tested
equivalents:
  linux: "rsync"
  powershell: "Copy-Item -Recurse"
spec:
  - { label: "Windows Commands: robocopy", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy" }
---

# robocopy — Menyalin dan menyelaraskan direktori secara andal

Menyalin dan menyelaraskan direktori secara andal.

| Identitas | Keterangan |
|---|---|
| Nama command | `robocopy` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | File & direktori |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Backup, migrasi file server, dan sinkronisasi folder besar.

## Cara kerja internal

Membandingkan ukuran dan waktu setiap file, lalu hanya menyalin yang berbeda. Kegagalan dicoba ulang (`/r`, `/w`). Exit code berupa bit yang dijumlahkan, sehingga **nilai 1–7 bukan kegagalan**.

## Sintaks

```text
robocopy SUMBER TUJUAN [FILE...] [OPSI]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/e` | Subfolder termasuk yang kosong. |
| `/mir` | Cerminkan: sama dengan `/e /purge`, menghapus file tujuan yang tidak ada di sumber. |
| `/l` | Simulasi. |
| `/r:N`, `/w:N` | Jumlah percobaan ulang dan jedanya. Bawaannya satu juta kali, 30 detik. |
| `/copyall` | Salin semua informasi termasuk ACL, pemilik, dan audit. |
| `/mt[:N]` | Multi-thread (bawaan 8). |
| `/z` | Mode dapat dilanjutkan. |
| `/xd`, `/xf` | Kecualikan folder / file. |
| `/log:FILE` | Catat ke file. |
| `/njh`, `/njs`, `/ndl`, `/np` | Kurangi output. |

**Argument:** folder sumber dan tujuan, diikuti pola file opsional.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> robocopy data cadangan /e /r:2 /w:5 /njh /np
	  New Dir          3	C:\LatihanOS\data\
	    New File  		     135	jabatan.csv
	    New File  		     380	pegawai.csv
	    New File  		     535	server.json

------------------------------------------------------------------------------

               Total    Copied   Skipped  Mismatch    FAILED    Extras
    Dirs :         1         1         0         0         0         0
   Files :         3         3         0         0         0         0
   Bytes :     1.0 k     1.0 k         0         0         0         0
   Times :   0:00:00   0:00:00                       0:00:00   0:00:00

   Speed :           1.050.000 Bytes/sec.
   Speed :              60,081 MegaBytes/min.
   Ended : Thursday, 24 December 2026 11:13:38
```

Exit code `1` berarti ada file yang disalin, bukan kesalahan. (Exit status: `1`.)

### Penggunaan lanjutan yang aman

```bat
C:\LatihanOS> mkdir cadangan 2>nul & echo sisa> cadangan\lama.txt & robocopy data cadangan /mir /l /njh /njs /np
	                   3	C:\LatihanOS\data\
	  *EXTRA File 		       7	lama.txt
```

Baris `*EXTRA File` adalah file yang akan **dihapus** oleh `/mir`. Selalu periksa dengan `/l`. (Exit status: `2`.)

## Membaca output

| Bagian output | Arti |
|---|---|
| `New File`, `Newer`, `Older`, `*EXTRA File` | Alasan pemrosesan |
| `Copied`, `Skipped`, `Mismatch`, `FAILED`, `Extras` | Ringkasan |

## Exit code dan hak akses

- **Exit code:** `0` tidak ada perubahan; `1` ada yang disalin; `2` ada file ekstra; `4` ada ketidakcocokan; `8` ke atas: minimal satu kegagalan.
- **Hak akses:** Hak baca dan tulis; `/copyall` dan `/b` memerlukan Administrator.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menganggap exit code `1` gagal | Dalam skrip gunakan `if %ERRORLEVEL% GEQ 8`. |
| Tertukar sumber dan tujuan dengan `/mir` | Data asli terhapus. Uji dengan `/l`. |
| Memakai bawaan `/r:1000000` | Satu file terkunci menahan proses berhari-hari. Setel `/r:2 /w:5`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `ERROR 5 Access is denied` | Jalankan dengan hak cukup atau mode backup `/b` (Administrator). |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** `/mir` dan `/purge` menghapus file di tujuan.
- **Relevansi keamanan:** Mirroring ikut menyalin kerusakan dan enkripsi ransomware. Simpan beberapa versi dan satu salinan offline.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `rsync` |
| Windows (PowerShell) | `Copy-Item -Recurse` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Buat tugas backup `data` ke `D:\Backup\data` dengan log, 2 percobaan ulang, tanpa menghapus apa pun.

<details><summary>Buka pembahasan latihan</summary>

`robocopy C:\LatihanOS\data D:\Backup\data /e /r:2 /w:5 /np /log+:D:\Backup\log.txt`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-robocopy
type: single
level: fundamental
question: "Skrip backup melaporkan gagal karena `robocopy` mengembalikan 3. Bagaimana menilainya?"
options:
  - text: "Gagal menyalin 3 file"
    why: "Jumlah file tidak ditulis di exit code."
  - text: "Percobaan ulang habis 3 kali"
    why: "Diatur `/r`, dan kegagalan bernilai ≥ 8."
  - text: "Disk penuh"
    why: "Menghasilkan 8 atau 16."
  - text: "Berhasil: ada file disalin (1) dan ada file ekstra di tujuan (2)"
    correct: true
    why: "Kegagalan dimulai dari 8."
ref: "Halaman robocopy: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman robocopy, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: robocopy](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
