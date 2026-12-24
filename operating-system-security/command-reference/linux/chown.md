---
command: "chown"
os: linux
shells: ["bash", "zsh", "sh"]
category: "User & permission"
description: "Mengubah pemilik dan group sebuah file."
synopsis: "chown [OPSI]... [PEMILIK][:[GROUP]] FILE..."
params: ["-R", "-h", "-v", "--from=LAMA", "--reference=FILE"]
privilege: "Root (`sudo`)"
verified: tested
equivalents:
  cmd: "takeown ; icacls /setowner"
  powershell: "Set-Acl"
spec:
  - { label: "chown(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/chown.1.html" }
  - { label: "GNU Coreutils: chown", url: "https://www.gnu.org/software/coreutils/manual/html_node/chown-invocation.html" }
  - { label: "chown(2) — Linux manual page", url: "https://man7.org/linux/man-pages/man2/chown.2.html" }
---

# chown — Mengubah pemilik dan group sebuah file

Mengubah pemilik dan group sebuah file.

| Identitas | Keterangan |
|---|---|
| Nama command | `chown` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | User & permission |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menyerahkan file kepada akun yang semestinya, misalnya akun layanan aplikasi.

## Cara kerja internal

`fchownat` menulis UID dan GID ke inode. Hanya proses dengan kapabilitas `CAP_CHOWN` (biasanya root) yang boleh mengganti pemilik; bila tidak, pengguna dapat membebankan kuota ke orang lain atau menyamarkan file. Pada file program, kernel menghapus bit SUID/SGID saat pemilik berubah.

## Sintaks

```text
chown [OPSI]... [PEMILIK][:[GROUP]] FILE...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-R` | Rekursif. |
| `-h` | Ubah symbolic link itu sendiri, bukan targetnya. |
| `-v` | Laporkan setiap file. |
| `--from=LAMA` | Ubah hanya bila pemilik sekarang cocok. |
| `--reference=FILE` | Tiru pemilik file lain. |

**Argument:** `pemilik`, `pemilik:group`, atau `:group`; lalu file.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ chown budi catatan.txt
chown: changing ownership of 'catatan.txt': Operation not permitted
```

Pengguna biasa tidak boleh memberikan file kepada orang lain. (Exit status: `1`.)

```console
$ sudo chown -v budi:proyek catatan.txt; ls -l catatan.txt
changed ownership of 'catatan.txt' from siswa:siswa to budi:proyek
-rw-r--r-- 1 budi proyek 260 Dec 20 08:00 catatan.txt
```

Dengan `sudo`, pemilik dan group berubah sekaligus.

### Penggunaan lanjutan yang aman

```console
$ sudo chown -v --from=budi siswa catatan.txt arsip/laporan-2026-11.txt
changed ownership of 'catatan.txt' from budi to siswa
ownership of 'arsip/laporan-2026-11.txt' retained as siswa
```

`--from` mencegah perubahan pada file yang pemiliknya tidak sesuai dugaan.

## Membaca output

Dengan `-v`: `changed ownership of 'x' from A:B to C:D`, atau `ownership ... retained` bila tidak berubah.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` gagal.
- **Hak akses:** Root (`sudo`). Pemilik hanya boleh mengganti group ke group yang diikutinya.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `sudo chown -R user /` atau `/usr` | Merusak `sudo` dan layanan. Batasi pada direktori aplikasi. |
| Menjadikan akun web pemilik seluruh kode | Aplikasi yang disusupi dapat mengubah kodenya sendiri. Beri kepemilikan hanya pada direktori unggahan dan cache. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Operation not permitted` walau memakai `sudo` | Filesystem mungkin tidak mendukung pemilik Unix (FAT, sebagian mount jaringan) atau file *immutable* (`lsattr`). |
| Pemilik tampil sebagai angka | UID tidak dikenal di sistem ini; umum pada volume container. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Rekursif pada path yang salah sulit dipulihkan. Rekam dulu dengan `getfacl -R`.
- **Relevansi keamanan:** Pisahkan akun pemilik kode dan akun yang menjalankan layanan agar celah di aplikasi tidak langsung menjadi perubahan kode.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `takeown`, `icacls /setowner` |
| Windows (PowerShell) | `Set-Acl` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Ubah hanya group semua file `proyek/` menjadi `proyek` tanpa `sudo`. Mengapa diizinkan?

<details><summary>Buka pembahasan latihan</summary>

`chown -R :proyek proyek` atau `chgrp -R proyek proyek`. Diizinkan karena `siswa` adalah pemilik file dan anggota group `proyek`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-chown
type: single
level: fundamental
question: "Mengapa Linux melarang pengguna biasa memberikan file kepada pengguna lain?"
options:
  - text: "Karena permission file akan hilang"
    why: "Permission dasar tetap; hanya SUID/SGID yang dapat dihapus."
  - text: "Untuk mencegah penyalahgunaan kuota dan pemalsuan asal file"
    correct: true
    why: "File yang \"diberikan\" akan dihitung dan dianggap milik korban."
  - text: "Karena UID tidak dapat diubah setelah file dibuat"
    why: "Root dapat mengubahnya."
  - text: "Karena group harus sama"
    why: "Group tidak menentukan aturan ini."
ref: "Halaman chown: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman chown, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [chown(1) — Linux manual page](https://man7.org/linux/man-pages/man1/chown.1.html)
- [GNU Coreutils: chown](https://www.gnu.org/software/coreutils/manual/html_node/chown-invocation.html)
- [chown(2) — Linux manual page](https://man7.org/linux/man-pages/man2/chown.2.html)
- Materi terkait: [modul](../../linux/permissions/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
