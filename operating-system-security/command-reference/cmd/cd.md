---
command: "cd"
os: cmd
shells: ["cmd.exe"]
category: "File & direktori"
description: "Menampilkan atau mengganti direktori kerja."
synopsis: "cd [/d] [DRIVE:][PATH] | cd .."
params: ["/d", "..", "\\"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  linux: "cd ; pwd"
  powershell: "Set-Location ; Get-Location"
spec:
  - { label: "Windows Commands: cd", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cd" }
---

# cd — Menampilkan atau mengganti direktori kerja

Menampilkan atau mengganti direktori kerja.

| Identitas | Keterangan |
|---|---|
| Nama command | `cd` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | File & direktori |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Berpindah folder di Command Prompt.

## Cara kerja internal

`cmd.exe` menyimpan direktori aktif untuk setiap drive. Tanpa `/d`, `cd D:\data` hanya mengubah direktori aktif drive D: tanpa memindahkan Anda ke sana.

## Sintaks

```text
cd [/d] [DRIVE:][PATH] | cd ..
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/d` | Ganti drive sekaligus direktori. |
| `..` | Naik satu tingkat. |
| `\` | Ke akar drive. |

**Argument:** path tujuan; tanpa argument menampilkan lokasi saat ini.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> cd log & cd
C:\LatihanOS\log
```

`cd` tanpa argument mencetak lokasi saat ini, setara `pwd` di Linux.

```bat
C:\LatihanOS> cd /d C:\Windows & cd
C:\Windows
```

`/d` diperlukan bila drive berbeda.

## Membaca output

Tanpa argument: path saat ini. Dengan argument: diam bila berhasil.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila path tidak ditemukan.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `cd D:\data` tidak berpindah | Tambahkan `/d`. |
| Mengira `cd` ke home seperti Linux | Di CMD hanya menampilkan lokasi. Gunakan `cd /d %USERPROFILE%`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `The system cannot find the path specified.` | Periksa ejaan dan drive. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Program di direktori kerja dijalankan lebih dulu daripada `PATH` di CMD. Hindari menjalankan command dari folder unduhan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `cd`, `pwd` |
| Windows (PowerShell) | `Set-Location`, `Get-Location` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Dari `C:\LatihanOS`, pindah ke `D:\Data` dengan satu command.

<details><summary>Buka pembahasan latihan</summary>

`cd /d D:\Data`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-cd
type: single
level: fundamental
question: "Anda berada di `C:\\` dan mengetik `cd D:\\Data`. Prompt tetap `C:\\>`. Mengapa?"
options:
  - text: "Harus memakai tanda kutip"
    why: "Kutip hanya untuk path berspasi, itu pun opsional pada `cd`."
  - text: "Tanpa `/d`, hanya direktori aktif drive D: yang berubah"
    correct: true
    why: "Mengetik `D:` setelahnya akan membawa Anda ke `D:\\Data`."
  - text: "Folder tidak ada"
    why: "Akan muncul pesan kesalahan."
  - text: "Perlu hak Administrator"
    why: "Berpindah folder tidak memerlukannya."
ref: "Halaman cd: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman cd, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: cd](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cd)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
