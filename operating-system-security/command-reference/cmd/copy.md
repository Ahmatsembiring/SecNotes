---
command: "copy"
os: cmd
shells: ["cmd.exe"]
category: "File & direktori"
description: "Menyalin file ke lokasi lain."
synopsis: "copy [/v] [/y | /-y] SUMBER [TUJUAN]"
params: ["/v", "/y", "/-y", "/b", "/a"]
privilege: "Hak baca pada sumber dan hak tulis pada tujuan"
verified: tested
equivalents:
  linux: "cp"
  powershell: "Copy-Item"
spec:
  - { label: "Windows Commands: copy", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/copy" }
---

# copy — Menyalin file ke lokasi lain

Menyalin file ke lokasi lain.

| Identitas | Keterangan |
|---|---|
| Nama command | `copy` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | File & direktori |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Penyalinan sederhana satu atau beberapa file, atau penggabungan file.

## Cara kerja internal

Command internal. Hanya menyalin file di satu tingkat, tidak menelusuri subfolder. Tanda `+` menggabungkan beberapa file. File di tujuan mewarisi ACL folder tujuan, bukan membawa ACL asal.

## Sintaks

```text
copy [/v] [/y | /-y] SUMBER [TUJUAN]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/v` | Verifikasi hasil tulis. |
| `/y` | Timpa tanpa bertanya. |
| `/-y` | Selalu bertanya. |
| `/b`, `/a` | Mode biner / teks saat menggabungkan. |

**Argument:** sumber (boleh wildcard) dan tujuan.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> copy catatan.txt salinan.txt
        1 file(s) copied.
```

Satu file.

```bat
C:\LatihanOS> copy /b arsip\laporan-2026-11.txt + arsip\laporan-2026-12.txt gabung.txt
arsip\laporan-2026-11.txt
arsip\laporan-2026-12.txt
        1 file(s) copied.
```

Menggabungkan dua file.

## Membaca output

Nama file yang disalin (untuk beberapa file) dan `N file(s) copied.`

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` gagal.
- **Hak akses:** Hak baca pada sumber dan hak tulis pada tujuan.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengharapkan subfolder ikut tersalin | Gunakan `robocopy /e` atau `xcopy /e`. |
| Tujuan belum ada sebagai folder | `copy a.txt cadangan` membuat file bernama `cadangan`. Akhiri dengan `\`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Access is denied.` | Tidak ada hak tulis atau file tujuan read-only. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Di dalam batch, `copy` menimpa tanpa bertanya. Gunakan `/-y` bila perlu.
- **Relevansi keamanan:** Karena ACL diwarisi dari tujuan, menyalin file rahasia ke folder bersama membuka aksesnya.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `cp` |
| Windows (PowerShell) | `Copy-Item` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Salin semua CSV dari `data` ke folder baru `cadangan`.

<details><summary>Buka pembahasan latihan</summary>

`mkdir cadangan & copy data\*.csv cadangan\`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-copy
type: single
level: fundamental
question: "File rahasia disalin ke folder yang dapat dibaca semua orang. Permission salinannya?"
options:
  - text: "Tidak memiliki ACL"
    why: "NTFS selalu memberi ACL."
  - text: "Mengikuti folder tujuan"
    correct: true
    why: "File baru mewarisi ACL dari folder tempat ia dibuat."
  - text: "Sama dengan file asal"
    why: "Butuh `xcopy /o` atau `robocopy /copy:DATS`."
  - text: "Hanya Administrator"
    why: "Tidak ada pembatasan otomatis."
ref: "Halaman copy: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman copy, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: copy](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/copy)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
