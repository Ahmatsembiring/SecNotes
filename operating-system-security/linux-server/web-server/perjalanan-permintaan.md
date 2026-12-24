---
description: "Dari klien melalui DNS, reverse proxy, web server, aplikasi, sampai database."
moduleId: M14
---

# Perjalanan sebuah permintaan

```mermaid
flowchart LR
  C["Client"] -->|"1. nama → IP"| D["DNS"]
  C -->|"2. HTTPS"| P["Reverse Proxy<br/>TLS, batas laju, cache"]
  P -->|"3. HTTP"| W["Web Server<br/>file statis, routing"]
  W -->|"4. FastCGI / HTTP"| A["Application<br/>PHP-FPM, Node, Python"]
  A -->|"5. SQL"| B[("Database")]
```

Satu NGINX sering merangkap reverse proxy dan web server.

| Tahap | Gejala bila gagal | Bukti pertama |
|---|---|---|
| 1 DNS | Nama tidak ditemukan | `getent hosts`, `dig` |
| 2 Proxy | *Refused*, *timeout*, kesalahan sertifikat | `curl -v` |
| 3 Web server | 403, 404 | access log, error log |
| 4 Aplikasi | **502, 503, 504** | error log proxy, journal aplikasi |
| 5 Database | 500 atau 503 dari aplikasi | log aplikasi |

## Statis dan dinamis

**Statis**: file dikirim apa adanya dari *document root*. **Dinamis**: aplikasi menghasilkan isi untuk setiap permintaan. NGINX tidak menjalankan PHP; ia meneruskan ke **PHP-FPM** melalui soket FastCGI. Apache dapat memakai cara yang sama lewat `mod_proxy_fcgi`.

## Apache dan NGINX

| | Apache | NGINX |
|---|---|---|
| Model | Proses/thread per koneksi (MPM event lebih hemat) | Satu worker melayani ribuan koneksi secara asinkron |
| Konfigurasi per folder | `.htaccess` | Tidak ada |
| Lokasi di Debian/Ubuntu | `/etc/apache2/sites-available` | `/etc/nginx/sites-available` |
| Validasi | `apachectl configtest` | `nginx -t` |
| Kekuatan | Modul luas, hosting bersama | Reverse proxy, file statis |

## Memilih virtual host

Satu alamat IP dapat melayani banyak situs. Server memilih berdasarkan header **`Host`** (dan SNI pada TLS). Permintaan dengan nama yang tidak dikenal jatuh ke *default server*. Buat default yang tidak membocorkan apa pun, misalnya `return 444;` di NGINX.

Aplikasi tidak boleh mempercayai `Host` atau `X-Forwarded-For` begitu saja, karena klien dapat mengisinya. Percayai hanya nilai yang ditetapkan proxy Anda sendiri.

## Referensi

- [NGINX: Beginner's Guide](https://nginx.org/en/docs/beginners_guide.html)
- [Apache HTTP Server: Name-based Virtual Hosts](https://httpd.apache.org/docs/2.4/vhosts/name-based.html)
