---
description: "`https://layanan.example` menampilkan *502 Bad Gateway* setelah pemeliharaan malam."
caseId: K-02
caseOs: "Linux Server"
caseRole: "System administrator"
caseLevel: intermediate
---

# Kasus 02 — Situs tidak dapat dibuka

| Sistem | Peran Anda | Tingkat |
|---|---|---|
| Linux Server | System administrator | Intermediate |

> [!NOTE]
> Kasus fiktif. Output disusun mengikuti format alat yang sebenarnya (**simulasi**) dan bukan rekaman sistem nyata.

## Permasalahan

`https://layanan.example` menampilkan *502 Bad Gateway* setelah pemeliharaan malam.

## Informasi awal

- NGINX menjadi reverse proxy untuk aplikasi di port 8000 pada host yang sama.
- Server dimulai ulang pukul 01.00 setelah pembaruan kernel.
- Halaman statis `/tentang` tetap terbuka.

## Tugas Anda

Tulis jawaban di **Catatan pribadi** pada halaman ini sebelum membuka bagian berikutnya.

1. Lapis mana yang sudah terbukti sehat dari informasi awal?
2. Bukti apa yang Anda cari di sisi server?
3. Mengapa masalah baru muncul setelah reboot?

## Penyelidikan

<details><summary>Langkah 1: hipotesis dan data yang diperlukan</summary>

| Hipotesis | Pemeriksaan | Tanda yang mendukung |
|---|---|---|
| Aplikasi tidak berjalan | `systemctl status`, `ss -tln` | Tidak ada pendengar di 8000 |
| Alamat upstream salah | `nginx -T` | Port berbeda dari aplikasi |
| SELinux/AppArmor menolak | `ausearch -m AVC`, `journalctl -k` | Catatan penolakan |

</details>

<details><summary>Langkah 2: hasil pemeriksaan (simulasi)</summary>

```console
$ curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8000/
000
$ sudo tail -1 /var/log/nginx/error.log
connect() failed (111: Connection refused) while connecting to upstream, upstream: "http://127.0.0.1:8000/"
$ systemctl is-active aplikasi; systemctl is-enabled aplikasi
inactive
disabled
```

Berhenti sejenak: apa kesimpulan Anda, dan hipotesis mana yang gugur?

</details>

## Pembahasan

<details><summary>Langkah 3: interpretasi dan akar permasalahan</summary>

**Interpretasi.** Halaman statis terbuka, berarti DNS, TLS, firewall, dan NGINX sehat. Kode `000` berarti `curl` tidak memperoleh jawaban HTTP. Layanan `inactive` **dan** `disabled`: dulu dijalankan manual dengan `start` dan tidak pernah diatur untuk boot.

**Akar permasalahan.** Layanan aplikasi tidak pernah di-`enable`. Reboot pertama sejak pemasangan membuka kelalaian itu.

</details>

<details><summary>Langkah 4: solusi, validasi, dan dokumentasi</summary>

**Solusi**

1. `sudo systemctl enable --now aplikasi`
2. Periksa layanan lain dengan pola sama: bandingkan `systemctl list-units --state=running` dengan `list-unit-files --state=disabled`.

**Validasi.** `curl` ke port 8000 dan ke URL publik sama-sama 200, lalu lakukan reboot terencana untuk membuktikan layanan mulai sendiri.

**Dokumentasi hasil.** Tambahkan "layanan enabled dan teruji lewat reboot" ke daftar periksa pemasangan.

</details>

## Nilai diri Anda

- [ ] Saya menulis hipotesis sebelum melihat data.
- [ ] Setiap hipotesis punya cara untuk dibantah.
- [ ] Saya membedakan gejala, pemicu, dan akar permasalahan.
- [ ] Validasi saya dilakukan dari sisi pengguna.

## Materi terkait

- [Perjalanan sebuah permintaan](../linux-server/web-server/perjalanan-permintaan.md)
- [Troubleshooting koneksi berlapis](../linux/networking/troubleshooting-koneksi.md)
