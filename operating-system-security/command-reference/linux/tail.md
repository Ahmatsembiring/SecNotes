---
command: "tail"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Pengolahan teks"
description: "Menampilkan bagian akhir file dan mengikuti pertumbuhannya secara langsung."
synopsis: "tail [OPSI]... [FILE]..."
params: ["-n N", "-n +N", "-f", "--follow", "-F", "--pid=PID"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "—"
  powershell: "Get-Content -Tail 10 -Wait"
spec:
  - { label: "tail(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/tail.1.html" }
  - { label: "GNU Coreutils: tail", url: "https://www.gnu.org/software/coreutils/manual/html_node/tail-invocation.html" }
---

# tail — Menampilkan bagian akhir file dan mengikuti pertumbuhannya secara langsung

Menampilkan bagian akhir file dan mengikuti pertumbuhannya secara langsung.

| Identitas | Keterangan |
|---|---|
| Nama command | `tail` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Pengolahan teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Alat pokok membaca log: kejadian terbaru ada di akhir file.

## Cara kerja internal

Untuk file biasa, `tail` melompat ke akhir dan membaca mundur, sehingga cepat walaupun file besar. Mode `-f` memakai `inotify` untuk mengetahui penambahan data. `-F` mengikuti nama, bukan file descriptor, sehingga tetap bekerja setelah log dirotasi.

## Sintaks

```text
tail [OPSI]... [FILE]...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-n N` | Tampilkan `N` baris terakhir (bawaan 10). |
| `-n +N` | Tampilkan mulai dari baris ke-`N`. |
| `-f`, `--follow` | Ikuti penambahan data. |
| `-F` | Ikuti berdasarkan nama dan buka ulang setelah rotasi. |
| `--pid=PID` | Berhenti mengikuti saat proses `PID` selesai. |

**Argument:** satu atau beberapa file.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ tail -n 3 log/aplikasi.log
2026-12-20T08:06:02 ERROR laporan id=79 status=503
2026-12-20T08:08:30 INFO  koneksi-db pulih host=db-01
2026-12-20T08:09:18 INFO  laporan id=80 status=200 durasi=412ms
```

Tiga kejadian terbaru.

```console
$ tail -n +2 data/pegawai.csv | head -2
101,Andi Pratama,Infrastruktur,Lampung,8500000
102,Bunga Lestari,Keamanan,Jakarta,9200000
```

`+2` berarti mulai baris kedua: cara umum membuang judul CSV.

### Penggunaan lanjutan yang aman

```console
$ (sleep 1; echo "2026-12-20T08:10:00 INFO  baru") >> log/aplikasi.log & timeout 4 tail -n 1 -f log/aplikasi.log
2026-12-20T08:09:18 INFO  laporan id=80 status=200 durasi=412ms
2026-12-20T08:10:00 INFO  baru
```

`-f` menampilkan baris yang baru ditambahkan proses lain. `timeout` membatasi contoh ini 4 detik, sehingga exit status-nya `124`.

## Membaca output

Baris apa adanya. Dengan beberapa file, judul `==> nama <==` menunjukkan asal baris.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila file tidak dapat dibaca.
- **Hak akses:** Pengguna biasa. Banyak log di `/var/log` hanya terbaca group `adm` atau root.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memakai `-f` pada log yang dirotasi | Setelah rotasi, output berhenti. Gunakan `-F`. |
| Tertukar `-n 5` dan `-n +5` | Tanpa `+`: 5 baris terakhir. Dengan `+`: mulai baris ke-5. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Tidak ada baris baru saat `-f` | Pastikan aplikasi menulis ke file itu: `sudo lsof file.log`. Program juga dapat menahan output di buffer. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Memantau log autentikasi secara langsung saat menguji perubahan konfigurasi SSH membantu memastikan perubahan berperilaku sesuai harapan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | — |
| Windows (PowerShell) | `Get-Content -Tail 10 -Wait` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Ikuti `log/aplikasi.log`, tetapi tampilkan hanya baris `ERROR` saat muncul.

<details><summary>Buka pembahasan latihan</summary>

`tail -F log/aplikasi.log | grep --line-buffered ERROR`. `--line-buffered` membuat `grep` langsung mencetak setiap baris, bukan menunggu buffer penuh.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-tail
type: single
level: fundamental
question: "Log dirotasi tengah malam dan `tail -f` berhenti menampilkan data. Solusinya?"
options:
  - text: "Matikan rotasi log"
    why: "Menyebabkan disk penuh; bukan solusi."
  - text: "Jalankan dengan `sudo`"
    why: "Masalahnya bukan izin."
  - text: "Gunakan `tail -F`"
    correct: true
    why: "`-F` mengikuti nama file dan membuka file baru setelah rotasi."
  - text: "Gunakan `tail -n 100`"
    why: "Hanya menampilkan sekali lalu selesai."
ref: "Halaman tail: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman tail, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [tail(1) — Linux manual page](https://man7.org/linux/man-pages/man1/tail.1.html)
- [GNU Coreutils: tail](https://www.gnu.org/software/coreutils/manual/html_node/tail-invocation.html)
- Materi terkait: [modul](../../linux/text-processing/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
