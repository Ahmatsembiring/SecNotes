---
description: "Cara memilih hasil kerja, menyamarkan identitas, dan menulis klaim portofolio yang jujur sebelum membagikannya."
verified: 2026-12-24
related: []
---

# Portofolio dan anonimisasi

> **Ringkasan:** Sebelum membagikan hasil, jawab tiga pertanyaan: apakah saya berhak membagikannya, dapatkah seseorang dikenali, dan apakah klaim saya dapat diperiksa?

## 1. Pilih hasil kerja

Dua atau tiga hasil yang mendalam lebih meyakinkan daripada dua puluh tangkapan layar. Pilih yang menunjukkan **keputusan dan koreksi**.

| Hasil | Menunjukkan |
|---|---|
| Spesifikasi deteksi dengan regresi yang ditemukan | Cara menguji |
| Laporan teknis dan ringkasan pimpinan untuk kejadian sama | Komunikasi |
| Catatan hunting tanpa temuan, lengkap dengan celahnya | Kejujuran metode |

Pakai [templat README portofolio](/blue-team/templat).

## 2. Samarkan identitas

Data Arunika sudah fiktif, tetapi **hasil kerja Anda dapat memuat data Anda sendiri**.

| Cari | Contoh tempat tersembunyi | Tindakan |
|---|---|---|
| Nama dan nama pengguna | Path `C:\Users\…`, prompt terminal, metadata dokumen, commit Git | Ganti dengan `pengguna` atau hapus |
| Nama komputer | Ekspor log, tangkapan layar | `HOST-01` |
| Alamat IP publik dan internal | Tabel koneksi, URL | Alamat dokumentasi `192.0.2.10` |
| Email, nomor induk, telepon | Header email, tanda tangan | Hapus |
| Rahasia | Berkas konfigurasi, riwayat perintah | **Ganti rahasianya**, lalu hapus |
| Lokasi dan waktu | Foto (EXIF), jadwal kerja | Hapus metadata; geser waktu bila perlu dan tuliskan |

**Samaran yang konsisten.** Ganti nilai yang sama dengan samaran yang sama agar hubungan antar baris tetap terbaca. Simpan tabel padanannya di tempat terpisah, atau jangan simpan sama sekali.

**Mengganti nama belum tentu anonim.** "Satu-satunya staf malam di laboratorium X pada 12 Mei" tetap menunjuk satu orang. Hash dari email atau nomor induk juga dapat ditebak dengan mencoba semua kemungkinan.

Contoh:

| Sebelum | Sesudah |
|---|---|
| `C:\Users\budi.s\kasus\log.csv` | `C:\Users\pengguna\kasus\log.csv` |
| `login gagal budi.s dari 10.1.4.22` | `login gagal u_01 dari 192.0.2.22` |
| Tangkapan layar penuh dengan bilah tugas | Potongan tabel yang relevan, atau teks |

Nama pada contoh ini fiktif. Tutup bagian gambar dengan blok penuh lalu ekspor sebagai gambar baru; buram dan lapisan yang dapat dipindahkan tidak cukup.

## 3. Pastikan Anda berhak

Hasil dari magang, pekerjaan, atau sistem kampus nyata memerlukan izin tertulis pemiliknya, sekalipun sudah disamarkan. Bila ragu, buat ulang ceritanya dengan data sintetis dan tuliskan bahwa datanya sintetis.

## 4. Tulis klaim yang tahan diperiksa

| Jangan | Tulis |
|---|---|
| "Berpengalaman sebagai analis SOC" | "Menyelesaikan simulasi satu shift SOC dengan lima tiket, dinilai rekan memakai rubrik" |
| "Mahir Splunk" | "Menerjemahkan tiga kueri SQL ke SPL dari dokumentasi; belum menjalankannya di Splunk" |
| "Menangani kebocoran data" | "Memimpin simulasi kebocoran data di atas kertas dan menulis log keputusannya" |
| "Deteksi dengan akurasi 95%" | "Recall 11 dari 12 pada data sintetis latihan; precision 11 dari 15" |

Angka pada tabel adalah contoh kalimat.

## 5. Pemeriksaan sebelum menerbitkan

- [ ] Cari nama, NIM, email, dan nama komputer Anda di semua berkas.
- [ ] Periksa riwayat Git, bukan hanya isi terakhir: `git log -p | grep -i "nama anda"`.
- [ ] Periksa properti dokumen dan metadata gambar.
- [ ] Label setiap proyek: simulasi sintetis, analisis kasus publik, atau praktik sendiri.
- [ ] Cantumkan status penilaian dan keterbatasan.
- [ ] Minta satu orang lain mencoba mengenali siapa atau apa yang disamarkan.

Menerbitkan adalah keputusan Anda. Sesuatu yang sudah terbit dapat tersalin walaupun kemudian dihapus.
