---
command: "join"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Pengolahan teks"
description: "Menggabungkan dua file berdasarkan kolom kunci yang sama."
synopsis: "join [OPSI]... FILE1 FILE2"
params: ["-t", "-1 N", "-2 N", "-a N", "-v N", "-o", "-e"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "—"
  powershell: "Hashtable + ForEach-Object"
spec:
  - { label: "join(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/join.1.html" }
  - { label: "GNU Coreutils: join", url: "https://www.gnu.org/software/coreutils/manual/html_node/join-invocation.html" }
---

# join — Menggabungkan dua file berdasarkan kolom kunci yang sama

Menggabungkan dua file berdasarkan kolom kunci yang sama.

| Identitas | Keterangan |
|---|---|
| Nama command | `join` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Pengolahan teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Versi command line dari `JOIN` pada database, misalnya mencocokkan ID pegawai dengan jabatannya.

## Cara kerja internal

Kedua file dibaca serempak sambil membandingkan kunci (*merge join*). Karena itu keduanya wajib terurut menurut kunci dengan locale yang sama.

## Sintaks

```text
join [OPSI]... FILE1 FILE2
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-t` | Pemisah kolom. |
| `-1 N`, `-2 N` | Kolom kunci pada file 1 dan file 2. |
| `-a N` | Sertakan juga baris file `N` yang tidak punya pasangan. |
| `-v N` | Hanya baris file `N` yang tidak punya pasangan. |
| `-o` | Format output, mis. `-o 1.2,2.2`. |
| `-e` | Teks pengganti kolom kosong. |

**Argument:** tepat dua file; salah satunya boleh `-`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ join -t, <(tail -n +2 data/pegawai.csv) data/jabatan.csv | cut -d, -f1,2,6 | head -4
101,Andi Pratama,Administrator Linux
102,Bunga Lestari,Analis SOC
103,Cahyo Nugroho,Pengembang Backend
104,Dewi Anggraini,Insinyur Keamanan
```

`<( )` (*process substitution*) memberikan hasil command seolah-olah file.

### Penggunaan lanjutan yang aman

```console
$ join -t, -v 1 <(tail -n +2 data/pegawai.csv) data/jabatan.csv
107,Gilang Ramadhan,Dukungan,Lampung,6500000
108,Hana Wijaya,Dukungan,Bandung,6700000
```

Pegawai tanpa data jabatan: pola untuk menemukan ketidaksesuaian dua sistem.

## Membaca output

Kunci lebih dulu, lalu sisa kolom file 1, lalu sisa kolom file 2.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` error, termasuk input tidak terurut.
- **Hak akses:** Pengguna biasa. Butuh `r` pada kedua file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Input belum diurutkan | Pasangan terlewat. Urutkan dengan `sort -t, -k1,1`. |
| Mengurutkan dengan `sort -n` | `join` mengharapkan urutan teks, bukan angka. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `file 1 is not in sorted order` | Urutkan kedua file dengan `LC_ALL=C sort` dan jalankan `LC_ALL=C join`. |
| Tidak ada hasil | Pemisah salah atau ada spasi/CRLF pada kunci. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Membandingkan daftar akun sistem dengan daftar pegawai aktif (`-v`) mengungkap akun yatim yang seharusnya dinonaktifkan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | — |
| Windows (PowerShell) | `Hashtable + ForEach-Object` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan nama dan jabatan semua pegawai, dengan tulisan `BELUM` bagi yang tidak punya data jabatan.

<details><summary>Buka pembahasan latihan</summary>

`join -t, -a 1 -e BELUM -o 1.2,2.2 <(tail -n +2 data/pegawai.csv) data/jabatan.csv`. `-a 1` mempertahankan pegawai tanpa pasangan; `-e` mengisi kolom kosong dan membutuhkan `-o`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-join
type: single
level: fundamental
question: "Anda ingin menemukan akun di `akun.txt` yang tidak ada di `pegawai.txt`. Keduanya terurut. Pilihan tepat?"
options:
  - text: "`join -v 1 akun.txt pegawai.txt`"
    correct: true
    why: "`-v 1` hanya mencetak baris file 1 yang tidak berpasangan."
  - text: "`join akun.txt pegawai.txt`"
    why: "Menampilkan yang cocok, kebalikannya."
  - text: "`paste akun.txt pegawai.txt`"
    why: "Menggabungkan posisi tanpa membandingkan."
  - text: "`join -a 1 akun.txt pegawai.txt`"
    why: "Menampilkan semua dari file 1, termasuk yang cocok."
ref: "Halaman join: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman join, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [join(1) — Linux manual page](https://man7.org/linux/man-pages/man1/join.1.html)
- [GNU Coreutils: join](https://www.gnu.org/software/coreutils/manual/html_node/join-invocation.html)
- Materi terkait: [modul](../../linux/text-processing/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
