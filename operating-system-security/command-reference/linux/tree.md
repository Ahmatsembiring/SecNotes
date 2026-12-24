---
command: "tree"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Navigasi & file"
description: "Menampilkan struktur direktori secara rekursif dalam bentuk pohon."
synopsis: "tree [OPSI] [DIREKTORI...]"
params: ["-L", "-a", "-d", "-h", "-p", "-I", "--du"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "tree"
  powershell: "Get-ChildItem -Recurse"
spec:
  - { label: "tree(1) — Debian manpages", url: "https://manpages.debian.org/bookworm/tree/tree.1.en.html" }
---

# tree — Menampilkan struktur direktori secara rekursif dalam bentuk pohon

Menampilkan struktur direktori secara rekursif dalam bentuk pohon.

| Identitas | Keterangan |
|---|---|
| Nama command | `tree` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Navigasi & file |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

`tree` memberi gambaran utuh struktur folder: berguna saat mengenal proyek baru, mendokumentasikan tata letak server, atau memeriksa hasil penyalinan.

## Cara kerja internal

`tree` berjalan menuruni setiap sub-direktori (*depth-first*), membaca entri, lalu menggambar garis penghubung. Ia tidak termasuk GNU coreutils dan sering belum terpasang.

## Sintaks

```text
tree [OPSI] [DIREKTORI...]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-L` | Batasi kedalaman, mis. `-L 2`. |
| `-a` | Sertakan dotfile. |
| `-d` | Hanya direktori. |
| `-h` | Ukuran mudah dibaca. |
| `-p` | Tampilkan permission setiap entri. |
| `-I` | Abaikan pola, mis. `-I 'node_modules\|.git'`. |
| `--du` | Akumulasikan ukuran per direktori. |

**Argument:** satu atau beberapa direktori; bawaan direktori kerja.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ tree
.
├── arsip
│   ├── laporan-2026-11.txt
│   └── laporan-2026-12.txt
├── catatan.txt
├── data
│   ├── jabatan.csv
│   ├── pegawai.csv
│   └── server.json
├── log
│   ├── akses.log
│   ├── aplikasi.log
│   └── auth.log
└── proyek
    ├── README.txt
    └── src
        ├── config.ini
        └── sapa.sh

6 directories, 12 files
```

Dataset latihan lengkap beserta ringkasan jumlah di baris terakhir.

### Penggunaan lanjutan yang aman

```console
$ tree -L 1 -d
.
├── arsip
├── data
├── log
└── proyek

5 directories
```

Hanya direktori tingkat pertama.

```console
$ tree -ap proyek
[drwxr-xr-x]  proyek
├── [-rw-r--r--]  .env.contoh
├── [-rw-r--r--]  README.txt
└── [drwxr-xr-x]  src
    ├── [-rw-r--r--]  config.ini
    └── [-rw-r--r--]  sapa.sh

2 directories, 4 files
```

Permission dan dotfile; cocok untuk audit cepat struktur aplikasi.

## Membaca output

| Bagian output | Arti |
|---|---|
| `├──` dan `└──` | Entri di tengah dan entri terakhir pada tingkat itu |
| Indentasi | Kedalaman direktori |
| Baris terakhir | Jumlah direktori dan file yang ditampilkan |

## Exit code dan hak akses

- **Exit code:** `0` bila berhasil; bukan nol bila terjadi error saat membaca.
- **Hak akses:** Pengguna biasa. Direktori yang tidak dapat dibuka ditandai sebagai error pada barisnya.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menjalankan `tree /` | Membaca seluruh sistem termasuk `/proc`. Selalu batasi dengan `-L`. |
| Mengira dotfile tidak ada | Tambahkan `-a`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `tree: command not found` | Pasang dengan `sudo apt install tree` (Debian/Ubuntu) atau `sudo dnf install tree` (Fedora/RHEL). |
| Garis tampil sebagai karakter aneh | Terminal tidak memakai UTF-8. Coba `tree --charset=ascii`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca, tetapi dapat membebani disk pada direktori sangat besar.
- **Relevansi keamanan:** Dapat memperlihatkan nama file cadangan atau kredensial yang tertinggal di direktori aplikasi, misalnya `.env` atau `backup.sql`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `tree` |
| Windows (PowerShell) | `Get-ChildItem -Recurse` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan struktur `~/latihan` sedalam dua tingkat tanpa direktori `arsip`.

<details><summary>Buka pembahasan latihan</summary>

`tree -L 2 -I arsip ~/latihan`. `-I` menerima pola yang diabaikan.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-tree
type: single
level: fundamental
question: "Opsi mana yang paling tepat agar `tree` tidak menelusuri terlalu dalam pada proyek besar?"
options:
  - text: "`-L 2`"
    correct: true
    why: "`-L` membatasi kedalaman penelusuran."
  - text: "`-a`"
    why: "Justru menambah dotfile ke tampilan."
  - text: "`-p`"
    why: "Hanya menambahkan kolom permission."
  - text: "`-h`"
    why: "Hanya mengubah format ukuran."
ref: "Halaman tree: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman tree, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [tree(1) — Debian manpages](https://manpages.debian.org/bookworm/tree/tree.1.en.html)
- Materi terkait: [modul](../../linux/essential-commands/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
