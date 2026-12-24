---
command: "umask"
os: linux
shells: ["bash", "zsh", "sh (builtin)"]
category: "User & permission"
description: "Menentukan permission yang dicabut dari file dan direktori baru."
synopsis: "umask [-p] [-S] [MODE]"
params: ["-S", "-p"]
privilege: "Pengguna biasa; berlaku untuk shell itu dan anaknya"
verified: tested
equivalents:
  cmd: "—"
  powershell: "—"
spec:
  - { label: "Bash Manual: Bourne Shell Builtins", url: "https://www.gnu.org/software/bash/manual/html_node/Bourne-Shell-Builtins.html" }
  - { label: "umask(2) — Linux manual page", url: "https://man7.org/linux/man-pages/man2/umask.2.html" }
---

# umask — Menentukan permission yang dicabut dari file dan direktori baru

Menentukan permission yang dicabut dari file dan direktori baru.

| Identitas | Keterangan |
|---|---|
| Nama command | `umask` |
| Sistem operasi | Linux |
| Shell | bash, zsh, sh (builtin) |
| Kategori | User & permission |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mengatur seberapa terbuka file yang baru dibuat, tanpa perlu `chmod` setiap kali.

## Cara kerja internal

Program meminta mode `666` untuk file dan `777` untuk direktori; kernel mematikan bit yang ada di umask: `mode = diminta AND NOT umask`. Ini operasi bit, bukan pengurangan. umask adalah atribut proses dan diwarisi proses anak, sehingga harus berupa builtin.

## Sintaks

```text
umask [-p] [-S] [MODE]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-S` | Tampilkan secara simbolik. |
| `-p` | Cetak dalam bentuk yang dapat dipakai ulang. |

**Argument:** mode oktal atau simbolik; tanpa argument menampilkan nilai sekarang.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ umask; umask -S
0022
u=rwx,g=rx,o=rx
```

`0022` mencabut `w` dari group dan lainnya.

```console
$ (umask 077; touch rahasia; mkdir ruang; ls -ld rahasia ruang)
-rw------- 1 siswa siswa    0 Dec 24 03:53 rahasia
drwx------ 2 siswa siswa 4096 Dec 24 03:53 ruang
```

Di subshell ini file baru hanya untuk pemilik.

### Penggunaan lanjutan yang aman

```console
$ (umask 033; touch bit; stat -c '%a' bit)
644
```

Hasilnya 644, bukan 633: umask mematikan bit, bukan mengurangi angka.

## Membaca output

Empat digit oktal; digit pertama untuk bit khusus. Bentuk `-S` menunjukkan izin yang tersisa, bukan yang dicabut.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; bukan nol bila mode tidak valid.
- **Hak akses:** Pengguna biasa; berlaku untuk shell itu dan anaknya.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengira umask mengubah file yang sudah ada | Hanya memengaruhi file baru. |
| Mengharapkan file baru dapat dieksekusi dengan `umask 000` | Program biasanya meminta `666`; `x` harus ditambah dengan `chmod`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Layanan membuat file dengan mode tak terduga | Layanan systemd memakai `UMask=` pada unit, bukan umask shell Anda. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Nilai longgar seperti `000` membuat setiap file baru dapat diubah siapa saja.
- **Relevansi keamanan:** Pakai `027` atau `077` untuk akun yang menangani data sensitif. Di skrip yang menulis rahasia, setel umask sebelum membuat file.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | — |
| Windows (PowerShell) | — |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Hitung mode file dan direktori baru untuk umask `027`, lalu buktikan.

<details><summary>Buka pembahasan latihan</summary>

File `666 & ~027 = 640`, direktori `777 & ~027 = 750`. Bukti: `(umask 027; touch f; mkdir d; stat -c '%a %n' f d)`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-umask
type: single
level: fundamental
question: "Dengan umask `037`, mode file baru dari `touch` adalah?"
options:
  - text: "`629`"
    why: "Pengurangan desimal/oktal bukan cara kerjanya, dan `9` bukan digit oktal."
  - text: "`740`"
    why: "File biasa tidak diminta dengan `x`."
  - text: "`037`"
    why: "Itu nilai umask, bukan hasilnya."
  - text: "`640`"
    correct: true
    why: "`666` dengan bit `037` dimatikan: group kehilangan `w`,`x` dan lainnya kehilangan semuanya."
ref: "Halaman umask: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman umask, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Bash Manual: Bourne Shell Builtins](https://www.gnu.org/software/bash/manual/html_node/Bourne-Shell-Builtins.html)
- [umask(2) — Linux manual page](https://man7.org/linux/man-pages/man2/umask.2.html)
- Materi terkait: [modul](../../linux/permissions/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
