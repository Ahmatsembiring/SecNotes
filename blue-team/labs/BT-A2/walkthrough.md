# BT-A2 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Buka `tahap.csv` set contoh. Durasi tahap = `selesai_ms` − `mulai_ms`. TLS: 88 − 40 = 48 ms.
2. Bandingkan keempatnya: DNS 18, TCP 22, TLS 48, HTTP 52. Yang paling lama adalah HTTP. Total 140 ms.
3. **Tafsir:** tahap HTTP mencakup waktu server memproses sekaligus mengirim isi. Angka ini belum memisahkan keduanya.
4. Buka `fakta.csv`. Saring `terlihat_di_jaringan` = `ya`, lalu baca `tercatat_di_server`. Hasil "jaringan saja": F01, F05.
5. Balikkan saringannya. Hasil "server saja": F06, F07, F09.
6. F08, F10 tidak tersedia di keduanya. F08 memang tidak boleh dicatat. F10 adalah niat orang; log tidak pernah merekam niat.
