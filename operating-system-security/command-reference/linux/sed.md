---
command: "sed"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Pengolahan teks"
description: "Mengubah teks secara otomatis baris demi baris dengan skrip singkat."
synopsis: "sed [OPSI]... {SKRIP} [FILE]..."
params: ["-n", "-E", "-i[AKHIRAN]", "-e", "s/pola/ganti/g", "/pola/d", "N,Mp"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "—"
  powershell: "(Get-Content f) -replace 'a','b'"
spec:
  - { label: "sed(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/sed.1.html" }
  - { label: "GNU sed Manual", url: "https://www.gnu.org/software/sed/manual/sed.html" }
---

# sed — Mengubah teks secara otomatis baris demi baris dengan skrip singkat

Mengubah teks secara otomatis baris demi baris dengan skrip singkat.

| Identitas | Keterangan |
|---|---|
| Nama command | `sed` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Pengolahan teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

`sed` (*stream editor*) mengganti, menghapus, menyisipkan, dan memilih baris tanpa membuka editor. Cocok untuk mengubah konfigurasi di skrip.

## Cara kerja internal

Setiap baris dimuat ke *pattern space*, semua perintah skrip dijalankan, lalu isinya dicetak dan siklus berulang. `-i` tidak benar-benar mengubah di tempat: hasil ditulis ke file sementara lalu di-*rename*, sehingga nomor inode berubah.

## Sintaks

```text
sed [OPSI]... {SKRIP} [FILE]...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-n` | Jangan cetak otomatis; hanya yang diminta `p`. |
| `-E` | Extended regular expression. |
| `-i[AKHIRAN]` | Ubah file; `-i.bak` menyimpan cadangan. |
| `-e` | Tambahkan skrip; boleh berulang. |
| `s/pola/ganti/g` | Ganti; `g` semua kemunculan, `I` abaikan huruf besar. |
| `/pola/d` | Hapus baris yang cocok. |
| `N,Mp` | Cetak rentang baris (bersama `-n`). |

**Argument:** `SKRIP` dalam kutip tunggal, lalu file.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ sed -n '2,3p' data/pegawai.csv
101,Andi Pratama,Infrastruktur,Lampung,8500000
102,Bunga Lestari,Keamanan,Jakarta,9200000
```

Baris 2 sampai 3 saja.

```console
$ sed 's/debug = true/debug = false/' proyek/src/config.ini | head -4
[server]
host = 127.0.0.1
port = 8081
debug = false
```

File asli tidak berubah; hasil hanya tampil di layar. Selalu lihat dulu tanpa `-i`.

### Penggunaan lanjutan yang aman

```console
$ sed -i.bak -E 's/^(port = )8081$/\19090/' proyek/src/config.ini; diff proyek/src/config.ini.bak proyek/src/config.ini
3c3
< port = 8081
---
> port = 9090
```

`\1` memakai kembali teks yang ditangkap grup pertama. Jangkar `^` dan `$` mencegah `port` milik bagian lain ikut berubah. `diff` memverifikasi hasilnya. (Exit status: `1`.)

```console
$ sed -E 's/([0-9]+\.[0-9]+\.[0-9]+)\.[0-9]+/\1.x/' log/akses.log | cut -d' ' -f1 | sort -u
192.0.2.x
198.51.100.x
203.0.113.x
```

Menyamarkan oktet terakhir IP sebelum log dibagikan.

## Membaca output

Tanpa `-n`, semua baris tercetak setelah diproses. Dengan `-n`, hanya baris yang diminta.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` perintah tidak valid; `2` file input tidak dapat dibuka; `4` error I/O.
- **Hak akses:** Pengguna biasa. `-i` butuh izin tulis pada direktori, karena file diganti lewat rename.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Langsung `sed -i` pada konfigurasi | Uji tanpa `-i`, lalu gunakan `-i.bak`. |
| Pola berisi `/` seperti path | Ganti pemisah: `sed 's\|/var/www\|/srv/web\|'`. |
| Tidak memakai jangkar | `s/80/8080/` juga mengubah `8080` menjadi `808080`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `unterminated 's' command` | Garis miring penutup hilang. |
| Variabel shell tidak terisi | Kutip tunggal mencegah ekspansi; gunakan kutip ganda dan perhatikan karakter khusus. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** `-i` menimpa file tanpa konfirmasi. Simpan cadangan dan validasi, misalnya `nginx -t`, sebelum memuat ulang layanan.
- **Relevansi keamanan:** Berguna menyamarkan data pribadi pada log. Hindari menyisipkan input pengguna ke skrip `sed`, karena karakter khusus dapat mengubah perintahnya.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | — |
| Windows (PowerShell) | (Get-Content f) -replace 'a','b' |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Hapus semua komentar dan baris kosong dari sebuah salinan `config.ini`, lalu ubah `127.0.0.1` menjadi `0.0.0.0`. Jelaskan dampak keamanan perubahan alamat itu.

<details><summary>Buka pembahasan latihan</summary>

`cp proyek/src/config.ini uji.ini; sed -i.bak -E -e '/^\s*(#|$)/d' -e 's/127\.0\.0\.1/0.0.0.0/' uji.ini`. Alamat `0.0.0.0` membuat layanan mendengarkan di semua antarmuka, sehingga dapat dijangkau dari jaringan; lakukan hanya bila memang diperlukan dan dilindungi firewall.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-sed
type: single
level: fundamental
question: "Apa fungsi `.bak` pada `sed -i.bak 's/a/b/' f`?"
options:
  - text: "Menyimpan versi asli sebagai `f.bak` sebelum `f` diubah"
    correct: true
    why: "Cadangan ini memungkinkan perbandingan dan rollback."
  - text: "Hanya memproses file berakhiran `.bak`"
    why: "Akhiran tidak menyaring input."
  - text: "Menulis hasil ke `f.bak` dan membiarkan `f`"
    why: "Terbalik; `f` yang berubah."
  - text: "Menjalankan simulasi"
    why: "`-i` selalu mengubah file."
ref: "Halaman sed: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman sed, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [sed(1) — Linux manual page](https://man7.org/linux/man-pages/man1/sed.1.html)
- [GNU sed Manual](https://www.gnu.org/software/sed/manual/sed.html)
- Materi terkait: [modul](../../linux/text-processing/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
