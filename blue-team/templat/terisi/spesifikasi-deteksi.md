<!-- Contoh terisi. Data sintetis: BT-D1, set contoh. Hasil dijalankan dengan sigma-cli 4.2.0 dan SQLite 3.53.4. -->
# Spesifikasi deteksi — Penambahan anggota grup istimewa tanpa nomor perubahan

| Kolom | Isi |
|---|---|
| ID dan versi | 7f3c2b1e-5a40-4c86-9d17-2b8e6f0a4d32, versi 2 |
| Pemilik dan peninjau | Tim deteksi; belum ditinjau rekan |
| Status | Percobaan; **tidak direkomendasikan menggantikan versi 1** |
| Ditinjau ulang | 3 Juni 2026 |

## Hipotesis
Penambahan anggota ke Domain Admins, Administrators, atau sudo tanpa nomor perubahan perlu ditinjau, karena memberi hak luas.

## Data
| Sumber | Field wajib | Kesehatan sumber diperiksa dengan |
|---|---|---|
| Audit direktori | action, group_name, member, actor, change_id, time_utc | Kejadian terakhir dan persentase change_id terisi |

## Logika
`action = group_add`, grup termasuk tiga nama di atas, dan `change_id` kosong. Lihat aturan-v2.yml.

## Positif palsu yang diperkirakan
- Perubahan sah yang lupa mencantumkan nomor.
- Host latihan (F305).

## Tindakan analis
1. Cari persetujuan pada kalender perubahan.
2. Hubungi penyetuju lewat jalur lain.
3. Eskalasi ke pemilik direktori bila tidak ada jawaban dalam 30 menit.

## Fixture dan hasil
| ID | Harapan | v1 | v2 |
|---|---|---|---|
| F301 | Berbunyi | Berbunyi | Berbunyi |
| F302 | Diam | Berbunyi | Diam |
| F303 | Berbunyi | Berbunyi | **Diam** |
| F304 | Diam | Diam | Diam |
| F305 | Diam | Berbunyi | Berbunyi |
| F306 | Diam | Berbunyi | Diam |

Ringkasan: v1 TP 2, FP 3, FN 0. v2 TP 1, FP 1, FN 1. **Regresi: F303**, nomor perubahan dari tahun lalu.

## Yang tidak terlihat
- Nomor perubahan yang terisi tetapi salah, kedaluwarsa, atau milik aset lain.
- Grup istimewa di luar tiga nama tersebut.
- Perubahan grup lokal pada server tanpa pengiriman log.

## Rilis dan pengembalian
v2 tidak dirilis. Usulan v3: cocokkan change_id dengan daftar perubahan yang masih berlaku untuk aset itu. v3 berjalan berdampingan 14 hari. Kembali ke v1 bila satu kasus berlabel "perlu ditinjau" terlewat. Pemutus: pemilik deteksi.
