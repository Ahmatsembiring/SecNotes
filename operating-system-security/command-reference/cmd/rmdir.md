---
command: "rmdir"
os: cmd
shells: ["cmd.exe"]
category: "File & direktori"
description: "Menghapus direktori."
synopsis: "rmdir [/s] [/q] [DRIVE:]PATH"
params: ["/s", "/q"]
privilege: "Hak hapus"
verified: tested
equivalents:
  linux: "rmdir ; rm -r"
  powershell: "Remove-Item -Recurse"
spec:
  - { label: "Windows Commands: rmdir", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/rmdir" }
---

# rmdir — Menghapus direktori

Menghapus direktori.

| Identitas | Keterangan |
|---|---|
| Nama command | `rmdir` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | File & direktori |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menghapus folder kosong, atau seluruh isinya dengan `/s`.

## Cara kerja internal

Command internal (nama lain `rd`). Penghapusan tidak melalui Recycle Bin.

## Sintaks

```text
rmdir [/s] [/q] [DRIVE:]PATH
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/s` | Hapus folder beserta seluruh isinya (meminta konfirmasi). |
| `/q` | Tanpa konfirmasi. |

**Argument:** path folder.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> rmdir data
The directory is not empty.
```

Ditolak karena tidak kosong: perlindungan bawaan. (Exit status: `145`.)

```bat
C:\LatihanOS> mkdir sementara & rmdir sementara & if not exist sementara echo sudah terhapus
sudah terhapus
```

Folder kosong terhapus tanpa pesan.

## Membaca output

Diam bila berhasil.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; bukan nol bila gagal.
- **Hak akses:** Hak hapus.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `rmdir /s /q %FOLDER%` dengan variabel kosong atau salah | Periksa isi variabel dan pakai path lengkap berkutip. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `The process cannot access the file` | Folder sedang dibuka terminal atau Explorer. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** `/s /q` menghapus permanen seluruh isi tanpa konfirmasi. Jalankan `dir /s` lebih dulu dan berlatihlah hanya di `C:\LatihanOS`.
- **Relevansi keamanan:** Tidak menghapus data secara forensik; isi disk masih mungkin dipulihkan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `rmdir`, `rm -r` |
| Windows (PowerShell) | `Remove-Item -Recurse` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Hapus `C:\LatihanOS\cadangan` beserta isinya setelah memeriksanya.

<details><summary>Buka pembahasan latihan</summary>

`dir /s C:\LatihanOS\cadangan` lalu `rmdir /s C:\LatihanOS\cadangan` dan jawab `Y`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-rmdir
type: single
level: fundamental
question: "Di mana folder yang dihapus dengan `rmdir /s` dapat dipulihkan?"
options:
  - text: "`C:\\Windows\\Temp`"
    why: "Tidak ada salinan otomatis."
  - text: "`undo` di CMD"
    why: "Tidak tersedia."
  - text: "Hanya dari backup atau alat pemulihan, bukan Recycle Bin"
    correct: true
    why: "Command line melewati Recycle Bin."
  - text: "Recycle Bin"
    why: "Hanya penghapusan lewat Explorer yang masuk ke sana."
ref: "Halaman rmdir: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman rmdir, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: rmdir](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/rmdir)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
