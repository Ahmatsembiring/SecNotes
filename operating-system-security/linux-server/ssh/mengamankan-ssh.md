---
description: "Perubahan bertahap yang tervalidasi, lengkap dengan rollback dan pembacaan log."
moduleId: M13
---

# Mengamankan server SSH

## Nilai awal

Konfigurasi efektif dilihat dengan `sudo sshd -T`, bukan dengan membaca file, karena beberapa file digabung dan **nilai pertama yang ditemukan menang**. Rekaman Ubuntu 24.04 bawaan:

```console
$ sudo sshd -T | grep -E '^(permitrootlogin|passwordauthentication|maxauthtries|x11forwarding) '
maxauthtries 6
permitrootlogin without-password
passwordauthentication yes
x11forwarding yes
```

## Konfigurasi yang dianjurkan

```text
# /etc/ssh/sshd_config.d/10-pengerasan.conf
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
AllowGroups ssh-pengguna
MaxAuthTries 3
LoginGraceTime 30
X11Forwarding no
AllowAgentForwarding no
```

| Baris | Risiko yang dikurangi |
|---|---|
| `PermitRootLogin no` | Tebakan langsung ke akun berhak penuh; tindakan tanpa jejak pribadi |
| `PasswordAuthentication no` | Tebak password dan password bocor |
| `AllowGroups` | Akun layanan yang tidak sengaja dapat login |
| `MaxAuthTries`, `LoginGraceTime` | Percobaan berulang dan koneksi menggantung |

Nama file diawali `10-` agar dibaca sebelum `50-cloud-init.conf`, yang pada sebagian image berisi `PasswordAuthentication yes`.

## Urutan aman: jangan mengunci diri

1. Pastikan login dengan kunci **sudah berhasil** dan akun Anda anggota `ssh-pengguna`.
2. Siapkan jalur cadangan: konsol VM atau panel penyedia.
3. Tulis file baru, lalu validasi: `sudo sshd -t`.
4. `sudo systemctl reload ssh` (`sshd` di Fedora/RHEL). Sesi lama tetap hidup.
5. Buka **sesi kedua** dan uji login.
6. Gagal? Dari sesi pertama hapus file itu dan reload lagi.

Memindahkan port 22 hanya mengurangi kebisingan log, bukan kontrol keamanan. Pembatasan alamat sumber di firewall jauh lebih bermakna.

## Membaca log autentikasi

```console
$ sudo journalctl _COMM=sshd -g Accepted -n 1 --no-pager -o short-iso
2026-12-24T03:56:07+00:00 lab01 sshd[2610]: Accepted publickey for siswa from 172.30.0.10 port 38980 ssh2: ED25519 SHA256:...
```

| Pesan | Arti |
|---|---|
| `Accepted publickey for X from IP` | Berhasil; fingerprint menunjukkan kunci siapa |
| `Failed password for invalid user X` | Menebak nama yang tidak ada |
| `Failed password for X` | Akun ada, password salah |
| `Connection closed by authenticating user X [preauth]` | Berhenti sebelum selesai |

Pertanyaan terpenting setelah banyak kegagalan: **adakah `Accepted` dari alamat yang sama sesudahnya?**

## Troubleshooting `Permission denied (publickey)`

1. Klien: `ssh -v lab` — kunci mana yang ditawarkan?
2. Server: `sudo journalctl -u ssh -n 20` — sering tertulis `bad ownership or modes`.
3. `namei -l /home/budi/.ssh/authorized_keys`.
4. `sudo sshd -T | grep -Ei 'allowusers|allowgroups'`.

## Referensi

- [sshd_config(5)](https://man7.org/linux/man-pages/man5/sshd_config.5.html)
- [Mozilla OpenSSH guidelines](https://infosec.mozilla.org/guidelines/openssh)
