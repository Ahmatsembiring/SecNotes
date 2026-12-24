<!-- Contoh terisi. Data sintetis: BT-E2, set contoh. -->
# Daftar bukti — Latihan BT-E2 (contoh)

Zona waktu tabel: UTC. Penyimpanan asli: Lemari bukti A. Salinan kerja: Ruang analisis.

| ID | Nama berkas | SHA-256 awal | Dikumpulkan | Oleh | Hash salinan | Penguasaan | Dapat dipakai? |
|---|---|---|---|---|---|---|---|
| EV-301 | bukti-portal.log | 921fad86…85d3b | 2026-05-09 04.00 | p_31 | Cocok | Lengkap; jeda terlama 2 menit | Ya |
| EV-302 | bukti-akun.txt | 08499e4a…e5852 | 2026-05-09 04.07 | p_31 | Cocok | Jeda 4 jam 30 menit pada CoC-304 | Dengan catatan |
| EV-303 | bukti-catatan.txt | c02abdc1…22f85 | 2026-05-09 04.14 | p_31 | **Berbeda** | Lengkap | Tidak; ambil ulang salinan |

Hash dipendekkan agar tabel terbaca. Nilai lengkap ada pada manifest.csv dan harus dipakai saat memeriksa.

## Selisih jam
| Host | Selisih terhadap acuan | Cara mengukur |
|---|---|---|
| Sumber EV-301 | 37 detik; arah selisih perlu dipastikan kepada p_31 | Kolom selisih_jam_detik pada manifest |

## Perpindahan yang perlu dijelaskan
| ID serah | Bukti | Dilepas | Diterima | Dari | Kepada | Tujuan |
|---|---|---|---|---|---|---|
| CoC-304 | EV-302 | 08.05 | 12.35 | p_32 | p_33 | Analisis; penjelasan jeda diminta dari p_32 |

## Data yang tidak dikumpulkan dan alasannya
- Memori: tidak tercantum pada manifest. Belum diketahui apakah dipertimbangkan.
