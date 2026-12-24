---
description: "Memeriksa alur HTTP ke HTTPS ke aplikasi"
labId: LAB-14
moduleRef: M14
labOs: "Linux dengan systemd"
labLevel: advanced
minutes: 60
verified: tested
---

# LAB-14 — Reverse proxy, TLS, dan gangguan 502

**Diuji** pada 2026-12-24 di container Ubuntu 24.04. Output di bawah adalah rekaman; PID, waktu, dan ukuran Anda akan berbeda.

## Informasi lab

| | |
|---|---|
| ID | LAB-14 |
| Sistem operasi | Linux dengan systemd |
| Tingkat | advanced |
| Perkiraan waktu | 60 menit |
| Alat | NGINX, OpenSSL, Python 3 |
| Dataset | Situs `latihan.test` dan aplikasi kecil (konfigurasi di modul M14) |
| Prasyarat | LAB-08, LAB-09; konfigurasi dari artikel Konfigurasi NGINX sudah terpasang |

## Tujuan

- Memeriksa alur HTTP ke HTTPS ke aplikasi.
- Memicu dan mendiagnosis 502.
- Memvalidasi perbaikan dari sisi pengguna.

## Langkah

Agar command ringkas, buat fungsi: `C() { curl -sS --cacert /etc/nginx/tls/latihan.crt --resolve latihan.test:443:127.0.0.1 --resolve latihan.test:80:127.0.0.1 "$@"; }`. Verifikasi sertifikat tetap aktif.

### 1. Validasi konfigurasi

```console
$ sudo nginx -t
nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
nginx: configuration file /etc/nginx/nginx.conf test is successful
```

Selalu sebelum reload.

### 2. Telusuri alur normal

```console
$ C -I http://latihan.test/ | sed -n '1p;/^Location/p'; C https://latihan.test/; C https://latihan.test/app/
HTTP/1.1 301 Moved Permanently
Location: https://latihan.test/
<h1>Situs latihan</h1>
halo dari aplikasi; klien=127.0.0.1
```

Pengalihan, file statis, lalu aplikasi di belakang proxy.

### 3. Matikan aplikasi

```console
$ sudo systemctl stop latihan-app; C -o /dev/null -w '%{http_code}\n' https://latihan.test/app/; C -o /dev/null -w '%{http_code}\n' https://latihan.test/
502
200
```

Hanya `/app/` yang gagal. Ini mempersempit masalah ke backend.

### 4. Cari buktinya

```console
$ sudo tail -1 /var/log/nginx/latihan.error.log | grep -oE 'connect\(\) failed.*upstream,|upstream: "[^"]+"'; systemctl is-active latihan-app; ss -tln 'sport = :8000' | wc -l
connect() failed (111: Connection refused) while connecting to upstream,
upstream: "http://127.0.0.1:8000/"
inactive
1
```

Hanya tersisa baris judul: tidak ada yang mendengarkan di 8000.

### 5. Perbaiki dan buktikan

```console
$ sudo systemctl start latihan-app; sleep 1; C -o /dev/null -w '%{http_code}\n' https://latihan.test/app/
200
```

Diuji dari URL yang sama dengan keluhan pengguna.

## Interpretasi

502 berarti proxy bekerja tetapi backend tidak menjawab dengan benar. Error log menyebut alamat backend dan alasannya, sehingga tidak perlu menebak.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| `unknown directive "http2"` | NGINX sebelum 1.25.1; gunakan `listen 443 ssl http2;`. |
| `SSL certificate problem` | Sertifikat tidak memuat `subjectAltName` yang cocok, atau `--cacert` salah. |

## Pembersihan

`sudo rm /etc/nginx/sites-enabled/latihan && sudo nginx -t && sudo systemctl reload nginx; sudo systemctl disable --now latihan-app`

## Pertanyaan evaluasi

1. Mengapa halaman utama tetap 200 saat aplikasi mati?
2. Apa yang diperiksa bila yang muncul 504?

<details><summary>Pembahasan</summary>

1. Halaman itu file statis yang dilayani NGINX tanpa melalui aplikasi.
2. Aplikasi hidup tetapi terlalu lama: query lambat, ketergantungan luar, atau batas `proxy_read_timeout`.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Penelusuran | Tiga jalur normal dibuktikan | 3 |
| Diagnosis | Error log dikutip sebagai bukti | 4 |
| Validasi | Uji ulang dari URL pengguna | 3 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
