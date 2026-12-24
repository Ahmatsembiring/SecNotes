---
description: "Enam langkah yang mencegah perbaikan berdasarkan tebakan."
moduleId: M17B
---

# Metode troubleshooting

```mermaid
flowchart LR
  A["1. Rumuskan gejala"] --> B["2. Kumpulkan bukti"] --> C["3. Susun hipotesis"] --> D["4. Uji satu per satu"] --> E["5. Perbaiki dan validasi"] --> F["6. Dokumentasikan"]
  D -->|"terbantah"| C
```

**1. Rumuskan gejala.** "Server error" terlalu kabur. "Sejak 08.05, `/laporan` mengembalikan 503 untuk semua pengguna, halaman lain normal" sudah mempersempit pencarian. Tanyakan: sejak kapan, siapa yang terdampak, apa yang **tidak** terdampak, apa yang baru berubah.

**2. Kumpulkan bukti sebelum mengubah apa pun.** Memulai ulang sering memulihkan layanan sekaligus menghapus bukti. Bila harus segera dipulihkan, simpan dulu:

```bash
d=~/bukti-$(date +%Y%m%d-%H%M); mkdir -p "$d"
systemctl status latihan-app --no-pager > "$d/status.txt"
journalctl -u latihan-app --since '1 hour ago' --no-pager > "$d/log.txt"
ss -tnap > "$d/koneksi.txt"; ps auxf > "$d/proses.txt"; free -m > "$d/memori.txt"; df -h > "$d/disk.txt"
```

**3. Susun beberapa hipotesis** yang dapat dibantah, urutkan menurut kemungkinan dan kemudahan pengujiannya.

**4. Uji satu per satu.** Ubah satu hal setiap kali. Bila tidak berpengaruh, **kembalikan**.

**5. Perbaiki akar masalah dan validasi** dengan cara yang sama ketika gejala ditemukan. "Layanan aktif" belum tentu "pengguna dapat memakai".

**6. Dokumentasikan** gejala, akar masalah, perbaikan, dan pencegahan.

## Bias yang menyesatkan

| Bias | Contoh | Penangkal |
|---|---|---|
| Langsung menyimpulkan | "Pasti DNS" | Tulis dua hipotesis lain |
| Mencari pembenaran | Hanya membaca log yang cocok | Tanyakan: bukti apa yang membantah ini? |
| Kebetulan waktu | "Rusak setelah update" | Cocokkan cap waktu sebenarnya |

## Lima mengapa

Situs 503 → aplikasi tidak dapat ke database → database mati → disk penuh → log tidak dirotasi → **tidak ada pemantauan pertumbuhan disk**. Memulai ulang database hanya memperbaiki tingkat ketiga; masalah akan kembali.

## Referensi

- [Google SRE Book: Effective Troubleshooting](https://sre.google/sre-book/effective-troubleshooting/)
