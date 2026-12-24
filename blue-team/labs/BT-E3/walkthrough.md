# BT-E3 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Simpan `sumber.csv`, `cadangan.csv`, dan `pulihkan.py` set contoh di satu folder kosong. Baca skripnya: ia hanya membuat folder baru dan menyalin.
2. Jalankan `python pulihkan.py`. Keluaran set contoh:

   ```text
   dipulihkan ke hasil-pulih-1: 14 dari 15 data
   hilang  : K3015
   berbeda : K3004, K3008
   tambahan: tidak ada
   ```

3. "Hilang" berarti dibuat setelah backup. "Berbeda" berarti berubah setelah backup; barisnya ada, tetapi isinya versi lama. Kelompok kedua lebih berbahaya karena jumlah baris terlihat hampir benar.
4. RPO aktual = 09.00 − 08.30 = 30 menit. Target 60. Tercapai.
5. RTO aktual dihitung sampai **tervalidasi**, bukan sampai menyala: 80 menit. Target 120. Tercapai. Selisih menyala dan tervalidasi 30 menit.
6. Jalankan skrip sekali lagi. Hasil masuk ke `hasil-pulih-2`; percobaan pertama tidak tertimpa.

Untuk membersihkan, hapus folder latihan itu sendiri. Pastikan jalurnya benar sebelum menghapus.
