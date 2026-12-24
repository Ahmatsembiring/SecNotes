---
command: "lsblk"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Storage"
description: "Menampilkan disk, partisi, dan volume sebagai pohon."
synopsis: "lsblk [OPSI] [PERANGKAT...]"
params: ["-f", "-o KOLOM", "-p", "-b", "-d", "-J"]
privilege: "Pengguna biasa"
verified: docs
equivalents:
  cmd: "diskpart (list disk)"
  powershell: "Get-Disk ; Get-Volume"
spec:
  - { label: "lsblk(8) — Linux manual page", url: "https://man7.org/linux/man-pages/man8/lsblk.8.html" }
---

# lsblk — Menampilkan disk, partisi, dan volume sebagai pohon

Menampilkan disk, partisi, dan volume sebagai pohon.

| Identitas | Keterangan |
|---|---|
| Nama command | `lsblk` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Storage |
| Status contoh | Diverifikasi dari dokumentasi (belum diuji) |

## Definisi dan fungsi utama

Peta penyimpanan: perangkat apa yang ada dan di mana dipasang. Selalu dijalankan sebelum memformat.

## Cara kerja internal

Membaca `/sys/block` dan basis data udev. Ukuran yang tampil adalah ukuran perangkat, bukan pemakaian file.

## Sintaks

```text
lsblk [OPSI] [PERANGKAT...]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-f` | Filesystem, label, UUID, dan ruang tersisa. |
| `-o KOLOM` | Pilih kolom, mis. `NAME,SIZE,TYPE,MOUNTPOINTS,MODEL`. |
| `-p` | Path lengkap. |
| `-b` | Ukuran dalam byte. |
| `-d` | Hanya disk utama. |
| `-J` | JSON. |

**Argument:** perangkat; tanpa argument semua.

## Contoh penggunaan dan output

> **Catatan:** **Simulasi** — output berikut disusun berdasarkan format pada dokumentasi resmi, bukan hasil rekaman. Pakai untuk belajar membaca struktur, bukan sebagai nilai acuan.

### Penggunaan dasar

```console
$ lsblk
NAME                      MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS
sda                         8:0    0   40G  0 disk
├─sda1                      8:1    0    1M  0 part
├─sda2                      8:2    0    2G  0 part /boot
└─sda3                      8:3    0   38G  0 part
  └─ubuntu--vg-ubuntu--lv 252:0    0   19G  0 lvm  /
sdb                         8:16   0   10G  0 disk
```

Tata letak khas VM Ubuntu Server. `sdb` belum memiliki partisi, filesystem, maupun mount.

## Membaca output

| Bagian output | Arti |
|---|---|
| `TYPE` | `disk`, `part`, `lvm`, `raid1`, `loop`, `crypt` |
| `RM` / `RO` | Removable / read-only |
| `MOUNTPOINTS` | Kosong berarti tidak terpasang (bukan berarti tidak berisi data) |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `32` tidak ada perangkat yang ditemukan; `64` sebagian ditemukan.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menganggap disk tanpa mount pasti kosong | Periksa `lsblk -f` atau `blkid`. |
| Menganggap nama `sda` tetap | Dapat berubah antar-boot; gunakan UUID di `/etc/fstab`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Ukuran disk VM sudah diperbesar tetapi filesystem tidak | Perbesar partisi (`growpart`), LV (`lvextend`), lalu filesystem (`resize2fs`/`xfs_growfs`). |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Menemukan media asing yang terpasang dan volume yang belum dienkripsi (`TYPE` tanpa `crypt`).

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `diskpart (list disk)` |
| Windows (PowerShell) | `Get-Disk`, `Get-Volume` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Pada contoh di atas, berapa ruang volume group yang belum dipakai?

<details><summary>Buka pembahasan latihan</summary>

Sekitar 19 GB: partisi `sda3` 38 GB sedangkan logical volume hanya 19 GB. Penginstal Ubuntu memang menyisakan ruang secara bawaan.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-lsblk
type: single
level: fundamental
question: "`sdb` tampil tanpa `MOUNTPOINTS`. Apa langkah aman sebelum memformatnya?"
options:
  - text: "Periksa `lsblk -f`/`blkid` untuk memastikan tidak ada filesystem dan data"
    correct: true
    why: "Tidak terpasang tidak berarti kosong."
  - text: "Langsung `mkfs.ext4 /dev/sdb`"
    why: "Berisiko menghapus data."
  - text: "Hapus `sda` lebih dulu"
    why: "Itu disk sistem."
  - text: "Reboot agar terpasang otomatis"
    why: "Pemasangan otomatis membutuhkan `/etc/fstab`."
ref: "Halaman lsblk: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman lsblk, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [lsblk(8) — Linux manual page](https://man7.org/linux/man-pages/man8/lsblk.8.html)
- Materi terkait: [modul](../../linux/storage/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
