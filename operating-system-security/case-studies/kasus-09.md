---
description: "Pemantauan integritas melaporkan `/etc/ssh/sshd_config.d/50-tim.conf` berubah pukul 22.14, tanpa tiket perubahan."
caseId: K-09
caseOs: "Linux Server"
caseRole: "Security engineer"
caseLevel: advanced
---

# Kasus 09 — Perubahan konfigurasi yang belum terverifikasi

| Sistem | Peran Anda | Tingkat |
|---|---|---|
| Linux Server | Security engineer | Advanced |

> [!NOTE]
> Kasus fiktif. Output disusun mengikuti format alat yang sebenarnya (**simulasi**) dan bukan rekaman sistem nyata.

## Permasalahan

Pemantauan integritas melaporkan `/etc/ssh/sshd_config.d/50-tim.conf` berubah pukul 22.14, tanpa tiket perubahan.

## Informasi awal

- Konfigurasi SSH dikelola lewat repositori.
- Tiga orang memiliki hak `sudo`.
- Layanan berjalan normal.

## Tugas Anda

Tulis jawaban di **Catatan pribadi** pada halaman ini sebelum membuka bagian berikutnya.

1. Apa yang harus diamankan sebelum Anda mengembalikan file?
2. Bagaimana menghubungkan perubahan dengan sebuah akun?
3. Kapan kejadian ini diperlakukan sebagai insiden?

## Penyelidikan

<details><summary>Langkah 1: hipotesis dan data yang diperlukan</summary>

| Hipotesis | Pemeriksaan | Tanda yang mendukung |
|---|---|---|
| Perubahan sah yang lupa dicatat | `diff` dengan repositori, tanya pemilik | Sesuai kebutuhan nyata |
| Paket atau otomatisasi | `/var/log/dpkg.log` | Waktu cocok |
| Akses tidak sah | `journalctl`, `last` | Login dari alamat asing |

</details>

<details><summary>Langkah 2: hasil pemeriksaan (simulasi)</summary>

```console
$ stat -c '%y %U' /etc/ssh/sshd_config.d/50-tim.conf
2026-12-19 22:14:07.120000000 +0700 root
$ diff repo/50-tim.conf /etc/ssh/sshd_config.d/50-tim.conf
2c2
< PasswordAuthentication no
---
> PasswordAuthentication yes
$ sudo journalctl _COMM=sudo --since '2026-12-19 22:00' --until '2026-12-19 22:30' -o cat
    bunga : TTY=pts/0 ; PWD=/home/bunga ; USER=root ; COMMAND=/usr/bin/nano /etc/ssh/sshd_config.d/50-tim.conf
$ last -i bunga | head -1
bunga    pts/0        192.0.2.24       Sat Dec 19 22:09 - 22:31  (00:22)
```

Berhenti sejenak: apa kesimpulan Anda, dan hipotesis mana yang gugur?

</details>

## Pembahasan

<details><summary>Langkah 3: interpretasi dan akar permasalahan</summary>

**Interpretasi.** Perubahan melemahkan autentikasi. `sudo` mengaitkannya ke akun `bunga` dari alamat yang biasa ia pakai. Itu menunjuk **akun**, belum tentu **orangnya**.

**Akar permasalahan.** Setelah dikonfirmasi lewat telepon, Bunga membuka login password sementara untuk vendor dan lupa mengembalikannya serta tidak membuat tiket.

</details>

<details><summary>Langkah 4: solusi, validasi, dan dokumentasi</summary>

**Solusi**

1. Simpan salinan file dan log sebagai bukti, lalu kembalikan dari repositori: `sshd -t` dan `systemctl reload ssh`.
2. Periksa login password yang berhasil selama jendela itu: `journalctl -u ssh | grep 'Accepted password'`.
3. Beri vendor kunci berjangka waktu sebagai gantinya.

**Validasi.** `sudo sshd -T | grep passwordauthentication` bernilai `no`, baseline integritas cocok, dan tidak ada login asing.

**Dokumentasi hasil.** Catat kronologi dan konfirmasi. Bila Bunga menyangkal, kejadian **langsung** dinaikkan menjadi insiden dan kredensialnya dicabut.

</details>

## Nilai diri Anda

- [ ] Saya menulis hipotesis sebelum melihat data.
- [ ] Setiap hipotesis punya cara untuk dibantah.
- [ ] Saya membedakan gejala, pemicu, dan akar permasalahan.
- [ ] Validasi saya dilakukan dari sisi pengguna.

## Materi terkait

- [Pengerasan, patch, integritas, dan respons insiden](../security/pengerasan-dan-operasi.md)
- [Mengamankan server SSH](../linux-server/ssh/mengamankan-ssh.md)
