---
command: "hostnamectl"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Jaringan"
description: "Menampilkan dan mengatur identitas sistem secara permanen."
synopsis: "hostnamectl [status | hostname [NAMA] | chassis | deployment | location]"
params: ["status", "hostname NAMA", "set-hostname NAMA", "--static", "--pretty", "--transient", "--json=pretty"]
privilege: "Pengguna biasa untuk melihat; root untuk mengubah"
verified: tested
equivalents:
  cmd: "systeminfo"
  powershell: "Get-ComputerInfo ; Rename-Computer"
spec:
  - { label: "hostnamectl(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/hostnamectl.1.html" }
---

# hostnamectl — Menampilkan dan mengatur identitas sistem secara permanen

Menampilkan dan mengatur identitas sistem secara permanen.

| Identitas | Keterangan |
|---|---|
| Nama command | `hostnamectl` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Jaringan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Sekali lihat: nama host, sistem operasi, kernel, arsitektur, dan jenis virtualisasi.

## Cara kerja internal

Berkomunikasi dengan `systemd-hostnamed` lewat D-Bus. Nama *static* disimpan di `/etc/hostname`; nama *transient* berasal dari kernel/DHCP; nama *pretty* bebas dan disimpan di `/etc/machine-info`.

## Sintaks

```text
hostnamectl [status | hostname [NAMA] | chassis | deployment | location]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `status` | Ringkasan (bawaan). |
| `hostname NAMA`, `set-hostname NAMA` | Atur nama. |
| `--static`, `--pretty`, `--transient` | Pilih jenis nama. |
| `--json=pretty` | Output JSON. |

**Argument:** sub-perintah dan nilainya.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ hostnamectl | grep -vE 'Machine ID|Boot ID'
 Static hostname: lab01
       Icon name: computer-container
         Chassis: container ☐
  Virtualization: wsl
Operating System: Ubuntu 24.04.5 LTS
          Kernel: Linux 6.18.33.2-microsoft-standard-WSL2
    Architecture: x86-64
```

Machine ID dan Boot ID sengaja disaring karena merupakan pengenal unik mesin.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Static hostname` | Nama permanen |
| `Virtualization` | Jenis VM/container bila ada |
| `Operating System`, `Kernel`, `Architecture` | Identitas platform |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; bukan nol bila gagal.
- **Hak akses:** Pengguna biasa untuk melihat; root untuk mengubah.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Lupa memperbarui `/etc/hosts` | Beberapa program lambat atau memberi peringatan resolusi nama. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Failed to connect to bus` | Tidak ada systemd (container); gunakan `hostname` dan `cat /etc/os-release`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Ganti nama di server produksi memengaruhi pemantauan, sertifikat, dan keanggotaan domain.
- **Relevansi keamanan:** Jangan mempublikasikan machine-id: pengenal ini unik untuk setiap mesin.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `systeminfo` |
| Windows (PowerShell) | `Get-ComputerInfo`, `Rename-Computer` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan hanya nama static.

<details><summary>Buka pembahasan latihan</summary>

`hostnamectl hostname --static`, atau `cat /etc/hostname`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-hostnamectl
type: single
level: fundamental
question: "Di mana nama host *static* disimpan?"
options:
  - text: "`/proc/sys/kernel/hostname`"
    why: "Nilai aktif di kernel, tidak permanen."
  - text: "`/etc/resolv.conf`"
    why: "Konfigurasi DNS."
  - text: "`/etc/hostname`"
    correct: true
    why: "Dibaca systemd saat boot."
  - text: "`/etc/hosts`"
    why: "Memetakan nama ke alamat."
ref: "Halaman hostnamectl: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman hostnamectl, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [hostnamectl(1) — Linux manual page](https://man7.org/linux/man-pages/man1/hostnamectl.1.html)
- Materi terkait: [modul](../../linux/networking/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
