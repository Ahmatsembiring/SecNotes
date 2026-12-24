---
description: "Apa yang sebenarnya disimpan disk, dan mengapa menghapus nama tidak selalu menghapus data."
moduleId: M02
---

# Inode, tautan, dan jenis filesystem

## Nama bukan file

Sebuah **inode** menyimpan semua metadata file: jenis, permission, pemilik, ukuran, waktu, dan letak blok data. Yang **tidak** disimpan inode adalah nama. Nama berada di direktori, yang isinya hanyalah pasangan *nama → nomor inode*.

```mermaid
flowchart LR
  N1["nama: a"] --> I["inode 100: rw-r--r--, root, 4 byte, tautan 2"]
  N2["nama: keras (hard link)"] --> I
  I --> D["blok data: isi"]
  N3["nama: lunak (symbolic link)"] --> I2["inode 101: berisi teks a"]
  I2 -.->|"mencari nama a"| N1
```

Buktinya, direkam di laboratorium:

```console
$ echo isi > a; ln a keras; ln -s a lunak; ls -li
100 -rw-r--r-- 2 root root 4 Dec 24 04:14 a
100 -rw-r--r-- 2 root root 4 Dec 24 04:14 keras
101 lrwxrwxrwx 1 root root 1 Dec 24 04:14 lunak -> a
$ rm a; cat keras; cat lunak
isi
cat: lunak: No such file or directory
```

`a` dan `keras` berbagi inode 100 dengan jumlah tautan 2. Setelah `a` dihapus, data tetap ada karena masih punya satu nama. `lunak` rusak karena hanya menyimpan teks nama.

| | Hard link | Symbolic link |
|---|---|---|
| Menunjuk ke | Inode yang sama | Sebuah path |
| Lintas filesystem | Tidak | Ya |
| Ke direktori | Tidak | Ya |
| Target dihapus | Data tetap ada | Tautan rusak |

## Kapan data benar-benar hilang

Kernel membebaskan blok ketika jumlah tautan **dan** jumlah proses yang membuka file sama-sama nol. Karena itu menghapus log 20 GB yang masih dibuka layanan tidak mengembalikan ruang disk. Cari dengan `sudo lsof +L1`, lalu mulai ulang atau minta layanan membuka ulang lognya.

## Tiga cap waktu

| Waktu | Berubah ketika | Opsi `ls` |
|---|---|---|
| mtime | Isi berubah | bawaan |
| ctime | Metadata atau isi berubah | `-c` |
| atime | Dibaca (dibatasi `relatime`) | `-u` |

mtime mudah diubah dengan `touch`; ctime tidak dapat diatur langsung dari user space. Selisih yang janggal antara keduanya berguna saat menyusun kronologi. Beberapa filesystem juga menyimpan waktu pembuatan (*Birth* pada [`stat`](../../command-reference/linux/stat.md)).

## Jenis filesystem

| Filesystem | Kekuatan | Batasan |
|---|---|---|
| ext4 | Stabil, didukung di mana saja; bawaan Debian/Ubuntu | Tanpa snapshot |
| XFS | File besar dan I/O paralel; bawaan RHEL | Dapat diperbesar, tidak dapat diperkecil |
| Btrfs | Snapshot, checksum, kompresi; bawaan Fedora Workstation | Perlu memahami pengelolaannya; RAID 5/6 belum dianjurkan |
| tmpfs | Di memori, sangat cepat | Hilang saat reboot |

## Relevansi keamanan

- Program yang menulis file di `/tmp` dengan nama yang mudah ditebak dapat diarahkan ke file lain melalui symbolic link. Gunakan `mktemp`. Kernel juga membatasi ini lewat `fs.protected_symlinks`.
- Salinan bukti harus mempertahankan metadata: gunakan `cp -a` dan catat hash.

## Coba jelaskan kembali

Rekan Anda menghapus file log besar, tetapi `df` tidak berubah. Jelaskan penyebabnya memakai istilah *inode*, *jumlah tautan*, dan *file terbuka*.

## Referensi

- [inode(7)](https://man7.org/linux/man-pages/man7/inode.7.html)
- [symlink(7)](https://man7.org/linux/man-pages/man7/symlink.7.html)
- [ext4 — kernel documentation](https://docs.kernel.org/filesystems/ext4/index.html)
