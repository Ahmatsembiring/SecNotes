---
command: "wget"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Jaringan"
description: "Mengunduh file melalui HTTP(S) dengan dukungan melanjutkan unduhan."
synopsis: "wget [OPSI] URL..."
params: ["-O FILE", "-c", "-q", "--spider", "-T DETIK", "--tries=N", "-r", "-np", "-l N", "--limit-rate=1m"]
privilege: "Pengguna biasa dengan hak tulis di direktori tujuan"
verified: tested
equivalents:
  cmd: "curl.exe -O"
  powershell: "Invoke-WebRequest -OutFile ; Start-BitsTransfer"
spec:
  - { label: "GNU Wget Manual", url: "https://www.gnu.org/software/wget/manual/wget.html" }
---

# wget — Mengunduh file melalui HTTP(S) dengan dukungan melanjutkan unduhan

Mengunduh file melalui HTTP(S) dengan dukungan melanjutkan unduhan.

| Identitas | Keterangan |
|---|---|
| Nama command | `wget` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Jaringan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Unduhan file besar, unduhan berulang dalam skrip, dan pencerminan situs milik sendiri.

## Cara kerja internal

Berbeda dari `curl`, `wget` menyimpan ke file secara bawaan, mengikuti redirect, dan mencoba ulang saat koneksi terputus. `-c` memakai header `Range` untuk melanjutkan.

## Sintaks

```text
wget [OPSI] URL...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-O FILE` | Nama file tujuan; `-` untuk standard output. |
| `-c` | Lanjutkan unduhan. |
| `-q` | Tanpa pesan; `-nv` ringkas. |
| `--spider` | Hanya memeriksa keberadaan. |
| `-T DETIK`, `--tries=N` | Batas waktu dan jumlah percobaan. |
| `-r`, `-np`, `-l N` | Rekursif, tanpa naik ke induk, kedalaman. |
| `--limit-rate=1m` | Batasi kecepatan. |

**Argument:** satu atau beberapa URL.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ wget -nv -O halaman.html http://localhost/; ls -l halaman.html
2026-12-24 04:04:13 URL:http://localhost/ [10671/10671] -> "halaman.html" [1]
-rw-r--r-- 1 siswa siswa 10671 Dec 24 03:41 halaman.html
```

Pesan `wget` ditulis ke standard error.

### Penggunaan lanjutan yang aman

```console
$ wget -q --spider http://localhost/tidak-ada; echo "exit=$?"
exit=8
```

Exit `8` berarti server menjawab dengan error.

## Membaca output

Status koneksi, ukuran, progres, dan `saved [N/N]`.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` umum; `4` jaringan; `5` verifikasi SSL; `8` respons error dari server.
- **Hak akses:** Pengguna biasa dengan hak tulis di direktori tujuan.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| File ganda `file.1`, `file.2` | `wget` tidak menimpa; gunakan `-O` atau `-c`. |
| Memakai `--no-check-certificate` | Menghilangkan perlindungan TLS. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `ERROR 403: Forbidden` | Server menolak; periksa hak akses, jangan mencoba melewatinya. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Mode rekursif membebani server. Hanya untuk situs yang Anda kelola atau izinkan.
- **Relevansi keamanan:** Verifikasi unduhan dengan `sha256sum -c` dan, bila tersedia, tanda tangan GPG.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `curl.exe -O` |
| Windows (PowerShell) | `Invoke-WebRequest -OutFile`, `Start-BitsTransfer` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Lanjutkan unduhan `image.iso` yang terputus dengan batas 2 MB/s.

<details><summary>Buka pembahasan latihan</summary>

`wget -c --limit-rate=2m URL/image.iso`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-wget
type: single
level: fundamental
question: "Perbedaan perilaku bawaan `curl` dan `wget`?"
options:
  - text: "Keduanya identik"
    why: "Penanganan output, redirect, dan percobaan ulang berbeda."
  - text: "`curl` menulis ke layar, `wget` menyimpan ke file"
    correct: true
    why: "Karena itu `curl` butuh `-o`/`-O` untuk menyimpan."
  - text: "`curl` hanya untuk FTP"
    why: "`curl` mendukung banyak protokol termasuk HTTP."
  - text: "`wget` tidak mendukung HTTPS"
    why: "Mendukung."
ref: "Halaman wget: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman wget, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [GNU Wget Manual](https://www.gnu.org/software/wget/manual/wget.html)
- Materi terkait: [modul](../../linux/networking/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
