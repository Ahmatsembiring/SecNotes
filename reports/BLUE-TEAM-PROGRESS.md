# BLUE TEAM — catatan progres

Catatan kerja, di luar indeks dokumentasi publik (`reports/` dikecualikan dari situs).
Mulai: 2026-12-24. Spesifikasi: `website/Prompt-Claude-Blue-Team.md`.

## Keputusan arsitektur

- Jalur baru `blue` (cyan), folder `blue-team/`. Artikel ikut indeks konten biasa.
- Paket praktik di `blue-team/labs/<ID>/` **tidak** masuk indeks artikel. Dirender oleh `/blue-team/lab/<id>`.
- `lab.json` memuat metadata, kamus field, soal objektif (`calc` deklaratif), dan pertanyaan argumentatif.
  Jawaban web dihitung dari CSV/JSONL yang sama dengan yang diunduh peserta, bukan dari angka statis.
- `checks/checks.json` memuat nilai acuan QA. Mesin TypeScript (`website/src/lib/blue/engine.ts`) dan
  mesin Python (`blue-team/labs/_alat/periksa.py`) harus sama-sama menghasilkan nilai itu.
- Setiap paket punya tiga set data: `contoh` (dipakai walkthrough), `utama` (soal), `varian` (coba lagi).
- ID lab: `BT-001` untuk A4, `BT-<modul>` untuk modul lain, `PRO-1..4` proyek akhir, `SP-1..4` pendalaman.

## Status per 2026-12-24

Seluruh cakupan spesifikasi sudah ditulis dan terhubung ke situs. Hasil pemeriksaan ada di `BLUE-TEAM-QA.md`, sumber di `BLUE-TEAM-SOURCES.md`.

| Kategori | Jumlah aktual |
|---|---|
| Modul inti dengan artikel | 24 |
| Lab modul | 24 |
| Proyek akhir | 4 |
| Jalur pendalaman | 4 |
| Soal objektif lab | 187 × 3 set data |
| Panduan alat | 10 |
| Studi kasus publik | 3 |
| Templat | 12 kosong + 12 terisi |
| Istilah kamus | 88 |
| Soal tes penempatan | 12 |
| Soal kuis tingkat A–F | 48 |

## Matriks 24 modul inti

Setiap lab memiliki brief, langkah, 3 petunjuk, pembahasan, rubrik, lembar kerja, 3 set data, dan nilai acuan.

| Modul | Artikel | Kata | Tautan sumber | Lab | Soal × set | Berkas data |
|---|---|---|---|---|---|---|
| A1 | 01-fondasi/a1-peran-aset-dan-risiko.md | 1425 | 4 | BT-A1 | 6 × 3 | aset.csv, ketergantungan.csv |
| A2 | 01-fondasi/a2-perjalanan-permintaan.md | 1235 | 4 | BT-A2 | 6 × 3 | tahap.csv, fakta.csv |
| A3 | 01-fondasi/a3-windows-dan-linux.md | 1149 | 4 | BT-A3 | 5 × 3 | inventaris.csv |
| A4 | 01-fondasi/a4-event-log-alert-incident.md | 1222 | 4 | BT-001 | 8 × 3 | events.csv |
| B1 | 02-telemetri/b1-windows-event-dan-sysmon.md | 1171 | 4 | BT-B1 | 6 × 3 | proses.csv, perubahan.csv |
| B2 | 02-telemetri/b2-linux-journal-dan-syslog.md | 1101 | 4 | BT-B2 | 6 × 3 | journal.jsonl, layanan.log |
| B3 | 02-telemetri/b3-jaringan-wireshark-dan-zeek.md | 1042 | 5 | BT-B3 | 6 × 3 | rekaman.pcap, conn.jsonl, dns.jsonl, aplikasi.csv |
| B4 | 02-telemetri/b4-observabilitas-web-api-android.md | 1042 | 4 | BT-B4 | 6 × 3 | client.jsonl, gateway.jsonl, backend.jsonl |
| C1 | 03-operasi-soc/c1-pengumpulan-dan-mutu-log.md | 1024 | 5 | BT-C1 | 6 × 3 | mentah.log, hasil.csv, parser.py |
| C2 | 03-operasi-soc/c2-siem-baseline-dan-dashboard.md | 974 | 4 | BT-C2 | 6 × 3 | ingest.csv, sumber.csv, dasbor.py |
| C3 | 03-operasi-soc/c3-antrean-prioritas-dan-serah-terima.md | 1049 | 3 | BT-C3 | 5 × 3 | tiket.csv, aset.csv, bukti.csv, perubahan.csv |
| C4 | 03-operasi-soc/c4-email-identitas-dan-akses.md | 1093 | 4 | BT-C4 | 6 × 3 | contoh-surat.eml, header.csv, akun.csv, perubahan-admin.csv |
| D1 | 04-deteksi/d1-rekayasa-deteksi.md | 1030 | 5 | BT-D1 | 6 × 3 | fixture.csv, aturan-v1.yml, aturan-v2.yml |
| D2 | 04-deteksi/d2-kualitas-deteksi.md | 958 | 3 | BT-D2 | 7 × 3 | skor.csv |
| D3 | 04-deteksi/d3-threat-hunting-dan-intelijen.md | 995 | 3 | BT-D3 | 5 × 3 | riwayat.csv, indikator.csv, host.csv |
| D4 | 04-deteksi/d4-sensor-endpoint-dan-integritas.md | 1021 | 3 | BT-D4 | 5 × 3 | edr.csv, ndr.csv, fim.csv, manifest-rilis.csv |
| E1 | 05-respons/e1-respons-insiden.md | 1163 | 3 | BT-E1 | 6 × 3 | inject.jsonl, peran.csv, pembaruan.csv |
| E2 | 05-respons/e2-forensik-dan-integritas-bukti.md | 965 | 3 | BT-E2 | 5 × 3 | bukti-portal.log, bukti-akun.txt, bukti-catatan.txt, manifest.csv, pemeriksaan.csv, penguasaan.csv |
| E3 | 05-respons/e3-pemulihan-dan-backup.md | 982 | 3 | BT-E3 | 6 × 3 | sumber.csv, cadangan.csv, linimasa.csv, pulihkan.py |
| E4 | 05-respons/e4-hardening-dan-patch.md | 1019 | 4 | BT-E4 | 6 × 3 | inventaris.csv, advisori.csv, pengecualian.csv |
| F1 | 06-lanjutan/f1-cloud-dan-iam.md | 927 | 3 | BT-F1 | 6 × 3 | peristiwa.jsonl, izin.csv |
| F2 | 06-lanjutan/f2-container-cicd-dan-sbom.md | 1004 | 6 | BT-F2 | 5 × 3 | deployment.yml, kontrol.csv, sbom.json, komponen.csv, advisori.csv, sumber-log.csv |
| F3 | 06-lanjutan/f3-otomasi-soc.md | 949 | 3 | BT-F3 | 6 × 3 | antrean.jsonl, aset.csv, pipeline.py |
| F4 | 06-lanjutan/f4-arsitektur-dan-tata-kelola-soc.md | 1130 | 3 | BT-F4 | 6 × 3 | beban.csv, tim.csv, log.csv, biaya.csv |

