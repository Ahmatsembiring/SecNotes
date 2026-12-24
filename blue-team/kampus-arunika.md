---
description: "Organisasi latihan fiktif untuk seluruh lab Blue Team: aset, unit, zona waktu, konvensi data, dan kalender perubahan."
verified: 2026-12-24
related: []
---

# Kampus Arunika

> **Simulasi sintetis:** Kampus, unit, orang, sistem, dan semua kejadiannya fiktif. Nama domain memakai `.example`; alamat publik memakai rentang yang disediakan untuk dokumentasi.

Semua lab memakai organisasi yang sama agar Anda tidak menghafal konteks baru setiap kali. Halaman ini rujukan; tidak perlu dibaca sampai habis sebelum mulai.

## Gambaran

Arunika memiliki sekitar 9.800 pengguna, satu kantor TI kecil, dan masa sibuk setiap awal semester ketika mahasiswa mengisi KRS (Kartu Rencana Studi).

```mermaid
flowchart LR
    M[Mahasiswa dan dosen] --> W[Portal AST-01]
    M --> A[Aplikasi Android AST-03]
    W --> P[API Akademik AST-02]
    A --> P
    P --> D[(Basis Data AST-07)]
    W --> I[Direktori AST-05]
    P --> I
    W -.-> L[Server Log AST-08]
    P -.-> L
```

Versi teks: portal dan aplikasi Android memakai API Akademik. API memakai basis data dan direktori pengguna. Portal dan API mengirim log ke server log.

## Aset

| ID | Nama | Unit terkait | Kegunaan |
|---|---|---|---|
| AST-01 | Portal Mahasiswa | Bagian Akademik | KRS, nilai, jadwal lewat web |
| AST-02 | API Akademik | Unit TI Aplikasi | Layanan data untuk portal dan Android |
| AST-03 | Aplikasi Android Arunika | Unit TI Aplikasi | Akses lewat ponsel |
| AST-04 | Email Kampus | Unit TI Infrastruktur | Email staf dan mahasiswa |
| AST-05 | Direktori Pengguna | Lihat latihan A1 | Akun, grup, login |
| AST-06 | Penyimpanan Cloud | Perpustakaan | Arsip dan dokumen |
| AST-07 | Basis Data Akademik | Bagian Akademik | Data KRS dan nilai |
| AST-08 | Server Log | Lihat latihan A1 | Pengumpulan log |
| AST-09 | Situs Berita Kampus | Humas | Pengumuman publik |

Set `contoh` dan `varian` pada beberapa lab memakai aset lain, misalnya AST-41 sampai AST-44. Rincian selalu ada di berkas lab.

## Konvensi

| Hal | Aturan |
|---|---|
| Zona waktu | Kampus memakai WIB (UTC+7). Berkas menyebut zona pada nama kolom atau akhiran nilai |
| Domain | `*.arunika.example` |
| Alamat internal | `10.20.0.0/16` |
| Alamat luar | `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24` |
| Orang | Kode seperti `p_31`, `a_ops1`, `m_3011`. Awalan `svc-` untuk akun layanan |
| Perubahan | `CHG-` diikuti nomor |
| Bukti | Setiap baris memiliki ID yang dapat dirujuk |

## Tiga set data

| Set | Kegunaan |
|---|---|
| `contoh` | Dipakai pada langkah kerja; jawabannya dibahas |
| `utama` | Untuk mengerjakan soal |
| `varian` | Untuk mencoba lagi setelah jeda |

## Kalender perubahan

Kalender ini memuat perubahan pada data utama dan varian yang memiliki waktu tercatat. Waktu dalam **WIB**. Status dan rinciannya tetap harus Anda baca dari berkas lab; kalender dan kenyataan bisa berbeda.

| Tanggal | Waktu | ID | Sasaran | Ringkasan | Lab |
|---|---|---|---|---|---|
| 13 Mei 2026 | 14.00–14.30 | CHG-0513 | Komputer laboratorium | Inventaris aplikasi terjadwal | B1 utama |
| 14 Mei 2026 | 14.00–15.00 | CHG-0513B | SRV-WEB-01 | Pembaruan nginx | B1 utama |
| 20 Mei 2026 | 06.00–06.05 | CHG-501 | Portal | Penyesuaian cache | C3 utama |
| 20 Mei 2026 | 06.30–08.00 | CHG-500 | Penyimpanan Cloud | Migrasi arsip perpustakaan | C3 utama |
| 20 Mei 2026 | 11.00–11.30 | CHG-0520 | Komputer laboratorium | Inventaris aplikasi terjadwal | B1 varian |
| 21 Mei 2026 | 10.00–11.00 | CHG-0520B | SRV-WEB-01 | Pembaruan nginx | B1 varian |
| 27 Mei 2026 | 13.00–14.00 | CHG-521 | Direktori | Rotasi kata sandi akun layanan | C3 varian |
| 27 Mei 2026 | 14.30–15.30 | CHG-520 | Portal | Perpanjangan sertifikat | C3 varian |
| 8 Juni 2026 | 07.00–08.30 | CHG-0740 | Portal | Pembangunan ulang indeks | PRO-1 utama |
| 8 Juni 2026 | 07.30–08.30 | CHG-0741 | API Akademik | Pemindahan gateway | PRO-1 utama |
| 10 Juni 2026 | mulai 08.45 | CHG-0761 | API Akademik | Batas waktu kueri laporan dihapus | PRO-3 utama |
| 10 Juni 2026 | mulai 09.20 | CHG-0762 | Aplikasi Android | Rilis 4.3 bertahap 10% | PRO-3 utama |
| 15 Juni 2026 | 08.00–09.00 | CHG-0761 | Direktori | Rotasi rahasia svc-sinkron | PRO-1 varian |
| 15 Juni 2026 | 12.15–13.15 | CHG-0760 | Penyimpanan Cloud | Pembaruan svc-sinkron | PRO-1 varian |
| 17 Juni 2026 | mulai 12.00 | CHG-0771 | Portal | Perubahan gaya halaman | PRO-3 varian |
| 17 Juni 2026 | mulai 14.14 | CHG-0770 | API Akademik | Ukuran kumpulan koneksi diturunkan | PRO-3 varian |

> **Catatan:** Setiap set data berdiri sendiri. Nomor yang sama, seperti CHG-0761, dapat muncul pada dua skenario berbeda. Pada organisasi nyata, nomor perubahan harus unik.

## Batas data ini

Data dibuat dengan pola yang disederhanakan: jumlah baris sedikit, format rapi, dan penyebab dapat ditemukan. Log nyata lebih besar, lebih kotor, dan sering tidak memiliki jawaban pasti. Jangan memakai angka Arunika sebagai patokan organisasi lain.

Mulai: [BT-001](/blue-team/lab/bt-001) atau [A1](01-fondasi/a1-peran-aset-dan-risiko.md).
