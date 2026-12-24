---
command: "sudo"
os: linux
shells: ["bash", "zsh", "sh"]
category: "User & permission"
description: "Menjalankan command sebagai pengguna lain, biasanya root, sesuai kebijakan yang tercatat."
synopsis: "sudo [OPSI] [COMMAND]"
params: ["-l", "-u PENGGUNA", "-i", "-k", "-v", "-e"]
privilege: "Pengguna yang tercantum di sudoers; umumnya anggota group `sudo` (Debian/Ubuntu) atau `wheel` (RHEL/Fedora)"
verified: tested
equivalents:
  cmd: "runas"
  powershell: "Start-Process -Verb RunAs"
spec:
  - { label: "sudo(8) — Linux manual page", url: "https://man7.org/linux/man-pages/man8/sudo.8.html" }
  - { label: "sudoers(5) — Linux manual page", url: "https://man7.org/linux/man-pages/man5/sudoers.5.html" }
---

# sudo — Menjalankan command sebagai pengguna lain, biasanya root, sesuai kebijakan yang tercatat

Menjalankan command sebagai pengguna lain, biasanya root, sesuai kebijakan yang tercatat.

| Identitas | Keterangan |
|---|---|
| Nama command | `sudo` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | User & permission |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memberi hak administratif per command dengan otorisasi dan pencatatan, menggantikan kebiasaan login sebagai root.

## Cara kerja internal

`sudo` adalah program SUID root. Ia membaca `/etc/sudoers` dan `/etc/sudoers.d/`, memverifikasi password **Anda** (bukan password root) melalui PAM, mencatat command, membersihkan variabel lingkungan, lalu menjalankan command dengan UID tujuan. Autentikasi berlaku beberapa menit per terminal.

## Sintaks

```text
sudo [OPSI] [COMMAND]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-l` | Tampilkan command yang boleh Anda jalankan. |
| `-u PENGGUNA` | Jalankan sebagai pengguna lain. |
| `-i` | Shell login sebagai pengguna tujuan. |
| `-k` | Batalkan autentikasi yang tersimpan. |
| `-v` | Perpanjang autentikasi tanpa menjalankan command. |
| `-e` | Sunting file dengan aman (`sudoedit`). |

**Argument:** command beserta argumentnya.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ sudo -l
Matching Defaults entries for siswa on lab01:
    env_reset, mail_badpass, secure_path=/usr/local/sbin\:/usr/local/bin\:/usr/sbin\:/usr/bin\:/sbin\:/bin\:/snap/bin, use_pty

User siswa may run the following commands on lab01:
    (ALL : ALL) ALL
    (ALL) NOPASSWD: ALL
```

Hak yang diberikan. Container laboratorium memakai `NOPASSWD` hanya demi latihan.

```console
$ sudo -u budi id -un
budi
```

`sudo` tidak hanya untuk root.

### Penggunaan lanjutan yang aman

```console
$ sudo visudo -c
/etc/sudoers: parsed OK
/etc/sudoers.d/90-lab: parsed OK
/etc/sudoers.d/README: parsed OK
```

Memeriksa sintaks seluruh konfigurasi sudoers. Selalu lakukan sebelum menutup sesi.

```console
$ sudo journalctl _COMM=sudo -n 2 --no-pager -o cat
   siswa : PWD=/home/siswa/latihan ; USER=root ; COMMAND=/usr/bin/journalctl _COMM=sudo -n 2 --no-pager -o cat
pam_unix(sudo:session): session opened for user root(uid=0) by (uid=1001)
```

Setiap pemakaian tercatat: siapa, terminal, direktori, dan command.

## Membaca output

| Bagian output | Arti |
|---|---|
| `(ALL : ALL) ALL` | Boleh menjalankan semua command sebagai pengguna dan group mana pun |
| `NOPASSWD:` | Tanpa meminta password |
| `TTY=... ; PWD=... ; USER=... ; COMMAND=...` | Isi catatan log |

## Exit code dan hak akses

- **Exit code:** Exit status command yang dijalankan; `1` bila autentikasi atau konfigurasi gagal.
- **Hak akses:** Pengguna yang tercantum di sudoers; umumnya anggota group `sudo` (Debian/Ubuntu) atau `wheel` (RHEL/Fedora).

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menyunting `/etc/sudoers` dengan editor biasa | Salah ketik dapat mengunci akses administratif. Gunakan `visudo`. |
| `sudo command > /file/root` | Redirection dikerjakan shell Anda. Gunakan `\| sudo tee`. |
| Memakai `sudo` untuk mengatasi setiap `Permission denied` | File yang dihasilkan menjadi milik root dan masalah berpindah. Cari tahu dulu pemilik dan izinnya. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `user is not in the sudoers file` | Minta administrator menambahkan Anda ke group yang sesuai; login ulang setelahnya. |
| `sudo: unable to resolve host` | Nama host belum ada di `/etc/hosts`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Kesalahan ketik berdampak ke seluruh sistem. Baca ulang command sebelum Enter.
- **Relevansi keamanan:** Beri aturan sesempit mungkin dan jangan memasukkan editor, pager, atau interpreter ke aturan terbatas karena dapat membuka shell. Untuk menyunting file, berikan `sudoedit`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `runas` |
| Windows (PowerShell) | `Start-Process -Verb RunAs` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tulis aturan sudoers agar group `operator` hanya boleh memuat ulang nginx, lalu cara memvalidasinya.

<details><summary>Buka pembahasan latihan</summary>

Buat dengan `sudo visudo -f /etc/sudoers.d/operator`: `%operator ALL=(root) /usr/bin/systemctl reload nginx`. Path harus absolut dan argument disebut lengkap sehingga command lain ditolak. Validasi: `sudo visudo -c` dan `sudo -l -U namapengguna`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-sudo
type: single
level: fundamental
question: "Mengapa `visudo` lebih aman daripada `nano /etc/sudoers`?"
options:
  - text: "`nano` tidak dapat membuka file di `/etc`"
    why: "Bisa, bila dijalankan sebagai root."
  - text: "`visudo` memeriksa sintaks sebelum menyimpan dan mengunci file"
    correct: true
    why: "Sudoers yang rusak dapat membuat `sudo` menolak semua orang."
  - text: "`visudo` mengenkripsi sudoers"
    why: "File tetap teks biasa."
  - text: "`visudo` tidak memerlukan hak root"
    why: "Tetap memerlukannya."
ref: "Halaman sudo: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman sudo, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [sudo(8) — Linux manual page](https://man7.org/linux/man-pages/man8/sudo.8.html)
- [sudoers(5) — Linux manual page](https://man7.org/linux/man-pages/man5/sudoers.5.html)
- Materi terkait: [modul](../../linux/permissions/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
