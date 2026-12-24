---
command: "setfacl"
os: linux
shells: ["bash", "zsh", "sh"]
category: "User & permission"
description: "Menetapkan Access Control List untuk izin per pengguna dan per group."
synopsis: "setfacl [OPSI] {-m|-x} ENTRI FILE..."
params: ["-m", "-x", "-b", "-d", "-R", "--restore=FILE", "--test"]
privilege: "Pemilik file atau root"
verified: tested
equivalents:
  cmd: "icacls /grant"
  powershell: "Set-Acl"
spec:
  - { label: "setfacl(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/setfacl.1.html" }
  - { label: "acl(5) — Linux manual page", url: "https://man7.org/linux/man-pages/man5/acl.5.html" }
---

# setfacl — Menetapkan Access Control List untuk izin per pengguna dan per group

Menetapkan Access Control List untuk izin per pengguna dan per group.

| Identitas | Keterangan |
|---|---|
| Nama command | `setfacl` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | User & permission |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memberi akses kepada satu orang atau group tambahan tanpa mengubah pemilik dan tanpa membuka ke semua orang.

## Cara kerja internal

`setfacl` menulis entri ke extended attribute dan menghitung ulang `mask` agar mencakup entri baru. Setelah ada ACL, tiga bit group yang tampil di `ls -l` adalah nilai mask, bukan izin group pemilik. Karena itu `chmod g-w` ikut membatasi semua entri bernama.

## Sintaks

```text
setfacl [OPSI] {-m|-x} ENTRI FILE...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-m` | Tambah atau ubah entri: `u:nama:rwx`, `g:nama:rx`. |
| `-x` | Hapus entri. |
| `-b` | Hapus semua ACL tambahan. |
| `-d` | Terapkan pada ACL default direktori (diwarisi file baru). |
| `-R` | Rekursif. |
| `--restore=FILE` | Pulihkan dari hasil `getfacl -R`. |
| `--test` | Simulasikan tanpa mengubah. |

**Argument:** entri lalu file.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ setfacl -m u:citra:r proyek/src/config.ini; getfacl -c proyek/src/config.ini
user::rw-
user:citra:r--
group::r--
mask::r--
other::r--
```

`citra` mendapat akses baca tanpa menjadi anggota group.

```console
$ setfacl -x u:citra proyek/src/config.ini; getfacl -c proyek/src/config.ini
user::rw-
group::r--
mask::r--
other::r--
```

Entri dihapus; `mask` tetap ada sampai `-b` dijalankan.

### Penggunaan lanjutan yang aman

```console
$ mkdir berbagi; setfacl -m g:proyek:rwx -m d:g:proyek:rwx berbagi; touch berbagi/baru; getfacl -c berbagi/baru
user::rw-
group::r-x	#effective:r--
group:proyek:rwx	#effective:rw-
mask::rw-
other::r--
```

ACL default diwarisi file baru. Perhatikan `#effective`: file dibuat dengan mode 666 sehingga mask menghilangkan `x`.

```console
$ setfacl --test -b berbagi
berbagi: u::rwx,g::r-x,o::r-x,
```

Melihat akibat penghapusan sebelum benar-benar dilakukan.

## Membaca output

Diam bila berhasil. `--test` mencetak ACL yang akan terbentuk; `*` berarti tidak berubah.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; bukan nol bila gagal.
- **Hak akses:** Pemilik file atau root.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menjalankan `chmod` setelah `setfacl` | Bit group kini mengatur mask dan dapat membatasi semua entri. |
| Lupa ACL default | File baru tidak mendapat izin yang sama. Tambahkan `d:`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Operation not supported` | Filesystem tidak mendukung ACL (mis. FAT) atau dipasang dengan `noacl`. |
| `Invalid argument` | Pengguna atau group tidak dikenal; periksa `getent`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Memperluas akses secara tidak kasatmata. Catat setiap ACL dan alasannya.
- **Relevansi keamanan:** Lebih baik daripada `chmod 666`, tetapi group tetap lebih mudah dikelola untuk kebutuhan permanen.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `icacls /grant` |
| Windows (PowerShell) | `Set-Acl` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Beri `budi` akses baca ke seluruh `proyek/`, termasuk file yang dibuat nanti.

<details><summary>Buka pembahasan latihan</summary>

`setfacl -R -m u:budi:rX proyek` untuk yang sudah ada, lalu `find proyek -type d -exec setfacl -m d:u:budi:rX {} +` untuk file baru. `X` hanya memberi `x` pada direktori.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-setfacl
type: single
level: fundamental
question: "Setelah `setfacl -m u:citra:rw f`, seseorang menjalankan `chmod g-w f`. Akibatnya bagi `citra`?"
options:
  - text: "Entri `citra` terhapus"
    why: "Entri tetap ada, hanya dibatasi."
  - text: "`citra` menjadi pemilik"
    why: "ACL tidak mengubah kepemilikan."
  - text: "Izin efektifnya menjadi `r--` karena mask berubah"
    correct: true
    why: "Pada file ber-ACL, bit group `chmod` mengubah mask yang membatasi semua entri bernama."
  - text: "Tidak ada pengaruh"
    why: "Mask berlaku pada entri `user:citra`."
ref: "Halaman setfacl: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman setfacl, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [setfacl(1) — Linux manual page](https://man7.org/linux/man-pages/man1/setfacl.1.html)
- [acl(5) — Linux manual page](https://man7.org/linux/man-pages/man5/acl.5.html)
- Materi terkait: [modul](../../linux/permissions/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
