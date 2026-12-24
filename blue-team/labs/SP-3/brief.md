# SP-3 — Incident responder: timeline dari tiga jam yang berbeda

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Tim respons mengumpulkan artefak dari beberapa host. Jam mereka tidak sama. Laporan awal menyebut login ke server terjadi "sebelum" koneksi mencurigakan di komputer asal, dan pimpinan bertanya apakah containment berhasil.

## Pertanyaan yang harus dijawab

Apa urutan sebenarnya setelah selisih jam dikoreksi, dan kapan akses terakhir terjadi terhadap waktu containment?

## Batas kewenangan

- Artefak berupa teks ringkas. Tidak ada berkas berbahaya dalam paket ini.
- Jangan mengusulkan mengakses alamat luar yang tercatat.
- Pernyataan bahwa data "keluar" memerlukan bukti jaringan, bukan hanya pembuatan arsip.

## Waktu dan alat

- Membaca bahan: sekitar 25 menit. Mengerjakan: sekitar 240 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Python 3, Tabel di browser, Editor Markdown (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026. Belum pernah dinilai oleh peninjau manusia.

## Berkas

| Berkas | Isi |
|---|---|
| `artefak.csv` | Waktu sebagaimana tertulis di host, belum dikoreksi. |
| `bukti.csv` | Integritas dan penguasaan bukti per host. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
