# Laporan Cakupan — Operating System Security & Command Line Mastery

Tanggal: 2026-12-24. Angka berasal dari berkas di `operating-system-security/` dan dari perintah yang benar-benar dijalankan.

## Ringkasan

| Kategori | Jumlah | Diuji langsung | Disusun dari dokumentasi |
|---|---:|---:|---:|
| Modul (M01–M24 dan OS25) | 25 | – | – |
| Artikel materi | 77 | – | – |
| Command | 165 | 151 | 14 |
| Laboratorium | 25 | 23 | 2 |
| Uji pemahaman modul | 200 soal | – | – |
| Soal pada halaman command | 165 soal | – | – |
| Studi kasus | 10 | – | – |
| Perbandingan command | 59 baris | – | – |
| Gejala troubleshooting | 30 | – | – |
| Istilah glosarium | 59 | – | – |
| Pertanyaan wawancara | 22 | – | – |
| Latihan simulator | 28 | 28 | – |

"Diuji langsung" berarti contohnya dijalankan sungguhan dan keluarannya direkam. Statusnya juga tertulis di halaman masing-masing.

## Modul per jalur

Setiap modul memiliki artikel, minimal satu lab, dan delapan soal dari tingkat beginner sampai expert.

| Jalur | Modul | Artikel |
|---|---|---:|
| Linux | M01–M11 | 32 |
| Linux Server | M12–M17 | 19 |
| Windows | M18–M22, termasuk Event Log | 15 |
| Windows Server | M23–M24, termasuk Group Policy | 7 |
| Keamanan sistem operasi | OS25 | 4 |

## Command

| Shell | Jumlah | Belum diuji langsung |
|---|---:|---|
| Linux | 108 | `dig`, `host`, `nslookup`, `firewall-cmd`, `lsblk`, `snap`, `w` |
| CMD | 36 | `chkdsk`, `cls`, `dism`, `nslookup`, `schtasks`, `sfc`, `taskkill` |
| PowerShell | 21 | – |

Lingkungan perekaman: Ubuntu 24.04, Fedora 45, dan Arch dalam container; Windows 11 Pro dengan Windows PowerShell 5.1 tanpa hak Administrator. Parameter khusus PowerShell 7 tidak dijalankan.

## Laboratorium

| Lab | Status |
|---|---|
| LAB-01 – LAB-14, LAB-16, LAB-17, LAB-25 | Dijalankan di container Ubuntu 24.04 |
| LAB-15 | Dijalankan pada MariaDB 11, termasuk pemulihan backup |
| LAB-18 – LAB-22 | Dijalankan di Windows 11 tanpa Administrator |
| LAB-23, LAB-24 | **Belum dijalankan.** Memerlukan VM Windows Server; disusun dari dokumentasi Microsoft |

Semua lab memiliki tujuan, langkah, interpretasi, troubleshooting, pembersihan, pertanyaan evaluasi, rubrik, dan pembahasan.

## Soal

| Jenis | Soal | | Tingkat | Soal |
|---|---:|---|---|---:|
| Pilihan ganda | 68 | | Beginner | 29 |
| Benar/salah | 23 | | Fundamental | 42 |
| Membaca output | 25 | | Intermediate | 74 |
| Menulis command | 24 | | Advanced | 30 |
| Menjelaskan | 25 | | Expert | 25 |
| Kasus | 25 | | | |
| Menjodohkan | 10 | | | |

Tabel ini hanya mencakup 200 soal modul. Dua belas jawaban praktik yang berupa angka atau command dicocokkan dengan hasil pada dataset latihan.

## Referensi

356 URL unik diperiksa pada 2026-12-24.

- 299 URL merespons normal.
- 8 halaman man7.org tidak ada (404). Semuanya diganti dengan BIND, netfilter, Debian, Ubuntu, atau halaman man7 yang benar, dan penggantinya merespons normal.
- 1 adalah alamat contoh (`layanan.example`) dan memang tidak ada.
- Server gnu.org tidak terjangkau dari jaringan penguji. URL-nya diperiksa lewat arsip Internet Archive; satu alamat salah ditemukan dan diperbaiki. URL gnu.org **belum** dibuka langsung.

Pemeriksaan ini membuktikan halaman ada, bukan bahwa seluruh isinya ditinjau ulang.

## Hasil pengujian

Dijalankan pada 2026-12-24 terhadap seluruh website, termasuk materi lama dan jalur Blue Team.

| Pemeriksaan | Hasil |
|---|---|
| `npm run typecheck` | 0 error |
| `npm run lint` | 0 error, 0 warning |
| `npm run test` | 725/725 lulus (7 berkas) |
| `npm run content:check` | 570 dokumen, 0 masalah |
| `npm run build` | Berhasil, 1.220 halaman |
| Uji browser (Microsoft Edge) | 45/45 lulus, 7 di antaranya khusus OS Security |

| Syarat QA | Bukti |
|---|---|
| Modul, command, lab, dan uji lengkap | `tests/os-security.test.ts` menghitung isi dan bagian wajibnya |
| Simulator tidak menjalankan command nyata | Tidak ada `eval`, proses, jaringan, atau filesystem host di kodenya; uji browser mencatat tidak ada request keluar |
| Simulator tahan input acak | 4.500 baris acak tanpa exception; regex berat ditolak |
| Pencarian, bookmark, progres, navigasi | Uji browser, termasuk setelah halaman dimuat ulang |
| Responsif | Tanpa luapan horizontal pada 1366, 1024, 768, 390, dan 360 piksel |
| Dokumentasi lama utuh | `git status`: tidak ada Markdown lama di luar `website/` yang berubah |

Uji browser menemukan satu cacat yang sudah diperbaiki: tabel perbandingan meluap 5 piksel pada lebar 768.

## Keterbatasan

- Simulator meniru sebagian kecil perilaku shell. Command, opsi, atau sintaks di luar daftarnya ditolak dengan pesan.
- Keluaran terminal bergantung pada versi. Tanggal, PID, dan ukuran di komputer lain akan berbeda.
- Progres, bookmark, dan catatan tersimpan di browser. Gunakan ekspor untuk memindahkannya.
