---
description: "Membuat folder kerja satu group tanpa 777"
labId: LAB-05
moduleRef: M05
labOs: "Linux"
labLevel: intermediate
minutes: 35
verified: tested
---

# LAB-05 — Folder bersama dengan hak minimum

**Diuji** pada 2026-12-24 di container Ubuntu 24.04. Output di bawah adalah rekaman; PID, waktu, dan ukuran Anda akan berbeda.

## Informasi lab

| | |
|---|---|
| ID | LAB-05 |
| Sistem operasi | Linux |
| Tingkat | intermediate |
| Perkiraan waktu | 35 menit |
| Alat | sudo, acl |
| Dataset | `/srv/bersama` (dibuat pada lab) |
| Prasyarat | LAB-01; tiga akun latihan `siswa`, `budi`, `citra` dan group `proyek` (lihat halaman Menyiapkan lingkungan) |

## Tujuan

- Membuat folder kerja satu group tanpa 777.
- Memberi hak baca kepada satu orang lewat ACL.
- Membuktikan siapa yang bisa dan tidak bisa.

## Langkah

### 1. Rancang dulu

`siswa` dan `budi` (anggota `proyek`) boleh membaca dan menulis. `citra` hanya membaca. Orang lain tidak boleh masuk.

### 2. Buat folder

```console
$ sudo install -d -o root -g proyek -m 2770 /srv/bersama; ls -ld /srv/bersama
drwxrws--- 2 root proyek 4096 Dec 24 04:28 /srv/bersama
```

Huruf `s` menandakan SGID: file baru akan memiliki group `proyek`.

### 3. Uji dan temukan masalahnya

```console
$ sudo -u siswa bash -c 'umask 022; echo rencana > /srv/bersama/a.txt; ls -l /srv/bersama/a.txt'; sudo -u budi bash -c 'echo tambah >> /srv/bersama/a.txt'
-rw-r--r-- 1 siswa proyek 8 Dec 24 04:28 /srv/bersama/a.txt
bash: line 1: /srv/bersama/a.txt: Permission denied
```

Group sudah benar, tetapi `umask 022` menghilangkan hak tulis group.

### 4. Tambahkan default ACL dan akses citra

```console
$ sudo setfacl -m u:citra:rx,d:u:citra:rx,d:g:proyek:rwx /srv/bersama; getfacl -p /srv/bersama
# file: /srv/bersama
# owner: root
# group: proyek
# flags: -s-
user::rwx
user:citra:r-x
group::rwx
mask::rwx
other::---
default:user::rwx
default:user:citra:r-x
default:group::rwx
default:group:proyek:rwx
default:mask::rwx
default:other::---
```

Awalan `default:` hanya berlaku untuk file yang dibuat sesudahnya.

### 5. Uji semua peran

```console
$ sudo -u siswa bash -c 'echo v2 > /srv/bersama/b.txt'; sudo -u budi bash -c 'echo ok >> /srv/bersama/b.txt && echo "budi menulis"'; sudo -u citra cat /srv/bersama/b.txt; sudo -u citra bash -c 'echo x >> /srv/bersama/b.txt'
budi menulis
v2
ok
bash: line 1: /srv/bersama/b.txt: Permission denied
```

Tiga peran, tiga hasil yang sesuai rancangan.

## Interpretasi

SGID menjaga **group**, default ACL menjaga **hak** group terhadap `umask`. File `a.txt` yang dibuat sebelum ACL tidak ikut berubah; perbaiki dengan `setfacl -m g:proyek:rwX`.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| Hak efektif lebih kecil dari yang diberikan | Baris `mask::` membatasi; lihat keterangan `#effective`. |
| Anggota baru tetap ditolak | Login ulang agar group terbaca. |

## Pembersihan

`sudo rm -r /srv/bersama`

## Pertanyaan evaluasi

1. Mengapa solusi `chmod 777` ditolak?
2. Mengapa `budi` gagal menulis `a.txt` padahal anggota group?

<details><summary>Pembahasan</summary>

1. Semua akun, termasuk akun layanan yang disusupi, dapat membaca, mengubah, dan menghapus.
2. File dibuat dengan mode 644 karena `umask 022`, sehingga group hanya boleh membaca.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Rancangan | Tabel siapa boleh apa ditulis sebelum bekerja | 3 |
| Pembuktian | Uji positif dan negatif untuk ketiga akun | 5 |
| Penjelasan | Peran SGID dan default ACL dibedakan | 2 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
