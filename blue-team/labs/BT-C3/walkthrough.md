# BT-C3 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Gabungkan `tiket.csv` dengan `aset.csv` lewat `asset_id` pada set contoh. Skor T-282 = 3 × 5 = 15, T-281 = 3 × 2 = 6. Bila skor sama, dahulukan batas tanggapan yang lebih dekat. Urutan: T-282, T-285, T-283, T-281, T-284.
2. Hitung batas tanggapan: `dibuat_utc` + `sla_menit`. T-282 dibuat 07.48 WIB dengan SLA 60 menit. Paling dekat: T-282 pada 08:48:00 WIB.
3. Buka `perubahan.csv`. T-283 berada di dalam jendela perubahan disetujui untuk aset yang sama. Periksa isinya: "Penataan izin arsip" cocok dengan "Izin folder arsip berubah". Tetap tanyakan apakah perluasan ke grup staf memang direncanakan.
4. T-284, T-285 belum memiliki bukti. Perhatikan T-285: "laporan galat menurun drastis". Penurunan bisa berarti aplikasi membaik atau pengiriman laporan berhenti. Satu pemeriksaan singkat cukup untuk menaikkan atau menurunkan prioritasnya.
5. Tulis urutan kerja beserta alasannya, bukan hanya skor.
