---
command: "more"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Pengolahan teks"
description: "Penampil halaman sederhana yang tersedia hampir di semua sistem."
synopsis: "more [OPSI]... FILE..."
params: ["-n", "--lines", "-s", "-e", "+N", "+/POLA"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "more"
  powershell: "Out-Host -Paging"
spec:
  - { label: "more(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/more.1.html" }
---

# more — Penampil halaman sederhana yang tersedia hampir di semua sistem

Penampil halaman sederhana yang tersedia hampir di semua sistem.

| Identitas | Keterangan |
|---|---|
| Nama command | `more` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Pengolahan teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Pendahulu `less`. Berguna di sistem minimal atau mode penyelamatan ketika `less` tidak terpasang.

## Cara kerja internal

Menampilkan satu layar lalu menunggu tombol. `more` versi util-linux dapat mundur pada file, tetapi tidak pada pipe, dan fiturnya jauh lebih sedikit daripada `less`.

## Sintaks

```text
more [OPSI]... FILE...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-n`, `--lines` | Jumlah baris per layar. |
| `-s` | Rapatkan baris kosong berurutan. |
| `-e` | Keluar otomatis di akhir file. |
| `+N` | Mulai dari baris ke-`N`. |
| `+/POLA` | Mulai dari kecocokan pertama. |

**Argument:** satu atau beberapa file.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ more catatan.txt | cat
::::::::::::::
catatan.txt
::::::::::::::
Catatan latihan administrasi sistem
1. Baca dokumentasi sebelum menjalankan command.
2. Cadangkan konfigurasi sebelum mengubahnya.
3. Periksa hasil setelah setiap perubahan.
4. Catat command dan output penting.
5. Bersihkan lingkungan latihan setelah selesai.
```

Bila output bukan terminal, `more` meneruskan isi file apa adanya. Di terminal ia berhenti setiap satu layar dan menampilkan `--More--`.

## Membaca output

| Bagian output | Arti |
|---|---|
| `--More--(45%)` | Muncul di terminal: ada lanjutan, 45% file sudah tampil |
| Spasi / Enter | Maju satu layar / satu baris |
| `q` | Keluar |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; bukan nol bila file tidak dapat dibuka.
- **Hak akses:** Pengguna biasa. Butuh `r` pada file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Ingin menggulir ke atas pada hasil pipe | `more` tidak menyimpannya. Gunakan `less`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Keluar sendiri di akhir file | Perilaku normal; pakai `less` agar tetap terbuka. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Seperti `less`, `more` dapat menjalankan shell (`!`), sehingga tidak layak diberikan lewat aturan `sudo` terbatas.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `more` |
| Windows (PowerShell) | `Out-Host -Paging` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan `catatan.txt` mulai dari baris ke-3 memakai `more`.

<details><summary>Buka pembahasan latihan</summary>

`more +3 catatan.txt`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-more
type: single
level: fundamental
question: "Kapan `more` lebih masuk akal daripada `less`?"
options:
  - text: "Saat file sangat besar dan perlu navigasi bebas"
    why: "Itu keunggulan `less`."
  - text: "Saat sistem minimal tidak memiliki `less`"
    correct: true
    why: "`more` adalah bagian util-linux yang hampir selalu ada."
  - text: "Saat perlu mencari ke atas pada pipe"
    why: "`more` tidak mendukungnya."
  - text: "Saat ingin mengubah isi file"
    why: "Keduanya hanya penampil."
ref: "Halaman more: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman more, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [more(1) — Linux manual page](https://man7.org/linux/man-pages/man1/more.1.html)
- Materi terkait: [modul](../../linux/text-processing/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
