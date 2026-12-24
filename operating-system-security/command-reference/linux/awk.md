---
command: "awk"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Pengolahan teks"
description: "Bahasa pemrosesan data berbasis kolom untuk menyaring, menghitung, dan membuat laporan."
synopsis: "awk [-F PEMISAH] 'POLA { AKSI }' [FILE]..."
params: ["-F", "-v NAMA=NILAI", "-f"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "for /f"
  powershell: "Import-Csv ; Group-Object ; Measure-Object"
spec:
  - { label: "awk(1p) — POSIX manual page", url: "https://man7.org/linux/man-pages/man1/awk.1p.html" }
  - { label: "GNU Awk User's Guide", url: "https://www.gnu.org/software/gawk/manual/gawk.html" }
---

# awk — Bahasa pemrosesan data berbasis kolom untuk menyaring, menghitung, dan membuat laporan

Bahasa pemrosesan data berbasis kolom untuk menyaring, menghitung, dan membuat laporan.

| Identitas | Keterangan |
|---|---|
| Nama command | `awk` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Pengolahan teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Dipakai ketika `cut` dan `grep` tidak cukup: menjumlahkan kolom, menghitung per kelompok, dan memformat laporan.

## Cara kerja internal

Untuk setiap baris (*record*), `awk` memecahnya menjadi kolom `$1`, `$2`, …, `$NF`; `$0` adalah baris utuh. Setiap pasangan pola–aksi dievaluasi. `BEGIN` berjalan sebelum input, `END` sesudahnya. Array asosiatif membuat pengelompokan dapat dilakukan dalam sekali baca. Ubuntu dan Debian memasang `mawk` secara bawaan; Fedora dan RHEL memakai `gawk`, yang fiturnya lebih banyak.

## Sintaks

```text
awk [-F PEMISAH] 'POLA { AKSI }' [FILE]...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-F` | Pemisah kolom, boleh regex. |
| `-v NAMA=NILAI` | Isi variabel dari luar dengan aman. |
| `-f` | Baca program dari file. |

**Argument:** program dalam kutip tunggal, lalu file.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ awk -F, 'NR>1 {print $2, "-", $3}' data/pegawai.csv | head -3
Andi Pratama - Infrastruktur
Bunga Lestari - Keamanan
Cahyo Nugroho - Aplikasi
```

`NR>1` melewati judul; koma pada `print` menghasilkan spasi.

```console
$ awk -F, 'NR>1 {total+=$5} END {print "Total:", total, "Rata-rata:", total/(NR-1)}' data/pegawai.csv
Total: 66200000 Rata-rata: 8275000
```

Variabel dimulai dari 0. Di `END`, `NR` adalah jumlah seluruh baris.

### Penggunaan lanjutan yang aman

```console
$ awk '$9>=400 {n[$9" "$7]++} END {for (k in n) print n[k], k}' log/akses.log | sort -rn
4 401 /login
3 503 /laporan
1 404 /produk/12
```

Array dengan kunci "status URL": ringkasan error per halaman.

```console
$ awk -v batas=9000000 -F, 'NR>1 && $5>batas {printf "%-18s %12d\n", $2, $5}' data/pegawai.csv
Bunga Lestari           9200000
Dewi Anggraini          9500000
Fitri Handayani         9100000
```

`-v` meneruskan nilai tanpa menyisipkannya ke program; `printf` meratakan kolom.

## Membaca output

Sesuai yang dicetak `print`/`printf`. Tanpa aksi, baris yang cocok dicetak utuh.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `2` pada kesalahan sintaks atau file; nilai lain bila program memanggil `exit n`.
- **Hak akses:** Pengguna biasa. Butuh `r` pada file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memakai kutip ganda untuk program | `$1` diperluas shell. Gunakan kutip tunggal. |
| Mengurai CSV berkutip dengan `-F,` | Koma di dalam kutip memecah kolom. |
| Mengandalkan urutan `for (k in n)` | Urutannya tidak ditentukan; teruskan ke `sort`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Fungsi seperti `gensub` tidak dikenal | Itu milik gawk; pasang `gawk` atau pakai `gsub`. |
| Hasil penjumlahan 0 | Kolom keliru atau berisi teks. Cetak `$5` dulu untuk memeriksa. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca, kecuali program menulis file atau memanggil `system()`.
- **Relevansi keamanan:** Jangan menyisipkan input pengguna ke teks program karena `awk` dapat menjalankan command lewat `system()`. Pakai `-v`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `for /f` |
| Windows (PowerShell) | `Import-Csv`, `Group-Object`, `Measure-Object` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Hitung rata-rata gaji per divisi.

<details><summary>Buka pembahasan latihan</summary>

`awk -F, 'NR>1 {t[$3]+=$5; n[$3]++} END {for (d in t) printf "%s %.0f\n", d, t[d]/n[d]}' data/pegawai.csv | sort`. Array `t` menyimpan jumlah dan `n` banyaknya pegawai per divisi.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-awk
type: single
level: fundamental
question: "Pada log web, apa arti `awk '$9 ~ /^5/ {c++} END {print c+0}'`?"
options:
  - text: "Menghitung baris yang memuat angka 5 di mana pun"
    why: "Pencocokan dibatasi kolom 9 dan awalan."
  - text: "Menghitung permintaan dengan status 5xx"
    correct: true
    why: "`$9` kolom status; `~ /^5/` cocok bila diawali 5; `c+0` mencetak 0 bila tidak ada."
  - text: "Menampilkan baris ke-5"
    why: "Nomor baris adalah `NR`."
  - text: "Menjumlahkan ukuran respons"
    why: "Ukuran ada di `$10`."
ref: "Halaman awk: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman awk, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [awk(1p) — POSIX manual page](https://man7.org/linux/man-pages/man1/awk.1p.html)
- [GNU Awk User's Guide](https://www.gnu.org/software/gawk/manual/gawk.html)
- Materi terkait: [modul](../../linux/text-processing/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
