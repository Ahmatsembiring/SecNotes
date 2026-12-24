---
command: "dir"
os: cmd
shells: ["cmd.exe"]
category: "File & direktori"
description: "Menampilkan isi direktori beserta tanggal, ukuran, dan ruang kosong."
synopsis: "dir [DRIVE:][PATH][FILE] [/a[:atribut]] [/o[:urutan]] [/s] [/b] [/q] [/r]"
params: ["/a", "/o", "/s", "/b", "/q", "/r", "/t:w"]
privilege: "Pengguna biasa dengan hak baca pada folder"
verified: tested
equivalents:
  linux: "ls"
  powershell: "Get-ChildItem"
spec:
  - { label: "Windows Commands: dir", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/dir" }
---

# dir — Menampilkan isi direktori beserta tanggal, ukuran, dan ruang kosong

Menampilkan isi direktori beserta tanggal, ukuran, dan ruang kosong.

| Identitas | Keterangan |
|---|---|
| Nama command | `dir` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | File & direktori |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Melihat isi folder, mencari file di seluruh subfolder, dan menghasilkan daftar path untuk skrip.

## Cara kerja internal

`dir` adalah command internal `cmd.exe`: tidak ada file `dir.exe`. Ia menanyai filesystem lewat API Windows. File berlabel *hidden* atau *system* tidak ditampilkan kecuali memakai `/a`.

## Sintaks

```text
dir [DRIVE:][PATH][FILE] [/a[:atribut]] [/o[:urutan]] [/s] [/b] [/q] [/r]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/a` | Semua file termasuk tersembunyi; `/a:h` hanya tersembunyi, `/a:d` hanya folder. |
| `/o` | Urutkan: `n` nama, `s` ukuran, `d` tanggal; `-` membalik. |
| `/s` | Termasuk subfolder. |
| `/b` | Hanya nama/path. |
| `/q` | Tampilkan pemilik. |
| `/r` | Tampilkan *alternate data stream*. |
| `/t:w` | Pilih waktu: `c` dibuat, `a` diakses, `w` ditulis. |

**Argument:** drive, folder, atau pola `*` dan `?`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> dir log /o:-s
 Volume in drive C is System
 Volume Serial Number is 1A2B-3C4D

 Directory of C:\LatihanOS\log

24/12/2026  10:41             1.513 akses.log
24/12/2026  10:41               962 auth.log
24/12/2026  10:41               482 aplikasi.log
24/12/2026  10:41    <DIR>          ..
24/12/2026  10:41    <DIR>          .
               3 File(s)          2.957 bytes
               2 Dir(s)  115.667.607.552 bytes free
```

Diurutkan dari file terbesar. Format tanggal dan pemisah ribuan mengikuti pengaturan regional Windows.

```bat
C:\LatihanOS> dir *.csv /s /b
C:\LatihanOS\data\jabatan.csv
C:\LatihanOS\data\pegawai.csv
```

Path lengkap satu per baris, siap dipakai skrip.

## Membaca output

| Bagian output | Arti |
|---|---|
| `<DIR>` | Folder |
| Kolom angka | Ukuran dalam byte |
| `File(s)` / `Dir(s)` | Jumlah dan total; `bytes free` adalah ruang kosong volume |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila file tidak ditemukan.
- **Hak akses:** Pengguna biasa dengan hak baca pada folder.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengira folder kosong | Tambahkan `/a` untuk melihat file tersembunyi. |
| Path berspasi tanpa kutip | Tulis `dir "C:\Program Files"`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `File Not Found` | Pola tidak cocok atau file tersembunyi; coba `/a`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** `/a` menampakkan file tersembunyi dan `/r` memperlihatkan *alternate data stream*, tempat data dapat luput dari pandangan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `ls` |
| Windows (PowerShell) | `Get-ChildItem` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan semua file termasuk tersembunyi di `C:\LatihanOS`, terbaru lebih dulu.

<details><summary>Buka pembahasan latihan</summary>

`dir C:\LatihanOS /a /o:-d`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-dir
type: single
level: fundamental
question: "Opsi mana yang menghasilkan daftar path lengkap untuk diproses skrip?"
options:
  - text: "`dir /o:n`"
    why: "Hanya mengurutkan nama."
  - text: "`dir /s /b`"
    correct: true
    why: "`/b` menghilangkan header, dan bersama `/s` path ditulis lengkap."
  - text: "`dir /a`"
    why: "Menambah file tersembunyi, header tetap ada."
  - text: "`dir /q`"
    why: "Menambah nama pemilik."
ref: "Halaman dir: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman dir, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: dir](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/dir)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
