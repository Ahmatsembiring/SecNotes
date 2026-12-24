# BT-A1 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Buka `aset.csv` set contoh. Ada 4 aset. Saring `pemilik` = `(kosong)`: tersisa AST-44. **Tafsir:** aset itu berjalan tanpa pihak yang berwenang mengambil keputusan. Jangan mengisi pemilik berdasarkan tebakan.
2. Buka `ketergantungan.csv`. Baca satu baris sebagai kalimat: "AST-41 membutuhkan AST-42; bila putus, AST-41 berhenti."
3. Urutkan kolom `bergantung_pada` lalu hitung kemunculan tiap ID. AST-42 muncul paling sering.
4. Saring `bergantung_pada` = `AST-42`. Aset yang langsung berhenti: AST-41, AST-44.
5. Telusuri rantainya. AST-44 membutuhkan AST-41, dan AST-41 membutuhkan AST-43. Jadi kerusakan AST-43 menghentikan kios walaupun tidak ada baris AST-44 → AST-43. Dampak tidak langsung seperti ini mudah terlewat bila Anda hanya membaca satu tingkat.
6. Tulis peta sebagai teks: `AST-44 → AST-41 → {AST-42, AST-43}`.

Bila hasil saringan kosong, periksa penulisan ID. Nilai pada tabel peka terhadap spasi dan huruf.
