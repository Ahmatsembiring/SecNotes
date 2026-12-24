# PRO-3 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

Set contoh memiliki sekitar dua lusin permintaan sehingga dapat diperiksa dengan mata.

1. **Samakan waktu.** Gateway memakai UTC. Portal memakai +07:00. Jam ponsel dikoreksi dengan mencari `request_id` yang sama di gateway.
2. **Hapus pengiriman ganda** memakai `log_id`, bukan `request_id`. Tersisa 23 catatan; 17,39% berstatus 503.
3. **Tandai awal dan akhir yang terlihat:** 10:09:29 sampai 10:14:00 WIB.
4. **Periksa keterlambatan.** Median 5,38 menit. Dashboard yang hanya memuat menit terakhir tidak akan memperlihatkan galat backend saat gangguan berlangsung.
5. **Cari tanda sebelum gangguan.** Pada `backend.csv`, `koneksi_db` naik lebih dulu, baru kemudian galat muncul.
6. **Bandingkan dengan perubahan.** CHG-0750 dimulai sekitar dua setengah menit sebelum 503 pertama. Kedekatan waktu menghasilkan hipotesis, belum penyebab.
7. **Sisihkan yang berbeda.** r3-008 timeout tanpa pernah sampai ke gateway. Masukkan sebagai masalah terpisah sampai ada bukti yang menghubungkan.
