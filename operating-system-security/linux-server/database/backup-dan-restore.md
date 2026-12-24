---
description: "Backup logis yang konsisten dan cara membuktikan hasil pemulihannya."
moduleId: M15
---

# Backup dan restore database

Menyalin folder data saat database berjalan **bukan** backup: file di disk bisa berada di tengah penulisan.

| Jenis | Alat | Kelebihan | Batasan |
|---|---|---|---|
| Logis | `mariadb-dump`, `mysqldump`, `pg_dump` | Portabel, dapat memilih tabel | Lambat untuk data besar |
| Fisik | `mariadb-backup`, `pg_basebackup` | Cepat | Terikat versi |
| Log transaksi | binlog, arsip WAL | Kembali ke detik tertentu | Butuh backup dasar |

## MariaDB

```bash
mariadb-dump --single-transaction --routines toko > toko.sql
mariadb -e 'CREATE DATABASE toko_uji'
mariadb toko_uji < toko.sql
mariadb -t -e 'SELECT COUNT(*) jumlah, SUM(total) total FROM toko.pesanan;
               SELECT COUNT(*) jumlah, SUM(total) total FROM toko_uji.pesanan'
```

`--single-transaction` mengambil gambaran konsisten tanpa mengunci tabel InnoDB. Hasil di laboratorium: keduanya 2 baris dengan total 425000.

## PostgreSQL

```bash
pg_dump -Fc toko > toko.dump
createdb toko_uji
pg_restore -d toko_uji toko.dump
psql -d toko_uji -c 'SELECT count(*), sum(total) FROM pesanan'
```

`-Fc` adalah format terkompresi yang dapat dipulihkan sebagian atau paralel. `pg_dump` tidak menyertakan role; cadangkan dengan `pg_dumpall --globals-only`.

## Pemulihan yang benar

1. Pulihkan ke database **baru**, bukan menimpa yang lama.
2. Bandingkan jumlah baris, total, dan data terbaru.
3. Jalankan aplikasi terhadap salinan itu.
4. Catat lamanya. Itulah RTO Anda yang sebenarnya.

## Kredensial untuk backup otomatis

Password di command line terlihat oleh `ps`. Gunakan file opsi `~/.my.cnf` atau `~/.pgpass` bermode 600, dengan akun khusus yang hanya boleh membaca.

## Referensi

- [mariadb-dump](https://mariadb.com/docs/server/clients-and-utilities/backup-restore-and-import-clients/mariadb-dump)
- [PostgreSQL 17: Backup and Restore](https://www.postgresql.org/docs/17/backup.html)
