<!-- Contoh terisi. Data sintetis: BT-001, set contoh. -->
# T-1042 — Portal sempat mengembalikan 503

| Kolom | Isi |
|---|---|
| Dibuka | 5 Mei 2026, 10.20 WIB (03.20 UTC) |
| Pelapor atau sumber | Pusat bantuan |
| Aset dan pemilik | AST-01 Portal Mahasiswa, Bagian Akademik |
| Severity / confidence / priority | Sedang / sedang / hari ini |
| Status | Dieskalasi ke pemilik portal |

## Fakta
- 6 baris log mewakili 5 kejadian unik; E22 terkirim dua kali.
- Portal mengembalikan 503 pada 10.15.04 WIB — bukti E22.
- Portal kembali 200 pada 10.14.50 dan 10.16.02 WIB — bukti E21, E24.
- API mengembalikan 200 pada 10.15.20 WIB — bukti E23.

## Dampak yang terbukti
1 dari 3 kejadian portal yang memiliki status gagal. E25 tidak memiliki status dan tidak dihitung sebagai berhasil maupun gagal.

## Dugaan dan alternatifnya
| Dugaan | Mendukung | Menyangkal | Keyakinan |
|---|---|---|---|
| Gangguan sesaat pada portal | E22 gagal; E21 dan E24 berhasil | Contoh sangat kecil | Rendah |
| Gangguan pada API | Portal bergantung pada API | E23 berhasil 16 detik kemudian | Rendah |

## Belum diketahui
- Mengapa status E25 kosong — ditanyakan kepada pemilik portal
- Jumlah pengguna yang terdampak

## Keputusan yang diminta
Apakah ada perubahan atau mulai ulang portal sekitar 10.15 WIB? — kepada pemilik portal, sebelum 11.00 WIB

## Riwayat
| Waktu (WIB) | Oleh | Tindakan atau temuan |
|---|---|---|
| 10.20 | p_31 | Tiket dibuka |
| 10.32 | p_31 | Duplikat E22 dikeluarkan; rentang dicatat |
| 10.40 | p_31 | Eskalasi dikirim |
