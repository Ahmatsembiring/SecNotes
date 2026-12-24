---
command: "move"
os: cmd
shells: ["cmd.exe"]
category: "File & direktori"
description: "Memindahkan file atau mengganti nama folder."
synopsis: "move [/y | /-y] SUMBER TUJUAN"
params: ["/y", "/-y"]
privilege: "Hak hapus di sumber dan tulis di tujuan"
verified: tested
equivalents:
  linux: "mv"
  powershell: "Move-Item"
spec:
  - { label: "Windows Commands: move", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/move" }
---

# move — Memindahkan file atau mengganti nama folder

Memindahkan file atau mengganti nama folder.

| Identitas | Keterangan |
|---|---|
| Nama command | `move` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | File & direktori |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memindahkan file antar-folder.

## Cara kerja internal

Dalam satu volume hanya entri direktori yang berubah sehingga ACL lama ikut terbawa. Antar-volume, file disalin lalu yang asli dihapus, sehingga ACL mengikuti tujuan.

## Sintaks

```text
move [/y | /-y] SUMBER TUJUAN
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/y` | Timpa tanpa bertanya. |
| `/-y` | Selalu bertanya. |

**Argument:** sumber (boleh wildcard) dan tujuan.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> mkdir lama & move arsip\laporan-2026-11.txt lama\
        1 file(s) moved.
```

Satu file ke folder lain.

## Membaca output

`N file(s) moved.` atau `N dir(s) moved.`

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` gagal.
- **Hak akses:** Hak hapus di sumber dan tulis di tujuan.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memindahkan folder antar-drive | `move` tidak dapat memindahkan folder ke drive lain; gunakan `robocopy /move /e`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `The process cannot access the file because it is being used` | Tutup program yang membukanya. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Dapat menimpa file tujuan, terutama di dalam batch yang tidak bertanya.
- **Relevansi keamanan:** File yang dipindahkan dalam satu volume membawa permission lama. Periksa dengan `icacls`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `mv` |
| Windows (PowerShell) | `Move-Item` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Mengapa file yang dipindah dari folder pribadi ke folder bersama di volume yang sama tetap tidak dapat dibaca rekan?

<details><summary>Buka pembahasan latihan</summary>

Pemindahan dalam satu volume mempertahankan ACL lama. Terapkan pewarisan folder baru dengan `icacls FILE /reset`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-move
type: single
level: fundamental
question: "Dalam volume NTFS yang sama, permission file setelah `move`?"
options:
  - text: "Menjadi Everyone: Full Control"
    why: "Tidak pernah otomatis."
  - text: "Tetap seperti semula"
    correct: true
    why: "Hanya lokasi entri yang berubah."
  - text: "Mengikuti folder tujuan"
    why: "Itu terjadi pada `copy` atau pindah antar-volume."
  - text: "Dihapus"
    why: "ACL tetap ada."
ref: "Halaman move: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman move, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: move](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/move)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
