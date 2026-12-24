---
description: "Lapis kontrol di atas permission biasa dan urutan pengerasan yang dapat dibatalkan."
moduleId: M16
---

# SELinux, AppArmor, dan pengerasan server

## Mengapa permission biasa tidak cukup

Permission biasa bersifat **discretionary** (DAC): pemilik file bebas memberi akses, dan program berjalan dengan seluruh hak penggunanya. **Mandatory Access Control** (MAC) menambahkan kebijakan sistem yang tidak dapat diabaikan pemilik file. Akses harus lolos **keduanya**.

| | AppArmor | SELinux |
|---|---|---|
| Bawaan di | Ubuntu, Debian, SUSE | Fedora, RHEL |
| Dasar keputusan | Path file per program | Label pada proses dan objek |
| Mode longgar | *complain* | *permissive* |
| Status | `sudo aa-status` | `getenforce`, `sestatus` |
| Log penolakan | `journalctl -k -g apparmor` | `sudo ausearch -m avc -ts recent` |

## Kasus umum SELinux

Situs dipindah ke `/srv/situs`, permission sudah benar, tetapi tetap 403. Penyebabnya label:

```bash
ls -Zd /srv/situs
sudo semanage fcontext -a -t httpd_sys_content_t '/srv/situs(/.*)?'
sudo restorecon -Rv /srv/situs
```

Web server perlu terhubung ke backend: `sudo setsebool -P httpd_can_network_connect on`.

Mematikan SELinux menghilangkan seluruh lapisan perlindungan demi satu kesalahan label. Bila perlu diagnosis, gunakan mode permissive sementara hanya untuk satu domain: `sudo semanage permissive -a httpd_t`, dan kembalikan setelahnya.

## Urutan pengerasan

| Langkah | Tindakan | Cara membuktikan |
|---|---|---|
| 1 | Pembaruan otomatis keamanan | `apt-config dump \| grep Unattended` |
| 2 | Hentikan layanan yang tidak perlu | `ss -tlnp` hanya menampilkan yang diharapkan |
| 3 | SSH kunci saja, tanpa root | `sshd -T` |
| 4 | Default deny | Uji dari host lain |
| 5 | Akun layanan tersendiri, sandbox systemd | `systemd-analyze security` |
| 6 | Log keluar dari host | Kejadian uji muncul di server log |
| 7 | Backup teruji | Pemulihan terakhir tercatat |

Terapkan **satu perubahan per langkah**. Bila sesuatu rusak, Anda tahu penyebabnya.

## Contoh perubahan terkendali

Pada laboratorium, unit aplikasi latihan memakai `DynamicUser=yes`, `ProtectSystem=strict`, `ProtectHome=yes`, `PrivateTmp=yes`, dan `NoNewPrivileges=yes`. Skor `systemd-analyze security` turun dari 9.2 (layanan tanpa pembatasan) menjadi 8.1. Masih *EXPOSED*: lanjutkan dengan `CapabilityBoundingSet=`, `RestrictAddressFamilies=`, dan `SystemCallFilter=@system-service`, sambil memastikan aplikasi tetap menjawab.

Skor hanyalah penunjuk arah. Yang penting: setiap pembatasan yang diterapkan masih memungkinkan layanan bekerja, dan alasannya tercatat.

## Memakai baseline

Jangan menyusun daftar dari nol. Gunakan CIS Benchmarks atau panduan distribusi, terapkan di laboratorium, dan dokumentasikan setiap pengecualian beserta alasan dan pemiliknya.

## Referensi

- [Red Hat: Using SELinux](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html/using_selinux/index)
- [Ubuntu: AppArmor](https://documentation.ubuntu.com/server/how-to/security/apparmor/)
- [CIS Benchmarks](https://www.cisecurity.org/cis-benchmarks)
