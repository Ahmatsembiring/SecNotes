# BT-F2 — Menilai rilis dari manifest dan SBOM

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Dua layanan akan dipindahkan ke cluster Kubernetes. Tim platform menyerahkan manifest yang sudah disanitasi, SBOM, dan peta log. Anda memberi penilaian sebelum rapat perubahan.

## Pertanyaan yang harus dijawab

Kontrol mana yang belum terpenuhi pada deployment ini, dan bukti apa yang tidak akan ada saat insiden?

## Batas kewenangan

- Baca berkas sebagai teks. Jangan menerapkan manifest pada cluster mana pun.
- Persetujuan rilis berada pada pemilik layanan dan tim platform.

## Waktu dan alat

- Membaca bahan: sekitar 18 menit. Mengerjakan: sekitar 80 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Tabel di browser, Editor teks, jq (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026. Manifest dan SBOM hanya dibaca sebagai teks; tidak dijalankan pada cluster.

## Berkas

| Berkas | Isi |
|---|---|
| `deployment.yml` | Potongan manifest Kubernetes untuk dibaca. Registry dan nama fiktif. |
| `kontrol.csv` | Satu baris per kontrol per workload. |
| `sbom.json` | Potongan SBOM dalam format CycloneDX 1.7 dengan komponen fiktif. |
| `komponen.csv` | Isi sbom.json dalam bentuk tabel. |
| `advisori.csv` | Bukan CVE nyata. |
| `sumber-log.csv` | Bukti yang tersedia bila terjadi insiden. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
