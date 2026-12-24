<!-- Contoh terisi. Data sintetis: PRO-3, set contoh. -->
# Laporan insiden teknis — Kegagalan 503 pada API Akademik

| Kolom | Isi |
|---|---|
| ID dan versi laporan | LT-3001, versi 1 |
| Status | Sementara |
| Rentang kejadian | 3 Juni 2026, 10.09.29–10.14.00 WIB (03.09.29–03.14.00 UTC) |
| Layanan dan pemilik | API Akademik, Unit TI Aplikasi; Basis Data Akademik, Bagian Akademik |
| Penyusun dan peninjau | p_31; belum ditinjau |

## 1. Kesimpulan
Sebagian permintaan gagal karena kumpulan koneksi basis data habis (DB_POOL_HABIS). Keyakinan tinggi untuk mekanisme ini, karena keempat 503 di gateway memiliki pasangan galat yang sama di backend. **Penyebab koneksi habis belum terkonfirmasi.** Pembuatan indeks (CHG-0750) berdekatan waktunya, tetapi pemakaian koneksi sudah naik sebelum perubahan itu dimulai.

## 2. Dampak yang diukur
4 dari 23 permintaan unik di gateway mengembalikan 503 (17,4%): dua dari web, dua dari Android. Satu permintaan Android (r3-008) timeout tanpa sampai ke gateway dan **tidak** dimasukkan ke angka ini.

## 3. Sumber dan metode
| Sumber | Zona | Baris | Baris unik | Keterlambatan | Celah |
|---|---|---|---|---|---|
| gateway.jsonl | UTC | 27 | 23 (log_id) | Tidak tersedia | — |
| web.csv | +07:00 | 12 | 12 | Tidak tersedia | — |
| android.csv | Jam perangkat +07:00 | 12 | 12 | Tidak tersedia | Jam perangkat 20 detik lebih cepat |
| backend.csv | UTC | 23 | 23 | Median 5,38 menit | Tidak terlihat saat gangguan berlangsung |

Jam perangkat dikoreksi dengan mencocokkan `request_id` ke gateway. Pengiriman ganda dihapus menurut `log_id`.

## 4. Kronologi
Lihat kronologi.csv. Titik penting: koneksi naik ke 44 pada 10.04.56 (r3-007); CHG-0750 mulai 10.07.00; 503 pertama 10.09.29 (GW3013); 503 terakhir 10.14.00 (GW3020); koneksi turun ke 14 pada 10.15.23 (r3-023).

## 5. Hipotesis
| Hipotesis | Mendukung | Menyangkal | Data pemutus |
|---|---|---|---|
| Pembuatan indeks menahan koneksi | Mulai 2,5 menit sebelum 503 pertama | Koneksi sudah 44 dua menit sebelum perubahan | Kueri aktif dan kunci basis data 10.04–10.15 |
| Kueri lambat atau beban lebih awal menahan koneksi | Kenaikan sebelum CHG-0750 | Belum ada data kueri | Log kueri lambat dan jumlah permintaan |

## 6. Tindakan dan persetujuan
Data yang tersedia tidak memuat tindakan pemulihan. Jangan menyimpulkan bahwa seseorang memperbaikinya.

## 7. Keterbatasan
- Hanya 23 permintaan; persentase mudah berubah.
- Log kueri basis data tidak tersedia.
- Waktu selesai CHG-0750 tidak tercatat.

## 8. Tindak lanjut
| Perbaikan | Pemilik | Tenggat | Cara membuktikan selesai |
|---|---|---|---|
| Alert bila koneksi_db ≥ 80% kapasitas selama 2 menit | Unit TI Aplikasi | 17 Juni 2026 | Uji di staging menghasilkan alert |
| Kurangi keterlambatan log backend di bawah 60 detik | Unit TI Infrastruktur | 24 Juni 2026 | Median dan P95 tujuh hari |
| Catat waktu selesai perubahan | Bagian Akademik | 10 Juni 2026 | Contoh tiga perubahan berikutnya |
