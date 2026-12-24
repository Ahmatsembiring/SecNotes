---
command: "systemctl"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Layanan & log"
description: "Mengendalikan dan memeriksa layanan serta keadaan systemd."
synopsis: "systemctl [OPSI...] PERINTAH [UNIT...]"
params: ["start", "stop", "restart", "reload", "enable", "disable", "status", "is-active", "is-enabled", "is-failed", "--failed", "list-timers", "cat", "show", "daemon-reload", "mask"]
privilege: "Pengguna biasa untuk melihat; root untuk mengubah"
verified: tested
equivalents:
  cmd: "sc query ; net start"
  powershell: "Get-Service ; Start-Service ; Set-Service"
spec:
  - { label: "systemctl(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/systemctl.1.html" }
  - { label: "systemd: Exit codes", url: "https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html" }
---

# systemctl — Mengendalikan dan memeriksa layanan serta keadaan systemd

Mengendalikan dan memeriksa layanan serta keadaan systemd.

| Identitas | Keterangan |
|---|---|
| Nama command | `systemctl` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Layanan & log |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menjalankan, menghentikan, mengaktifkan saat boot, dan memeriksa status layanan.

## Cara kerja internal

`systemctl` berkomunikasi dengan PID 1 (systemd) lewat D-Bus. Dua keadaan yang sering tertukar: **active** (sedang berjalan) diatur `start`/`stop`; **enabled** (dijalankan saat boot) diatur `enable`/`disable` dengan membuat atau menghapus symbolic link di direktori `*.wants`. systemd melacak semua proses layanan memakai cgroup, sehingga proses anak tidak lolos saat `stop`.

## Sintaks

```text
systemctl [OPSI...] PERINTAH [UNIT...]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `start`, `stop`, `restart` | Ubah keadaan sekarang. |
| `reload` | Muat ulang konfigurasi tanpa memutus koneksi (bila didukung). |
| `enable`, `disable` | Atur saat boot; `--now` sekaligus menjalankan/menghentikan. |
| `status` | Ringkasan dan log terakhir. |
| `is-active`, `is-enabled`, `is-failed` | Jawaban singkat untuk skrip. |
| `--failed` | Unit yang gagal. |
| `list-timers` | Jadwal timer. |
| `cat`, `show` | Isi unit / properti efektif. |
| `daemon-reload` | Baca ulang file unit setelah disunting. |
| `mask` | Cegah unit dijalankan sama sekali. |

**Argument:** nama unit; akhiran `.service` boleh dihilangkan.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ systemctl status latihan-web --no-pager
● latihan-web.service - Layanan latihan yang aman untuk dihentikan
     Loaded: loaded (/etc/systemd/system/latihan-web.service; enabled; preset: enabled)
     Active: active (running) since Thu 2026-12-24 03:59:01 UTC; 43s ago
   Main PID: 3109 (latihan-web.sh)
      Tasks: 2 (limit: 9338)
     Memory: 1.2M (peak: 1.8M)
        CPU: 10ms
     CGroup: /system.slice/latihan-web.service
             ├─3109 /bin/bash /usr/local/bin/latihan-web.sh
             └─3414 sleep 30

Dec 24 03:59:01 lab01 latihan-web.sh[3109]: latihan-web mulai (PID 3109)
Dec 24 03:59:01 lab01 latihan-web.sh[3109]: denyut 03:59:01
Dec 24 03:59:31 lab01 latihan-web.sh[3109]: denyut 03:59:31
```

Layanan latihan yang sehat.

```console
$ systemctl status latihan-gagal --no-pager
× latihan-gagal.service - Layanan latihan yang sengaja gagal
     Loaded: loaded (/etc/systemd/system/latihan-gagal.service; static)
     Active: failed (Result: exit-code) since Thu 2026-12-24 03:56:07 UTC; 3min 37s ago
   Duration: 4ms
    Process: 2713 ExecStart=/usr/local/bin/tidak-ada (code=exited, status=203/EXEC)
   Main PID: 2713 (code=exited, status=203/EXEC)
        CPU: 4ms
```

