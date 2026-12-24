---
command: "ren"
os: cmd
shells: ["cmd.exe"]
category: "File & direktori"
description: "Mengganti nama file atau folder."
synopsis: "ren [DRIVE:][PATH]NAMA_LAMA NAMA_BARU"
params: []
privilege: "Hak mengubah file"
verified: tested
equivalents:
  linux: "mv"
  powershell: "Rename-Item"
spec:
  - { label: "Windows Commands: ren", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ren" }
---

# ren — Mengganti nama file atau folder

Mengganti nama file atau folder.

| Identitas | Keterangan |
|---|---|
| Nama command | `ren` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | File & direktori |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mengganti nama, termasuk mengganti ekstensi banyak file sekaligus.

## Cara kerja internal

Command internal (nama lain `rename`). Hanya mengubah nama di tempat; nama baru tidak boleh memuat path atau drive.

## Sintaks

```text
ren [DRIVE:][PATH]NAMA_LAMA NAMA_BARU
```

## Parameter

Command ini tidak memerlukan parameter untuk pemakaian sehari-hari.

**Argument:** nama lama (boleh wildcard) dan nama baru.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> ren catatan.txt catatan-lama.txt & dir /b *.txt
catatan-lama.txt
```

Satu file.

```bat
C:\LatihanOS> ren arsip\*.txt *.bak & dir /b arsip
laporan-2026-11.bak
laporan-2026-12.bak
```

Mengganti ekstensi semua file di `arsip`.

## Membaca output

Diam bila berhasil.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` gagal.
- **Hak akses:** Hak mengubah file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `ren a.txt lain\b.txt` | Nama baru tidak boleh berisi path; gunakan `move`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `A duplicate file name exists, or the file cannot be found.` | Nama tujuan sudah dipakai atau nama asal salah. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Wildcard dapat menghasilkan nama tak terduga; uji dengan `dir` memakai pola yang sama.
- **Relevansi keamanan:** Mengganti ekstensi tidak mengubah isi. `laporan.pdf.exe` tetap program; tampilkan ekstensi file di Explorer.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `mv` |
| Windows (PowerShell) | `Rename-Item` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Ganti semua `.log` di folder `log` menjadi `.txt`.

<details><summary>Buka pembahasan latihan</summary>

`ren log\*.log *.txt`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-ren
type: single
level: fundamental
question: "Mengapa `ren C:\\a.txt D:\\b.txt` gagal?"
options:
  - text: "Drive D: selalu read-only"
    why: "Tidak benar."
  - text: "Ekstensi harus sama"
    why: "Ekstensi boleh berubah."
  - text: "Memerlukan Administrator"
    why: "Bukan penyebabnya."
  - text: "`ren` tidak memindahkan file dan nama baru tidak boleh memuat path"
    correct: true
    why: "Gunakan `move`."
ref: "Halaman ren: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman ren, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: ren](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ren)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
