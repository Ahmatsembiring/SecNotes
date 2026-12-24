---
description: "Di mana keputusan dibuat dan model apa yang dipakai."
moduleId: OS25
---

# Batas keamanan dan kontrol akses

**Batas keamanan** (*security boundary*) adalah garis yang tidak boleh dilewati tanpa kebijakan yang mengizinkannya.

| Batas | Linux | Windows |
|---|---|---|
| Pengguna ↔ kernel | System call | System call |
| Antarpengguna | UID | SID, sesi |
| Antarproses | Ruang alamat, namespace | Ruang alamat, integrity level |
| Antarmesin virtual | Hypervisor | Hypervisor |
| Antar-host | Firewall, autentikasi | Firewall, autentikasi |

Tidak semua pemisah adalah batas keamanan. Menyembunyikan file, mengganti port SSH, atau execution policy PowerShell mengurangi kesalahan, tetapi tidak menghentikan orang yang berniat.

## Autentikasi, otorisasi, dan pencatatan

- **Autentikasi**: siapa Anda? (kunci SSH, Kerberos, MFA)
- **Otorisasi**: apa yang boleh Anda lakukan? (permission, ACL, sudoers)
- **Akuntabilitas**: apa yang sudah Anda lakukan? (journal, Event Log)

Mencampur dua yang pertama adalah sumber celah umum: pengguna yang sudah login belum tentu berhak atas data itu. Pada aplikasi web masalahnya sama; lihat [A01 Broken Access Control](../../owasp-top10/A01-broken-access-control.md).

## Model kontrol akses

| Model | Siapa yang memutuskan | Contoh |
|---|---|---|
| **DAC** | Pemilik objek | Permission Linux, DACL NTFS |
| **MAC** | Kebijakan sistem | SELinux, AppArmor, integrity level Windows |
| **RBAC** | Peran | Group di AD, role di Kubernetes |

Ketiganya dipakai bersama: RBAC menentukan peran, DAC menerapkannya pada file, MAC membatasi kerusakan bila sebuah program disusupi.

## Hak minimum dan pemisahan hak

**Least privilege**: setiap identitas hanya memiliki hak yang terbukti diperlukan, selama diperlukan. **Privilege separation**: program dipecah sehingga bagian yang menerima input tidak tepercaya berjalan dengan hak rendah. `sshd` melakukannya, begitu pula browser modern dan NGINX (master root, worker `www-data`).

## Relevansi bagi empat peran

| Peran | Pertanyaan sehari-hari |
|---|---|
| Pentester | Pada pengujian yang berizin, kontrol mana yang gagal menegakkan batas, dan bagaimana membuktikannya tanpa merusak? |
| System administrator | Apakah setiap akun dan layanan memiliki hak minimum, dan perubahan dapat dibatalkan? |
| SOC analyst | Apakah aktivitas ini sesuai dengan peran akun tersebut? |
| Security engineer | Bagaimana membuat konfigurasi aman menjadi bawaan? |

## Referensi

- [NIST SP 800-53 Rev. 5](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final)
- [Microsoft Security Servicing Criteria for Windows](https://www.microsoft.com/en-us/msrc/windows-security-servicing-criteria)