`203/EXEC` berarti program pada `ExecStart` tidak dapat dijalankan, di sini karena tidak ada. (Exit status: `3`.)

### Penggunaan lanjutan yang aman

```console
$ systemctl is-active latihan-web latihan-gagal; systemctl is-enabled latihan-web latihan-gagal
active
failed
enabled
static
```

`static` berarti unit tidak memiliki bagian `[Install]`, sehingga tidak bisa di-enable.

```console
$ systemctl show latihan-web -p MainPID,NRestarts,Restart,User,MemoryCurrent
Restart=on-failure
MainPID=3109
NRestarts=0
MemoryCurrent=1118208
User=siswa
```

Properti dalam bentuk yang mudah diolah.

## Membaca output

| Bagian output | Arti |
|---|---|
| `●` hijau / `×` merah | Aktif / gagal |
| `Loaded:` | Lokasi unit dan status enable |
| `Active: active (running)` | Sedang berjalan sejak waktu tertentu |
| `Main PID` | Proses utama |
| `code=exited, status=N` | Cara dan nilai proses berakhir |
| Baris log di bawah | Kutipan journal terbaru |

## Exit code dan hak akses

- **Exit code:** `0` berhasil/aktif; `status` memakai `3` untuk tidak berjalan dan `4` untuk unit tidak ada.
- **Hak akses:** Pengguna biasa untuk melihat; root untuk mengubah.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menyunting unit tanpa `daemon-reload` | systemd memakai versi lama. Lebih aman `sudo systemctl edit NAMA`. |
| Mengira `enable` langsung menjalankan | Tambahkan `--now`. |
| `restart` padahal cukup `reload` | Koneksi terputus tanpa perlu. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Layanan gagal | `systemctl status`, lalu `journalctl -u NAMA -e`. `203/EXEC` program tidak ditemukan/tidak executable, `217/USER` akun tidak ada, `226/NAMESPACE` pengaturan sandbox bermasalah. |
| `Start request repeated too quickly` | Perbaiki penyebabnya, lalu `systemctl reset-failed NAMA`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Menghentikan `ssh`, jaringan, atau firewall dari jarak jauh dapat memutus akses Anda. Siapkan konsol cadangan.
- **Relevansi keamanan:** Matikan layanan yang tidak dibutuhkan untuk memperkecil permukaan serangan. `systemd-analyze security NAMA` menilai pembatasan yang diterapkan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `sc query`, `net start` |
| Windows (PowerShell) | `Get-Service`, `Start-Service`, `Set-Service` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Buktikan perbedaan active dan enabled memakai `latihan-web`.

<details><summary>Buka pembahasan latihan</summary>

`sudo systemctl disable latihan-web` → `is-active` tetap `active`, `is-enabled` menjadi `disabled`: layanan berjalan sekarang tetapi tidak akan muncul setelah reboot. Pulihkan dengan `sudo systemctl enable latihan-web`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-systemctl
type: single
level: fundamental
question: "Layanan `active (running)` tetapi `disabled`. Apa yang terjadi setelah reboot?"
options:
  - text: "Layanan tidak dijalankan otomatis"
    correct: true
    why: "`disabled` berarti tidak ada link di target boot (kecuali dipicu unit lain)."
  - text: "Layanan berjalan seperti biasa"
    why: "Itu membutuhkan `enabled`."
  - text: "Layanan terhapus"
    why: "File unit tetap ada."
  - text: "Server gagal boot"
    why: "Tidak memengaruhi boot."
ref: "Halaman systemctl: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman systemctl, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [systemctl(1) — Linux manual page](https://man7.org/linux/man-pages/man1/systemctl.1.html)
- [systemd: Exit codes](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html)
- Materi terkait: [modul](../../linux/service-management/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
