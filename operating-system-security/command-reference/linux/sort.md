---
command: "sort"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Pengolahan teks"
description: "Mengurutkan baris teks menurut abjad, angka, ukuran, atau kolom tertentu."
synopsis: "sort [OPSI]... [FILE]..."
params: ["-n", "-h", "-r", "-t", "-k AWAL,AKHIR", "-u", "-V", "-s", "-o FILE"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "sort"
  powershell: "Sort-Object"
spec:
  - { label: "sort(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/sort.1.html" }
  - { label: "GNU Coreutils: sort", url: "https://www.gnu.org/software/coreutils/manual/html_node/sort-invocation.html" }
---

# sort — Mengurutkan baris teks menurut abjad, angka, ukuran, atau kolom tertentu

Mengurutkan baris teks menurut abjad, angka, ukuran, atau kolom tertentu.

| Identitas | Keterangan |
|---|---|
| Nama command | `sort` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Pengolahan teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mengurutkan data dan menyiapkannya untuk `uniq`, `join`, dan `comm` yang mensyaratkan input terurut.

## Cara kerja internal

`sort` membaca semua input, mengurutkan per bagian di memori, menulis bagian ke file sementara di `TMPDIR` bila tidak muat, lalu menggabungkannya. Urutan abjad mengikuti locale; `LC_ALL=C` memberi urutan byte yang konsisten dan lebih cepat.

## Sintaks

```text
sort [OPSI]... [FILE]...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-n` | Urutkan sebagai angka. |
| `-h` | Angka berakhiran K, M, G (hasil `du -h`). |
| `-r` | Balik urutan. |
| `-t` | Pemisah kolom. |
| `-k AWAL,AKHIR` | Kunci kolom, mis. `-k5,5n`. |
| `-u` | Buang duplikat. |
| `-V` | Urutan versi: `v1.9` sebelum `v1.10`. |
| `-s` | Stabil: pertahankan urutan asal bila kunci sama. |
| `-o FILE` | Tulis hasil ke file, boleh sama dengan input. |

**Argument:** satu atau beberapa file.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ tail -n +2 data/pegawai.csv | sort -t, -k5,5nr | head -3
104,Dewi Anggraini,Keamanan,Lampung,9500000
102,Bunga Lestari,Keamanan,Jakarta,9200000
106,Fitri Handayani,Aplikasi,Jakarta,9100000
```

Tiga gaji tertinggi. `-k5,5` membatasi kunci hanya kolom 5; `nr` angka menurun.

### Penggunaan lanjutan yang aman

```console
$ tail -n +2 data/pegawai.csv | sort -t, -k3,3 -k5,5nr | cut -d, -f2,3,5
Fitri Handayani,Aplikasi,9100000
Cahyo Nugroho,Aplikasi,8800000
Hana Wijaya,Dukungan,6700000
Gilang Ramadhan,Dukungan,6500000
Andi Pratama,Infrastruktur,8500000
Eko Saputra,Infrastruktur,7900000
Dewi Anggraini,Keamanan,9500000
Bunga Lestari,Keamanan,9200000
```

Dua kunci: divisi menurut abjad, lalu gaji menurun di dalam divisi yang sama.

```console
$ printf 'app-1.10\napp-1.9\napp-1.2\n' | sort; echo --; printf 'app-1.10\napp-1.9\napp-1.2\n' | sort -V
app-1.10
app-1.2
app-1.9
--
app-1.2
app-1.9
app-1.10
```

Urutan teks menempatkan 1.10 lebih dulu; `-V` memahami nomor versi.

## Membaca output

Baris yang sama, urutan berbeda. Tidak ada kolom tambahan.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila `-c` menemukan data belum terurut; `2` error.
- **Hak akses:** Pengguna biasa. Butuh ruang di `/tmp` untuk data besar.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `sort -n` untuk ukuran seperti `10K` dan `2M` | Akhiran diabaikan. Gunakan `-h`. |
| `-k5` tanpa batas akhir | Kunci menjadi kolom 5 sampai akhir baris. Tulis `-k5,5`. |
| `sort file > file` | File kosong. Gunakan `sort -o file file`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Urutan berbeda di server lain | Locale berbeda; samakan dengan `LC_ALL=C sort`. |
| `No space left on device` | `/tmp` penuh; arahkan dengan `sort -T /path/lain`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Rendah; `-o` menimpa file tujuan.
- **Relevansi keamanan:** Mengurutkan kejadian dari beberapa log menurut waktu adalah dasar pembuatan linimasa insiden.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `sort` |
| Windows (PowerShell) | `Sort-Object` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Urutkan pegawai menurut kota (A–Z), lalu nama, tanpa menyertakan judul.

<details><summary>Buka pembahasan latihan</summary>

`tail -n +2 data/pegawai.csv | sort -t, -k4,4 -k2,2`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-sort
type: single
level: fundamental
question: "Output `du -h` harus diurutkan dari terbesar. Pilihan tepat?"
options:
  - text: "`sort -hr`"
    correct: true
    why: "`-h` memahami akhiran K/M/G, `-r` membalik menjadi terbesar dulu."
  - text: "`sort -nr`"
    why: "`900K` akan tampil di atas `2G`."
  - text: "`sort -V`"
    why: "Untuk nomor versi."
  - text: "`sort -u`"
    why: "Membuang duplikat, bukan mengurutkan ukuran."
ref: "Halaman sort: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman sort, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [sort(1) — Linux manual page](https://man7.org/linux/man-pages/man1/sort.1.html)
- [GNU Coreutils: sort](https://www.gnu.org/software/coreutils/manual/html_node/sort-invocation.html)
- Materi terkait: [modul](../../linux/text-processing/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
