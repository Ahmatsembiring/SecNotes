---
command: "mkdir"
os: cmd
shells: ["cmd.exe"]
category: "File & direktori"
description: "Membuat direktori, termasuk induknya."
synopsis: "mkdir [DRIVE:]PATH"
params: []
privilege: "Hak tulis di folder induk"
verified: tested
equivalents:
  linux: "mkdir -p"
  powershell: "New-Item -ItemType Directory"
spec:
  - { label: "Windows Commands: mkdir", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/mkdir" }
---

# mkdir — Membuat direktori, termasuk induknya

Membuat direktori, termasuk induknya.

| Identitas | Keterangan |
|---|---|
| Nama command | `mkdir` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | File & direktori |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menyiapkan struktur folder.

## Cara kerja internal

Command internal (nama lain `md`). Dengan *command extensions* yang aktif secara bawaan, direktori perantara dibuat otomatis tanpa opsi seperti `-p` di Linux.

## Sintaks

```text
mkdir [DRIVE:]PATH
```

## Parameter

Command ini tidak memerlukan parameter untuk pemakaian sehari-hari.

**Argument:** satu atau beberapa path.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> mkdir proyek2\src\uji & tree proyek2 /a
Folder PATH listing for volume System
Volume serial number is 1A2B-3C4D
C:\LATIHANOS\PROYEK2
\---src
    \---uji
```

Seluruh jalur dibuat sekaligus.

```bat
C:\LatihanOS> mkdir data
A subdirectory or file data already exists.
```

Pesan bila sudah ada. (Exit status: `1`.)

## Membaca output

Diam bila berhasil.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` gagal, termasuk bila sudah ada.
- **Hak akses:** Hak tulis di folder induk.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menulis `mkdir -p a\b` | Membuat folder bernama `-p`. Opsi itu milik Linux. |
| Path berspasi tanpa kutip | Menghasilkan beberapa folder. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Access is denied.` | Folder induk dilindungi, misalnya `C:\Program Files`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Folder baru mewarisi ACL induk. Folder di akar `C:\` umumnya dapat ditulis pengguna terautentikasi; perketat untuk data sensitif.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `mkdir -p` |
| Windows (PowerShell) | `New-Item -ItemType Directory` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Buat `proyek 3\dokumen` (nama berspasi).

<details><summary>Buka pembahasan latihan</summary>

`mkdir "proyek 3\dokumen"`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-mkdir
type: single
level: fundamental
question: "Apa hasil `mkdir -p a\\b` di CMD?"
options:
  - text: "Folder `a` dengan permission p"
    why: "Tidak ada hubungannya dengan permission."
  - text: "Dua folder: `-p` dan `a\\b`"
    correct: true
    why: "Spasi memisahkan argument, dan `-p` bukan opsi di CMD."
  - text: "Hanya `a\\b`"
    why: "Itu perilaku Linux."
  - text: "Error sintaks"
    why: "`-p` adalah nama folder yang sah."
ref: "Halaman mkdir: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman mkdir, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: mkdir](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/mkdir)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
