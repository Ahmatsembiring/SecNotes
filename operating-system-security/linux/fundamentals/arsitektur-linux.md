---
description: "Lapisan sistem dan cara sebuah command berubah menjadi pekerjaan nyata."
moduleId: M01
---

# Arsitektur Linux: kernel, shell, dan distribusi

## Empat istilah yang sering tertukar

| Istilah | Arti | Contoh |
|---|---|---|
| Kernel | Program inti yang mengatur CPU, memori, perangkat, dan izin | Linux 6.x, 7.x |
| Distribusi | Kernel + pustaka + package manager + pengaturan bawaan | Debian, Ubuntu, Fedora, RHEL, Arch, Kali |
| Shell | Penerjemah command | Bash, Zsh, Dash |
| Terminal | Jendela tempat shell tampil | GNOME Terminal, Windows Terminal |

"Linux" secara teknis hanya kernel. Karena itu `uname -r` menampilkan versi kernel, sedangkan nama distribusi ada di `/etc/os-release`.

## Dua dunia: user space dan kernel space

CPU menjalankan kode dalam dua mode. Program biasa berjalan di **user space** dan tidak boleh menyentuh perangkat atau memori proses lain. Kernel berjalan di **kernel space** dengan akses penuh. Satu-satunya pintu resmi di antara keduanya adalah **system call**.

```mermaid
flowchart TD
  U["Pengguna mengetik: cat catatan.txt"] --> S["Shell (bash) mengurai baris"]
  S -->|"fork + execve"| P["Proses cat di user space"]
  P -->|"openat, read, write"| K["Kernel: periksa izin, baca file"]
  K --> F["Filesystem dan driver disk"]
  K -->|"data"| P
  P --> T["Terminal menampilkan isi"]
```

Yang perlu diperhatikan:

1. Shell mencari program `cat` di direktori `PATH`, lalu membuat proses baru.
2. `cat` meminta kernel membuka file. **Kernel**, bukan `cat`, yang memutuskan apakah Anda berhak.
3. Bila ditolak, kernel mengembalikan kode `EACCES` dan `cat` menerjemahkannya menjadi *Permission denied*.

Inilah alasan mengganti program tidak dapat melewati permission: keputusan ada di sisi kernel.

## Memilih distribusi

| Keluarga | Contoh | Package manager | Cocok untuk |
|---|---|---|---|
| Debian | Debian, Ubuntu, Kali | `apt` | Server umum, belajar, pengujian keamanan (Kali) |
| Red Hat | RHEL, Fedora, Rocky, Alma | `dnf` | Lingkungan perusahaan dengan dukungan panjang |
| Arch | Arch, Manjaro | `pacman` | Pengguna yang ingin versi terbaru dan memahami setiap komponen |

Perhatikan **masa dukungan**, bukan hanya versi terbaru. Rilis LTS Ubuntu mendapat pembaruan keamanan standar selama lima tahun. Server pada rilis yang sudah habis dukungannya tidak lagi menerima perbaikan kerentanan. Kali dirancang sebagai lingkungan pengujian, bukan server produksi.

> [!NOTE]
> Utilitas dasar tidak lagi selalu GNU. Ubuntu 25.10 ke atas memakai uutils (Rust) sebagai coreutils bawaan. Opsi umum tetap sama, tetapi pesan kesalahan dan opsi langka dapat berbeda. Contoh di jalur ini direkam pada Ubuntu 24.04 dengan GNU coreutils 9.4.

## Memeriksa sistem yang baru Anda masuki

```bash
uname -srm                 # kernel dan arsitektur
cat /etc/os-release        # distribusi dan versi
echo "$SHELL"              # shell login
id                         # siapa saya, group apa saja
uptime                     # lama menyala dan beban
```

Kebiasaan ini mencegah kesalahan paling mahal: menjalankan command yang benar di server yang salah.

## Kesalahan yang sering terjadi

- **Bekerja sebagai root terus-menerus.** Satu salah ketik berdampak ke seluruh sistem, dan log tidak menunjukkan siapa pelakunya. Gunakan akun biasa dan [`sudo`](../../command-reference/linux/sudo.md).
- **Menyalin command dari internet tanpa membacanya.** Uraikan dulu setiap opsinya dengan `man`.
- **Menyamakan container dengan VM.** Container memakai kernel host; VM memiliki kernel sendiri.

## Relevansi keamanan

Batas user space–kernel adalah batas kepercayaan terpenting di sebuah host. Kerentanan kernel berbahaya karena melewati semua permission sekaligus, sehingga pembaruan kernel harus benar-benar aktif, yaitu setelah reboot atau *live patching*.

## Coba jelaskan kembali

Tanpa melihat catatan, jelaskan kepada teman mengapa `cat /etc/shadow` ditolak walaupun Anda memakai program `cat` buatan sendiri. Jawaban yang baik menyebut system call dan siapa yang mengambil keputusan.

## Referensi

- [The Linux Kernel documentation](https://docs.kernel.org/)
- [intro(2) — pengantar system call](https://man7.org/linux/man-pages/man2/intro.2.html)
- [Ubuntu release cycle](https://ubuntu.com/about/release-cycle)
