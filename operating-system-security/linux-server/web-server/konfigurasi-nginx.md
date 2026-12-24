---
description: "Contoh lengkap yang diuji di laboratorium, cara menerapkan, dan membaca kegagalannya."
moduleId: M14
---

# Konfigurasi NGINX dengan TLS dan aplikasi

## Konfigurasi yang diuji

Diuji dengan NGINX 1.24.0 pada Ubuntu 24.04. Nama `latihan.test` memakai domain cadangan untuk pengujian.

```nginx
server {
    listen 80;
    server_name latihan.test;
    return 301 https://$host$request_uri;
}
server {
    listen 443 ssl http2;
    server_name latihan.test;
    root /srv/www/latihan;

    ssl_certificate     /etc/nginx/tls/latihan.crt;
    ssl_certificate_key /etc/nginx/tls/latihan.key;
    server_tokens off;
    access_log /var/log/nginx/latihan.access.log;
    error_log  /var/log/nginx/latihan.error.log warn;

    location / { try_files $uri $uri/ =404; }
    location /app/ {
        proxy_pass http://127.0.0.1:8000/;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_connect_timeout 2s;
    }
}
```

| Baris | Fungsi |
|---|---|
| `return 301 https://...` | Paksa HTTPS |
| `ssl_certificate_key` | Kunci privat; mode 600 milik root |
| `server_tokens off` | Sembunyikan nomor versi |
| `try_files` | Cari file statis, bila tidak ada 404 |
| `proxy_pass .../` | Garis miring di akhir membuang awalan `/app/` |

> [!NOTE]
> Direktif `http2 on;` baru ada sejak NGINX 1.25.1. Pada 1.24.0, `nginx -t` menolaknya dengan `unknown directive "http2"`; kami menemukannya saat menguji contoh ini. Selalu cocokkan dokumentasi dengan versi yang terpasang (`nginx -v`).

## Sertifikat

Untuk laboratorium, sertifikat *self-signed* cukup:

```bash
sudo openssl req -x509 -newkey rsa:2048 -nodes -days 30 -subj "/CN=latihan.test" \
  -addext "subjectAltName=DNS:latihan.test" \
  -keyout /etc/nginx/tls/latihan.key -out /etc/nginx/tls/latihan.crt
```

Uji dengan `curl --cacert`, bukan `-k`, agar verifikasi tetap berjalan. Di server publik gunakan CA seperti Let's Encrypt melalui klien ACME, dan pantau masa berlaku serta keberhasilan perpanjangannya.

## Menerapkan perubahan

```bash
sudo cp -a /etc/nginx /root/nginx-$(date +%F-%H%M)      # cadangan
sudo nginx -t && sudo systemctl reload nginx            # validasi lalu muat ulang
```

`reload` membuat worker baru dengan konfigurasi baru dan membiarkan worker lama menyelesaikan permintaannya. Bila `nginx -t` gagal, konfigurasi lama tetap berjalan.

## 502, 503, dan 504

| Status | Arti di reverse proxy | Periksa |
|---|---|---|
| 502 Bad Gateway | Aplikasi menolak koneksi atau jawabannya tidak sah | Apakah layanan aplikasi hidup? |
| 503 Service Unavailable | Sengaja ditolak: kelebihan beban, pemeliharaan, atau semua backend dianggap mati | Batas koneksi, health check |
| 504 Gateway Timeout | Aplikasi tersambung tetapi terlalu lama | Query lambat, `proxy_read_timeout` |

Rekaman ketika aplikasi latihan dihentikan:

```text
502
[error] connect() failed (111: Connection refused) while connecting to upstream, client: 127.0.0.1, server: latihan.test, request: "GET /app/ HTTP/2.0", upstream: "http://127.0.0.1:8000/"
```

Error log menyebut penyebabnya dengan tepat: `Connection refused` ke `127.0.0.1:8000`. Langkah berikutnya `systemctl status` layanan aplikasi, bukan mengutak-atik NGINX.

## PHP-FPM

```nginx
location ~ \.php$ {
    include snippets/fastcgi-php.conf;
    fastcgi_pass unix:/run/php/php8.3-fpm.sock;
}
```

502 pada PHP biasanya berarti FPM mati, path soket salah, atau `www-data` tidak berhak membuka soket.

## Daftar periksa keamanan

- Aplikasi mendengarkan di `127.0.0.1`, bukan `0.0.0.0`.
- Pemilik file situs bukan `www-data`; web server hanya perlu membaca. Folder unggahan tidak boleh mengeksekusi skrip.
- `.git`, `.env`, dan cadangan tidak berada di document root.
- Header keamanan dipasang: lihat [Security Headers](../../../http-reference/security-headers/INDEX.md).
- Directory listing mati (`autoindex off`, `Options -Indexes`).

## Referensi

- [NGINX: ngx_http_proxy_module](https://nginx.org/en/docs/http/ngx_http_proxy_module.html)
- [NGINX: ngx_http_v2_module](https://nginx.org/en/docs/http/ngx_http_v2_module.html)
- [Mozilla SSL Configuration Generator](https://ssl-config.mozilla.org/)
