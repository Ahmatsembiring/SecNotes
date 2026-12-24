---
command: "blkid"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Storage"
description: "Menampilkan jenis filesystem, label, dan UUID perangkat blok."
synopsis: "blkid [OPSI] [PERANGKAT...]"
params: ["-s TAG", "-o value", "-L LABEL", "-U UUID", "-p"]
privilege: "Root untuk membaca perangkat blok; image milik sendiri cukup pengguna biasa"
verified: tested
equivalents:
  cmd: "vol"
  powershell: "Get-Volume ; Get-Partition"
spec:
  - { label: "blkid(8) — Linux manual page", url: "https://man7.org/linux/man-pages/man8/blkid.8.html" }
---

# blkid — Menampilkan jenis filesystem, label, dan UUID perangkat blok

Menampilkan jenis filesystem, label, dan UUID perangkat blok.

| Identitas | Keterangan |
|---|---|
| Nama command | `blkid` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Storage |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mengambil UUID untuk `/etc/fstab` dan memastikan jenis filesystem.

## Cara kerja internal

Membaca *superblock* perangkat dan mengenali tanda pengenalnya, lalu menyimpan hasil di `/run/blkid/blkid.tab`.

## Sintaks

```text
blkid [OPSI] [PERANGKAT...]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-s TAG` | Tampilkan tag tertentu, mis. `-s UUID`. |
| `-o value` | Hanya nilai. |
| `-L LABEL`, `-U UUID` | Cari perangkat menurut label/UUID. |
| `-p` | Pemeriksaan langsung tanpa cache. |

**Argument:** perangkat atau file image.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ truncate -s 16M disk.img; mkfs.ext4 -q -L LATIHAN -U 11111111-2222-3333-4444-555555555555 disk.img; /usr/sbin/blkid disk.img
disk.img: LABEL="LATIHAN" UUID="11111111-2222-3333-4444-555555555555" BLOCK_SIZE="4096" TYPE="ext4"
```

Bekerja pada file image, sehingga tidak perlu menyentuh disk sungguhan. UUID ditetapkan sendiri untuk contoh.

## Membaca output

| Bagian output | Arti |
|---|---|
| `UUID` | Pengenal unik filesystem |
| `TYPE` | `ext4`, `xfs`, `btrfs`, `swap`, `crypto_LUKS`, `LVM2_member` |
| `LABEL` | Nama yang diberikan pengguna |

## Exit code dan hak akses

- **Exit code:** `0` ditemukan; `2` tidak dikenal atau tidak ada.
- **Hak akses:** Root untuk membaca perangkat blok; image milik sendiri cukup pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Tidak ada output lalu mengira perangkat kosong | Mungkin kurang hak akses; ulangi dengan `sudo`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Dua disk ber-UUID sama | Hasil kloning; ubah dengan `tune2fs -U random`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** `TYPE="crypto_LUKS"` membuktikan volume terenkripsi.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `vol` |
| Windows (PowerShell) | `Get-Volume`, `Get-Partition` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Ambil hanya UUID dari `disk.img`.

<details><summary>Buka pembahasan latihan</summary>

`blkid -s UUID -o value disk.img`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-blkid
type: single
level: fundamental
question: "Mengapa `/etc/fstab` lebih baik memakai UUID daripada `/dev/sdb1`?"
options:
  - text: "`/dev/sdb1` tidak didukung"
    why: "Didukung, hanya kurang stabil."
  - text: "UUID mengenkripsi disk"
    why: "UUID hanyalah pengenal."
  - text: "Nama perangkat dapat berubah, UUID melekat pada filesystem"
    correct: true
    why: "Menambah disk dapat menggeser urutan nama."
  - text: "UUID lebih cepat di-mount"
    why: "Tidak ada perbedaan berarti."
ref: "Halaman blkid: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman blkid, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [blkid(8) — Linux manual page](https://man7.org/linux/man-pages/man8/blkid.8.html)
- Materi terkait: [modul](../../linux/storage/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
