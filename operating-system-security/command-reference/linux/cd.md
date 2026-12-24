---
command: "cd"
os: linux
shells: ["bash", "zsh", "sh (builtin)"]
category: "Navigasi & file"
description: "Memindahkan direktori kerja shell ke lokasi lain."
synopsis: "cd [-L | -P] [DIREKTORI]"
params: ["-L", "-P"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "cd /d"
  powershell: "Set-Location"
spec:
  - { label: "Bash Manual: Bourne Shell Builtins", url: "https://www.gnu.org/software/bash/manual/html_node/Bourne-Shell-Builtins.html" }
  - { label: "chdir(2) — Linux manual page", url: "https://man7.org/linux/man-pages/man2/chdir.2.html" }
---

# cd — Memindahkan direktori kerja shell ke lokasi lain

Memindahkan direktori kerja shell ke lokasi lain.

| Identitas | Keterangan |
|---|---|
| Nama command | `cd` |
| Sistem operasi | Linux |
| Shell | bash, zsh, sh (builtin) |
| Kategori | Navigasi & file |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

`cd` (*change directory*) mengubah titik acuan untuk semua path relatif. Setelah berpindah, command berikutnya di shell yang sama bekerja dari lokasi baru.

## Cara kerja internal

`cd` harus berupa *builtin*. Direktori kerja adalah atribut milik setiap proses dan hanya dapat diubah oleh proses itu sendiri lewat system call `chdir`. Bila `cd` berupa program terpisah, yang berpindah hanyalah proses anak lalu proses itu selesai; shell Anda tidak bergerak. Karena alasan yang sama, `cd` di dalam skrip tidak memindahkan terminal yang memanggilnya. Bash lalu memperbarui `PWD` dan menyimpan lokasi lama di `OLDPWD`.

## Sintaks

```text
cd [-L | -P] [DIREKTORI]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-L` | Ikuti symbolic link secara logis (bawaan). |
| `-P` | Pakai struktur direktori fisik. |

**Argument:** `DIREKTORI` boleh absolut atau relatif. Bentuk khusus: kosong = home, `~` = home, `..` = induk, `-` = lokasi sebelumnya.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ cd proyek/src; pwd
/home/siswa/latihan/proyek/src
```

Path relatif: dihitung dari `~/latihan`.

```console
$ cd ../..; pwd
/home/siswa/latihan
```

Dua kali `..` naik dua tingkat.

### Penggunaan lanjutan yang aman

```console
$ cd /var/log; cd -
/home/siswa/latihan
```

`cd -` kembali ke lokasi sebelumnya dan mencetak path tujuannya.

```console
$ (cd /etc && pwd); pwd
/etc
/home/siswa/latihan
```

Tanda kurung menjalankan subshell. Perpindahan hanya terjadi di sana, jadi posisi Anda tetap.

## Membaca output

`cd` yang berhasil tidak mencetak apa pun, kecuali bentuk `cd -` atau saat variabel `CDPATH` dipakai. "Diam berarti sukses" adalah konvensi umum di Unix.

## Exit code dan hak akses

- **Exit code:** `0` bila berpindah; bukan nol bila gagal. Di skrip selalu tulis `cd "$dir" || exit 1`.
- **Hak akses:** Pengguna biasa. Butuh izin eksekusi (`x`) pada direktori tujuan dan seluruh induknya.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `cd` ke path berspasi tanpa kutip | Shell memecahnya menjadi beberapa argument. Tulis `cd "Nama Folder"`. |
| Tidak memeriksa kegagalan `cd` di skrip | Command berikutnya berjalan di lokasi yang salah; berbahaya bila berikutnya `rm`. Gunakan `cd dir \|\| exit 1`. |
| Menjalankan `sudo cd /root` | `cd` bukan program sehingga tidak ada gunanya dijalankan lewat `sudo`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `No such file or directory` | Periksa ejaan dan huruf besar/kecil, lalu `ls` direktori induknya. |
| `Permission denied` | Cek `x` pada direktori: `ls -ld dir`. |
| `Not a directory` | Argument adalah file. Pastikan dengan `file nama` atau `ls -ld nama`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak mengubah data, tetapi salah posisi dapat membuat command berikutnya merusak data yang keliru.
- **Relevansi keamanan:** Izin `x` pada direktori adalah pengendali akses: tanpa `x`, isi tidak dapat dijangkau walaupun permission filenya longgar.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `cd /d` |
| Windows (PowerShell) | `Set-Location` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tanpa mengetik path absolut, pindah dari `~/latihan/proyek/src` ke `~/latihan/log`, lalu kembali dengan command paling pendek.

<details><summary>Buka pembahasan latihan</summary>

`cd ../../log`, lalu `cd -`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-cd
type: single
level: fundamental
question: "Mengapa `cd` tidak dapat dibuat sebagai program eksternal biasa?"
options:
  - text: "Karena `cd` hanya ada di Bash"
    why: "Semua shell POSIX memilikinya."
  - text: "Program eksternal berjalan di proses anak dan tidak dapat mengubah direktori kerja shell induk"
    correct: true
    why: "Direktori kerja adalah atribut per proses; hanya proses itu sendiri yang dapat mengubahnya."
  - text: "Karena `cd` memerlukan hak root"
    why: "`cd` tidak memerlukan hak khusus."
  - text: "Karena kernel tidak menyediakan system call untuk berpindah direktori"
    why: "Kernel menyediakan `chdir`."
ref: "Halaman cd: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman cd, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Bash Manual: Bourne Shell Builtins](https://www.gnu.org/software/bash/manual/html_node/Bourne-Shell-Builtins.html)
- [chdir(2) — Linux manual page](https://man7.org/linux/man-pages/man2/chdir.2.html)
- Materi terkait: [modul](../../linux/essential-commands/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
