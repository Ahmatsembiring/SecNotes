---
command: "sftp"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Server & keamanan"
description: "Memindahkan file secara interaktif melalui SSH."
synopsis: "sftp [OPSI] [PENGGUNA@]HOST[:PATH]"
params: ["-b FILE", "-P PORT", "-r", "-i FILE"]
privilege: "Akun SSH atau akun khusus SFTP"
verified: tested
equivalents:
  cmd: "sftp"
  powershell: "sftp"
spec:
  - { label: "sftp(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/sftp.1.html" }
---

# sftp — Memindahkan file secara interaktif melalui SSH

Memindahkan file secara interaktif melalui SSH.

| Identitas | Keterangan |
|---|---|
| Nama command | `sftp` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Server & keamanan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menjelajah direktori jarak jauh sambil mengunggah atau mengunduh.

## Cara kerja internal

SFTP adalah subsistem SSH dengan protokolnya sendiri, tidak berhubungan dengan FTP. Semua melewati satu koneksi terenkripsi. Server dapat membatasi akun hanya untuk SFTP dengan `ForceCommand internal-sftp` dan `ChrootDirectory`.

## Sintaks

```text
sftp [OPSI] [PENGGUNA@]HOST[:PATH]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-b FILE` | Jalankan perintah dari file; berhenti saat ada kegagalan. |
| `-P PORT` | Port. |
| `-r` | Rekursif. |
| `-i FILE` | Kunci privat. |

**Argument:** tujuan; perintah di dalamnya: `ls`, `cd`, `get`, `put`, `lcd`, `lls`, `mkdir`, `rm`, `bye`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ printf 'pwd\nput catatan.txt /tmp/s.txt\nls -l /tmp/s.txt\nrm /tmp/s.txt\n' | sftp -q -b - budi@172.30.0.10
sftp> pwd
Remote working directory: /home/budi
sftp> put catatan.txt /tmp/s.txt
sftp> ls -l /tmp/s.txt
-rw-r--r--    ? budi     budi          260 Dec 24 04:04 /tmp/s.txt
sftp> rm /tmp/s.txt
```

Mode batch: setiap perintah dicetak dengan awalan `sftp>`.

## Membaca output

Prompt `sftp>` dan hasil setiap perintah. Awalan `l` (`lls`, `lcd`) berarti sisi lokal.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; bukan nol bila gagal.
- **Hak akses:** Akun SSH atau akun khusus SFTP.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menyamakan SFTP dan FTPS | FTPS adalah FTP di atas TLS, protokol yang berbeda. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Connection closed` segera setelah login | `ChrootDirectory` harus dimiliki root dan tidak dapat ditulis pengguna lain. |
| `Received message too long` | Skrip login server mencetak teks; hapus output dari `.bashrc` non-interaktif. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** `rm` dan `put` langsung berlaku di server.
- **Relevansi keamanan:** Pilihan tepat memberi mitra akses unggah tanpa shell.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `sftp` |
| Windows (PowerShell) | `sftp` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Unduh seluruh direktori `log` secara non-interaktif.

<details><summary>Buka pembahasan latihan</summary>

`echo 'get -r log' | sftp -b - budi@server`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-sftp
type: single
level: fundamental
question: "Bagaimana memberi mitra akses unggah tanpa akses shell?"
options:
  - text: "Membuka FTP anonim"
    why: "Tidak terenkripsi dan tanpa identitas."
  - text: "Membagikan password root"
    why: "Memberi akses penuh."
  - text: "Memasang `chmod 777`"
    why: "Tidak membatasi shell dan membuka file ke semua orang."
  - text: "Akun khusus dengan `ForceCommand internal-sftp` dan `ChrootDirectory`"
    correct: true
    why: "Membatasi ke SFTP dan satu direktori."
ref: "Halaman sftp: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman sftp, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [sftp(1) — Linux manual page](https://man7.org/linux/man-pages/man1/sftp.1.html)
- Materi terkait: [modul](../../linux-server/ssh/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
