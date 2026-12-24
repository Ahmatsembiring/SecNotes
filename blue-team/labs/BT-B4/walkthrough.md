# BT-B4 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Mulai dari `client.jsonl` set contoh. Ambil semua `request_id`.
2. Cari tiap ID di `gateway.jsonl`. ID `req-c02` tidak ada, dan klien menulis timeout. Kegagalan terjadi sebelum gateway.
3. Cari ID gateway di `backend.jsonl`. ID `req-c04` tidak ada, statusnya [429](../../../http-reference/status-codes/429-too-many-requests.md). Gateway menolak sebelum meneruskan.
4. req-c05 ada di ketiganya dan gagal di backend dengan DB_TIMEOUT.
5. Bandingkan waktu req-c01: ponsel 09:00:47 WIB, gateway 02:00:17,4 UTC = 09:00:17,4 WIB. Ponsel lebih cepat sekitar 30 detik. Karena itu urutan lintas sumber memakai waktu gateway, bukan waktu ponsel.
6. Cari `Bearer`: 1 baris. Nilainya fiktif, tetapi pola ini tidak boleh ada di log.

Sebelum dan sesudah penyamaran:

```json
{"request_id":"req-c03","layar":"nilai","detail":"Authorization: Bearer CONTOH-TOKEN-FIKTIF-3"}
{"request_id":"req-c03","layar":"nilai","detail":"header Authorization ada; nilai dihapus"}
```

Versi kedua tetap menjawab pertanyaan "apakah header dikirim" tanpa menyimpan rahasianya.
