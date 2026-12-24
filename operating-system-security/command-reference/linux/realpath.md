---
command: "realpath"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Navigasi & file"
description: "Mengubah path menjadi path absolut kanonis tanpa symbolic link, `.`, atau `..`."
synopsis: "realpath [OPSI]... FILE..."
params: ["-e", "--canonicalize-existing", "-m", "--canonicalize-missing", "-s", "--no-symlinks", "--relative-to=DIR"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "for %I in (nama) do @echo %~fI"
  powershell: "Resolve-Path ; Convert-Path"
spec:
  - { label: "realpath(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/realpath.1.html" }
  - { label: "GNU Coreutils: realpath", url: "https://www.gnu.org/software/coreutils/manual/html_node/realpath-invocation.html" }
---

# realpath — Mengubah path menjadi path absolut kanonis tanpa symbolic link, 

Mengubah path menjadi path absolut kanonis tanpa symbolic link, `.`, atau `..`.

| Identitas | Keterangan |
|---|---|
| Nama command | `realpath` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Navigasi & file |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memberi jawaban tunggal atas "file ini sebenarnya di mana?". Penting di skrip dan saat memeriksa apakah sebuah path keluar dari direktori yang diizinkan.

## Cara kerja internal

Path ditelusuri komponen demi komponen; setiap symbolic link diganti dengan targetnya sampai tidak ada link tersisa. Secara bawaan semua komponen kecuali yang terakhir harus ada.

## Sintaks

```text
realpath [OPSI]... FILE...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-e`, `--canonicalize-existing` | Semua komponen harus ada. |
| `-m`, `--canonicalize-missing` | Tidak ada komponen yang wajib ada. |
| `-s`, `--no-symlinks` | Rapikan `.` dan `..` tanpa mengikuti symbolic link. |
| `--relative-to=DIR` | Cetak path relatif terhadap `DIR`. |

**Argument:** satu atau beberapa path.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ realpath proyek/../log/./akses.log
/home/siswa/latihan/log/akses.log
```

`..` dan `.` dirapikan menjadi satu path absolut.

### Penggunaan lanjutan yang aman

```console
$ ln -s ../log/akses.log proyek/log-terkini; realpath proyek/log-terkini
/home/siswa/latihan/log/akses.log
```

Symbolic link diselesaikan ke file aslinya.

```console
$ realpath --relative-to=proyek/src log/akses.log
../../log/akses.log
```

Berguna saat membuat link relatif.

```console
$ realpath -e tidak/ada
realpath: tidak/ada: No such file or directory
```

`-e` mensyaratkan seluruh komponen ada. (Exit status: `1`.)

## Membaca output

Satu path absolut per argument. Tidak ada `..`, `.`, atau symbolic link yang tersisa (kecuali memakai `-s`).

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila path tidak dapat diselesaikan.
- **Hak akses:** Pengguna biasa. Butuh `x` pada setiap direktori yang dilalui.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengira `realpath` membuktikan file ada | Komponen terakhir boleh tidak ada; gunakan `-e`. |
| Membandingkan path sebagai teks mentah | `a/../b` dan `b` sama secara lokasi tetapi berbeda sebagai teks; kanoniskan dulu. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Too many levels of symbolic links` | Ada link yang saling menunjuk. Telusuri dengan `namei -l path`. |
| `No such file or directory` | Direktori antara tidak ada; coba `-m` untuk melihat hasil teoretisnya. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Pemeriksaan "path harus berada di dalam `/srv/unggahan`" wajib dilakukan setelah kanonisasi. Memeriksa teks mentah membuka celah path traversal lewat `../`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `for %I in (nama) do @echo %~fI` |
| Windows (PowerShell) | `Resolve-Path`, `Convert-Path` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tentukan apakah `/usr/bin/awk` adalah link, dan temukan program sebenarnya.

<details><summary>Buka pembahasan latihan</summary>

`realpath /usr/bin/awk`. Di container laboratorium hasilnya `/usr/bin/mawk`, artinya `awk` di sana adalah mawk, bukan GNU awk.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-realpath
type: single
level: fundamental
question: "Skrip menerima nama file dan harus menolak akses di luar `/srv/data`. Langkah yang benar?"
options:
  - text: "Tolak bila nama mengandung kata `etc`"
    why: "Daftar kata mudah dilewati dan memblokir nama sah."
  - text: "Periksa awalan path sebelum kanonisasi"
    why: "`/srv/data/../../etc` lolos dari pemeriksaan itu."
  - text: "Cukup pakai `basename`"
    why: "Menghilangkan sub-direktori yang sah dan tidak menangani symbolic link."
  - text: "Kanoniskan dengan `realpath`, lalu periksa awalan `/srv/data/`"
    correct: true
    why: "Setelah kanonisasi tidak ada `..` atau link yang dapat menipu pemeriksaan."
ref: "Halaman realpath: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman realpath, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [realpath(1) — Linux manual page](https://man7.org/linux/man-pages/man1/realpath.1.html)
- [GNU Coreutils: realpath](https://www.gnu.org/software/coreutils/manual/html_node/realpath-invocation.html)
- Materi terkait: [modul](../../linux/essential-commands/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
