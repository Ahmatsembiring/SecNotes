---
command: "cat"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Pengolahan teks"
description: "Menampilkan atau menggabungkan isi file ke standard output."
synopsis: "cat [OPSI]... [FILE]..."
params: ["-n", "--number", "-b", "-A", "--show-all", "-s"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "type"
  powershell: "Get-Content"
spec:
  - { label: "cat(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/cat.1.html" }
  - { label: "GNU Coreutils: cat", url: "https://www.gnu.org/software/coreutils/manual/html_node/cat-invocation.html" }
---

# cat — Menampilkan atau menggabungkan isi file ke standard output

Menampilkan atau menggabungkan isi file ke standard output.

| Identitas | Keterangan |
|---|---|
| Nama command | `cat` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Pengolahan teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

`cat` (*concatenate*) menyalin isi file ke output. Cocok untuk file pendek dan untuk menggabungkan beberapa file.

## Cara kerja internal

`cat` membaca byte dari setiap file lalu menulisnya ke file descriptor 1 tanpa menafsirkan isinya. Bila tidak ada file atau argumentnya `-`, sumbernya adalah standard input.

## Sintaks

```text
cat [OPSI]... [FILE]...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-n`, `--number` | Beri nomor semua baris. |
| `-b` | Beri nomor hanya baris yang berisi. |
| `-A`, `--show-all` | Tampilkan karakter tak terlihat: `$` akhir baris, `^I` tab, `^M` carriage return. |
| `-s` | Rapatkan baris kosong berurutan. |

**Argument:** satu atau beberapa file; `-` berarti standard input.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ cat -n catatan.txt
     1	Catatan latihan administrasi sistem
     2	1. Baca dokumentasi sebelum menjalankan command.
     3	2. Cadangkan konfigurasi sebelum mengubahnya.
     4	3. Periksa hasil setelah setiap perubahan.
     5	4. Catat command dan output penting.
     6	5. Bersihkan lingkungan latihan setelah selesai.
```

Nomor baris ditambahkan pada tampilan, bukan pada file.

```console
$ cat arsip/laporan-2026-11.txt arsip/laporan-2026-12.txt
laporan november 2026
laporan desember 2026
```

Dua file digabung sesuai urutan argument.

### Penggunaan lanjutan yang aman

```console
$ printf 'host=web-01\r\nport\t= 80\n' > dos.conf; cat -A dos.conf
host=web-01^M$
port^I= 80$
```

`^M$` mengungkap akhir baris Windows (CRLF), penyebab umum konfigurasi atau skrip gagal di Linux.

## Membaca output

| Bagian output | Arti |
|---|---|
| `$` (dengan `-A`) | Posisi akhir baris |
| `^M` | Carriage return dari file berformat Windows |
| `^I` | Karakter tab |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila ada file yang gagal dibaca (file lain tetap ditampilkan).
- **Hak akses:** Pengguna biasa. Butuh `r` pada file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `cat a b > a` | Shell mengosongkan `a` sebelum `cat` membacanya. Tulis ke file baru lalu `mv`. |
| `cat file | grep pola` | Proses tambahan yang tidak perlu; `grep pola file` sudah cukup. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Terminal kacau setelah menampilkan file biner | Jalankan `reset`, lalu periksa jenisnya dengan `file`. |
| `Permission denied` | Cek `ls -l file`; gunakan `sudo cat` hanya bila Anda berwenang. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Rendah. Menampilkan file dari luar dapat mengirim *escape sequence* ke terminal; gunakan `less` atau `cat -v`.
- **Relevansi keamanan:** Menampilkan file berisi rahasia meninggalkan jejak di layar dan perekam sesi. Batasi dengan `grep` pada baris yang diperlukan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `type` |
| Windows (PowerShell) | `Get-Content` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Buktikan apakah `data/pegawai.csv` memakai akhir baris Linux atau Windows.

<details><summary>Buka pembahasan latihan</summary>

`cat -A data/pegawai.csv | head -2`. Baris berakhir `$` tanpa `^M`, jadi formatnya LF (Linux).

</details>

## Uji pemahaman

```quiz
id: cmd-linux-cat
type: single
level: fundamental
question: "`cat -A skrip.sh` menampilkan `#!/bin/bash^M$`. Apa akibatnya saat skrip dijalankan?"
options:
  - text: "Kernel mencari interpreter bernama `/bin/bash\\r` dan gagal"
    correct: true
    why: "Carriage return ikut menjadi bagian dari path interpreter."
  - text: "Tidak ada; `^M` hanya hiasan"
    why: "`^M` adalah byte nyata di file."
  - text: "Skrip berjalan lebih lambat"
    why: "Skrip tidak berjalan sama sekali lewat `./skrip.sh`."
  - text: "File terenkripsi"
    why: "`^M` hanya carriage return."
ref: "Halaman cat: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman cat, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [cat(1) — Linux manual page](https://man7.org/linux/man-pages/man1/cat.1.html)
- [GNU Coreutils: cat](https://www.gnu.org/software/coreutils/manual/html_node/cat-invocation.html)
- Materi terkait: [modul](../../linux/text-processing/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
