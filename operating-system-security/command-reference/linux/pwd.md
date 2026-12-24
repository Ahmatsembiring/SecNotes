---
command: "pwd"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Navigasi & file"
description: "Menampilkan path absolut direktori kerja saat ini."
synopsis: "pwd [-L | -P]"
params: ["-L", "-P"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "cd"
  powershell: "Get-Location"
spec:
  - { label: "pwd(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/pwd.1.html" }
  - { label: "GNU Coreutils: pwd", url: "https://www.gnu.org/software/coreutils/manual/html_node/pwd-invocation.html" }
---

# pwd — Menampilkan path absolut direktori kerja saat ini

Menampilkan path absolut direktori kerja saat ini.

| Identitas | Keterangan |
|---|---|
| Nama command | `pwd` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Navigasi & file |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

`pwd` (*print working directory*) menjawab pertanyaan "saya sedang berada di mana?". Hampir semua command menafsirkan path relatif terhadap direktori kerja, jadi memastikan posisi adalah langkah pertama sebelum menyalin, memindahkan, atau menghapus apa pun.

## Cara kerja internal

Kernel menyimpan direktori kerja untuk setiap proses. Bash menyediakan `pwd` sebagai *builtin* yang membaca variabel `PWD`, yaitu jalur logis yang Anda lalui, termasuk symbolic link. Dengan `-P`, jalur fisik dihitung ulang tanpa symbolic link. Ada juga program terpisah `/usr/bin/pwd` dari GNU coreutils yang bawaannya berperilaku seperti `-P`.

## Sintaks

```text
pwd [-L | -P]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-L` | Tampilkan jalur logis (mempertahankan symbolic link). Bawaan pada builtin Bash. |
| `-P` | Tampilkan jalur fisik setelah semua symbolic link diselesaikan. |

**Argument:** tidak menerima argument path.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ pwd
/home/siswa/latihan
```

Satu baris path absolut, selalu diawali `/`.

### Penggunaan lanjutan yang aman

```console
$ ln -sfn ~/latihan/log /tmp/pintasan-log; cd /tmp/pintasan-log; pwd -L; pwd -P
/tmp/pintasan-log
/home/siswa/latihan/log
```

Baris pertama adalah jalur yang Anda lalui (`/tmp/pintasan-log`), baris kedua lokasi sebenarnya di disk.

## Membaca output

| Bagian output | Arti |
|---|---|
| `/` di awal | Path dimulai dari root filesystem, artinya path absolut |
| Setiap nama di antara `/` | Satu tingkat direktori |
| Nama terakhir | Direktori tempat Anda berada |

## Exit code dan hak akses

- **Exit code:** `0` bila berhasil; bukan nol bila direktori kerja tidak dapat dibaca atau opsi salah.
- **Hak akses:** Pengguna biasa. Tidak memerlukan hak khusus.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengira `pwd` selalu menunjukkan lokasi fisik | Bila masuk lewat symbolic link, builtin menampilkan jalur logis. Gunakan `pwd -P` sebelum operasi penting. |
| Menulis `PWD` untuk memanggil command | Linux membedakan huruf besar dan kecil; command ini harus huruf kecil. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `pwd` menampilkan path yang sudah tidak ada | Direktori dihapus oleh proses lain. Jalankan `cd ~` lalu masuk kembali ke path yang benar. |
| Hasil di skrip berbeda dengan terminal | Skrip memakai direktori kerja pemanggilnya. Tetapkan lokasi dengan `cd -- "$(dirname "$0")"`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada; hanya membaca.
- **Relevansi keamanan:** Memastikan posisi mencegah penghapusan di lokasi yang salah. Jalur logis juga dapat menyamarkan lokasi nyata sebuah data; pemeriksa konfigurasi sebaiknya mencatat jalur fisik.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `cd` |
| Windows (PowerShell) | `Get-Location` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Masuk ke `~/latihan/proyek/src`, tampilkan posisinya, naik dua tingkat dengan satu command, lalu buktikan bahwa Anda berada di `~/latihan`.

<details><summary>Buka pembahasan latihan</summary>

Jalankan `cd ~/latihan/proyek/src && pwd`, lalu `cd ../.. && pwd`. Setiap `..` berarti satu tingkat ke atas, sehingga `src` → `proyek` → `latihan`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-pwd
type: single
level: fundamental
question: "Anda masuk ke `/tmp/pintasan`, sebuah symbolic link ke `/srv/data`. Command mana yang pasti menampilkan `/srv/data`?"
options:
  - text: "`echo $HOME`"
    why: "Itu direktori home, bukan direktori kerja."
  - text: "`pwd -P`"
    correct: true
    why: "`-P` menyelesaikan symbolic link sehingga lokasi fisik yang tampil."
  - text: "`pwd -L`"
    why: "`-L` mempertahankan jalur logis, jadi yang tampil `/tmp/pintasan`."
  - text: "`pwd` pada Bash"
    why: "Builtin Bash bawaannya sama dengan `-L`."
ref: "Halaman pwd: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman pwd, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [pwd(1) — Linux manual page](https://man7.org/linux/man-pages/man1/pwd.1.html)
- [GNU Coreutils: pwd](https://www.gnu.org/software/coreutils/manual/html_node/pwd-invocation.html)
- Materi terkait: [modul](../../linux/essential-commands/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
