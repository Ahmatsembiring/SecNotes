---
command: "wc"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Pengolahan teks"
description: "Menghitung baris, kata, karakter, dan byte."
synopsis: "wc [OPSI]... [FILE]..."
params: ["-l", "-w", "-c", "-m", "-L"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "find /c /v \"\""
  powershell: "Measure-Object -Line -Word -Character"
spec:
  - { label: "wc(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/wc.1.html" }
  - { label: "GNU Coreutils: wc", url: "https://www.gnu.org/software/coreutils/manual/html_node/wc-invocation.html" }
---

# wc — Menghitung baris, kata, karakter, dan byte

Menghitung baris, kata, karakter, dan byte.

| Identitas | Keterangan |
|---|---|
| Nama command | `wc` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Pengolahan teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

`wc` (*word count*) memberi angka cepat: jumlah kejadian log, jumlah file, atau ukuran data.

## Cara kerja internal

`wc -l` menghitung karakter baris baru (`\n`), bukan "baris yang terlihat". File yang baris terakhirnya tidak diakhiri `\n` terhitung kurang satu.

## Sintaks

```text
wc [OPSI]... [FILE]...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-l` | Jumlah baris (karakter baris baru). |
| `-w` | Jumlah kata. |
| `-c` | Jumlah byte. |
| `-m` | Jumlah karakter sesuai locale. |
| `-L` | Panjang baris terpanjang. |

**Argument:** file; tanpa argument membaca standard input.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ wc log/*.log
  16  192 1513 log/akses.log
   8   43  482 log/aplikasi.log
   9  135  962 log/auth.log
  33  370 2957 total
```

Urutan kolom: baris, kata, byte, nama. Baris terakhir adalah total.

```console
$ wc -l < data/pegawai.csv
9
```

Lewat redirection, nama file tidak ikut tercetak sehingga mudah dipakai di skrip.

### Penggunaan lanjutan yang aman

```console
$ printf 'satu\ndua' | wc -l; printf 'kopi é' | wc -cm
1
      6       7
```

Baris tanpa `\n` penutup tidak terhitung. Huruf `é` satu karakter tetapi dua byte pada UTF-8.

## Membaca output

| Bagian output | Arti |
|---|---|
| Kolom 1 | Baris |
| Kolom 2 | Kata |
| Kolom 3 | Byte |
| Kolom 4 | Nama file atau `total` |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila ada file yang gagal dibaca.
- **Hak akses:** Pengguna biasa. Butuh `r` pada file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menghitung data CSV dengan `wc -l` | Baris judul ikut terhitung; kurangi satu. |
| `ls | wc -l` untuk jumlah file | Nama berisi baris baru dan dotfile mengacaukan hitungan. Gunakan `find . -maxdepth 1 -type f -printf . | wc -c`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Angka kurang satu | File tidak diakhiri baris baru; periksa `tail -c1 file | od -c`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Lonjakan jumlah baris log per jam adalah indikator sederhana adanya gangguan atau serangan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `find /c /v ""` |
| Windows (PowerShell) | `Measure-Object -Line -Word -Character` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Hitung jumlah pegawai di `data/pegawai.csv` tanpa menghitung judul.

<details><summary>Buka pembahasan latihan</summary>

`tail -n +2 data/pegawai.csv | wc -l` menghasilkan `8`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-wc
type: single
level: fundamental
question: "`printf 'a\\nb' | wc -l` menghasilkan?"
options:
  - text: "`0`"
    why: "Ada satu `\\n` di antara `a` dan `b`."
  - text: "`3`"
    why: "Itu jumlah byte."
  - text: "`1`"
    correct: true
    why: "Hanya ada satu karakter baris baru."
  - text: "`2`"
    why: "Ada dua baris yang terlihat, tetapi `wc -l` menghitung `\\n`."
ref: "Halaman wc: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman wc, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [wc(1) — Linux manual page](https://man7.org/linux/man-pages/man1/wc.1.html)
- [GNU Coreutils: wc](https://www.gnu.org/software/coreutils/manual/html_node/wc-invocation.html)
- Materi terkait: [modul](../../linux/text-processing/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
