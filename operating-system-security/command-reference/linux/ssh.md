---
command: "ssh"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Server & keamanan"
description: "Membuka sesi jarak jauh terenkripsi atau menjalankan command di server lain."
synopsis: "ssh [OPSI] [PENGGUNA@]HOST [COMMAND]"
params: ["-i FILE", "-p PORT", "-v", "-J HOST", "-o OPSI=NILAI", "-G", "-T"]
privilege: "Pengguna biasa di klien; akun yang sah di server"
verified: tested
equivalents:
  cmd: "ssh"
  powershell: "ssh ; Enter-PSSession"
spec:
  - { label: "ssh(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/ssh.1.html" }
  - { label: "OpenSSH Manual Pages", url: "https://www.openssh.org/manual.html" }
---

# ssh — Membuka sesi jarak jauh terenkripsi atau menjalankan command di server lain

Membuka sesi jarak jauh terenkripsi atau menjalankan command di server lain.

| Identitas | Keterangan |
|---|---|
| Nama command | `ssh` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Server & keamanan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Cara baku mengelola server Linux dari jarak jauh.

## Cara kerja internal

Klien dan server menyepakati algoritma dan kunci sesi (pertukaran kunci), lalu server membuktikan identitas dengan *host key*. Klien mencocokkannya dengan `~/.ssh/known_hosts`. Setelah kanal terenkripsi terbentuk, barulah pengguna diautentikasi, sebaiknya dengan kunci publik. Kunci privat tidak pernah dikirim.

## Sintaks

```text
ssh [OPSI] [PENGGUNA@]HOST [COMMAND]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-i FILE` | Kunci privat yang dipakai. |
| `-p PORT` | Port server. |
| `-v` | Rincian untuk diagnosis (`-vv`, `-vvv`). |
| `-J HOST` | Lewati *jump host*. |
| `-o OPSI=NILAI` | Atur opsi konfigurasi. |
| `-G` | Cetak konfigurasi efektif tanpa terhubung. |
| `-T` | Tanpa terminal. |

**Argument:** tujuan, dan command opsional yang dijalankan lalu sesi ditutup.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ ssh budi@172.30.0.10 'id -un; hostname'
budi
lab01
```

Menjalankan command tanpa membuka shell interaktif. Exit status mengikuti command jarak jauh.

### Penggunaan lanjutan yang aman

```console
$ ssh -G budi@172.30.0.10 | grep -E '^(user|port|identityfile|stricthostkeychecking) ' | head -4
Pseudo-terminal will not be allocated because stdin is not a terminal.
user budi
port 22
stricthostkeychecking ask
identityfile ~/.ssh/id_rsa
```

Konfigurasi efektif gabungan dari opsi, `~/.ssh/config`, dan `/etc/ssh/ssh_config`.

```console
$ ssh -o BatchMode=yes citra@172.30.0.10 true
citra@172.30.0.10: Permission denied (publickey,password).
```

Kunci `siswa` tidak didaftarkan pada akun `citra`, jadi ditolak. (Exit status: `255`.)

## Membaca output

| Bagian output | Arti |
|---|---|
| `The authenticity of host ... can't be established` | Host belum dikenal; cocokkan fingerprint dengan sumber tepercaya |
| `REMOTE HOST IDENTIFICATION HAS CHANGED` | Host key berubah: server dipasang ulang atau ada penyadapan |
| `Permission denied (publickey)` | Kunci tidak diterima |

## Exit code dan hak akses

- **Exit code:** Exit status command jarak jauh; `255` bila SSH sendiri gagal.
- **Hak akses:** Pengguna biasa di klien; akun yang sah di server.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengetik `yes` tanpa memeriksa fingerprint | Melewatkan satu-satunya kesempatan mendeteksi server palsu. |
| Menghapus `known_hosts` saat ada peringatan | Pastikan dulu penyebabnya, lalu hapus satu entri dengan `ssh-keygen -R HOST`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Permission denied (publickey)` | Jalankan `ssh -v`; periksa mode `~/.ssh` (700) dan `authorized_keys` (600) di server, serta log `journalctl -u ssh`. |
| `Connection refused` / `timed out` | Refused: layanan mati atau port salah. Timed out: firewall atau rute. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Kesalahan konfigurasi server SSH dapat mengunci akses Anda. Pertahankan satu sesi terbuka saat menguji perubahan.
- **Relevansi keamanan:** Gunakan kunci Ed25519 ber-passphrase, matikan login password dan root, serta batasi `AllowUsers`. Hindari *agent forwarding* (`-A`) ke server yang tidak sepenuhnya dipercaya; pakai `-J`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `ssh` |
| Windows (PowerShell) | `ssh`, `Enter-PSSession` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Buat entri `~/.ssh/config` agar `ssh lab` menuju `172.30.0.10` sebagai `budi` dengan kunci tertentu.

<details><summary>Buka pembahasan latihan</summary>

`Host lab`, lalu baris menjorok `HostName 172.30.0.10`, `User budi`, `IdentityFile ~/.ssh/id_ed25519`, `IdentitiesOnly yes`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-ssh
type: single
level: fundamental
question: "Anda melihat `REMOTE HOST IDENTIFICATION HAS CHANGED`. Langkah pertama?"
options:
  - text: "Tambahkan `StrictHostKeyChecking=no`"
    why: "Mematikan pemeriksaan."
  - text: "Buat kunci pribadi baru"
    why: "Host key adalah milik server, bukan pengguna."
  - text: "Hentikan dan pastikan ke pengelola server apakah host key memang diganti"
    correct: true
    why: "Peringatan ini dapat berarti penyadapan di tengah jalur."
  - text: "Hapus seluruh `known_hosts` dan lanjutkan"
    why: "Menghilangkan perlindungan untuk semua host."
ref: "Halaman ssh: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman ssh, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [ssh(1) — Linux manual page](https://man7.org/linux/man-pages/man1/ssh.1.html)
- [OpenSSH Manual Pages](https://www.openssh.org/manual.html)
- Materi terkait: [modul](../../linux-server/ssh/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
