---
command: "umount"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Storage"
description: "Melepas filesystem yang terpasang."
synopsis: "umount [OPSI] {DIREKTORI | PERANGKAT}"
params: ["-l", "-f", "-R"]
privilege: "Root, kecuali mount `user`"
verified: tested
equivalents:
  cmd: "mountvol /p"
  powershell: "Dismount-DiskImage"
spec:
  - { label: "umount(8) — Linux manual page", url: "https://man7.org/linux/man-pages/man8/umount.8.html" }
---

# umount — Melepas filesystem yang terpasang

Melepas filesystem yang terpasang.

| Identitas | Keterangan |
|---|---|
| Nama command | `umount` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Storage |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memastikan semua data tertulis sebelum disk dicabut atau diperiksa.

## Cara kerja internal

Kernel menulis semua data tertunda, lalu melepas filesystem bila tidak ada yang memakainya. Bila ada file terbuka atau proses yang berada di dalamnya, kernel menolak dengan `target is busy`.

## Sintaks

```text
umount [OPSI] {DIREKTORI | PERANGKAT}
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-l` | *Lazy*: lepas dari pohon sekarang, bersihkan nanti. |
| `-f` | Paksa, terutama untuk NFS yang tidak terjangkau. |
| `-R` | Rekursif. |

**Argument:** mount point atau perangkat.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ truncate -s 16M /tmp/u.img; mkfs.ext4 -q -F /tmp/u.img; sudo mkdir -p /mnt/coba; sudo mount -o loop /tmp/u.img /mnt/coba; (cd /mnt/coba; sudo umount /mnt/coba); sudo umount /mnt/coba; echo "exit=$?"; rm /tmp/u.img
umount: /mnt/coba: target is busy.
exit=0
```

Percobaan pertama gagal karena shell berada di dalam mount point.

## Membaca output

Diam bila berhasil; `target is busy` bila masih dipakai.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `32` gagal.
- **Hak akses:** Root, kecuali mount `user`.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengetik `unmount` | Nama command-nya `umount`. |
| Mencabut disk USB tanpa `umount` | Data tertunda hilang dan filesystem dapat rusak. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `target is busy` | Cari pemakainya: `sudo fuser -vm /mnt/coba` atau `lsof +f -- /mnt/coba`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** `-l` menyembunyikan masalah: proses masih menulis walau mount tampak hilang. Jangan dipakai sebelum mencabut perangkat.
- **Relevansi keamanan:** Lepaskan media cadangan setelah backup agar tidak ikut terenkripsi ransomware.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `mountvol /p` |
| Windows (PowerShell) | `Dismount-DiskImage` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Apa langkah pertama saat muncul `target is busy`?

<details><summary>Buka pembahasan latihan</summary>

Pastikan shell Anda sendiri tidak berada di dalam mount point (`cd /`), lalu cari proses lain dengan `sudo fuser -vm MOUNTPOINT`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-umount
type: single
level: fundamental
question: "Mengapa `umount -l` bukan solusi yang baik sebelum mencabut disk?"
options:
  - text: "Proses mungkin masih menulis ke disk"
    correct: true
    why: "Mount hilang dari pohon, tetapi filesystem masih aktif."
  - text: "Karena menghapus data"
    why: "Tidak menghapus data."
  - text: "Karena hanya untuk NFS"
    why: "Berlaku untuk semua, `-f` yang terutama untuk NFS."
  - text: "Karena memerlukan reboot"
    why: "Tidak."
ref: "Halaman umount: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman umount, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [umount(8) — Linux manual page](https://man7.org/linux/man-pages/man8/umount.8.html)
- Materi terkait: [modul](../../linux/storage/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
