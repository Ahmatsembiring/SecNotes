---
command: "del"
os: cmd
shells: ["cmd.exe"]
category: "File & direktori"
description: "Menghapus file."
synopsis: "del [/p] [/f] [/s] [/q] [/a[:atribut]] NAMA..."
params: ["/p", "/f", "/s", "/q", "/a:ATR"]
privilege: "Hak hapus pada file"
verified: tested
equivalents:
  linux: "rm"
  powershell: "Remove-Item"
spec:
  - { label: "Windows Commands: del", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/del" }
---

# del — Menghapus file

Menghapus file.

| Identitas | Keterangan |
|---|---|
| Nama command | `del` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | File & direktori |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menghapus satu atau banyak file. Nama lain: `erase`.

## Cara kerja internal

Command internal. File langsung dihapus dari direktori tanpa Recycle Bin. File read-only dilewati kecuali memakai `/f`.

## Sintaks

```text
del [/p] [/f] [/s] [/q] [/a[:atribut]] NAMA...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/p` | Tanya untuk setiap file. |
| `/f` | Termasuk file read-only. |
| `/s` | Termasuk subfolder. |
| `/q` | Tanpa konfirmasi untuk wildcard. |
| `/a:ATR` | Berdasarkan atribut, mis. `/a:h`. |

**Argument:** file, wildcard, atau folder (berarti semua file di dalamnya).

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> echo x> hapus1.tmp & echo x> hapus2.tmp & dir /b *.tmp & del *.tmp & dir /b *.tmp
hapus1.tmp
hapus2.tmp
File Not Found
```

Periksa dengan `dir` memakai pola yang sama sebelum menghapus. (Exit status: `1`.)

## Membaca output

Diam bila berhasil; dengan `/s` mencetak `Deleted file - ...`.

## Exit code dan hak akses

- **Exit code:** `0` umumnya, bahkan ketika sebagian file gagal dihapus. Periksa dengan `if exist`.
- **Hak akses:** Hak hapus pada file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `del folder` | Menghapus semua file di dalam folder, bukan foldernya. |
| Mengandalkan exit code | `del` dapat mengembalikan `0` walau file tidak ditemukan. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Access is denied.` | File read-only (`/f`), sedang dipakai, atau hak kurang. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Permanen. Gunakan `/p` atau pindahkan dulu ke folder karantina.
- **Relevansi keamanan:** Hapus file sensitif sementara, tetapi ingat isinya masih dapat dipulihkan sampai tertimpa.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `rm` |
| Windows (PowerShell) | `Remove-Item` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Hapus semua `.tmp` di `C:\LatihanOS` dan subfoldernya dengan konfirmasi.

<details><summary>Buka pembahasan latihan</summary>

`del /s /p C:\LatihanOS\*.tmp`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-del
type: single
level: fundamental
question: "Apa yang terjadi pada `del C:\\LatihanOS\\arsip`?"
options:
  - text: "Folder `arsip` hilang"
    why: "Itu tugas `rmdir`."
  - text: "Error karena bukan file"
    why: "Folder diterima sebagai argument."
  - text: "File pindah ke Recycle Bin"
    why: "Tidak melalui Recycle Bin."
  - text: "Semua file di dalam `arsip` dihapus setelah konfirmasi, folder tetap ada"
    correct: true
    why: "Nama folder dianggap `arsip\\*.*`."
ref: "Halaman del: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman del, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: del](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/del)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
