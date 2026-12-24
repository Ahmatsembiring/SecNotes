---
command: "service"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Layanan & log"
description: "Pembungkus lama untuk mengelola layanan yang tetap kompatibel di berbagai sistem init."
synopsis: "service NAMA {start|stop|restart|reload|status} | service --status-all"
params: ["--status-all"]
privilege: "Root untuk mengubah keadaan"
verified: tested
equivalents:
  cmd: "net start"
  powershell: "Get-Service"
spec:
  - { label: "service(8) — Debian manpages", url: "https://manpages.debian.org/bookworm/init-system-helpers/service.8.en.html" }
---

# service — Pembungkus lama untuk mengelola layanan yang tetap kompatibel di berbagai sistem init

Pembungkus lama untuk mengelola layanan yang tetap kompatibel di berbagai sistem init.

| Identitas | Keterangan |
|---|---|
| Nama command | `service` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Layanan & log |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Ditemui di dokumentasi lama, container, dan sistem tanpa systemd.

## Cara kerja internal

Pada sistem systemd, `service` meneruskan permintaan ke `systemctl`. Tanpa systemd, ia menjalankan skrip `/etc/init.d/NAMA` dengan lingkungan yang dibersihkan.

## Sintaks

```text
service NAMA {start|stop|restart|reload|status} | service --status-all
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `--status-all` | Status semua skrip init: `+` berjalan, `-` berhenti, `?` tidak diketahui. |

**Argument:** nama layanan lalu aksi. Perhatikan urutannya terbalik dibanding `systemctl`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ sudo service --status-all 2>/dev/null | head -6
 [ - ]  apache-htcacheclean
 [ - ]  apache2
 [ - ]  apparmor
 [ + ]  cron
 [ + ]  dbus
 [ + ]  nginx
```

Hanya layanan yang memiliki skrip init.

```console
$ sudo service cron status | head -3
● cron.service - Regular background program processing daemon
     Loaded: loaded (/usr/lib/systemd/system/cron.service; enabled; preset: enabled)
     Active: active (running) since Thu 2026-12-24 03:42:54 UTC; 16min ago
```

Diteruskan ke `systemctl status cron`.

## Membaca output

`[ + ]` berjalan, `[ - ]` berhenti, `[ ? ]` tidak mendukung pemeriksaan status.

## Exit code dan hak akses

- **Exit code:** Mengikuti skrip init atau `systemctl`; `0` berarti berhasil/berjalan.
- **Hak akses:** Root untuk mengubah keadaan.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengira `--status-all` lengkap | Unit systemd murni tidak tercantum. Gunakan `systemctl list-units --type=service`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `unrecognized service` | Tidak ada skrip init maupun unit dengan nama itu. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Sama seperti `systemctl`.
- **Relevansi keamanan:** Tidak dapat mengatur `enable`/`disable`; jangan mengandalkannya untuk memastikan layanan mati setelah reboot.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `net start` |
| Windows (PowerShell) | `Get-Service` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Ubah `service nginx reload` menjadi bentuk systemd.

<details><summary>Buka pembahasan latihan</summary>

`sudo systemctl reload nginx`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-service
type: single
level: fundamental
question: "Pada Ubuntu modern, `sudo service nginx restart` sebenarnya melakukan apa?"
options:
  - text: "Menjalankan ulang seluruh server"
    why: "Hanya layanan nginx."
  - text: "Mengaktifkan nginx saat boot"
    why: "Itu `systemctl enable`."
  - text: "Memeriksa konfigurasi saja"
    why: "Itu `nginx -t`."
  - text: "Meneruskan ke `systemctl restart nginx`"
    correct: true
    why: "`service` menjadi lapisan kompatibilitas."
ref: "Halaman service: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman service, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [service(8) — Debian manpages](https://manpages.debian.org/bookworm/init-system-helpers/service.8.en.html)
- Materi terkait: [modul](../../linux/service-management/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