## Proyek akhir dan pendalaman

| ID | Judul | Artikel | Soal × set | Berkas data |
|---|---|---|---|---|
| PRO-1 | Shift pertama SOC | 10-proyek-akhir/pro-1-shift-pertama.md | 5 × 3 | laporan-pengguna.txt, tiket.csv, bukti.csv, aset.csv, perubahan.csv |
| PRO-2 | Deteksi yang terlalu sering berbunyi | 10-proyek-akhir/pro-2-deteksi-yang-terlalu-sering.md | 6 × 3 | latih.csv, uji.csv, aturan-sekarang.txt |
| PRO-3 | Gangguan lintas web, API, dan Android | 10-proyek-akhir/pro-3-gangguan-lintas-layanan.md | 6 × 3 | android.csv, web.csv, gateway.jsonl, backend.csv, perubahan.csv |
| PRO-4 | Pimpin operasi pertahanan kampus | 10-proyek-akhir/pro-4-pimpin-operasi-pertahanan.md | 6 × 3 | kontrol.csv, anggaran.csv, retensi.csv, simulasi.jsonl |
| SP-1 | Analis SOC: satu hari alert menjadi kasus | 09-pendalaman/sp-1-analis-soc.md | 6 × 3 | alert.csv, kasus-lama.csv |
| SP-2 | Detection engineer: merawat portofolio aturan | 09-pendalaman/sp-2-detection-engineer.md | 6 × 3 | aturan.csv, sumber.csv |
| SP-3 | Incident responder: timeline dari tiga jam yang berbeda | 09-pendalaman/sp-3-incident-responder-dfir.md | 6 × 3 | artefak.csv, bukti.csv |
| SP-4 | Cloud security analyst: tiga akun, satu jejak | 09-pendalaman/sp-4-cloud-security-analyst.md | 5 × 3 | peristiwa.jsonl, konfigurasi.csv |

## Belum selesai atau perlu orang lain

- Panduan yang bertanda BELUM DIUJI: Event Viewer (layar), Sysmon, Process Explorer, Wireshark (layar), Zeek, Wazuh, Autopsy, Sentinel/KQL, dan Splunk/SPL. Jalankan di mesin latihan, lalu ubah tabel "Status pengujian" pada panduan terkait.
- Backend Sigma untuk Kusto gagal dipasang karena bentrok versi. Coba lagi saat paketnya diperbarui.
- Belum ada peserta nyata yang mencoba jalur ini. Durasi baca dan praktik adalah perkiraan penulis.
- Praktisi perlu meninjau rubrik proyek, playbook, dan ringkasan aturan privasi.

## Pekerjaan berikut

1. Uji coba BT-001 dan PRO-1 dengan satu atau dua peserta, catat waktu aktual, lalu perbaiki `readMinutes` dan `practiceMinutes` di `lab.json`.
2. Jalankan panduan GUI pada mesin virtual latihan.
3. Periksa ulang versi alat setiap beberapa bulan; tanggal verifikasi ada di frontmatter `verified`.
