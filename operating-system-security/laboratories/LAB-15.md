---
description: "Membuat akun aplikasi dengan hak minimum"
labId: LAB-15
moduleRef: M15
labOs: "Linux dengan Docker"
labLevel: advanced
minutes: 45
verified: tested
---

# LAB-15 — Hak minimum database dan pemulihan

**Diuji** pada 2026-12-24 dengan MariaDB 11.8 di Docker. Sesi interaktif diringkas: baris pemberitahuan `Query OK` tidak ditampilkan.

## Informasi lab

| | |
|---|---|
| ID | LAB-15 |
| Sistem operasi | Linux dengan Docker |
| Tingkat | advanced |
| Perkiraan waktu | 45 menit |
| Alat | Docker, MariaDB 11.8 |
| Dataset | Database fiktif `toko` |
| Prasyarat | Docker; dapat pula memakai MariaDB dari paket distribusi |

## Tujuan

- Membuat akun aplikasi dengan hak minimum.
- Membuktikan pembatasannya.
- Memulihkan backup ke database lain.

## Langkah

Password berikut hanya untuk latihan. Jangan memakainya di tempat lain.

### 1. Jalankan database latihan

```console
$ docker run -d --name lab15 -m 512m -p 127.0.0.1:3307:3306 -e MARIADB_ROOT_PASSWORD=latihan-root mariadb:11
(ID container)
```

Port hanya dibuka ke localhost dan memori dibatasi 512 MB.

### 2. Buat data dan akun

```console
$ docker exec -it lab15 mariadb -uroot -p
MariaDB [(none)]> CREATE DATABASE toko; USE toko;
MariaDB [toko]> CREATE TABLE pesanan (id INT AUTO_INCREMENT PRIMARY KEY, pelanggan VARCHAR(50) NOT NULL, total INT NOT NULL CHECK (total >= 0));
MariaDB [toko]> INSERT INTO pesanan (pelanggan,total) VALUES ('Pelanggan A',150000),('Pelanggan B',275000);
MariaDB [toko]> CREATE USER 'app'@'%' IDENTIFIED BY 'sandi-latihan-1';
MariaDB [toko]> GRANT SELECT, INSERT, UPDATE ON toko.* TO 'app'@'%';
```

Akun aplikasi tidak mendapat `DELETE`, `DROP`, maupun `GRANT`.

### 3. Buktikan pembatasan

```console
$ docker exec -it lab15 mariadb -h127.0.0.1 -uapp -p toko -e 'DROP TABLE pesanan'
ERROR 1142 (42000) at line 1: DROP command denied to user 'app'@'127.0.0.1' for table `toko`.`pesanan`
```

Uji negatif sama pentingnya dengan uji positif.

### 4. Rasakan manfaat transaksi

```console
$ docker exec -it lab15 mariadb -uroot -p toko
MariaDB [toko]> START TRANSACTION; UPDATE pesanan SET total=0; SELECT * FROM pesanan;
|  1 | Pelanggan A |     0 |
|  2 | Pelanggan B |     0 |
MariaDB [toko]> ROLLBACK; SELECT * FROM pesanan;
|  1 | Pelanggan A | 150000 |
|  2 | Pelanggan B | 275000 |
```

`UPDATE` tanpa `WHERE` mengubah semua baris; `ROLLBACK` membatalkannya.

### 5. Backup dan restore

```console
$ docker exec -it lab15 sh -c 'mariadb-dump -uroot -p --single-transaction toko > /tmp/toko.sql && mariadb -uroot -p -e "CREATE DATABASE toko_uji" && mariadb -uroot -p toko_uji < /tmp/toko.sql && mariadb -uroot -p -t -e "SELECT COUNT(*) jumlah, SUM(total) total FROM toko_uji.pesanan"'
+--------+--------+
| jumlah | total  |
+--------+--------+
|      2 | 425000 |
+--------+--------+
```

Dipulihkan ke `toko_uji`, bukan menimpa yang asli. Password diminta beberapa kali.

## Interpretasi

Dua angka membuktikan pemulihan: jumlah baris dan total nilai sama dengan sumbernya. Hak `app` yang sempit membatasi kerusakan bila aplikasinya memiliki celah injection.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| `Can't connect to local server through socket` | Database belum siap; tunggu beberapa detik dan lihat `docker logs lab15`. |
| `ERROR 1045` | Password salah, atau pola host akun tidak cocok. |

## Pembersihan

`docker rm -f lab15`

## Pertanyaan evaluasi

1. Mengapa port ditulis `127.0.0.1:3307:3306`?
2. Mengapa hak `DELETE` tidak diberikan?

<details><summary>Pembahasan</summary>

1. Tanpa alamat, Docker membuka port ke semua antarmuka dan melewati aturan UFW.
2. Aplikasi ini tidak membutuhkannya; penghapusan dapat dilakukan proses terpisah yang diaudit.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Hak minimum | Uji `DROP` ditolak | 4 |
| Transaksi | Rollback dijelaskan | 2 |
| Pemulihan | Jumlah dan total cocok | 4 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
