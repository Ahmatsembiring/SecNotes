---
command: "mount"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Storage"
description: "Memasang filesystem pada sebuah direktori."
synopsis: "mount [-t TIPE] [-o OPSI] PERANGKAT DIREKTORI"
params: ["-t TIPE", "-o ro", "-o loop", "-o nosuid,nodev,noexec", "-o remount,OPSI", "--bind", "-a"]
privilege: "Root, kecuali entri fstab dengan opsi `user`"
verified: tested
equivalents:
  cmd: "mountvol ; subst"
  powershell: "Mount-DiskImage ; Add-PartitionAccessPath"
spec:
  - { label: "mount(8) — Linux manual page", url: "https://man7.org/linux/man-pages/man8/mount.8.html" }
---

# mount — Memasang filesystem pada sebuah direktori

Memasang filesystem pada sebuah direktori.

| Identitas | Keterangan |
|---|---|
| Nama command | `mount` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Storage |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Membuat isi disk, image, atau share jaringan dapat diakses melalui pohon direktori.

## Cara kerja internal

Kernel mengaitkan superblock filesystem dengan mount point. Isi lama direktori itu tidak hilang, hanya tertutup sampai dilepas. `mount` tidak permanen; entri permanen ditulis di `/etc/fstab`.

## Sintaks

```text
mount [-t TIPE] [-o OPSI] PERANGKAT DIREKTORI
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-t TIPE` | Jenis filesystem; biasanya terdeteksi otomatis. |
| `-o ro` | Hanya baca. |
| `-o loop` | Pasang file image. |
| `-o nosuid,nodev,noexec` | Abaikan SUID, perangkat, dan larang eksekusi. |
| `-o remount,OPSI` | Ubah opsi tanpa melepas. |
| `--bind` | Tampilkan direktori di lokasi lain. |
| `-a` | Pasang semua entri `/etc/fstab`. |

**Argument:** sumber (perangkat, `UUID=...`, image) dan direktori tujuan.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ truncate -s 32M /tmp/l.img; mkfs.ext4 -q -F /tmp/l.img; sudo mkdir -p /mnt/coba; sudo mount -o loop,nosuid,nodev /tmp/l.img /mnt/coba; findmnt -o TARGET,FSTYPE,OPTIONS /mnt/coba; sudo umount /mnt/coba; rm /tmp/l.img
TARGET    FSTYPE OPTIONS
/mnt/coba ext4   rw,nosuid,nodev,relatime
```

Seluruh latihan memakai image, dari pembuatan sampai pembersihan.

## Membaca output

Diam bila berhasil. Tanpa argument menampilkan semua mount, tetapi `findmnt` lebih mudah dibaca.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` salah pakai atau hak kurang; `32` mount gagal; nilai lain dapat digabung.
- **Hak akses:** Root, kecuali entri fstab dengan opsi `user`.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memasang di direktori berisi | Isi lama tersembunyi dan tampak hilang. |
| Menyunting `/etc/fstab` lalu reboot tanpa uji | Jalankan `sudo findmnt --verify && sudo mount -a`; pakai `nofail` untuk disk non-esensial. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `wrong fs type, bad option, bad superblock` | Periksa `blkid` dan `dmesg | tail`. |
| `can't find in /etc/fstab` | Hanya satu argument diberikan dan tidak ada entri yang cocok. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Memasang filesystem yang rusak dalam mode tulis dapat memperburuk kerusakan; gunakan `-o ro`.
- **Relevansi keamanan:** Opsi `nosuid,nodev,noexec` membatasi penyalahgunaan media tak tepercaya. Untuk pemeriksaan bukti selalu gunakan salinan dan `ro`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `mountvol`, `subst` |
| Windows (PowerShell) | `Mount-DiskImage`, `Add-PartitionAccessPath` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tulis baris `/etc/fstab` untuk UUID `1111-2222` ext4 di `/data`, tidak menggagalkan boot bila disk hilang.

<details><summary>Buka pembahasan latihan</summary>

`UUID=1111-2222 /data ext4 defaults,nofail 0 2`. Kolom terakhir `2` memeriksa filesystem setelah root.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-mount
type: single
level: fundamental
question: "Setelah `mount /dev/sdb1 /data`, file lama di `/data` tidak terlihat. Mengapa?"
options:
  - text: "Permission berubah"
    why: "File tertutup, bukan ditolak."
  - text: "Tertutup oleh filesystem baru dan kembali terlihat setelah `umount`"
    correct: true
    why: "Mount tidak menghapus isi direktori."
  - text: "File terhapus permanen"
    why: "Tidak ada penghapusan."
  - text: "File dipindahkan ke `/dev/sdb1`"
    why: "Mount tidak menyalin data."
ref: "Halaman mount: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman mount, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [mount(8) — Linux manual page](https://man7.org/linux/man-pages/man8/mount.8.html)
- Materi terkait: [modul](../../linux/storage/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
