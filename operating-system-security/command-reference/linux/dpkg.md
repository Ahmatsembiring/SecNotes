---
command: "dpkg"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Manajemen paket"
description: "Pengelola paket tingkat rendah untuk file .deb."
synopsis: "dpkg [OPSI] AKSI"
params: ["-l [POLA]", "-L PAKET", "-S PATH", "-s PAKET", "-V [PAKET]", "-i FILE.deb", "-C"]
privilege: "Pengguna biasa untuk bertanya; root untuk memasang"
verified: tested
equivalents:
  cmd: "—"
  powershell: "Get-Package ; Get-AppxPackage"
spec:
  - { label: "dpkg(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/dpkg.1.html" }
---

# dpkg — Pengelola paket tingkat rendah untuk file 

Pengelola paket tingkat rendah untuk file .deb.

| Identitas | Keterangan |
|---|---|
| Nama command | `dpkg` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Manajemen paket |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memeriksa paket terpasang, mencari pemilik sebuah file, dan memverifikasi integritas.

## Cara kerja internal

`dpkg` membongkar arsip `.deb`, menjalankan skrip pemasangan, dan mencatat status di `/var/lib/dpkg/status`. Ia tidak mengunduh dan tidak menyelesaikan dependency; itu tugas `apt`.

## Sintaks

```text
dpkg [OPSI] AKSI
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-l [POLA]` | Daftar paket. |
| `-L PAKET` | Daftar file milik paket. |
| `-S PATH` | Paket pemilik sebuah file. |
| `-s PAKET` | Status rinci. |
| `-V [PAKET]` | Verifikasi file terhadap checksum. |
| `-i FILE.deb` | Pasang file lokal. |
| `-C` | Cari paket yang setengah terpasang. |

**Argument:** nama paket, path, atau file `.deb` sesuai aksi.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ dpkg -S /usr/bin/ls; dpkg -L tree | head -5
coreutils: /usr/bin/ls
/.
/usr
/usr/bin
/usr/bin/tree
/usr/share
```

Dari file ke paket, dan dari paket ke file.

```console
$ dpkg -l | grep -E '^ii +(nginx|openssl) '
ii  nginx                          1.24.0-2ubuntu7.23                amd64        small, powerful, scalable web/proxy server
ii  openssl                        3.0.13-0ubuntu3.18                amd64        Secure Sockets Layer toolkit - cryptographic utility
```

`ii` = diinginkan terpasang dan memang terpasang.

### Penggunaan lanjutan yang aman

```console
$ sudo dpkg -V nginx-common; echo "exit=$?"; echo "# uji" | sudo tee -a /etc/nginx/mime.types >/dev/null; sudo dpkg -V nginx-common; sudo sed -i '$d' /etc/nginx/mime.types
exit=0
??5?????? c /etc/nginx/mime.types
```

Diam berarti utuh. Setelah file diubah, `5` menandakan checksum berbeda dan `c` menandakan file konfigurasi.

## Membaca output

| Bagian output | Arti |
|---|---|
| `ii` | Terpasang normal |
| `rc` | Dihapus, konfigurasi masih ada |
| `iU`, `iF` | Terbongkar / gagal dikonfigurasi |
| `??5??????` | Hasil `-V`: karakter `5` = checksum MD5 berbeda |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` pencarian/verifikasi negatif; `2` error fatal.
- **Hak akses:** Pengguna biasa untuk bertanya; root untuk memasang.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `dpkg -i` lalu dependency tidak terpenuhi | Gunakan `sudo apt install ./file.deb` agar dependency diselesaikan. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `dpkg was interrupted` | `sudo dpkg --configure -a`. |
| `no path found matching pattern` | File bukan milik paket mana pun, atau path-nya melewati symbolic link (`/bin` → `/usr/bin`). |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Memasang `.deb` menjalankan skrip sebagai root. Pasang hanya dari sumber tepercaya.
- **Relevansi keamanan:** Program di `/usr/bin` yang tidak dimiliki paket mana pun perlu dijelaskan. `dpkg -V` membantu mendeteksi perubahan, tetapi basis data checksum-nya sendiri dapat diubah oleh root.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | — |
| Windows (PowerShell) | `Get-Package`, `Get-AppxPackage` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Temukan paket pemilik `/etc/ssh/sshd_config` dan jelaskan hasilnya.

<details><summary>Buka pembahasan latihan</summary>

`dpkg -S /etc/ssh/sshd_config` dapat menjawab "no path found" karena pada Ubuntu file itu dibuat saat konfigurasi (dikelola `ucf`) dari `/usr/share/openssh/sshd_config`, bukan dibongkar langsung dari paket.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-dpkg
type: single
level: fundamental
question: "Status `rc` pada `dpkg -l` berarti?"
options:
  - text: "Paket rusak"
    why: "Kerusakan ditandai `iF`, `iU`, atau `R`."
  - text: "Paket versi *release candidate*"
    why: "Bukan nomor versi."
  - text: "Paket sudah dihapus, tetapi file konfigurasinya tersisa"
    correct: true
    why: "Bersihkan dengan `apt purge`."
  - text: "Paket terpasang dan berjalan"
    why: "Itu `ii`; `dpkg` juga tidak mengetahui status layanan."
ref: "Halaman dpkg: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman dpkg, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [dpkg(1) — Linux manual page](https://man7.org/linux/man-pages/man1/dpkg.1.html)
- Materi terkait: [modul](../../linux/package-management/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
