---
command: "tee"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Pengolahan teks"
description: "Meneruskan input ke layar sekaligus menyimpannya ke file."
synopsis: "tee [OPSI]... [FILE]..."
params: ["-a", "--append", "-i"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "—"
  powershell: "Tee-Object"
spec:
  - { label: "tee(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/tee.1.html" }
  - { label: "GNU Coreutils: tee", url: "https://www.gnu.org/software/coreutils/manual/html_node/tee-invocation.html" }
---

# tee — Meneruskan input ke layar sekaligus menyimpannya ke file

Meneruskan input ke layar sekaligus menyimpannya ke file.

| Identitas | Keterangan |
|---|---|
| Nama command | `tee` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Pengolahan teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mencatat output sambil tetap melihatnya, dan menulis file yang membutuhkan `sudo` dari sebuah pipe.

## Cara kerja internal

`tee` menyalin setiap potongan standard input ke standard output dan ke semua file yang disebut, seperti sambungan pipa berbentuk T.

## Sintaks

```text
tee [OPSI]... [FILE]...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-a`, `--append` | Tambahkan ke akhir file, jangan menimpa. |
| `-i` | Abaikan sinyal interupsi (Ctrl+C). |

**Argument:** satu atau beberapa file tujuan.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ grep ERROR log/aplikasi.log | tee error.txt | wc -l
4
```

Baris error tersimpan ke file sekaligus dihitung.

```console
$ echo "pemeriksaan selesai" | tee -a error.txt; tail -1 error.txt
pemeriksaan selesai
pemeriksaan selesai
```

`-a` menambah, bukan menimpa.

### Penggunaan lanjutan yang aman

```console
$ echo "Akses hanya untuk pengguna berwenang" | sudo tee /etc/motd.latihan > /dev/null; cat /etc/motd.latihan
Akses hanya untuk pengguna berwenang
```

Pada `sudo echo x > file`, redirection dilakukan shell Anda yang bukan root. `sudo tee` memindahkan penulisan ke proses root.

## Membaca output

Sama persis dengan input. Arahkan ke `/dev/null` bila tidak ingin tampil.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila ada file yang gagal ditulis.
- **Hak akses:** Pengguna biasa. Butuh `w` pada file tujuan; gunakan `sudo tee` untuk file sistem.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Lupa `-a` pada file log | Isi lama tertimpa. |
| `command | tee log; echo $?` | Itu exit status `tee`. Gunakan `set -o pipefail` atau `${PIPESTATUS[0]}`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Pesan error tidak ikut tersimpan | Pipe hanya meneruskan stdout. Tulis `command 2>&1 | tee log`. |
| `Permission denied` | Gunakan `sudo tee` untuk lokasi milik root. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tanpa `-a`, file tujuan ditimpa.
- **Relevansi keamanan:** Baik untuk mendokumentasikan langkah saat menangani insiden, tetapi pastikan catatan tidak memuat kredensial dan permission filenya ketat.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | — |
| Windows (PowerShell) | `Tee-Object` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Simpan stdout dan stderr dari `ls data tidakada` ke `hasil.log` sambil menampilkannya, lalu cetak exit status `ls`.

<details><summary>Buka pembahasan latihan</summary>

`ls data tidakada 2>&1 | tee hasil.log; echo "${PIPESTATUS[0]}"`. Nilainya `2` karena `ls` gagal mengakses salah satu argument.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-tee
type: single
level: fundamental
question: "Mengapa `sudo echo \"x\" > /etc/uji` gagal bagi pengguna biasa?"
options:
  - text: "`/etc` selalu read-only"
    why: "Root dapat menulisnya."
  - text: "Kutip ganda tidak diizinkan"
    why: "Kutip tidak berpengaruh di sini."
  - text: "Redirection dilakukan oleh shell pengguna, bukan oleh proses `sudo`"
    correct: true
    why: "Shell membuka file sebelum `sudo` dijalankan. Gunakan `echo x | sudo tee /etc/uji`."
  - text: "`echo` tidak dapat dijalankan lewat `sudo`"
    why: "Bisa; `/usr/bin/echo` tersedia."
ref: "Halaman tee: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman tee, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [tee(1) — Linux manual page](https://man7.org/linux/man-pages/man1/tee.1.html)
- [GNU Coreutils: tee](https://www.gnu.org/software/coreutils/manual/html_node/tee-invocation.html)
- Materi terkait: [modul](../../linux/text-processing/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
