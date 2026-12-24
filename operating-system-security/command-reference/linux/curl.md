---
command: "curl"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Jaringan"
description: "Mengirim permintaan HTTP(S) dan protokol lain dari command line."
synopsis: "curl [OPSI] URL..."
params: ["-I", "-i", "-s -S", "-L", "-o FILE", "-O", "-f", "--fail", "-X METODE", "-H 'Nama: nilai'", "-d DATA", "--json DATA", "-w FORMAT", "-v", "-m DETIK", "--resolve HOST:PORT:IP"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "curl.exe"
  powershell: "Invoke-WebRequest ; Invoke-RestMethod"
spec:
  - { label: "curl man page", url: "https://curl.se/docs/manpage.html" }
---

# curl — Mengirim permintaan HTTP(S) dan protokol lain dari command line

Mengirim permintaan HTTP(S) dan protokol lain dari command line.

| Identitas | Keterangan |
|---|---|
| Nama command | `curl` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Jaringan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menguji website dan API, memeriksa header, sertifikat, dan waktu respons.

## Cara kerja internal

`curl` me-resolve nama, membuka koneksi TCP/TLS, mengirim permintaan, lalu menulis body ke standard output. Status HTTP seperti 404 atau 500 dianggap transfer yang berhasil, sehingga exit code tetap `0` kecuali memakai `--fail`.

## Sintaks

```text
curl [OPSI] URL...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-I` | Permintaan HEAD: hanya header. |
| `-i` | Header dan body. |
| `-s -S` | Tanpa progres, tetapi tetap tampilkan error. |
| `-L` | Ikuti redirect. |
| `-o FILE`, `-O` | Simpan ke file / nama asli. |
| `-f`, `--fail` | Exit bukan nol untuk HTTP ≥ 400. |
| `-X METODE` | Metode HTTP. |
| `-H 'Nama: nilai'` | Tambah header. |
| `-d DATA`, `--json DATA` | Kirim body. |
| `-w FORMAT` | Cetak metrik, mis. `%{http_code}`. |
| `-v` | Rincian koneksi dan TLS. |
| `-m DETIK` | Batas waktu total. |
| `--resolve HOST:PORT:IP` | Uji server tertentu tanpa mengubah DNS. |

**Argument:** satu atau beberapa URL.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ curl -sI http://localhost/ | head -4
HTTP/1.1 200 OK
Server: nginx/1.24.0 (Ubuntu)
Date: Thu, 24 Dec 2026 04:04:12 GMT
Content-Type: text/html
```

Header saja, dari NGINX di laboratorium.

```console
$ curl -s -o /dev/null -w 'kode=%{http_code} total=%{time_total}s\n' http://localhost/tidak-ada
kode=404 total=0.001223s
```

Body dibuang, hanya metrik yang dicetak.

### Penggunaan lanjutan yang aman

```console
$ curl -s http://localhost/tidak-ada >/dev/null; echo "tanpa -f: $?"; curl -sSf http://localhost/tidak-ada; echo "dengan -f: $?"
tanpa -f: 0
curl: (22) The requested URL returned error: 404
dengan -f: 22
```

Penting untuk skrip pemantauan.

```console
$ curl -sS -m 2 http://localhost:8099/
curl: (7) Failed to connect to localhost port 8099 after 0 ms: Couldn't connect to server
```

Tidak ada layanan di port itu, sehingga koneksi ditolak. (Exit status: `7`.)

## Membaca output

| Bagian output | Arti |
|---|---|
| `HTTP/1.1 200 OK` | Versi protokol dan status |
| Baris `>` / `<` pada `-v` | Header terkirim / diterima |
| `curl: (N) pesan` | Kegagalan di tingkat koneksi |

## Exit code dan hak akses

- **Exit code:** `0` transfer berhasil; `6` nama gagal di-resolve; `7` koneksi gagal; `22` HTTP ≥ 400 dengan `-f`; `28` timeout; `60` sertifikat tidak dipercaya.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memakai `-k` agar error sertifikat hilang | Mematikan verifikasi TLS. Perbaiki sertifikat atau gunakan `--cacert`. |
| `curl URL | bash` | Menjalankan kode yang belum dibaca. Unduh, periksa, verifikasi checksum, baru jalankan. |
| URL berisi `&` tanpa kutip | Shell menganggapnya proses latar belakang; selalu kutip URL. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Exit `7` | Layanan mati, port salah, atau firewall menolak; periksa `ss -tln` di server. |
| Exit `60` | Rantai sertifikat tidak lengkap atau jam sistem salah. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** `POST`, `PUT`, `DELETE` mengubah data. Uji hanya pada sistem sendiri.
- **Relevansi keamanan:** Memeriksa header keamanan dan redirect HTTPS. Token di command line terlihat oleh `ps`; gunakan `-H @file` atau `--config`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `curl.exe` |
| Windows (PowerShell) | `Invoke-WebRequest`, `Invoke-RestMethod` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Buat pemeriksaan satu baris yang mencetak `SEHAT` hanya bila situs menjawab di bawah 400 dalam 3 detik.

<details><summary>Buka pembahasan latihan</summary>

`curl -fsS -m 3 -o /dev/null http://localhost/ && echo SEHAT || echo GAGAL`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-curl
type: single
level: fundamental
question: "Skrip memakai `curl -s URL && echo OK` dan mencetak OK walau server menjawab 500. Perbaikannya?"
options:
  - text: "Tambahkan `-L`"
    why: "Hanya mengikuti redirect."
  - text: "Tambahkan `-v`"
    why: "Hanya menampilkan rincian."
  - text: "Tambahkan `-f`"
    correct: true
    why: "Status HTTP ≥ 400 menjadi exit code bukan nol."
  - text: "Tambahkan `-k`"
    why: "Hanya mematikan verifikasi sertifikat."
ref: "Halaman curl: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman curl, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [curl man page](https://curl.se/docs/manpage.html)
- Materi terkait: [modul](../../linux/networking/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
