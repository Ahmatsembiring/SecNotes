---
command: "rpm"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Manajemen paket"
description: "Pengelola paket tingkat rendah untuk file .rpm."
synopsis: "rpm {-q|-V|-i|-U|-e|-K} [OPSI] [PAKET|FILE...]"
params: ["-qa", "-qi PAKET", "-ql PAKET", "-qf PATH", "-qc PAKET", "-V PAKET", "-K FILE"]
privilege: "Pengguna biasa untuk bertanya; root untuk memasang"
verified: tested
equivalents:
  cmd: "—"
  powershell: "Get-Package"
spec:
  - { label: "rpm(8) — Linux manual page", url: "https://man7.org/linux/man-pages/man8/rpm.8.html" }
  - { label: "RPM Documentation", url: "https://rpm.org/documentation.html" }
---

# rpm — Pengelola paket tingkat rendah untuk file 

Pengelola paket tingkat rendah untuk file .rpm.

| Identitas | Keterangan |
|---|---|
| Nama command | `rpm` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Manajemen paket |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memeriksa dan memverifikasi paket di Fedora dan RHEL; pasangan `dpkg`.

## Cara kerja internal

Status paket disimpan dalam basis data RPM (SQLite pada versi baru). Setiap file tercatat dengan ukuran, digest, mode, dan pemilik, sehingga `rpm -V` dapat memeriksa lebih banyak atribut daripada `dpkg -V`.

## Sintaks

```text
rpm {-q|-V|-i|-U|-e|-K} [OPSI] [PAKET|FILE...]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-qa` | Semua paket terpasang. |
| `-qi PAKET` | Informasi. |
| `-ql PAKET` | Daftar file. |
| `-qf PATH` | Pemilik sebuah file. |
| `-qc PAKET` | File konfigurasi saja. |
| `-V PAKET` | Verifikasi file. |
| `-K FILE` | Periksa tanda tangan dan digest file `.rpm`. |

**Argument:** nama paket, path, atau file `.rpm`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container Fedora pada 2026-12-24.

### Penggunaan dasar

```console
$ rpm -qf /usr/bin/bash; rpm -qi bash | sed -n '1,5p'
bash-5.3.15-2.fc45.x86_64
Name         : bash
Version      : 5.3.15
Release      : 2.fc45
Architecture : x86_64
Install Date : Sun Nov  1 06:47:34 2026
```

Dari file ke paket, lalu rinciannya.

### Penggunaan lanjutan yang aman

```console
$ rpm -qa | wc -l; rpm -qc bash
389
/etc/skel/.bash_logout
/etc/skel/.bash_profile
/etc/skel/.bashrc
```

Jumlah paket terpasang dan file konfigurasi milik `bash`.

## Membaca output

| Bagian output | Arti |
|---|---|
| `S`, `M`, `5`, `T` pada `-V` | Ukuran, mode, digest, dan mtime berbeda |
| `U`, `G` | Pemilik dan group berbeda |
| `c` | File konfigurasi |
| `missing` | File hilang |

## Exit code dan hak akses

- **Exit code:** `0` berhasil/utuh; bukan nol bila ada kegagalan atau perbedaan.
- **Hak akses:** Pengguna biasa untuk bertanya; root untuk memasang.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memasang dengan `rpm -i` | Dependency tidak diselesaikan; gunakan `sudo dnf install ./file.rpm`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `file ... is not owned by any package` | File dibuat manual atau oleh aplikasi. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** `--nodeps` dan `--force` dapat merusak sistem.
- **Relevansi keamanan:** `rpm -Va` membandingkan seluruh sistem dengan basis data paket. Perubahan pada program di `/usr/bin` (bukan konfigurasi `c`) perlu diselidiki.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | — |
| Windows (PowerShell) | `Get-Package` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tulis command untuk menampilkan hanya file non-konfigurasi yang berubah.

<details><summary>Buka pembahasan latihan</summary>

`sudo rpm -Va | awk '$2 != "c"'`. Kolom kedua berisi `c` untuk file konfigurasi.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-rpm
type: single
level: fundamental
question: "`rpm -V openssh-server` mencetak `S.5....T.  c /etc/ssh/sshd_config`. Artinya?"
options:
  - text: "Tanda tangan paket tidak valid"
    why: "Tanda tangan diperiksa dengan `rpm -K`."
  - text: "File konfigurasi itu diubah sejak pemasangan; wajar bila memang Anda sunting"
    correct: true
    why: "`S`, `5`, `T` menunjukkan ukuran, digest, dan waktu; `c` menandai konfigurasi."
  - text: "Paket rusak dan harus dipasang ulang"
    why: "Perubahan konfigurasi adalah hal biasa."
  - text: "File hilang"
    why: "Akan tertulis `missing`."
ref: "Halaman rpm: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman rpm, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [rpm(8) — Linux manual page](https://man7.org/linux/man-pages/man8/rpm.8.html)
- [RPM Documentation](https://rpm.org/documentation.html)
- Materi terkait: [modul](../../linux/package-management/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
