---
command: "cls"
os: cmd
shells: ["cmd.exe"]
category: "File & direktori"
description: "Membersihkan layar Command Prompt."
synopsis: "cls"
params: []
privilege: "Pengguna biasa"
verified: docs
equivalents:
  linux: "clear"
  powershell: "Clear-Host"
spec:
  - { label: "Windows Commands: cls", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cls" }
---

# cls — Membersihkan layar Command Prompt

Membersihkan layar Command Prompt.

| Identitas | Keterangan |
|---|---|
| Nama command | `cls` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | File & direktori |
| Status contoh | Diverifikasi dari dokumentasi (belum diuji) |

## Definisi dan fungsi utama

Memulai tampilan bersih sebelum menjalankan command berikutnya.

## Cara kerja internal

Command internal yang mengosongkan jendela dan buffer konsol. Riwayat command (panah atas, `doskey /history`) tidak ikut hilang.

## Sintaks

```text
cls
```

## Parameter

Command ini tidak memerlukan parameter untuk pemakaian sehari-hari.

**Argument:** tidak ada.

## Contoh penggunaan dan output

> **Catatan:** **Simulasi** — output berikut disusun berdasarkan format pada dokumentasi resmi, bukan hasil rekaman. Pakai untuk belajar membaca struktur, bukan sebagai nilai acuan.

### Penggunaan dasar

```bat
C:\LatihanOS> cls
(layar kosong, hanya prompt)
```

Tidak ada output yang dapat direkam.

## Membaca output

Tidak ada.

## Exit code dan hak akses

- **Exit code:** `0`.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengira riwayat command terhapus | Riwayat baru hilang saat jendela ditutup. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Muncul karakter aneh saat dialihkan ke file | `cls` mengirim karakter *form feed*; jangan dipakai pada output yang dialihkan. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Output yang belum disimpan tidak dapat digulir kembali.
- **Relevansi keamanan:** Jangan mengandalkan `cls` untuk menyembunyikan data rahasia yang sudah tampil.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `clear` |
| Windows (PowerShell) | `Clear-Host` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Bagaimana melihat command yang sudah diketik setelah `cls`?

<details><summary>Buka pembahasan latihan</summary>

Jalankan `doskey /history` atau tekan panah atas.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-cls
type: single
level: fundamental
question: "Apa yang dihapus oleh `cls`?"
options:
  - text: "File sementara"
    why: "Tidak menyentuh filesystem."
  - text: "Variabel environment"
    why: "Tidak berubah."
  - text: "Tampilan layar"
    correct: true
    why: "Buffer konsol dikosongkan."
  - text: "Riwayat command"
    why: "Tetap tersedia lewat `doskey /history`."
ref: "Halaman cls: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman cls, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: cls](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cls)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
