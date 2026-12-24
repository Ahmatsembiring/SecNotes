---
command: "snap"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Manajemen paket"
description: "Mengelola aplikasi berformat Snap yang dikurung dan diperbarui otomatis."
synopsis: "snap {find|install|list|refresh|remove|connections|info} [SNAP]"
params: ["install NAMA", "list", "refresh", "revert NAMA", "connections NAMA", "remove --purge NAMA"]
privilege: "Pengguna biasa untuk melihat; root untuk memasang"
verified: docs
equivalents:
  cmd: "winget"
  powershell: "Get-AppxPackage"
spec:
  - { label: "Snap Documentation", url: "https://snapcraft.io/docs" }
---

# snap — Mengelola aplikasi berformat Snap yang dikurung dan diperbarui otomatis

Mengelola aplikasi berformat Snap yang dikurung dan diperbarui otomatis.

| Identitas | Keterangan |
|---|---|
| Nama command | `snap` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Manajemen paket |
| Status contoh | Diverifikasi dari dokumentasi (belum diuji) |

## Definisi dan fungsi utama

Memasang aplikasi lengkap dengan dependency-nya, sama untuk berbagai distribusi.

## Cara kerja internal

Snap adalah image SquashFS read-only yang di-mount di `/snap/NAMA/REVISI`. Daemon `snapd` mengelola pemasangan, pembaruan otomatis, dan beberapa revisi untuk rollback. Akses ke sistem dibatasi AppArmor, seccomp, dan *interface* yang harus dihubungkan.

## Sintaks

```text
snap {find|install|list|refresh|remove|connections|info} [SNAP]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `install NAMA` | Pasang; `--channel=` memilih jalur. |
| `list` | Snap terpasang. |
| `refresh` | Perbarui sekarang. |
| `revert NAMA` | Kembali ke revisi sebelumnya. |
| `connections NAMA` | Interface yang terhubung. |
| `remove --purge NAMA` | Hapus beserta snapshot data. |

**Argument:** nama snap.

## Contoh penggunaan dan output

> **Catatan:** **Simulasi** — output berikut disusun berdasarkan format pada dokumentasi resmi, bukan hasil rekaman. Pakai untuk belajar membaca struktur, bukan sebagai nilai acuan.

### Penggunaan dasar

```console
$ snap list
Name    Version   Rev    Tracking       Publisher   Notes
core24  20260911  1225   latest/stable  canonical✓  base
snapd   2.71      25202  latest/stable  canonical✓  snapd
```

Nomor versi di atas hanya ilustrasi.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Rev` | Nomor revisi, dasar rollback |
| `Tracking` | Channel yang diikuti |
| `✓` | Penerbit terverifikasi |
| `Notes` | `classic` berarti tanpa pengurungan |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; bukan nol bila gagal.
- **Hak akses:** Pengguna biasa untuk melihat; root untuk memasang.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memasang `--classic` tanpa berpikir | Aplikasi mendapat akses setara program biasa. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `cannot communicate with server` | Daemon belum berjalan: `systemctl status snapd`. Container umumnya tidak mendukungnya. |
| Banyak mount `loop` di `df` | Normal; setiap snap adalah satu mount. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Pembaruan otomatis dapat mengubah aplikasi pada waktu yang tidak diinginkan; atur dengan `snap refresh --hold`.
- **Relevansi keamanan:** Periksa penerbit dan interface (`snap connections`). Pengurungan mengurangi dampak bila aplikasi disusupi.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `winget` |
| Windows (PowerShell) | `Get-AppxPackage` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Bagaimana mengembalikan snap ke versi sebelum pembaruan?

<details><summary>Buka pembahasan latihan</summary>

`sudo snap revert NAMA`. Revisi lama masih tersimpan di `/var/lib/snapd/snaps`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-snap
type: single
level: fundamental
question: "Apa arti `classic` pada kolom Notes?"
options:
  - text: "Snap gratis"
    why: "Tidak terkait harga."
  - text: "Snap dibuat Canonical"
    why: "Penerbit ada di kolom Publisher."
  - text: "Snap berjalan tanpa pengurungan ketat"
    correct: true
    why: "Aksesnya setara aplikasi biasa."
  - text: "Snap versi lama"
    why: "Usia versi tidak ditandai demikian."
ref: "Halaman snap: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman snap, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Snap Documentation](https://snapcraft.io/docs)
- Materi terkait: [modul](../../linux/package-management/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
