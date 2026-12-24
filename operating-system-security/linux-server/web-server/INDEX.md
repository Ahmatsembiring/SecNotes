---
description: "Apache dan NGINX: virtual host, TLS, reverse proxy, PHP-FPM, log, dan hubungannya dengan keamanan web."
moduleId: M14
---

# M14 · Web Server Administration

Apache dan NGINX: virtual host, TLS, reverse proxy, PHP-FPM, log, dan hubungannya dengan keamanan web.

## Yang akan Anda kuasai

- Menjelaskan perjalanan permintaan sampai ke database.
- Mengatur virtual host, TLS, dan reverse proxy.
- Membaca access log dan error log.
- Membedakan 502, 503, dan 504.
- Menerapkan konfigurasi secara tervalidasi.

**Prasyarat:** [Server Fundamentals](../../linux-server/fundamentals/INDEX.md); [HTTP Reference](../../../http-reference/INDEX.md)

## Materi

1. [Perjalanan sebuah permintaan](perjalanan-permintaan.md) — Dari klien melalui DNS, reverse proxy, web server, aplikasi, sampai database.
2. [Konfigurasi NGINX dengan TLS dan aplikasi](konfigurasi-nginx.md) — Contoh lengkap yang diuji di laboratorium, cara menerapkan, dan membaca kegagalannya.

## Command pada modul ini

[`curl`](../../command-reference/linux/curl.md) · [`systemctl`](../../command-reference/linux/systemctl.md) · [`journalctl`](../../command-reference/linux/journalctl.md) · [`ss`](../../command-reference/linux/ss.md) · [`dig`](../../command-reference/linux/dig.md)

## Praktik dan evaluasi

- [LAB-14](../../laboratories/LAB-14.md) — praktik terpandu modul ini
- [Uji pemahaman M14](../../assessments/uji-14.md) — kuis beralasan dengan rekomendasi pengulangan

## Materi berkaitan

- [A05 Security Misconfiguration](../../../owasp-top10/A05-security-misconfiguration.md)
- [Security headers](../../../http-reference/security-headers/INDEX.md)
- [Kamus status code](/http-reference/status-codes)
- [Desain API aman](../../../api-security/INDEX.md)
