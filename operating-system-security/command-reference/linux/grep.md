---
command: "grep"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Pengolahan teks"
description: "Menyaring baris yang cocok dengan pola teks atau regular expression."
synopsis: "grep [OPSI]... POLA [FILE]..."
params: ["-i", "-v", "-n", "-c", "-E", "-F", "-o", "-w", "-r", "-l", "-q", "-A N", "-B N", "-C N"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "findstr"
  powershell: "Select-String"
spec:
  - { label: "grep(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/grep.1.html" }
  - { label: "GNU Grep Manual", url: "https://www.gnu.org/software/grep/manual/grep.html" }
  - { label: "regex(7) — Linux manual page", url: "https://man7.org/linux/man-pages/man7/regex.7.html" }
---

# grep — Menyaring baris yang cocok dengan pola teks atau regular expression

Menyaring baris yang cocok dengan pola teks atau regular expression.

| Identitas | Keterangan |
|---|---|
| Nama command | `grep` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Pengolahan teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mencari baris yang relevan di log, konfigurasi, dan kode sumber.

## Cara kerja internal

`grep` membaca input per baris dan mencocokkan setiap baris dengan pola yang sudah dikompilasi. Pola teks biasa (`-F`) dan awalan tetap dipercepat dengan algoritma pencarian string. Dialek bawaannya *Basic Regular Expression*: `+`, `?`, `|`, `(`, dan `{` baru bermakna khusus setelah `\`; `-E` memakai *Extended* yang lebih wajar.

## Sintaks

```text
grep [OPSI]... POLA [FILE]...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-i` | Abaikan huruf besar/kecil. |
| `-v` | Tampilkan baris yang tidak cocok. |
| `-n` | Sertakan nomor baris. |
| `-c` | Hitung baris yang cocok. |
| `-E` | Extended regular expression. |
| `-F` | Pola teks biasa, bukan regex. |
| `-o` | Cetak hanya bagian yang cocok. |
| `-w` | Cocokkan kata utuh. |
| `-r` | Telusuri direktori secara rekursif. |
| `-l` | Cetak nama file saja. |
| `-q` | Diam; hanya exit status. |
| `-A N`, `-B N`, `-C N` | Sertakan `N` baris sesudah, sebelum, atau di sekitar. |

**Argument:** `POLA` lalu file. Apit pola dengan kutip tunggal agar tidak ditafsirkan shell.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ grep -n 'ERROR' log/aplikasi.log
3:2026-12-20T08:05:40 ERROR koneksi-db gagal host=db-01 alasan="connection refused"
4:2026-12-20T08:05:44 ERROR laporan id=77 status=503
5:2026-12-20T08:05:50 ERROR laporan id=78 status=503
6:2026-12-20T08:06:02 ERROR laporan id=79 status=503
```

Nomor baris memudahkan kembali ke lokasi asal.

```console
$ grep -c ' 503 ' log/akses.log
3
```

Spasi di kiri dan kanan mencegah `503` cocok dengan ukuran file atau URL.

### Penggunaan lanjutan yang aman

```console
$ grep -E 'Failed password for (invalid user )?[a-z]+' -o log/auth.log
Failed password for invalid user admin
Failed password for invalid user admin
Failed password for root
Failed password for bunga
```

`-o` hanya mencetak bagian yang cocok; tanda `?` membuat grup menjadi opsional.

```console
$ grep -rn 'port' proyek --include='*.ini'
proyek/src/config.ini:3:port = 8081
proyek/src/config.ini:8:port = 5432
```

Pencarian rekursif terbatas pada file tertentu.

```console
$ grep -vE '^\s*(#|$)' proyek/src/config.ini | head -4
[server]
host = 127.0.0.1
port = 8081
debug = true
```

Resep membaca konfigurasi: buang komentar dan baris kosong.

```console
$ grep -q 'debug = true' proyek/src/config.ini && echo "PERINGATAN: mode debug aktif"
PERINGATAN: mode debug aktif
```

`-q` dipakai sebagai kondisi di skrip.

## Membaca output

| Bagian output | Arti |
|---|---|
| `nama:` di awal | File asal (muncul bila lebih dari satu file atau `-r`) |
| `12:` | Nomor baris (dengan `-n`) |
| Baris berawalan `12-` | Baris konteks dari `-A`/`-B`/`-C` |

## Exit code dan hak akses

- **Exit code:** `0` ada yang cocok; `1` tidak ada yang cocok; `2` terjadi error. Bedakan `1` dan `2` di skrip.
- **Hak akses:** Pengguna biasa. Butuh `r` pada file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Pola tanpa kutip | `grep *.log file` diperluas shell. Gunakan kutip tunggal. |
| Mencari alamat IP dengan titik polos | Titik cocok karakter apa pun: `10.0.0.1` cocok `10a0b0c1`. Pakai `-F` atau `10\.0\.0\.1`. |
| Memakai `+` tanpa `-E` | Pada BRE `+` dianggap karakter biasa. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Binary file ... matches` | File mengandung byte biner; pakai `-a` bila yakin isinya teks. |
| Tidak ada hasil padahal teksnya ada | Periksa huruf besar (`-i`), spasi tak terlihat (`cat -A`), dan kutip. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Dasar analisis log dan audit konfigurasi, misalnya mencari `PermitRootLogin` atau kredensial yang tertinggal di kode. Lindungi hasilnya karena dapat memuat rahasia.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `findstr` |
| Windows (PowerShell) | `Select-String` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan semua permintaan ke `/login` yang gagal (401) beserta nomor barisnya, lalu hitung jumlahnya.

<details><summary>Buka pembahasan latihan</summary>

`grep -nE '"POST /login [^"]*" 401 ' log/akses.log` menampilkan 4 baris; ganti `-n` dengan `-c` untuk menghitung. `[^"]*` melewati versi HTTP tanpa keluar dari tanda kutip.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-grep
type: single
level: fundamental
question: "Di skrip, `grep -q POLA file` mengembalikan `2`. Artinya?"
options:
  - text: "Pola tidak ditemukan"
    why: "Itu `1`."
  - text: "Pola ditemukan"
    why: "Itu `0`."
  - text: "Terjadi error, misalnya file tidak dapat dibaca"
    correct: true
    why: "`2` khusus untuk error, berbeda dari \"tidak cocok\"."
  - text: "Pola ditemukan dua kali"
    why: "Exit status tidak menghitung kecocokan."
ref: "Halaman grep: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman grep, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [grep(1) — Linux manual page](https://man7.org/linux/man-pages/man1/grep.1.html)
- [GNU Grep Manual](https://www.gnu.org/software/grep/manual/grep.html)
- [regex(7) — Linux manual page](https://man7.org/linux/man-pages/man7/regex.7.html)
- Materi terkait: [modul](../../linux/text-processing/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
