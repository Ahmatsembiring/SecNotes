# SP-4 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Saring set contoh untuk perubahan tanpa nomor:

   ```bash
   jq -r 'select(.readOnly == false) | [.eventTime, .eventID, .eventName, .userIdentity.arn, .sourceIPAddress, .change_id] | @tsv' peristiwa.jsonl
   ```

2. Z3004 mengubah ACL bucket tanpa nomor perubahan dari alamat luar. Sepuluh menit kemudian perubahan kedua terjadi dengan CHG-0780. Mungkin perbaikan, mungkin pekerjaan yang sama. Tanyakan.
3. Buka `konfigurasi.csv`. Bucket `laporan` bersifat publik, padahal klasifikasinya internal. Bucket `web` juga publik, tetapi memang seharusnya begitu. Publik bukan otomatis salah.
4. Hubungkan: perubahan ACL dan bucket publik **mungkin** berkaitan. Data ini tidak memuat nama bucket pada peristiwa, sehingga hubungannya belum terbukti. Minta `requestParameters`.
