---
command: "dirname"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Navigasi & file"
description: "Mengambil bagian direktori dari sebuah path."
synopsis: "dirname [OPSI] NAMA..."
params: ["-z", "--zero"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "%~dp1"
  powershell: "Split-Path -Parent ; $PSScriptRoot"
spec:
  - { label: "dirname(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/dirname.1.html" }
  - { label: "GNU Coreutils: dirname", url: "https://www.gnu.org/software/coreutils/manual/html_node/dirname-invocation.html" }
---

# dirname — Mengambil bagian direktori dari sebuah path

Mengambil bagian direktori dari sebuah path.

| Identitas | Keterangan |
|---|---|
| Nama command | `dirname` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Navigasi & file |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Pasangan `basename`: `/var/log/syslog` → `/var/log`. Pemakaian klasiknya adalah menemukan folder tempat skrip berada.

## Cara kerja internal

Hanya mengolah teks: membuang komponen terakhir beserta garis miringnya. Bila tidak ada garis miring, hasilnya `.` (direktori kerja).

## Sintaks

```text
dirname [OPSI] NAMA...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-z`, `--zero` | Pisahkan hasil dengan NUL. |

**Argument:** satu atau beberapa path.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ dirname /home/siswa/latihan/log/akses.log
/home/siswa/latihan/log
```

Bagian direktori saja.

```console
$ dirname akses.log
.
```

Tanpa garis miring hasilnya `.`.

### Penggunaan lanjutan yang aman

```console
$ dirname log/akses.log data/server.json | sort -u
data
log
```

Daftar direktori unik dari sekumpulan file.

## Membaca output

Satu path direktori per baris; relatif tetap relatif, absolut tetap absolut.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila tidak ada argument.
- **Hak akses:** Pengguna biasa. Tidak menyentuh file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengira hasilnya selalu absolut | Gabungkan dengan `cd ... && pwd` atau `realpath`. |
| `cd $(dirname $0)` tanpa kutip | Rusak bila path berspasi. Gunakan `cd -- "$(dirname -- "$0")"`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Hasil `.` tidak terduga | Input tidak mengandung `/`; berarti direktori kerja. |
| Lokasi skrip salah saat dipanggil lewat symbolic link | Selesaikan dulu: `dirname -- "$(realpath -- "$0")"`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Memuat file relatif terhadap lokasi skrip, bukan direktori kerja, mencegah skrip memakai konfigurasi yang ditaruh pihak lain di direktori kerja.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `%~dp1` |
| Windows (PowerShell) | `Split-Path -Parent`, `$PSScriptRoot` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tulis satu baris Bash yang menyimpan direktori absolut skrip ke variabel `DIR`.

<details><summary>Buka pembahasan latihan</summary>

`DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"`. `dirname` mengambil foldernya, `cd` + `pwd` mengubahnya menjadi absolut.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-dirname
type: single
level: fundamental
question: "`dirname laporan.txt` menghasilkan?"
options:
  - text: "`.`"
    correct: true
    why: "Tanpa garis miring berarti file berada di direktori kerja."
  - text: "`laporan.txt`"
    why: "Itu hasil `basename`."
  - text: "`/`"
    why: "Hanya untuk path langsung di bawah root seperti `/laporan.txt`."
  - text: "Pesan error"
    why: "Path tanpa direktori tetap valid."
ref: "Halaman dirname: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman dirname, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [dirname(1) — Linux manual page](https://man7.org/linux/man-pages/man1/dirname.1.html)
- [GNU Coreutils: dirname](https://www.gnu.org/software/coreutils/manual/html_node/dirname-invocation.html)
- Materi terkait: [modul](../../linux/essential-commands/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
