---
description: "Menulis layanan sendiri, membaca statusnya, dan memperbaikinya saat gagal."
moduleId: M08
---

# systemd dan unit file

**Daemon** adalah program yang berjalan di latar belakang. **Service** adalah cara systemd mengelola daemon: kapan dimulai, sebagai siapa, apa yang dilakukan bila gagal.

## Membedah unit file

Layanan latihan ini aman untuk dihentikan kapan saja:

```ini
# /etc/systemd/system/latihan-web.service
[Unit]
Description=Layanan latihan yang aman untuk dihentikan
After=network.target

[Service]
User=siswa
ExecStart=/usr/local/bin/latihan-web.sh
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

| Baris | Arti |
|---|---|
| `After=` | Hanya **urutan**; tidak menarik unit lain |
| `Requires=` / `Wants=` | **Ketergantungan** kuat / lemah; biasanya dipasangkan dengan `After=` |
| `User=` | Jalankan bukan sebagai root |
| `ExecStart=` | Path absolut; tidak melalui shell, jadi `\|` dan `>` tidak berlaku |
| `Restart=on-failure` | Mulai ulang hanya bila berakhir tidak normal |
| `WantedBy=` | Target yang menariknya saat `enable` |

File bawaan paket ada di `/usr/lib/systemd/system`; milik Anda di `/etc/systemd/system`. Untuk mengubah layanan paket gunakan `sudo systemctl edit NAMA`, yang membuat *drop-in* sehingga tidak tertimpa pembaruan.

**Target** mengelompokkan unit, menggantikan *runlevel*: `multi-user.target` untuk server, `graphical.target` untuk desktop.

## Memasang layanan

```bash
systemd-analyze verify /etc/systemd/system/latihan-web.service
sudo systemctl daemon-reload
sudo systemctl enable --now latihan-web
systemctl status latihan-web
```

`daemon-reload` wajib setelah unit diubah; ini tidak memulai ulang layanan.

## Mendiagnosis layanan gagal

Rekaman dari laboratorium, `ExecStart` menunjuk program yang tidak ada:

```console
$ systemctl status latihan-gagal --no-pager
× latihan-gagal.service - Layanan latihan yang sengaja gagal
     Loaded: loaded (/etc/systemd/system/latihan-gagal.service; static)
     Active: failed (Result: exit-code) since Thu 2026-12-24 03:56:07 UTC; 3min 37s ago
    Process: 2713 ExecStart=/usr/local/bin/tidak-ada (code=exited, status=203/EXEC)
```

Baca dari `Active`, lalu `Process`, lalu log. Kode di bawah 200 berasal dari program Anda; kode 200 ke atas berasal dari systemd:

| Kode | Arti | Periksa |
|---|---|---|
| `200/CHDIR` | `WorkingDirectory` tidak ada | Path |
| `203/EXEC` | Program tidak dapat dijalankan | Path, bit `x`, baris shebang, akhir baris CRLF |
| `217/USER` | Akun `User=` tidak ada | `getent passwd` |
| `226/NAMESPACE` | Pengaturan sandbox gagal | `ReadWritePaths=` dan path terkait |

Urutan kerja: `status` → `journalctl -u NAMA -b -e` → `systemctl cat NAMA` → jalankan `ExecStart` secara manual **sebagai pengguna yang sama** → perbaiki → `reset-failed` → `start`.

## Membaca ketergantungan

```bash
systemctl list-dependencies nginx            # yang dibutuhkan
systemctl list-dependencies --reverse nginx  # yang membutuhkan
```

## Memperketat layanan

`systemd-analyze security latihan-web` memberi nilai 9.2 *UNSAFE* karena belum ada pembatasan. Tambahkan bertahap dan uji setiap langkah:

```ini
[Service]
NoNewPrivileges=yes
PrivateTmp=yes
ProtectSystem=strict
ProtectHome=read-only
ReadWritePaths=/var/lib/latihan
```

## Referensi

- [systemd.service(5)](https://man7.org/linux/man-pages/man5/systemd.service.5.html), [systemd.unit(5)](https://man7.org/linux/man-pages/man5/systemd.unit.5.html), [systemd.exec(5)](https://man7.org/linux/man-pages/man5/systemd.exec.5.html)
