# BT-E2 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Unduh ketiga berkas bukti set contoh ke folder kosong. Jangan membukanya dengan editor yang menyimpan otomatis sebelum hash dihitung.
2. Hitung hash. PowerShell:

   ```powershell
   Get-FileHash .\bukti-* -Algorithm SHA256 | Select-Object @{n='Hash';e={$_.Hash.ToLower()}}, @{n='Berkas';e={Split-Path $_.Path -Leaf}}
   ```

   Linux atau WSL2:

   ```bash
   sha256sum bukti-*
   ```

3. Bandingkan dengan `sha256_awal` di `manifest.csv`. EV-303 berbeda. Bila hasil Anda berbeda dari `pemeriksaan.csv`, kemungkinan browser atau editor mengubah akhir baris; unduh ulang.
4. Hash berbeda membuktikan isi **tidak identik**. Hash tidak memberi tahu bagian mana yang berubah, siapa pelakunya, atau apakah disengaja.
5. Buka `penguasaan.csv`. CoC-304 memiliki jeda 270 menit antara dilepas dan diterima. Selama itu tidak ada yang tercatat memegang bukti.
6. Tulis fakta: "Salinan EV-303 tidak identik dengan yang dikumpulkan." Berikutnya minta salinan ulang dari media asli.
