---
description: "Validasi input, exit code, logging, file sementara, dan pemeriksaan otomatis."
moduleId: M11
---

# Penanganan kesalahan dan skrip yang aman

## Validasi sebelum bekerja

```bash
jumlah=${1:?Pemakaian: $0 JUMLAH}
[[ $jumlah =~ ^[1-9][0-9]*$ ]] || { echo "JUMLAH harus bilangan positif" >&2; exit 2; }
```

Tolak lebih awal, tulis alasannya ke stderr, dan gunakan exit code yang konsisten:

| Kode | Kesepakatan umum |
|---|---|
| 0 | Berhasil |
| 1 | Kegagalan umum atau kondisi tidak terpenuhi |
| 2 | Pemakaian salah |
| 126 / 127 | Tidak dapat dijalankan / tidak ditemukan |
| 128+N | Berakhir karena sinyal N |

## File sementara dan pembersihan

```bash
kerja=$(mktemp -d)
trap 'rm -rf -- "$kerja"' EXIT
```

`mktemp` membuat nama acak bermode 700, menghindari tebakan nama di `/tmp`. `trap ... EXIT` berjalan pada akhir normal maupun saat gagal.

## Menulis hasil secara atomik

Tulis ke nama sementara di filesystem yang sama, verifikasi, lalu `mv`. Pembaca tidak pernah melihat file setengah jadi. Proyek `cadangan.sh` menerapkan pola ini.

## Lima kesalahan yang berbahaya

| Buruk | Mengapa | Baik |
|---|---|---|
| `rm -rf $DIR/*` | `DIR` kosong menjadi `/*` | `rm -rf -- "${DIR:?}"/*` |
| `eval "$input"` | Menjalankan apa pun yang diketik | Hindari `eval`; pakai array atau `case` |
| `bash -c "ls $nama"` | Nama berisi `; rm` ikut dijalankan | `ls -- "$nama"` |
| Password di dalam skrip | Terbaca lewat backup, git, dan `ps` | File `600`, `LoadCredential=` systemd, atau secret manager |
| `curl URL \| bash` | Kode belum dibaca | Unduh, baca, cocokkan checksum |

Kesalahan ketiga adalah **command injection**, kategori yang sama dengan [A03 Injection](../../../owasp-top10/A03-injection.md) pada aplikasi web.

## Memeriksa sebelum menjalankan

```bash
bash -n skrip.sh         # sintaks saja
shellcheck skrip.sh      # kesalahan umum: kutip hilang, variabel tak terpakai
bash -x skrip.sh         # jejak setiap command
```

Beri skrip yang mengubah data opsi `--dry-run` yang hanya mencetak rencana.

## Memilih bahasa

Bash unggul untuk merangkai command. Bila butuh struktur data bertingkat, banyak aritmetika, atau lebih dari sekitar 200 baris, Python lebih mudah dipelihara.

## Referensi

- [ShellCheck](https://www.shellcheck.net/)
- [Bash Manual: The Set Builtin](https://www.gnu.org/software/bash/manual/html_node/The-Set-Builtin.html)
