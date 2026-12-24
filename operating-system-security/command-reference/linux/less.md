---
command: "less"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Pengolahan teks"
description: "Membaca file atau output panjang per halaman, dengan pencarian dan navigasi."
synopsis: "less [OPSI]... [FILE]..."
params: ["-N", "-S", "-i", "-R", "-F", "+F", "+/POLA"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "more"
  powershell: "Out-Host -Paging ; more"
spec:
  - { label: "less(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/less.1.html" }
---

# less — Membaca file atau output panjang per halaman, dengan pencarian dan navigasi

Membaca file atau output panjang per halaman, dengan pencarian dan navigasi.

| Identitas | Keterangan |
|---|---|
| Nama command | `less` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Pengolahan teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Alat utama untuk membaca log dan dokumentasi. `man`, `git`, dan `journalctl` memakainya sebagai penampil bawaan.

## Cara kerja internal

`less` tidak memuat seluruh file ke memori; ia membaca bagian yang ditampilkan saja sehingga file bergiga-giga tetap terbuka cepat. Saat menerima pipe, data yang sudah lewat disimpan agar dapat digulir ke atas.

## Sintaks

```text
less [OPSI]... [FILE]...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-N` | Tampilkan nomor baris. |
| `-S` | Potong baris panjang, jangan dilipat; geser dengan panah kanan/kiri. |
| `-i` | Pencarian tidak peka huruf besar/kecil, kecuali pola memuat huruf besar. |
| `-R` | Teruskan kode warna ANSI. |
| `-F` | Langsung keluar bila isi muat satu layar. |
| `+F` | Mulai dalam mode mengikuti, seperti `tail -f`. |
| `+/POLA` | Mulai pada kecocokan pertama. |

**Argument:** file; tanpa argument membaca standard input.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ less -N log/akses.log
(layar penuh interaktif — tombol yang dipakai di dalam less)
Spasi / b      halaman berikutnya / sebelumnya
g / G          awal / akhir file
/503           cari teks "503" ke bawah;  n / N = berikutnya / sebelumnya
&401           hanya tampilkan baris yang cocok
F              ikuti pertumbuhan file (Ctrl+C berhenti)
q              keluar
```

Daftar tombol di atas diringkas dari halaman manual; `less` tidak mencetak apa pun ke output setelah ditutup.

### Penggunaan lanjutan yang aman

```console
$ less -F catatan.txt | cat
Catatan latihan administrasi sistem
1. Baca dokumentasi sebelum menjalankan command.
2. Cadangkan konfigurasi sebelum mengubahnya.
3. Periksa hasil setelah setiap perubahan.
4. Catat command dan output penting.
5. Bersihkan lingkungan latihan setelah selesai.
```

Bila output bukan terminal, `less` berperilaku seperti `cat`; karena itu aman di dalam skrip.

## Membaca output

| Bagian output | Arti |
|---|---|
| `:` di kiri bawah | Siap menerima perintah |
| `(END)` | Sudah di akhir file |
| Persentase | Posisi dalam file (tekan `=` untuk rincian) |

## Exit code dan hak akses

- **Exit code:** `0` saat keluar normal; bukan nol bila file tidak dapat dibuka.
- **Hak akses:** Pengguna biasa. Butuh `r` pada file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Membuka log besar dengan editor | Editor memuat seluruh file. Gunakan `less`. |
| Mengira terminal macet | Anda berada di dalam `less`; tekan `q`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Kode seperti `ESC[31m` terlihat | Tambahkan `-R`. |
| Baris log terlipat dan sulit dibaca | Gunakan `-S`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca, tetapi `less` dapat membuka shell (`!`) dan editor (`v`).
- **Relevansi keamanan:** Karena dapat membuka shell, jangan memberikan `less` lewat aturan `sudo` terbatas; pengguna akan memperoleh lebih dari yang dimaksud. Berikan akses baca lewat group atau ACL.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `more` |
| Windows (PowerShell) | `Out-Host -Paging`, `more` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Buka `log/akses.log`, tampilkan hanya baris berstatus 503, lalu kembalikan tampilan penuh.

<details><summary>Buka pembahasan latihan</summary>

`less log/akses.log`, ketik `&503` lalu Enter untuk menyaring. Ketik `&` lalu Enter (pola kosong) untuk mengembalikan semua baris.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-less
type: single
level: fundamental
question: "Mengapa `less` lebih tepat daripada `cat` untuk log 8 GB?"
options:
  - text: "`less` menghapus baris lama"
    why: "`less` tidak mengubah file."
  - text: "`less` hanya membaca bagian yang ditampilkan"
    correct: true
    why: "Pembacaan sesuai kebutuhan membuat file besar terbuka seketika."
  - text: "`less` mengompresi file lebih dahulu"
    why: "Tidak ada kompresi."
  - text: "`cat` menolak file di atas 4 GB"
    why: "`cat` tidak punya batas itu, hanya akan membanjiri terminal."
ref: "Halaman less: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman less, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [less(1) — Linux manual page](https://man7.org/linux/man-pages/man1/less.1.html)
- Materi terkait: [modul](../../linux/text-processing/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
