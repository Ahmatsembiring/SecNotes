---
description: "Membuktikan bahwa nama dan data adalah dua hal berbeda"
labId: LAB-02
moduleRef: M02
labOs: "Linux"
labLevel: fundamental
minutes: 25
verified: tested
---

# LAB-02 — Inode, tautan, dan file terhapus

**Diuji** pada 2026-12-24 di container Ubuntu 24.04. Output di bawah adalah rekaman; PID, waktu, dan ukuran Anda akan berbeda.

## Informasi lab

| | |
|---|---|
| ID | LAB-02 |
| Sistem operasi | Linux |
| Tingkat | fundamental |
| Perkiraan waktu | 25 menit |
| Alat | coreutils |
| Dataset | Dataset latihan |
| Prasyarat | LAB-01 |

## Tujuan

- Membuktikan bahwa nama dan data adalah dua hal berbeda.
- Membedakan hard link dan symbolic link.
- Membaca metadata dengan stat.

## Langkah

### 1. Buat dua jenis tautan

```console
$ ln catatan.txt keras.txt; ln -s catatan.txt lunak.txt; ls -li catatan.txt keras.txt lunak.txt
265674 -rw-r--r-- 2 siswa siswa 260 Dec 20 08:00 catatan.txt
265674 -rw-r--r-- 2 siswa siswa 260 Dec 20 08:00 keras.txt
266014 lrwxrwxrwx 1 siswa siswa  11 Dec 24 04:28 lunak.txt -> catatan.txt
```

Kolom pertama adalah inode, kolom ketiga jumlah tautan. Tebak dulu mana yang bernomor sama.

### 2. Baca metadata

```console
$ stat -c 'inode=%i tautan=%h ukuran=%s mode=%a nama=%N' catatan.txt lunak.txt
inode=265674 tautan=2 ukuran=260 mode=644 nama='catatan.txt'
inode=266014 tautan=1 ukuran=11 mode=777 nama='lunak.txt' -> 'catatan.txt'
```

Ukuran `lunak.txt` adalah panjang teks nama targetnya.

### 3. Hapus nama asli

```console
$ rm catatan.txt; wc -c keras.txt; cat lunak.txt
260 keras.txt
cat: lunak.txt: No such file or directory
```

Data masih ada lewat `keras.txt`; `lunak.txt` menunjuk nama yang sudah hilang.

### 4. Pulihkan

```console
$ mv keras.txt catatan.txt; cat lunak.txt | head -1; stat -c 'tautan=%h' catatan.txt
Catatan latihan administrasi sistem
tautan=1
```

Begitu nama itu ada lagi, symbolic link kembali berfungsi.

### 5. Temukan symbolic link rusak

```console
$ ln -s tidak-ada rusak; find . -xtype l
./rusak
```

`-xtype l` cocok dengan tautan yang targetnya tidak ada.

## Interpretasi

Menghapus file berarti menghapus satu nama. Data dibebaskan setelah jumlah tautan dan jumlah proses yang membukanya sama-sama nol.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| `Invalid cross-device link` | Hard link tidak dapat melintasi filesystem; gunakan `ln -s`. |

## Pembersihan

`rm -- lunak.txt rusak`

## Pertanyaan evaluasi

1. Mengapa ukuran `lunak.txt` 11 byte?
2. File log 20 GB dihapus tetapi `df` tidak berubah. Apa langkah berikutnya?

<details><summary>Pembahasan</summary>

1. Symbolic link menyimpan teks path target, yaitu `catatan.txt` yang panjangnya 11 karakter.
2. Cari proses yang masih membukanya dengan `sudo lsof +L1`, lalu minta layanan membuka ulang log atau mulai ulang.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Tautan | Nomor inode dibaca dan dijelaskan | 4 |
| Penghapusan | Alasan data tetap ada benar | 4 |
| Pembersihan | Tautan latihan dihapus | 2 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
