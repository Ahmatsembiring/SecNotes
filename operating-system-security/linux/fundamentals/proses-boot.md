---
description: "Dari firmware sampai prompt login, dan cara mendiagnosis bila berhenti di tengah."
moduleId: M01
---

# Proses boot dan systemd

## Lima tahap

```mermaid
flowchart LR
  A["UEFI/BIOS"] --> B["Bootloader (GRUB)"] --> C["Kernel + initramfs"] --> D["systemd (PID 1)"] --> E["Target: layanan siap"]
```

| Tahap | Tugas | Bila gagal, gejalanya |
|---|---|---|
| Firmware | Memeriksa perangkat, memilih media boot | "No bootable device" |
| GRUB | Memuat kernel dan initramfs dari `/boot` | Prompt `grub>` atau `grub rescue>` |
| Kernel + initramfs | Mengenali perangkat, memuat driver, memasang root filesystem | *Kernel panic*: unable to mount root fs |
| systemd | Memasang isi `/etc/fstab`, menjalankan unit | *Emergency mode* |
| Target | `multi-user.target` (server) atau `graphical.target` (desktop) | Layanan `failed` |

**Initramfs** adalah filesystem kecil di memori yang berisi driver yang dibutuhkan untuk menjangkau root filesystem, misalnya LVM, RAID, atau disk terenkripsi. Tanpanya, kernel harus memuat driver dari disk yang belum bisa dibaca.

## Mengapa systemd menjadi PID 1

Kernel menjalankan satu program pertama, dan semua proses lain adalah turunannya. systemd membaca *unit*, menghitung ketergantungan, lalu menjalankan yang tidak saling menunggu secara paralel. Ia juga mengadopsi proses yang induknya sudah berakhir.

```bash
ps -p 1 -o comm=                     # systemd
systemctl get-default                # target bawaan
systemd-analyze critical-chain       # rantai yang menentukan lama boot
systemctl --failed                   # unit yang gagal
journalctl -b -p err                 # error sejak boot ini
```

## Troubleshooting: masuk emergency mode setelah menyunting fstab

1. Masukkan password root bila diminta, atau pilih *recovery mode* di menu GRUB.
2. Baca penyebabnya: `journalctl -xb -p err`. Biasanya sebuah unit `.mount` gagal karena UUID salah.
3. Root sering terpasang read-only: `mount -o remount,rw /`.
4. Perbaiki `/etc/fstab`, lalu validasi dengan `findmnt --verify`.
5. `systemctl reboot`.

Pencegahannya sederhana: jalankan `findmnt --verify && mount -a` setiap selesai menyunting, dan tambahkan `nofail` untuk disk yang tidak wajib ada. Lihat [`findmnt`](../../command-reference/linux/findmnt.md) dan [`mount`](../../command-reference/linux/mount.md).

## Relevansi keamanan

- **Secure Boot** memastikan bootloader dan kernel ditandatangani pihak tepercaya.
- Siapa pun yang memiliki akses fisik ke menu boot berpotensi mengubah parameter kernel. Lindungi dengan password firmware/GRUB dan enkripsi disk (LUKS).
- Reboot yang tidak direncanakan harus dapat dijelaskan: periksa `last reboot` dan `journalctl --list-boots`.

## Referensi

- [bootup(7)](https://man7.org/linux/man-pages/man7/bootup.7.html)
- [boot(7)](https://man7.org/linux/man-pages/man7/boot.7.html)
