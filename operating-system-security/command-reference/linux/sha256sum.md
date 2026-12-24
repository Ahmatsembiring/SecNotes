---
command: "sha256sum"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Server & keamanan"
description: "Menghitung dan memeriksa checksum SHA-256."
synopsis: "sha256sum [OPSI] [FILE...]"
params: ["-c FILE", "--quiet", "--status", "--ignore-missing", "-b"]
privilege: "Hak baca pada file"
verified: tested
equivalents:
  cmd: "certutil -hashfile"
  powershell: "Get-FileHash"
spec:
  - { label: "sha256sum(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/sha256sum.1.html" }
  - { label: "GNU Coreutils: sha2-utilities", url: "https://www.gnu.org/software/coreutils/manual/html_node/sha2-utilities.html" }
---

# sha256sum — Menghitung dan memeriksa checksum SHA-256

Menghitung dan memeriksa checksum SHA-256.

| Identitas | Keterangan |
|---|---|
| Nama command | `sha256sum` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Server & keamanan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Membuktikan file tidak berubah sejak checksum dicatat.

## Cara kerja internal

Menghitung hash 256-bit dari seluruh isi file. Perubahan satu bit menghasilkan nilai yang sama sekali berbeda, dan secara praktis tidak mungkin membuat dua file berbeda dengan hash sama.

## Sintaks

```text
sha256sum [OPSI] [FILE...]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-c FILE` | Periksa terhadap daftar. |
| `--quiet` | Hanya tampilkan yang gagal. |
| `--status` | Tanpa output; hanya exit status. |
| `--ignore-missing` | Abaikan file yang tidak ada. |
| `-b` | Mode biner (tidak berbeda di Linux). |

**Argument:** file; tanpa argument membaca standard input.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ sha256sum catatan.txt > catatan.sha256; sha256sum -c catatan.sha256
catatan.txt: OK
```

Catat, lalu verifikasi.

```console
$ echo "ubah" >> catatan.txt; sha256sum -c catatan.sha256; echo "exit=$?"
catatan.txt: FAILED
sha256sum: WARNING: 1 computed checksum did NOT match
exit=1
```

Perubahan terdeteksi.

### Penggunaan lanjutan yang aman

```console
$ find proyek -type f -print0 | sort -z | xargs -0 sha256sum > dasar.sha256; sha256sum -c --quiet dasar.sha256 && echo "utuh"
utuh
```

Baseline untuk seluruh direktori.

## Membaca output

| Bagian output | Arti |
|---|---|
| 64 karakter heksadesimal, dua spasi, nama file | Hash dan sumbernya |
| `OK` / `FAILED` | Cocok / berubah |

## Exit code dan hak akses

- **Exit code:** `0` semua cocok; `1` ada yang gagal atau tidak terbaca.
- **Hak akses:** Hak baca pada file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menyimpan daftar checksum di direktori yang sama | Orang yang mengubah file dapat mengubah checksum. Simpan di host lain. |
| Menganggap checksum dari situs yang sama membuktikan keaslian | Hanya membuktikan keutuhan. Keaslian memerlukan tanda tangan digital. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `no properly formatted checksum lines found` | Format harus hash, dua spasi, nama; periksa akhir baris CRLF. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Dasar pemantauan integritas dan pencatatan bukti. Jangan memakai MD5 atau SHA-1 untuk keamanan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `certutil -hashfile` |
| Windows (PowerShell) | `Get-FileHash` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Verifikasi file unduhan terhadap hash yang tertulis di situs tanpa membandingkan dengan mata.

<details><summary>Buka pembahasan latihan</summary>

`echo 'HASH  file.iso' | sha256sum -c -`. Perhatikan dua spasi.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-sha256sum
type: single
level: fundamental
question: "Apa yang dibuktikan oleh SHA-256 yang cocok?"
options:
  - text: "Identitas pembuat file"
    why: "Memerlukan tanda tangan digital."
  - text: "File terenkripsi"
    why: "Hash bukan enkripsi."
  - text: "Isi file sama dengan saat hash dicatat"
    correct: true
    why: "Integritas terhadap nilai acuan yang Anda percayai."
  - text: "File bebas malware"
    why: "Hash tidak menilai isi."
ref: "Halaman sha256sum: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman sha256sum, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [sha256sum(1) — Linux manual page](https://man7.org/linux/man-pages/man1/sha256sum.1.html)
- [GNU Coreutils: sha2-utilities](https://www.gnu.org/software/coreutils/manual/html_node/sha2-utilities.html)
- Materi terkait: [modul](../../security/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
