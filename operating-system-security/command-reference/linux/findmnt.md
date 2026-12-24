---
command: "findmnt"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Storage"
description: "Mencari dan menampilkan filesystem yang terpasang."
synopsis: "findmnt [OPSI] [PERANGKAT | MOUNTPOINT]"
params: ["-T PATH", "-t TIPE", "-o KOLOM", "--verify", "-D"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "mountvol"
  powershell: "Get-Volume ; Get-PSDrive"
spec:
  - { label: "findmnt(8) — Linux manual page", url: "https://man7.org/linux/man-pages/man8/findmnt.8.html" }
---

# findmnt — Mencari dan menampilkan filesystem yang terpasang

Mencari dan menampilkan filesystem yang terpasang.

| Identitas | Keterangan |
|---|---|
| Nama command | `findmnt` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Storage |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mengetahui filesystem apa yang menampung sebuah path beserta opsi mount-nya.

## Cara kerja internal

Membaca `/proc/self/mountinfo` dan menyajikannya sebagai pohon. Dengan `--verify`, memeriksa `/etc/fstab` sebelum reboot.

## Sintaks

```text
findmnt [OPSI] [PERANGKAT | MOUNTPOINT]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-T PATH` | Filesystem yang memuat path itu. |
| `-t TIPE` | Saring jenis. |
| `-o KOLOM` | Pilih kolom, mis. `TARGET,SOURCE,FSTYPE,OPTIONS`. |
| `--verify` | Validasi `/etc/fstab`. |
| `-D` | Tampilan mirip `df`. |

**Argument:** perangkat atau mount point.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ findmnt -T /srv/dataset -o TARGET,FSTYPE,OPTIONS | cut -c1-70
TARGET       FSTYPE OPTIONS
/srv/dataset 9p     ro,noatime,aname=drvfs;path=D:\;uid=0;gid=0;metada
```

Dataset laboratorium dipasang read-only (`ro`).

```console
$ findmnt --verify; echo "exit=$?"
Success, no errors or warnings detected
exit=0
```

Dijalankan setelah menyunting `/etc/fstab`.

## Membaca output

| Bagian output | Arti |
|---|---|
| `TARGET` | Mount point |
| `SOURCE` | Perangkat, bind mount, atau nama pseudo-filesystem |
| `OPTIONS` | Mis. `ro`, `nosuid`, `nodev`, `noexec` |

## Exit code dan hak akses

- **Exit code:** `0` ditemukan; `1` tidak ditemukan atau verifikasi gagal.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memakai `findmnt PATH` untuk path biasa | Tanpa `-T` hanya cocok dengan mount point persis. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `--verify` melaporkan target tidak ada | Buat direktori mount point sebelum reboot. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Periksa bahwa `/tmp`, `/dev/shm`, dan media lepas memakai `nosuid,nodev` dan bila mungkin `noexec`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `mountvol` |
| Windows (PowerShell) | `Get-Volume`, `Get-PSDrive` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tentukan filesystem yang akan penuh bila Anda menulis ke `/var/log`.

<details><summary>Buka pembahasan latihan</summary>

`findmnt -T /var/log`. Kolom `TARGET` menunjukkan mount point yang menampungnya.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-findmnt
type: single
level: fundamental
question: "Kapan `findmnt --verify` paling berguna?"
options:
  - text: "Setelah menyunting `/etc/fstab` dan sebelum reboot"
    correct: true
    why: "Kesalahan fstab dapat membuat sistem masuk mode darurat."
  - text: "Saat disk penuh"
    why: "Gunakan `df` dan `du`."
  - text: "Untuk memperbaiki filesystem rusak"
    why: "Itu `fsck`."
  - text: "Untuk mengenkripsi disk"
    why: "Itu `cryptsetup`."
ref: "Halaman findmnt: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman findmnt, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [findmnt(8) — Linux manual page](https://man7.org/linux/man-pages/man8/findmnt.8.html)
- Materi terkait: [modul](../../linux/storage/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
