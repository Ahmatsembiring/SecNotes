---
command: "scp"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Server & keamanan"
description: "Menyalin file antar-host melalui SSH."
synopsis: "scp [OPSI] SUMBER... TUJUAN"
params: ["-r", "-p", "-P PORT", "-i FILE", "-C", "-O"]
privilege: "Akun SSH dan hak tulis di tujuan"
verified: tested
equivalents:
  cmd: "scp"
  powershell: "scp ; Copy-Item -ToSession"
spec:
  - { label: "scp(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/scp.1.html" }
---

# scp — Menyalin file antar-host melalui SSH

Menyalin file antar-host melalui SSH.

| Identitas | Keterangan |
|---|---|
| Nama command | `scp` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Server & keamanan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Salin cepat satu atau beberapa file ke atau dari server.

## Cara kerja internal

Sejak OpenSSH 9.0, `scp` memakai protokol SFTP secara bawaan, bukan protokol SCP lama yang bergantung pada shell jarak jauh. Tanda titik dua membedakan path jarak jauh dari lokal.

## Sintaks

```text
scp [OPSI] SUMBER... TUJUAN
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-r` | Rekursif. |
| `-p` | Pertahankan waktu dan mode. |
| `-P PORT` | Port (huruf besar, berbeda dari `ssh`). |
| `-i FILE` | Kunci privat. |
| `-C` | Kompresi. |
| `-O` | Paksa protokol lama untuk server tua. |

**Argument:** path lokal atau `[pengguna@]host:path`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ scp -q catatan.txt budi@172.30.0.10:/tmp/dari-siswa.txt; ssh budi@172.30.0.10 'ls -l /tmp/dari-siswa.txt; rm /tmp/dari-siswa.txt'
-rw-r--r-- 1 budi budi 260 Dec 24 04:04 /tmp/dari-siswa.txt
```

Pemilik di tujuan adalah pengguna yang login (`budi`).

## Membaca output

Nama file, persentase, ukuran, kecepatan, dan waktu; `-q` menyembunyikannya.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; lebih dari `0` bila ada kegagalan.
- **Hak akses:** Akun SSH dan hak tulis di tujuan.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Lupa titik dua | `scp file host` membuat salinan lokal bernama `host`. |
| Memakai `-p 2222` untuk port | `-p` mempertahankan atribut; port memakai `-P`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Permission denied` saat menulis ke `/etc` | Salin ke home, lalu pindahkan dengan `sudo` di server. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Menimpa file tujuan tanpa bertanya.
- **Relevansi keamanan:** Terenkripsi seperti SSH. Untuk sinkronisasi berulang dan verifikasi, `rsync` lebih sesuai.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `scp` |
| Windows (PowerShell) | `scp`, `Copy-Item -ToSession` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Ambil `/var/log/nginx/access.log` dari server port 2222 ke direktori saat ini.

<details><summary>Buka pembahasan latihan</summary>

`scp -P 2222 budi@server:/var/log/nginx/access.log .` (akun harus boleh membaca log itu).

</details>

## Uji pemahaman

```quiz
id: cmd-linux-scp
type: single
level: fundamental
question: "Apa akibat `scp laporan.txt server1` (tanpa titik dua)?"
options:
  - text: "Error koneksi"
    why: "Tidak ada koneksi yang dicoba."
  - text: "File terhapus"
    why: "Sumber tidak berubah."
  - text: "File lokal baru bernama `server1`"
    correct: true
    why: "Tanpa `:` keduanya dianggap path lokal."
  - text: "File terkirim ke home di server1"
    why: "Membutuhkan `server1:`."
ref: "Halaman scp: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman scp, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [scp(1) — Linux manual page](https://man7.org/linux/man-pages/man1/scp.1.html)
- Materi terkait: [modul](../../linux-server/ssh/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
