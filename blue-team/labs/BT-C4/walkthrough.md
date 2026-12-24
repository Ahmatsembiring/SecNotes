# BT-C4 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Buka `contoh-surat.eml` set contoh. Temukan `From`: domain arunika.example. Inilah yang dilihat pengguna.
2. Temukan `Return-Path`: domain promo.example. Inilah yang diperiksa SPF, sehingga `spf=pass` hanya berarti server itu boleh mengirim untuk promo.example.
3. DMARC menanyakan apakah domain yang lolos SPF atau DKIM **selaras** dengan domain di From. Di sini tidak, maka fail. M302 adalah contoh SPF pass dengan DMARC fail.
4. Bandingkan M303 di `header.csv`: SPF fail tetapi DMARC pass. Pesan diteruskan server lain sehingga SPF gagal, sedangkan tanda tangan DKIM domain asli tetap sah dan selaras.
5. Buka `akun.csv`. Admin aktif tanpa MFA tahan phishing: a_301. Pemilik keluar tetapi akun aktif: a_303. Tidak login lebih dari 90 hari: a_303.
6. Buka `perubahan-admin.csv`. AU301 tidak memiliki nomor perubahan. Itu alasan bertanya, belum bukti pelanggaran.

Baca hanya `Authentication-Results` yang ditulis server penerima Anda sendiri. Header di bawahnya dapat ditulis pengirim. [RFC 8601](https://www.rfc-editor.org/rfc/rfc8601) meminta penerima menghapus header palsu yang mengatasnamakan dirinya.
