---
description: "Menguji wildcard sebelum bertindak"
labId: LAB-03
moduleRef: M03
labOs: "Linux"
labLevel: beginner
minutes: 25
verified: tested
---

# LAB-03 — Operasi file yang aman

**Diuji** pada 2026-12-24 di container Ubuntu 24.04. Output di bawah adalah rekaman; PID, waktu, dan ukuran Anda akan berbeda.

## Informasi lab

| | |
|---|---|
| ID | LAB-03 |
| Sistem operasi | Linux |
| Tingkat | beginner |
| Perkiraan waktu | 25 menit |
| Alat | coreutils |
| Dataset | Dataset latihan |
| Prasyarat | LAB-01 |

## Tujuan

- Menguji wildcard sebelum bertindak.
- Menyalin dengan cadangan dan verifikasi.
- Menghapus tanpa kejutan.

## Langkah

### 1. Uji pola lebih dulu

```console
$ ls -d -- arsip/*.txt; ls -d -- arsip/*.pdf
arsip/laporan-2026-11.txt
arsip/laporan-2026-12.txt
ls: cannot access 'arsip/*.pdf': No such file or directory
```

Pola kedua tidak cocok dengan apa pun, sehingga `ls` menerima teks `arsip/*.pdf` apa adanya.

### 2. Salin dan buktikan

```console
$ mkdir -p cadangan && cp -a proyek cadangan/ && diff -r proyek cadangan/proyek && echo "identik"
identik
```

`&&` memastikan langkah berikutnya hanya berjalan bila yang sebelumnya berhasil.

### 3. Cegah penimpaan

```console
$ echo versi-baru > sementara.txt; cp -n sementara.txt catatan.txt; head -1 catatan.txt
cp: warning: behavior of -n is non-portable and may change in future; use --update=none instead
Catatan latihan administrasi sistem
```

`-n` tidak menimpa. Isi `catatan.txt` tetap.

### 4. Nama yang sulit

```console
$ touch -- '-rf' 'laporan akhir.txt'; ls -1 -- *akhir* ./-rf; rm -v -- -rf 'laporan akhir.txt'
./-rf
laporan akhir.txt
removed '-rf'
removed 'laporan akhir.txt'
```

`--` mengakhiri opsi sehingga nama `-rf` diperlakukan sebagai file.

### 5. Lindungi dari variabel kosong

```console
$ (unset DIR; echo "akan menghapus: ${DIR:?DIR belum diisi}/*"); echo "exit=$?"
bash: line 21: DIR: DIR belum diisi
exit=1
```

`${DIR:?}` menghentikan command sebelum menjadi `/*`.

## Interpretasi

Setiap perubahan mengikuti urutan sama: lihat sasaran, kerjakan, buktikan. Command yang diam bukan bukti keberhasilan; `diff` dan exit status adalah buktinya.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| `cp: -r not specified; omitting directory` | Gunakan `cp -a` untuk direktori. |

## Pembersihan

`rm -r -- cadangan sementara.txt`

## Pertanyaan evaluasi

1. Mengapa `rm *akhir*` dan `rm laporan akhir.txt` berbeda hasilnya?
2. Apa risiko `rm -rf $DIR/*`?

<details><summary>Pembahasan</summary>

1. Hasil perluasan wildcard tetap satu nama utuh, sedangkan `laporan akhir.txt` tanpa kutip dipecah menjadi dua argument.
2. Bila `DIR` kosong menjadi `rm -rf /*`. Gunakan `"${DIR:?}"`.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Uji pola | `ls` dijalankan sebelum `rm` | 3 |
| Verifikasi salinan | `diff -r` tanpa perbedaan | 4 |
| Nama khusus | File `-rf` dihapus dengan benar | 3 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
