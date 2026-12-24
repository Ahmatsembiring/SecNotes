---
description: "Pilihan lingkungan latihan yang ringan untuk komputer dengan RAM 16 GB, dan cara menyiapkan dataset."
---

# Menyiapkan Lingkungan Latihan

Satu lingkungan sekaligus sudah cukup. Dengan RAM 16 GB jangan menjalankan lebih dari satu VM Windows bersama banyak container.

| Pilihan | RAM | Cocok untuk | Batasan |
|---|---|---|---|
| **Simulator di website** | 0 | Mengenal command | Hanya sebagian command; bukan sistem nyata |
| **WSL2 Ubuntu** (dianjurkan) | 1–2 GB | LAB-01 sampai LAB-17, LAB-25 | Kernel milik WSL; systemd aktif di versi baru |
| **Windows sendiri** | 0 | LAB-18 sampai LAB-22 | Hanya bekerja di `C:\LatihanOS` |
| **VM Linux** | 2 GB | Boot, disk, firewall | Lebih lambat disiapkan |
| **VM Windows Server** | 4 GB | LAB-23, LAB-24 | Evaluasi 180 hari |

## WSL2

```powershell
wsl --install -d Ubuntu-24.04
```

Dijalankan dari terminal elevated, lalu restart. Batasi pemakaian memori lewat `%UserProfile%\.wslconfig`:

```ini
[wsl2]
memory=4GB
processors=4
```

Terapkan dengan `wsl --shutdown`. Command itu menghentikan **semua** distribusi WSL, termasuk Docker Desktop.

## Paket yang dipakai lab

```bash
sudo apt update
sudo apt install -y acl jq tree sysstat curl dnsutils lsof nftables nginx openssh-server python3 shellcheck
```

## Dataset

Dari folder repositori:

```bash
bash operating-system-security/laboratories/dataset/siapkan-latihan.sh
cp -r operating-system-security/laboratories/skrip ~/skrip && chmod +x ~/skrip/*.sh
```

```powershell
powershell -ExecutionPolicy Bypass -File operating-system-security\laboratories\dataset\siapkan-latihan.ps1
```

Kedua skrip hanya membuat `~/latihan` dan `C:\LatihanOS`. Semua data di dalamnya sintetis.

## Akun latihan (LAB-05 dan LAB-13)

```bash
sudo groupadd proyek
sudo useradd -m -s /bin/bash -G proyek budi
sudo useradd -m -s /bin/bash citra
sudo usermod -aG proyek "$USER"   # login ulang setelahnya
```

Pada rekaman lab akun Anda bernama `siswa`. Hapus akun latihan setelah selesai: `sudo userdel -r budi; sudo userdel -r citra; sudo groupdel proyek`.

## Aturan keselamatan

- Ambil *snapshot* atau checkpoint sebelum lab tingkat advanced.
- Jangan berlatih di server produksi, komputer kantor, atau jaringan milik orang lain.
- Selesaikan bagian **Pembersihan** setiap lab.
