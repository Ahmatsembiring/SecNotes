---
command: "basename"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Navigasi & file"
description: "Mengambil komponen terakhir dari sebuah path, dan bila diminta membuang akhirannya."
synopsis: "basename NAMA [AKHIRAN]"
params: ["-a", "--multiple", "-s", "--suffix=AKHIRAN", "-z", "--zero"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "%~nx1"
  powershell: "Split-Path -Leaf"
spec:
  - { label: "basename(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/basename.1.html" }
  - { label: "GNU Coreutils: basename", url: "https://www.gnu.org/software/coreutils/manual/html_node/basename-invocation.html" }
---

# basename — Mengambil komponen terakhir dari sebuah path, dan bila diminta membuang akhirannya

Mengambil komponen terakhir dari sebuah path, dan bila diminta membuang akhirannya.

| Identitas | Keterangan |
|---|---|
| Nama command | `basename` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Navigasi & file |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memisahkan nama file dari direktorinya, terutama di skrip: `/var/log/syslog` → `syslog`.

## Cara kerja internal

Murni pengolahan teks. `basename` tidak membuka filesystem, sehingga bekerja untuk path yang tidak ada.

## Sintaks

```text
basename NAMA [AKHIRAN]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-a`, `--multiple` | Proses beberapa argument sekaligus. |
| `-s`, `--suffix=AKHIRAN` | Buang akhiran (menyiratkan `-a`). |
| `-z`, `--zero` | Pisahkan hasil dengan NUL, bukan baris baru. |

**Argument:** `NAMA` adalah path; `AKHIRAN` opsional.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ basename /home/siswa/latihan/log/akses.log
akses.log
```

Hanya komponen terakhir.

```console
$ basename log/akses.log .log
akses
```

Akhiran `.log` ikut dibuang.

### Penggunaan lanjutan yang aman

```console
$ basename -s .csv -a data/*.csv
jabatan
pegawai
```

Beberapa file sekaligus.

```console
$ p=log/akses.log; echo "${p##*/} | ${p%.*}"
akses.log | log/akses
```

Alternatif tanpa proses tambahan memakai *parameter expansion* Bash; lebih cepat di dalam loop besar.

## Membaca output

Satu nama per baris tanpa bagian direktori.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila argument kurang.
- **Hak akses:** Pengguna biasa. Tidak menyentuh file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Tidak memberi kutip pada variabel | `basename $p` rusak bila path mengandung spasi. Tulis `basename -- "$p"`. |
| Mengira hanya ekstensi apa pun yang dibuang | Akhiran harus cocok persis; `basename a.LOG .log` tetap `a.LOG`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `missing operand` | Variabel kosong; periksa nilainya sebelum dipanggil. |
| `extra operand` | Path mengandung spasi tanpa kutip, atau butuh `-a`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** `basename` pada nama unggahan menghapus komponen `../`, tetapi bukan pengganti validasi: nama seperti `.htaccess` tetap lolos.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `%~nx1` |
| Windows (PowerShell) | `Split-Path -Leaf` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Dari path `arsip/laporan-2026-12.txt`, hasilkan `laporan-2026-12` dengan dua cara berbeda.

<details><summary>Buka pembahasan latihan</summary>

`basename arsip/laporan-2026-12.txt .txt`, atau dengan Bash: `p=arsip/laporan-2026-12.txt; n=${p##*/}; echo "${n%.txt}"`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-basename
type: single
level: fundamental
question: "Apa hasil `basename /srv/data/` ?"
options:
  - text: "`data`"
    correct: true
    why: "Garis miring di akhir diabaikan, lalu komponen terakhir diambil."
  - text: "Baris kosong"
    why: "Garis miring penutup dibuang terlebih dahulu."
  - text: "`/srv/data`"
    why: "Itu mendekati hasil tanpa pemrosesan; bagian direktori dibuang."
  - text: "`srv`"
    why: "`srv` adalah komponen pertama."
ref: "Halaman basename: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman basename, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [basename(1) — Linux manual page](https://man7.org/linux/man-pages/man1/basename.1.html)
- [GNU Coreutils: basename](https://www.gnu.org/software/coreutils/manual/html_node/basename-invocation.html)
- Materi terkait: [modul](../../linux/essential-commands/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
