# BT-F1 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Buka `izin.csv` set contoh: tiga izin untuk role arunika-cadangan.
2. Pada `peristiwa.jsonl`, saring `userIdentity.arn` yang memuat `arunika-cadangan`, lalu lihat nilai `izin` yang muncul. s3:DeleteObject tidak pernah muncul.
3. Perhatikan `errorCode`. 1 panggilan ditolak. Ditolak bukan berarti tidak penting: pekerjaan backup mungkin gagal membaca satu objek.
4. Cari perubahan oleh pengguna tanpa MFA: E3003. IP asalnya di luar rentang kampus. Itu alasan bertanya; VPN rumah atau kerja jarak jauh masih mungkin.
5. 1 peristiwa memakai Root. Akun root semestinya hanya untuk tugas yang memang membutuhkannya.
6. s3:DeleteObject berlaku untuk semua sumber daya. Digabung dengan langkah 2, izin hapus yang luas dan tidak dipakai adalah kandidat pertama untuk dicabut.

## Dengan jq

```bash
jq -r 'select(.userIdentity.arn | contains("arunika-cadangan")) | .izin' peristiwa.jsonl | sort | uniq -c
```

Nama operasi pada log tidak selalu sama dengan nama izin. Contohnya, operasi `ListObjects` memerlukan izin `s3:ListBucket`. Karena itu lab menyediakan kolom bantuan `izin`; pada data asli Anda harus memetakannya dari dokumentasi layanan.
