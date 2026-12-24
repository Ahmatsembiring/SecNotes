# SP-1 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Kelompokkan set contoh per entitas:

   ```bash
   sqlite3 -box -cmd ".import --csv alert.csv a" ":memory:" "SELECT entitas, count(*) AS n, count(DISTINCT aturan) AS ragam, max(severity) AS tertinggi FROM a GROUP BY entitas ORDER BY n DESC;"
   ```

2. Entitas dengan delapan alert atau lebih: tidak ada. Banyak alert dari aturan **berbeda** pada satu entitas lebih menarik daripada satu aturan yang berulang.
3. Hitung penutupan tanpa alasan: 4. Tanpa alasan, orang lain tidak dapat menilai apakah penutupannya benar.
4. Hitung keterlambatan: 3 alert melewati SLA. Alert yang belum ditanggapi (2) tidak masuk hitungan itu; laporkan terpisah agar angka SLA tidak terlihat lebih baik daripada kenyataan.
5. Cocokkan dengan `kasus-lama.csv`: 6 alert milik entitas yang kasusnya masih berjalan. Tambahkan ke kasus itu, jangan membuat kasus baru.
