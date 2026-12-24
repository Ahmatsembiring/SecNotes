---
command: "cut"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Pengolahan teks"
description: "Mengambil kolom tertentu dari setiap baris berdasarkan pemisah atau posisi."
synopsis: "cut OPSI... [FILE]..."
params: ["-d", "-f", "-c", "-s", "--complement", "--output-delimiter"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "for /f \"tokens=2 delims=,\" %a in (file) do @echo %a"
  powershell: "Import-Csv file | Select-Object Kolom"
spec:
  - { label: "cut(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/cut.1.html" }
  - { label: "GNU Coreutils: cut", url: "https://www.gnu.org/software/coreutils/manual/html_node/cut-invocation.html" }
---

# cut — Mengambil kolom tertentu dari setiap baris berdasarkan pemisah atau posisi

Mengambil kolom tertentu dari setiap baris berdasarkan pemisah atau posisi.

| Identitas | Keterangan |
|---|---|
| Nama command | `cut` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Pengolahan teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Pemotong kolom yang cepat untuk data berpemisah tunggal seperti CSV sederhana dan `/etc/passwd`.

## Cara kerja internal

Setiap baris dipecah pada setiap kemunculan pemisah satu karakter. Dua pemisah berurutan menghasilkan kolom kosong di antaranya, sehingga `cut` tidak cocok untuk output yang dirapikan dengan banyak spasi.

## Sintaks

```text
cut OPSI... [FILE]...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-d` | Pemisah satu karakter (bawaan tab). |
| `-f` | Kolom yang diambil: `1`, `1,3`, `2-4`, `3-`. |
| `-c` | Posisi karakter. |
| `-s` | Lewati baris tanpa pemisah. |
| `--complement` | Ambil semua kecuali yang dipilih. |
| `--output-delimiter` | Pemisah pada output. |

**Argument:** file; tanpa argument membaca standard input.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ cut -d, -f2,4 data/pegawai.csv | head -4
nama,kota
Andi Pratama,Lampung
Bunga Lestari,Jakarta
Cahyo Nugroho,Bandung
```

Kolom 2 (nama) dan 4 (kota).

```console
$ cut -d: -f1,7 /etc/passwd | tail -3
siswa:/bin/bash
budi:/bin/bash
citra:/bin/bash
```

Nama akun dan shell login.

### Penggunaan lanjutan yang aman

```console
$ cut -d' ' -f1 log/akses.log | sort | uniq -c | sort -rn
      5 192.0.2.10
      4 203.0.113.55
      4 198.51.100.7
      3 192.0.2.24
```

Kolom pertama log web adalah IP klien; rangkaian ini menghasilkan peringkat.

## Membaca output

Kolom terpilih sesuai urutan di file, bukan urutan di `-f`: `-f3,1` tetap mencetak kolom 1 lalu 3.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila ada error.
- **Hak akses:** Pengguna biasa. Butuh `r` pada file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Berharap `-f3,1` menukar kolom | Gunakan `awk -F, '{print $3,$1}'`. |
| Memakai `cut -d' '` pada output `ps` atau `ls -l` | Spasi berulang membuat kolom bergeser. Gunakan `awk`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Seluruh baris tercetak | Pemisah tidak ditemukan. Periksa dengan `cat -A`; tambahkan `-s`. |
| CSV dengan koma di dalam kutip rusak | `cut` tidak memahami kutip. Gunakan alat yang mengerti CSV, misalnya modul `csv` Python. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Dipakai mengekstrak daftar akun, IP, atau URL dari log untuk dianalisis lebih lanjut.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `for /f "tokens=2 delims=," %a in (file) do @echo %a` |
| Windows (PowerShell) | `Import-Csv file \| Select-Object Kolom` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan hanya nama dan gaji pegawai, dipisahkan titik dua, tanpa baris judul.

<details><summary>Buka pembahasan latihan</summary>

`tail -n +2 data/pegawai.csv | cut -d, -f2,5 --output-delimiter=:`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-cut
type: single
level: fundamental
question: "Mengapa `ps aux | cut -d' ' -f2` tidak andal untuk mengambil PID?"
options:
  - text: "Kolom `ps` dipisahkan jumlah spasi yang berbeda-beda"
    correct: true
    why: "Setiap spasi dianggap pemisah sehingga nomor kolom bergeser."
  - text: "`cut` tidak bisa membaca pipe"
    why: "Bisa; standard input adalah bawaannya."
  - text: "PID bukan teks"
    why: "Semua output `ps` adalah teks."
  - text: "`-f2` hanya berlaku untuk CSV"
    why: "Berlaku untuk pemisah apa pun."
ref: "Halaman cut: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman cut, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [cut(1) — Linux manual page](https://man7.org/linux/man-pages/man1/cut.1.html)
- [GNU Coreutils: cut](https://www.gnu.org/software/coreutils/manual/html_node/cut-invocation.html)
- Materi terkait: [modul](../../linux/text-processing/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
