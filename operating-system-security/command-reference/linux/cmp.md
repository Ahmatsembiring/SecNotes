---
command: "cmp"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Pengolahan teks"
description: "Membandingkan dua file byte demi byte."
synopsis: "cmp [OPSI]... FILE1 [FILE2 [LEWATI1 [LEWATI2]]]"
params: ["-s", "-l", "-b", "-n N"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "fc /b ; comp"
  powershell: "(Get-FileHash a).Hash -eq (Get-FileHash b).Hash"
spec:
  - { label: "cmp(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/cmp.1.html" }
---

# cmp — Membandingkan dua file byte demi byte

Membandingkan dua file byte demi byte.

| Identitas | Keterangan |
|---|---|
| Nama command | `cmp` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Pengolahan teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memastikan dua file biner benar-benar identik, atau menemukan posisi perbedaan pertamanya.

## Cara kerja internal

Kedua file dibaca bersamaan dan perbandingan berhenti pada byte pertama yang berbeda, sehingga sangat cepat untuk menjawab "sama atau tidak".

## Sintaks

```text
cmp [OPSI]... FILE1 [FILE2 [LEWATI1 [LEWATI2]]]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-s` | Diam; hanya exit status. |
| `-l` | Tampilkan semua byte yang berbeda. |
| `-b` | Tampilkan nilai byte yang berbeda. |
| `-n N` | Bandingkan paling banyak `N` byte. |

**Argument:** dua file; file kedua boleh `-`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ cp catatan.txt salinan.txt; cmp catatan.txt salinan.txt; echo "exit=$?"
exit=0
```

Tidak ada output: identik.

```console
$ printf 'X' | dd of=salinan.txt bs=1 seek=8 conv=notrunc status=none; cmp catatan.txt salinan.txt
catatan.txt salinan.txt differ: byte 9, line 1
```

Posisi byte dan baris perbedaan pertama. Byte dihitung mulai 1. (Exit status: `1`.)

### Penggunaan lanjutan yang aman

```console
$ cmp -l catatan.txt salinan.txt
  9 154 130
```

Nomor byte, lalu nilai oktal di file 1 dan file 2. (Exit status: `1`.)

## Membaca output

| Bagian output | Arti |
|---|---|
| `byte N` | Posisi perbedaan pertama, mulai dari 1 |
| `line N` | Nomor baris tempat byte itu berada |
| `EOF on X` | File `X` lebih pendek, tetapi sama sampai akhirnya |

## Exit code dan hak akses

- **Exit code:** `0` identik; `1` berbeda; `2` ada masalah.
- **Hak akses:** Pengguna biasa. Butuh `r` pada kedua file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memakai `cmp` untuk melihat perbedaan teks | Gunakan `diff`; `cmp` hanya memberi posisi byte. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `EOF on ...` | Salinan terpotong; bandingkan ukuran dengan `stat -c %s`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Untuk membandingkan file di mesin berbeda gunakan checksum (`sha256sum`), karena `cmp` membutuhkan kedua file di tempat yang sama.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `fc /b`, `comp` |
| Windows (PowerShell) | (Get-FileHash a).Hash -eq (Get-FileHash b).Hash |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tulis kondisi Bash yang mencetak `BERUBAH` hanya bila `a` berbeda dari `b`.

<details><summary>Buka pembahasan latihan</summary>

`cmp -s a b || echo BERUBAH`. Perhatikan exit `2` (file tidak ada) juga masuk cabang ini; di skrip penting, bedakan nilainya.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-cmp
type: single
level: fundamental
question: "`cmp -s a b; echo $?` mencetak `0`. Kesimpulannya?"
options:
  - text: "Isi kedua file identik"
    correct: true
    why: "`0` berarti tidak ada perbedaan sampai akhir kedua file."
  - text: "Kedua file kosong"
    why: "Bisa saja, tetapi tidak dapat disimpulkan dari exit status."
  - text: "Terjadi error"
    why: "Error menghasilkan `2`."
  - text: "Metadata kedua file sama"
    why: "`cmp` hanya membandingkan isi."
ref: "Halaman cmp: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman cmp, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [cmp(1) — Linux manual page](https://man7.org/linux/man-pages/man1/cmp.1.html)
- Materi terkait: [modul](../../linux/text-processing/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
