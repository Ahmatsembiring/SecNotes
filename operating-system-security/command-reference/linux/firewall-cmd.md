---
command: "firewall-cmd"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Server & keamanan"
description: "Mengendalikan firewalld pada Fedora dan RHEL."
synopsis: "firewall-cmd [--permanent] [--zone=ZONA] OPSI"
params: ["--state", "--get-active-zones", "--list-all", "--add-service=NAMA", "--add-port=8080/tcp", "--permanent", "--reload", "--runtime-to-permanent"]
privilege: "Root"
verified: docs
equivalents:
  cmd: "netsh advfirewall"
  powershell: "Get-NetFirewallProfile ; New-NetFirewallRule"
spec:
  - { label: "firewalld Documentation", url: "https://firewalld.org/documentation/man-pages/firewall-cmd.html" }
---

# firewall-cmd — Mengendalikan firewalld pada Fedora dan RHEL

Mengendalikan firewalld pada Fedora dan RHEL.

| Identitas | Keterangan |
|---|---|
| Nama command | `firewall-cmd` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Server & keamanan |
| Status contoh | Diverifikasi dari dokumentasi (belum diuji) |

## Definisi dan fungsi utama

Mengatur firewall berbasis zona dan layanan tanpa memutus koneksi yang ada.

## Cara kerja internal

`firewalld` mengelompokkan antarmuka dan sumber ke dalam *zona* dengan tingkat kepercayaan berbeda, lalu menulis aturan nftables. Ada dua konfigurasi terpisah: *runtime* (berlaku sekarang) dan *permanent* (berlaku setelah reload).

## Sintaks

```text
firewall-cmd [--permanent] [--zone=ZONA] OPSI
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `--state` | Status layanan. |
| `--get-active-zones` | Zona aktif. |
| `--list-all` | Isi zona. |
| `--add-service=NAMA` | Izinkan layanan. |
| `--add-port=8080/tcp` | Izinkan port. |
| `--permanent` | Tulis ke konfigurasi permanen. |
| `--reload` | Terapkan konfigurasi permanen. |
| `--runtime-to-permanent` | Simpan keadaan sekarang. |

**Argument:** tidak ada; semuanya opsi.

## Contoh penggunaan dan output

> **Catatan:** **Simulasi** — output berikut disusun berdasarkan format pada dokumentasi resmi, bukan hasil rekaman. Pakai untuk belajar membaca struktur, bukan sebagai nilai acuan.

### Penggunaan dasar

```console
$ sudo firewall-cmd --list-all
public (default, active)
  target: default
  icmp-block-inversion: no
  interfaces: eth0
  sources:
  services: cockpit dhcpv6-client ssh
  ports:
  protocols:
  forward: yes
  masquerade: no
```

Zona bawaan `public` pada RHEL. Port untuk layanan bernama didefinisikan di `/usr/lib/firewalld/services`.

```console
$ sudo firewall-cmd --permanent --add-service=https && sudo firewall-cmd --reload
success
success
```

Dua `success`: satu untuk penulisan, satu untuk penerapan.

## Membaca output

| Bagian output | Arti |
|---|---|
| `services` | Layanan yang diizinkan |
| `ports` | Port tambahan |
| `interfaces` / `sources` | Lalu lintas yang masuk zona ini |
| `rich rules` | Aturan rinci |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; nilai lain sesuai jenis error, misalnya `252` bila firewalld tidak berjalan.
- **Hak akses:** Root.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memakai `--permanent` tanpa `--reload` | Belum berlaku. |
| Tanpa `--permanent` | Hilang setelah reload atau reboot. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Aturan ada tetapi akses ditolak | Periksa zona antarmuka: `--get-zone-of-interface=eth0`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Menghapus layanan `ssh` memutus akses jarak jauh. Uji dulu di runtime; `--timeout=60` membatalkan otomatis.
- **Relevansi keamanan:** Hapus layanan bawaan yang tidak dipakai, misalnya `cockpit`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `netsh advfirewall` |
| Windows (PowerShell) | `Get-NetFirewallProfile`, `New-NetFirewallRule` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Izinkan port 8080/tcp selama lima menit untuk pengujian.

<details><summary>Buka pembahasan latihan</summary>

`sudo firewall-cmd --add-port=8080/tcp --timeout=5m`. Aturan runtime ini hilang sendiri.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-firewall-cmd
type: single
level: fundamental
question: "Anda menjalankan `firewall-cmd --permanent --add-port=8080/tcp`, tetapi port masih tertutup. Mengapa?"
options:
  - text: "`--permanent` hanya untuk layanan"
    why: "Berlaku juga untuk port."
  - text: "Konfigurasi permanen baru berlaku setelah `--reload`"
    correct: true
    why: "Runtime dan permanent adalah dua keadaan terpisah."
  - text: "Port 8080 dilarang"
    why: "Tidak ada larangan bawaan."
  - text: "Harus reboot"
    why: "`--reload` sudah cukup."
ref: "Halaman firewall-cmd: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman firewall-cmd, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [firewalld Documentation](https://firewalld.org/documentation/man-pages/firewall-cmd.html)
- Materi terkait: [modul](../../linux-server/firewall/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
