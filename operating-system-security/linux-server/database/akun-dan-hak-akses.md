---
description: "Hak minimum untuk aplikasi, dibuktikan pada MariaDB 11.8 dan PostgreSQL 17."
moduleId: M15
---

# Layanan, koneksi, akun, dan transaksi

## Perbandingan

| | MySQL | MariaDB | PostgreSQL |
|---|---|---|---|
| Port | 3306 | 3306 | 5432 |
| Layanan (Debian/Ubuntu) | `mysql` | `mariadb` | `postgresql` |
| Klien | `mysql` | `mariadb` | `psql` |
| Identitas akun | `'nama'@'host'` | `'nama'@'host'` | Role; asal koneksi diatur `pg_hba.conf` |
| Alat backup logis | `mysqldump` | `mariadb-dump` | `pg_dump` |

MariaDB berawal dari turunan MySQL, tetapi keduanya sudah berbeda. Jangan menganggap dump atau fitur selalu kompatibel.

## Lokal atau jarak jauh

Koneksi lokal memakai **Unix socket** dan dapat mengenali pengguna OS (`auth_socket`/`unix_socket`, `peer`). Koneksi jarak jauh memakai TCP dan harus dibatasi tiga lapis:

1. Alamat dengar: `bind-address` (MySQL/MariaDB) atau `listen_addresses` (PostgreSQL). Bawaan paket Ubuntu adalah lokal saja.
2. Akun: dibatasi asalnya, `'app'@'172.30.0.%'` atau baris `pg_hba.conf`.
3. Firewall: hanya server aplikasi yang boleh ke port database.

## Akun aplikasi dengan hak minimum

Data dan password berikut fiktif. MariaDB:

```sql
CREATE USER 'app'@'172.30.0.%' IDENTIFIED BY 'sandi-latihan-1';
GRANT SELECT, INSERT, UPDATE ON toko.* TO 'app'@'172.30.0.%';
```

PostgreSQL:

```sql
CREATE ROLE app LOGIN PASSWORD 'sandi-latihan-1' CONNECTION LIMIT 20;
GRANT CONNECT ON DATABASE toko TO app;
GRANT USAGE ON SCHEMA public TO app;
GRANT SELECT, INSERT, UPDATE ON pesanan TO app;
```

Buktikan bahwa pembatasan bekerja. Hasil saat akun `app` mencoba menghapus tabel:

```text
MariaDB   : ERROR 1142 (42000): DROP command denied to user 'app'@'172.30.0.4' for table `toko`.`pesanan`
PostgreSQL: ERROR:  must be owner of table pesanan
```

Bila aplikasi terkena SQL injection, pembatasan ini menahan kerusakannya. Pisahkan akun aplikasi, migrasi, backup, dan administrator.

## Transaksi

Transaksi membuat beberapa perubahan berhasil semua atau batal semua (**ACID**).

```sql
START TRANSACTION;
UPDATE pesanan SET total = 0;     -- lupa WHERE!
SELECT * FROM pesanan;            -- terlihat salah
ROLLBACK;                         -- kembali seperti semula
```

Kebiasaan aman untuk perubahan manual: mulai transaksi, jalankan, periksa jumlah baris, baru `COMMIT`. Ingat bahwa DDL di MySQL/MariaDB (`DROP`, `ALTER`) melakukan commit otomatis dan tidak dapat di-rollback; di PostgreSQL sebagian besar dapat.

## Log

| Log | Guna |
|---|---|
| Error log / journal | Gagal mulai, koneksi ditolak |
| Slow query log, `log_min_duration_statement` | Mencari query lambat |
| Audit (plugin / pgAudit) | Siapa mengakses data apa |

General log mencatat semua query, termasuk data pribadi; aktifkan hanya sebentar.

## Troubleshooting koneksi

| Pesan | Arti |
|---|---|
| `Connection refused` | Layanan mati atau hanya mendengarkan di localhost |
| `ERROR 1045 Access denied` | Password atau pasangan user@host salah |
| `no pg_hba.conf entry for host` | Asal koneksi belum diizinkan di PostgreSQL |
| `Too many connections` / `too many clients already` | Batas tercapai; periksa kebocoran koneksi dan pakai *pool* sebelum menaikkan batas |

## Referensi

- [MariaDB: GRANT](https://mariadb.com/docs/server/reference/sql-statements/account-management-sql-statements/grant)
- [PostgreSQL 17: GRANT](https://www.postgresql.org/docs/17/sql-grant.html), [pg_hba.conf](https://www.postgresql.org/docs/17/auth-pg-hba-conf.html)
- [MySQL 8.4: Access Control](https://dev.mysql.com/doc/refman/8.4/en/access-control.html)
