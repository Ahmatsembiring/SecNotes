# BLUE TEAM — hasil pemeriksaan (QA)

Catatan kerja di luar indeks dokumentasi publik. Tanggal: 2026-12-24.

Arti label: **LULUS** = dijalankan dan sesuai. **GAGAL** = dijalankan dan tidak sesuai. **BELUM DIUJI** = hanya diperiksa terhadap dokumentasi. **TERBLOKIR** = tidak dapat dijalankan dari sini.

## Lingkungan

Windows 11 Pro, Git Bash, PowerShell 5.1, Node 24.20.0, Next.js 16.5.3, TypeScript 5.9.3, Vitest 5.1.2, playwright-core 1.66.1 dengan Microsoft Edge 159, Python 3.14.7, SQLite 3.53.4, jq 1.8.2, TShark 4.6.9, WSL2 Ubuntu 26.04.

Build dan uji browser dijalankan pada salinan proyek di luar repositori, karena sesi lain memakai folder `.next` di repositori. Isi `blue-team/` pada salinan itu sudah dibandingkan dan identik.

## Situs

| Pemeriksaan | Hasil | Rincian |
|---|---|---|
| Unit test (`npm run test`) | LULUS | 725 dari 725, seluruh jalur |
| Tipe (`tsc --noEmit`) dan lint (`eslint .`) | LULUS | Tanpa temuan |
| Validasi konten (`content:check`) | LULUS | 570 dokumen, 0 masalah; 52 tautan di berkas lab ikut diperiksa |
| Build produksi | LULUS | Tanpa galat dan tanpa peringatan |
| Uji browser, skenario Blue Team | LULUS | 9 dari 9: 32 praktik × 5 tab, BT-001 dari unduh sampai reset, tabel log dan zona WIB, keyboard, ekspor dan impor, penampil log lokal, pencarian, templat, lebar 1366/768/390/360 |
| Uji browser, seluruh dokumen | LULUS | 570 dokumen terbuka, judul, daftar isi, dan anchor sah |
| Uji browser, jalur lama dan fitur bersama | LULUS | 27 dari 27, termasuk uji seluruh dokumen di atas |
| Uji browser, jalur OS Security | GAGAL sebagian | 5 dari 7. Milik sesi lain yang masih berjalan. Yang gagal: pencarian parameter `-WhatIf`, dan luapan 5 px pada halaman perbandingan di lebar 768. Berkas terkait sudah berubah di repositori setelah salinan diambil; versi barunya belum diuji di sini |

### Catatan jalannya uji browser

Uji browser dijalankan beberapa kali. Putaran yang gagal tetap dicatat:

1. Dua skenario Blue Team gagal karena skenarionya keliru: BT-B3 dibuka dengan berkas PCAP yang memang tidak punya tabel, dan pencarian teks "WIB" mengenai tabel grafik yang tertutup. Skenario diperbaiki, lalu lulus.
2. Dua putaran macet di semua halaman. Salinan diambil ketika halaman OS Security baru separuh dibuat, sehingga tautan menunya 404 dan prefetch menggantung. Salinan diperbarui, lalu halaman terbuka normal.
3. Sebagian skenario terputus karena server uji tertutup oleh tugas uji yang lain. Skenario itu diulang satu per satu.
4. Karena itu, hasil akhir di atas adalah gabungan beberapa putaran pada build yang sama, bukan satu putaran penuh tanpa jeda.

## Dataset dan contoh perintah

| Pemeriksaan | Hasil | Rincian |
|---|---|---|
| Kunci lab dihitung ulang dari salinan bersih (`periksa.py --semua`) | LULUS | 561 kunci (187 soal × 3 set), 0 berbeda |
| Mesin TypeScript dan Python memberi hasil yang sama | LULUS | Diuji di `tests/blue-team.test.ts` |
| BT-001 terhadap kunci di spesifikasi | LULUS | 8 baris, 7 unik, E02 ganda, E05 kosong, 50%, E02 pada 09.00.03 WIB |
| Set utama dan varian berbeda jawaban | LULUS | 32 dari 32 praktik |
| ID bukti pada templat terisi ada di data lab | LULUS | 12 templat |
| Alamat IP dan email hanya memakai rentang dokumentasi | LULUS | Data CSV, JSONL, log, dan surel |
| Pembahasan dan petunjuk tidak masuk pencarian | LULUS | |
| Skrip `parser.py`, `dasbor.py`, `pulihkan.py`, `pipeline.py` | LULUS | Windows 11, Python 3.14.7 |
| Contoh Python BT-D2 dan SP-3, contoh SQL BT-D3 | LULUS | Dijalankan pada set contoh |
| Perintah BT-A3 di Windows | LULUS | `Get-LocalUser`, `Get-LocalGroupMember`, `Get-Service` |
| Perintah BT-A3 di Linux | LULUS | WSL2 Ubuntu 26.04 |
| Aturan Sigma v1 dan v2 pada fixture | LULUS | Lewat konversi ke SQLite |

Pemeriksaan ini menguji berkas dan perintah. Hasilnya tidak membuktikan bahwa produk SIEM, EDR, atau forensik sudah dioperasikan.

## Panduan alat

| Panduan | Yang dijalankan | Yang belum |
|---|---|---|
| Event Viewer dan Get-WinEvent | PowerShell, wevtutil: LULUS | Tur layar dan kanal Security sebagai administrator: BELUM DIUJI |
| Sysmon dan Process Explorer | Pesan saat kanal Sysmon tidak ada: LULUS | Pemasangan, konfigurasi XML, Process Explorer: BELUM DIUJI |
| journalctl, grep, jq | Ubuntu 26.04 di WSL2 dan Git Bash: LULUS | Distro lain: BELUM DIUJI |
| Wireshark dan Zeek | TShark, capinfos, display filter: LULUS | Layar Wireshark dan Zeek: BELUM DIUJI |
| SQLite dan Python | Windows 11: LULUS | Linux dan macOS: BELUM DIUJI |
| Sigma dan SQLite | Pasang, check, convert, fixture: LULUS | Backend Kusto: GAGAL (bentrok versi) |
| Wazuh | Latihan alternatif: LULUS | Pemasangan dan dashboard: BELUM DIUJI |
| Sentinel KQL dan Splunk SPL | SQL padanan: LULUS | KQL, SPL, dan kedua platform: BELUM DIUJI, memerlukan akun |
| Autopsy dan manifest bukti | Manifest PowerShell dan `sha256sum`: LULUS | Autopsy: BELUM DIUJI |
| Git, Markdown, dan tiket | Alur Git lokal: LULUS | Unggah ke layanan Git: BELUM DIUJI, sengaja tidak dilakukan |

Sysmon, Wazuh, dan Autopsy tidak dipasang karena spesifikasi melarang memasang agen pada perangkat pengguna.

## Tautan sumber

105 tautan unik diperiksa: 104 membalas 200. Satu halaman Splunk membalas 403 kepada pemeriksa otomatis (TERBLOKIR) dan perlu dibuka di browser. Rinciannya ada di `BLUE-TEAM-SOURCES.md`.

## Perlu penilaian manusia

- Rubrik 100 poin, argumen peserta, presentasi, dan jawaban lisan empat proyek.
- Kesesuaian playbook, prioritas, dan retensi dengan organisasi nyata.
- Ringkasan UU Pelindungan Data Pribadi bukan nasihat hukum.
- Perkiraan waktu baca dan praktik belum diuji pada peserta.
- Uji pembaca layar belum dilakukan; yang diuji adalah navigasi tab lab dengan keyboard.
