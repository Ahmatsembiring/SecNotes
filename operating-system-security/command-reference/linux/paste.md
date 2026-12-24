---
command: "paste"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Pengolahan teks"
description: "Menggabungkan baris dari beberapa file secara berdampingan."
synopsis: "paste [OPSI]... [FILE]..."
params: ["-d", "-s"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "—"
  powershell: "for ($i...) { \"$($a[$i])`t$($b[$i])\" }"
spec:
  - { label: "paste(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/paste.1.html" }
  - { label: "GNU Coreutils: paste", url: "https://www.gnu.org/software/coreutils/manual/html_node/paste-invocation.html" }
---

# paste — Menggabungkan baris dari beberapa file secara berdampingan

Menggabungkan baris dari beberapa file secara berdampingan.

| Identitas | Keterangan |
|---|---|
| Nama command | `paste` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Pengolahan teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menyatukan kolom dari sumber berbeda atau mengubah banyak baris menjadi satu baris.

## Cara kerja internal

Baris ke-1 dari semua file digabung, lalu baris ke-2, dan seterusnya, dipisahkan tab. Penggabungan murni berdasarkan posisi, bukan kunci.

## Sintaks

```text
paste [OPSI]... [FILE]...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-d` | Pemisah; bila lebih dari satu karakter, dipakai bergantian. |
| `-s` | Gabungkan semua baris satu file menjadi satu baris. |

**Argument:** beberapa file; `-` berarti standard input.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ cut -d, -f1 data/jabatan.csv > id.txt; cut -d, -f2 data/jabatan.csv > jab.txt; paste id.txt jab.txt | head -3
101	Administrator Linux
102	Analis SOC
103	Pengembang Backend
```

Dua kolom berdampingan dipisah tab.

### Penggunaan lanjutan yang aman

```console
$ cut -d, -f1 data/jabatan.csv | paste -sd, -
101,102,103,104,105,106
```

`-s` membuat satu baris berpemisah koma; praktis untuk opsi seperti `ps -p 1,2,3`.

```console
$ seq 6 | paste -d' ' - - -
1 2 3
4 5 6
```

Tiga `-` membaca input yang sama bergantian: baris menjadi tabel tiga kolom.

## Membaca output

Satu baris gabungan per posisi; kolom kosong bila salah satu file lebih pendek.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` error.
- **Hak akses:** Pengguna biasa. Butuh `r` pada file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memakai `paste` untuk mencocokkan data menurut ID | `paste` tidak memeriksa kunci. Gunakan `join`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Kolom tidak sejajar | File berbeda panjang; bandingkan `wc -l`. |
| Output bertumpuk aneh | Salah satu file memakai CRLF; bersihkan dengan `tr -d '\r'`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Penggabungan berdasarkan posisi dapat menukar data antarpengguna tanpa peringatan; validasi hasilnya untuk laporan akses.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | — |
| Windows (PowerShell) | `for ($i...) { "$($a[$i])`t$($b[$i])" }` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Buat satu baris berisi semua nama kota unik dipisahkan titik koma.

<details><summary>Buka pembahasan latihan</summary>

`tail -n +2 data/pegawai.csv | cut -d, -f4 | sort -u | paste -sd';' -` → `Bandung;Jakarta;Lampung;Surabaya`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-paste
type: single
level: fundamental
question: "Kapan `paste` tepat dan `join` tidak diperlukan?"
options:
  - text: "Saat baris harus dicocokkan menurut ID"
    why: "Itu tugas `join`."
  - text: "Saat file berisi JSON"
    why: "Gunakan `jq`."
  - text: "Saat hanya ada satu file yang ingin diurutkan"
    why: "Gunakan `sort`."
  - text: "Saat kedua file sudah pasti memiliki urutan dan jumlah baris yang sama"
    correct: true
    why: "Penggabungan posisi hanya benar pada syarat itu."
ref: "Halaman paste: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman paste, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [paste(1) — Linux manual page](https://man7.org/linux/man-pages/man1/paste.1.html)
- [GNU Coreutils: paste](https://www.gnu.org/software/coreutils/manual/html_node/paste-invocation.html)
- Materi terkait: [modul](../../linux/text-processing/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
