# BT-D4 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Buka `fim.csv` dan `manifest-rilis.csv` set contoh. Cocokkan `sha256_baru` dengan `sha256`. 66,67% cocok.
2. FIM303 tidak cocok. Path-nya ada di manifest, jadi berkas itu memang bagian dari rilis, tetapi **isinya bukan yang disetujui**.
3. Bandingkan sensor. EDR melihat proses `rsync` di SRV-WEB-09. NDR tidak melaporkannya, sebab salinan berkas internal tidak melewati titik sensor.
4. CCTV-02 hanya terlihat NDR. Kamera tidak dapat dipasangi agen, sehingga jaringan menjadi satu-satunya mata.
5. Simpulkan: dua sensor tidak saling membantah. Keduanya mengamati tempat berbeda.

## Menghitung hash sendiri

Untuk berkas latihan apa pun di komputer Anda:

```powershell
Get-FileHash .\edr.csv -Algorithm SHA256 | Format-List
```

```bash
sha256sum edr.csv
```

PowerShell menulis huruf besar, `sha256sum` huruf kecil. Nilainya sama; perbandingan harus mengabaikan besar kecil huruf.
