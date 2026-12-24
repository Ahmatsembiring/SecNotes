---
command: "file"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Navigasi & file"
description: "Menentukan jenis file berdasarkan isinya, bukan ekstensinya."
synopsis: "file [OPSI]... FILE..."
params: ["-b", "--brief", "-i", "--mime", "-L", "-z", "-f"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "—"
  powershell: "Get-Item ; Format-Hex"
spec:
  - { label: "file(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/file.1.html" }
---

# file — Menentukan jenis file berdasarkan isinya, bukan ekstensinya

Menentukan jenis file berdasarkan isinya, bukan ekstensinya.

| Identitas | Keterangan |
|---|---|
| Nama command | `file` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Navigasi & file |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Di Linux ekstensi hanya konvensi. `file` memeriksa isi sehingga dapat mengungkap file `.jpg` yang ternyata skrip atau program.

## Cara kerja internal

`file` melakukan tiga pemeriksaan berurutan: filesystem (direktori, link, perangkat), *magic* (pola byte di awal file dibandingkan dengan basis data magic), lalu bahasa/encoding teks. Pemeriksaan pertama yang cocok menentukan hasil.

## Sintaks

```text
file [OPSI]... FILE...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-b`, `--brief` | Jangan tampilkan nama file. |
| `-i`, `--mime` | Tampilkan tipe MIME dan charset. |
| `-L` | Ikuti symbolic link. |
| `-z` | Coba lihat isi file terkompresi. |
| `-f` | Baca daftar nama file dari sebuah file. |

**Argument:** satu atau beberapa file.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ file catatan.txt data/server.json proyek/src/sapa.sh log
catatan.txt:        ASCII text
data/server.json:   JSON text data
proyek/src/sapa.sh: Bourne-Again shell script, ASCII text executable
log:                directory
```

Skrip dikenali dari baris shebang, bukan dari akhiran `.sh`.

### Penggunaan lanjutan yang aman

```console
$ cp /usr/bin/true gambar.jpg; file gambar.jpg
gambar.jpg: ELF 64-bit LSB pie executable, x86-64, version 1 (SYSV), dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2, BuildID[sha1]=ea23a64e77cde743fdd579039ee9c4704d4f8398, for GNU/Linux 3.2.0, stripped
```

Ekstensinya gambar, isinya program ELF.

```console
$ file --mime-type -b catatan.txt data/pegawai.csv data/server.json
text/plain
text/csv
application/json
```

Bentuk ringkas untuk dipakai di skrip.

## Membaca output

| Bagian output | Arti |
|---|---|
| Sebelum titik dua | Nama file yang diperiksa |
| `ASCII text`, `UTF-8 Unicode text` | File teks dan encoding-nya |
| `ELF 64-bit LSB ...` | Program atau pustaka Linux |
| `directory`, `symbolic link to ...` | Hasil pemeriksaan filesystem |

## Exit code dan hak akses

- **Exit code:** `0` walaupun file tidak ada (pesan tertulis di output), kecuali memakai `-E`. Jangan mengandalkannya untuk memeriksa keberadaan file.
- **Hak akses:** Pengguna biasa. Butuh `r` pada file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memercayai ekstensi | Selalu periksa isi file yang diterima dari luar. |
| Menganggap hasil `file` sebagai validasi keamanan | Magic hanya melihat pola awal; file dapat valid sebagai dua format sekaligus. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Output hanya `data` | Tidak ada pola yang cocok; mungkin terenkripsi, terkompresi khusus, atau rusak. |
| `cannot open ... (No such file or directory)` | Periksa path dengan `ls -l`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Rendah. Untuk file yang dicurigai, periksa di lingkungan terisolasi dan jangan menjalankannya.
- **Relevansi keamanan:** Dipakai analis untuk menemukan file yang menyamar dan pengembang untuk memahami mengapa validasi unggahan tidak boleh hanya memeriksa ekstensi atau `Content-Type`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | — |
| Windows (PowerShell) | `Get-Item`, `Format-Hex` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Salin `data/pegawai.csv` menjadi `foto.png`, periksa dengan `file`, lalu jelaskan risikonya bila aplikasi web hanya memeriksa ekstensi.

<details><summary>Buka pembahasan latihan</summary>

`file foto.png` melaporkan teks CSV/ASCII. Aplikasi yang hanya memeriksa ekstensi menerima konten apa pun; validasi harus memeriksa isi, membatasi ukuran, dan menyimpan unggahan di luar document root.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-file
type: single
level: fundamental
question: "`file laporan.pdf` menghasilkan `ELF 64-bit LSB pie executable`. Kesimpulan yang tepat?"
options:
  - text: "File itu program Linux, bukan PDF; jangan dijalankan dan selidiki asalnya"
    correct: true
    why: "Header ELF menunjukkan berkas yang dapat dieksekusi."
  - text: "File PDF rusak tetapi aman"
    why: "PDF dimulai dengan `%PDF-`, bukan header ELF."
  - text: "PDF tersebut terenkripsi"
    why: "PDF terenkripsi tetap berawalan `%PDF-`."
  - text: "`file` salah karena ekstensinya `.pdf`"
    why: "`file` tidak memakai ekstensi."
ref: "Halaman file: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman file, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [file(1) — Linux manual page](https://man7.org/linux/man-pages/man1/file.1.html)
- Materi terkait: [modul](../../linux/essential-commands/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
