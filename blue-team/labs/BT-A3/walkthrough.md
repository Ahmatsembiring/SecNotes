# BT-A3 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Buka `inventaris.csv` set contoh. Host Linux memiliki 3 item.
2. Saring `acuan` = `(kosong)`: I45. Port tanpa acuan belum tentu salah. Statusnya "belum dinilai".
3. Bandingkan `nilai` dengan `acuan` untuk akun, grup, layanan, dan izin. Yang berbeda: I43, I44.
4. Lihat `tiket_perubahan`. I43 memiliki CHG-0501, jadi kemungkinan perubahan terjadwal. Tersisa I44 tanpa penjelasan.
5. Baca izin I44: `0666` berarti pemilik, grup, dan semua pengguna dapat membaca serta menulis. Acuannya `0640`: pemilik baca-tulis, grup baca, lainnya tidak ada akses.
6. Proporsi: 2 menyimpang dari 4 item berkategori itu, 50%.

## Mencoba membaca keadaan di komputer sendiri

Perintah berikut hanya membaca. Di PowerShell:

```powershell
Get-LocalUser | Select-Object Name, Enabled
Get-LocalGroupMember -Group Administrators | Select-Object Name, ObjectClass
Get-Service EventLog, WinDefend | Select-Object Name, Status, StartType
```

Di Linux atau WSL2:

```bash
getent group sudo
systemctl is-active rsyslog
stat -c '%a %U:%G %n' /etc/passwd
timedatectl show -p NTPSynchronized
```

Nama grup Windows mengikuti bahasa sistem. Bila `Administrators` tidak ditemukan, jalankan `Get-LocalGroup` untuk melihat nama setempat.
