---
command: "where"
os: cmd
shells: ["cmd.exe"]
category: "File & direktori"
description: "Menampilkan lokasi file yang cocok, bawaannya di `PATH`."
synopsis: "where [/r FOLDER] [/q] [/f] [/t] POLA..."
params: ["/r FOLDER", "/q", "/t", "/f"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  linux: "which"
  powershell: "Get-Command"
spec:
  - { label: "Windows Commands: where", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/where" }
---

# where — Menampilkan lokasi file yang cocok, bawaannya di PATH

Menampilkan lokasi file yang cocok, bawaannya di `PATH`.

| Identitas | Keterangan |
|---|---|
| Nama command | `where` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | File & direktori |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mengetahui program mana yang akan dijalankan ketika sebuah nama diketik.

## Cara kerja internal

Mencari di direktori kerja lalu di setiap folder `PATH`, memakai daftar ekstensi `PATHEXT`. Baris pertama adalah yang dijalankan `cmd.exe`. Command internal seperti `dir` tidak ditemukan karena bukan file.

## Sintaks

```text
where [/r FOLDER] [/q] [/f] [/t] POLA...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/r FOLDER` | Cari rekursif mulai folder. |
| `/q` | Tanpa output; hanya exit code. |
| `/t` | Ukuran dan waktu. |
| `/f` | Beri tanda kutip. |

**Argument:** nama atau pola.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> where notepad.exe
C:\Windows\System32\notepad.exe
C:\Windows\notepad.exe
```

Beberapa lokasi: yang pertama yang dipakai.

```bat
C:\LatihanOS> where /r . *.csv
C:\LatihanOS\data\jabatan.csv
C:\LatihanOS\data\pegawai.csv
```

Pencarian rekursif di folder latihan.

## Membaca output

Path lengkap, satu per baris.

## Exit code dan hak akses

- **Exit code:** `0` ditemukan; `1` tidak ditemukan; `2` kesalahan.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menjalankan `where` di PowerShell | Itu alias `Where-Object`. Tulis `where.exe`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `INFO: Could not find files for the given pattern(s).` | Program tidak ada di `PATH` atau merupakan command internal. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Program sistem yang muncul di folder yang tidak lazim menandakan kemungkinan pembajakan `PATH`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `which` |
| Windows (PowerShell) | `Get-Command` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Periksa dalam batch apakah `git` terpasang.

<details><summary>Buka pembahasan latihan</summary>

`where /q git && echo ada || echo tidak ada`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-where
type: single
level: fundamental
question: "Mengapa `where dir` tidak menemukan apa pun?"
options:
  - text: "`dir` sudah dihapus dari Windows 11"
    why: "Masih tersedia."
  - text: "`dir` adalah command internal `cmd.exe`, bukan file"
    correct: true
    why: "Tidak ada `dir.exe` untuk ditemukan."
  - text: "`PATH` rusak"
    why: "Program lain tetap ditemukan."
  - text: "Perlu Administrator"
    why: "Pencarian tidak memerlukannya."
ref: "Halaman where: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman where, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: where](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/where)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
