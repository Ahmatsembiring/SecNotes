---
command: "uniq"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Pengolahan teks"
description: "Menggabungkan atau menghitung baris berurutan yang sama."
synopsis: "uniq [OPSI]... [INPUT [OUTPUT]]"
params: ["-c", "-d", "-u", "-i", "-f N"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "—"
  powershell: "Group-Object ; Get-Unique"
spec:
  - { label: "uniq(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/uniq.1.html" }
  - { label: "GNU Coreutils: uniq", url: "https://www.gnu.org/software/coreutils/manual/html_node/uniq-invocation.html" }
---

# uniq — Menggabungkan atau menghitung baris berurutan yang sama

Menggabungkan atau menghitung baris berurutan yang sama.

| Identitas | Keterangan |
|---|---|
| Nama command | `uniq` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Pengolahan teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menghitung kemunculan: berapa kali sebuah IP, kode status, atau pesan muncul.

## Cara kerja internal

`uniq` hanya membandingkan satu baris dengan baris tepat sebelumnya, sehingga hemat memori. Konsekuensinya, input harus diurutkan lebih dulu agar baris yang sama berdampingan.

## Sintaks

```text
uniq [OPSI]... [INPUT [OUTPUT]]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-c` | Awali setiap baris dengan jumlah kemunculan. |
| `-d` | Hanya baris yang berulang. |
| `-u` | Hanya baris yang muncul sekali. |
| `-i` | Abaikan huruf besar/kecil. |
| `-f N` | Lewati `N` kolom pertama saat membandingkan. |

**Argument:** `INPUT` dan `OUTPUT` opsional. Argument kedua adalah file tujuan, bukan input kedua.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ awk '{print $9}' log/akses.log | sort | uniq -c | sort -rn
      6 200
      4 401
      3 503
      1 404
      1 304
      1 302
```

Peringkat kode status HTTP. `sort` pertama mendampingkan, `sort -rn` terakhir membuat peringkat.

### Penggunaan lanjutan yang aman

```console
$ tail -n +2 data/pegawai.csv | cut -d, -f4 | uniq -c | head -3; echo ---; tail -n +2 data/pegawai.csv | cut -d, -f4 | sort | uniq -c
      1 Lampung
      1 Jakarta
      1 Bandung
---
      2 Bandung
      2 Jakarta
      3 Lampung
      1 Surabaya
```

Bagian atas tanpa `sort` terlebih dahulu: setiap kelompok terpisah dan hitungannya salah.

## Membaca output

| Bagian output | Arti |
|---|---|
| Angka di kiri (dengan `-c`) | Jumlah baris berurutan yang identik |
| Sisa baris | Isi yang diwakili |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` error.
- **Hak akses:** Pengguna biasa. Butuh `r` pada file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Lupa `sort` sebelum `uniq` | Duplikat yang berjauhan tidak tergabung. |
| `uniq a.txt b.txt` untuk dua input | `b.txt` tertimpa. Gunakan `cat a.txt b.txt | sort | uniq`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Baris tampak sama tetapi tidak tergabung | Ada spasi di akhir atau CRLF; periksa dengan `cat -A`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Argument kedua ditimpa.
- **Relevansi keamanan:** `sort | uniq -c | sort -rn` adalah rangkaian klasik untuk menemukan sumber permintaan atau kegagalan login terbanyak.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | — |
| Windows (PowerShell) | `Group-Object`, `Get-Unique` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Hitung berapa kali setiap IP muncul pada baris `Failed password` di `log/auth.log`.

<details><summary>Buka pembahasan latihan</summary>

`grep 'Failed password' log/auth.log | grep -oE 'from [0-9.]+' | sort | uniq -c`. Hasilnya: 1 dari `192.0.2.24` dan 3 dari `203.0.113.55`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-uniq
type: single
level: fundamental
question: "Mengapa `sort` hampir selalu mendahului `uniq`?"
options:
  - text: "`uniq` menolak input tak terurut"
    why: "Tidak menolak, hanya memberi hasil yang salah."
  - text: "`sort` mempercepat pembacaan file"
    why: "Tujuannya mendampingkan baris yang sama."
  - text: "`uniq` hanya menerima angka"
    why: "`uniq` bekerja pada teks apa pun."
  - text: "`uniq` hanya membandingkan baris yang berdampingan"
    correct: true
    why: "Tanpa pengurutan, duplikat yang terpisah tidak dikenali."
ref: "Halaman uniq: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman uniq, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [uniq(1) — Linux manual page](https://man7.org/linux/man-pages/man1/uniq.1.html)
- [GNU Coreutils: uniq](https://www.gnu.org/software/coreutils/manual/html_node/uniq-invocation.html)
- Materi terkait: [modul](../../linux/text-processing/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
