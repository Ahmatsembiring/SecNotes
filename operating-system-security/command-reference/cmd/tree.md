---
command: "tree"
os: cmd
shells: ["cmd.exe"]
category: "File & direktori"
description: "Menampilkan struktur folder sebagai pohon."
synopsis: "tree [DRIVE:][PATH] [/f] [/a]"
params: ["/f", "/a"]
privilege: "Hak baca"
verified: tested
equivalents:
  linux: "tree"
  powershell: "tree ; Get-ChildItem -Recurse"
spec:
  - { label: "Windows Commands: tree", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tree" }
---

# tree — Menampilkan struktur folder sebagai pohon

Menampilkan struktur folder sebagai pohon.

| Identitas | Keterangan |
|---|---|
| Nama command | `tree` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | File & direktori |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Dokumentasi struktur proyek atau folder bersama.

## Cara kerja internal

Menelusuri folder secara rekursif. Tanpa `/f` hanya folder yang tampil.

## Sintaks

```text
tree [DRIVE:][PATH] [/f] [/a]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/f` | Sertakan file. |
| `/a` | Karakter ASCII, aman untuk file teks. |

**Argument:** folder awal.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> tree C:\LatihanOS /f /a
Folder PATH listing for volume System
Volume serial number is 1A2B-3C4D
C:\LATIHANOS
|   catatan.txt
|
+---arsip
|       laporan-2026-11.txt
|       laporan-2026-12.txt
|
+---data
|       jabatan.csv
|       pegawai.csv
|       server.json
|
+---log
|       akses.log
|       aplikasi.log
|       auth.log
|
\---proyek
    |   .env.contoh
    |   README.txt
    |
    \---src
            config.ini
            sapa.sh
```

`/a` menghindari karakter garis yang rusak saat disimpan.

## Membaca output

Nama dan nomor seri volume, lalu pohon folder. (Nomor seri pada contoh disamarkan.)

## Exit code dan hak akses

- **Exit code:** `0` berhasil.
- **Hak akses:** Hak baca.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Garis pohon menjadi karakter aneh di file | Tambahkan `/a`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Terlalu panjang | Tidak ada pembatas kedalaman; persempit folder awal. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Membantu meninjau folder bersama; jangan mempublikasikan struktur internal server.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `tree` |
| Windows (PowerShell) | `tree`, `Get-ChildItem -Recurse` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Simpan struktur folder `proyek` ke `struktur.txt`.

<details><summary>Buka pembahasan latihan</summary>

`tree proyek /f /a > struktur.txt`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-tree
type: single
level: fundamental
question: "Opsi yang tepat saat hasil `tree` akan ditempel ke dokumentasi teks?"
options:
  - text: "`/a`"
    correct: true
    why: "Memakai `+`, `|`, dan `-` yang aman di semua encoding."
  - text: "`/f`"
    why: "Menambahkan file, bukan mengatur karakter."
  - text: "`/s`"
    why: "Tidak ada pada `tree`."
  - text: "`/b`"
    why: "Itu milik `dir`."
ref: "Halaman tree: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman tree, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: tree](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tree)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
