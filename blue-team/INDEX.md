---
description: "Pintu masuk Blue Team Academy: untuk siapa, cara belajar, apa yang dibuktikan, dan batasnya."
verified: 2026-12-24
related:
  - owasp-top10/A09-logging-monitoring.md
  - api-security/11-logging-monitoring/01-logging-dan-monitoring-api.md
---

# Blue Team Academy

> **Ringkasan:** Jalur belajar operasi pertahanan dalam bahasa Indonesia, dari mengenali sebuah log sampai mempertanggungjawabkan rancangan SOC. Semua praktik memakai data sintetis Kampus Arunika.

**Blue team** adalah orang yang menjaga, memantau, dan memulihkan sistem. Pekerjaannya lebih sering berupa pertanyaan daripada tombol: apa yang terjadi, seberapa yakin kita, siapa yang harus memutuskan?

## Tiga pintu masuk

- **Mulai dari nol:** [tes penempatan](12-evaluasi/tes-penempatan.md), lalu [A1](01-fondasi/a1-peran-aset-dan-risiko.md).
- **Lanjutkan praktik:** [peta praktik](/blue-team/lab).
- **Cari panduan alat:** [sepuluh panduan](07-panduan-alat/INDEX.md).

Ingin merasakan pekerjaannya dulu? Buka [BT-001](/blue-team/lab/bt-001). Sekitar 45 menit, tanpa pemasangan.

## Isi jalur

| Bagian | Isi |
|---|---|
| Enam tingkat | 24 modul, masing-masing dengan satu lab |
| [Panduan alat](07-panduan-alat/INDEX.md) | 10 panduan dengan status uji per bagian |
| [Studi kasus](08-studi-kasus/INDEX.md) | 3 insiden publik dari laporan aslinya |
| [Proyek akhir](10-proyek-akhir/INDEX.md) | 4 proyek dengan rubrik |
| [Pendalaman](09-pendalaman/INDEX.md) | 4 jalur spesialisasi |
| [Templat](/blue-team/templat) | 12 templat kosong dan terisi |
| [Kamus](/blue-team/kamus) dan [kuis](/blue-team/kuis) | Istilah dan soal beralasan |
| [Kampus Arunika](kampus-arunika.md) | Aset dan kalender perubahan |

Urutan dan perkiraan waktu ada di [peta belajar](peta-belajar.md).

## Modul dan bahan evaluasi

| Tingkat | Materi | Kuis |
|---|---|---|
| A — Fondasi | [A1 — Peran, aset, dan risiko](01-fondasi/a1-peran-aset-dan-risiko.md)<br>[A2 — Perjalanan permintaan: apa yang terlihat di tiap lapisan](01-fondasi/a2-perjalanan-permintaan.md)<br>[A3 — Windows dan Linux untuk pembela](01-fondasi/a3-windows-dan-linux.md)<br>[A4 — Event, log, alert, dan incident](01-fondasi/a4-event-log-alert-incident.md) | [Kuis A](12-evaluasi/kuis-tingkat-a.md) |
| B — Telemetri | [B1 — Windows event dan Sysmon](02-telemetri/b1-windows-event-dan-sysmon.md)<br>[B2 — Linux journal, syslog, dan rotasi](02-telemetri/b2-linux-journal-dan-syslog.md)<br>[B3 — Jaringan: Wireshark, Zeek, DNS, dan metadata TLS](02-telemetri/b3-jaringan-wireshark-dan-zeek.md)<br>[B4 — Observabilitas web, API, dan Android](02-telemetri/b4-observabilitas-web-api-android.md) | [Kuis B](12-evaluasi/kuis-tingkat-b.md) |
| C — Operasi SOC | [C1 — Pengumpulan log, parser, dan mutu data](03-operasi-soc/c1-pengumpulan-dan-mutu-log.md)<br>[C2 — SIEM, baseline, dan dashboard](03-operasi-soc/c2-siem-baseline-dan-dashboard.md)<br>[C3 — Antrean, prioritas, dan serah terima](03-operasi-soc/c3-antrean-prioritas-dan-serah-terima.md)<br>[C4 — Email, identitas, dan hak akses](03-operasi-soc/c4-email-identitas-dan-akses.md) | [Kuis C](12-evaluasi/kuis-tingkat-c.md) |
| D — Deteksi | [D1 — Rekayasa deteksi](04-deteksi/d1-rekayasa-deteksi.md)<br>[D2 — Kualitas deteksi: precision, recall, dan beban analis](04-deteksi/d2-kualitas-deteksi.md)<br>[D3 — Threat hunting dan intelijen ancaman](04-deteksi/d3-threat-hunting-dan-intelijen.md)<br>[D4 — EDR, NDR, IDS, dan integritas berkas](04-deteksi/d4-sensor-endpoint-dan-integritas.md) | [Kuis D](12-evaluasi/kuis-tingkat-d.md) |
| E — Respons dan pemulihan | [E1 — Respons insiden: keputusan, cakupan, dan komunikasi](05-respons/e1-respons-insiden.md)<br>[E2 — Forensik dasar dan integritas bukti](05-respons/e2-forensik-dan-integritas-bukti.md)<br>[E3 — Pemulihan, backup, RTO, dan RPO](05-respons/e3-pemulihan-dan-backup.md)<br>[E4 — Hardening, patch, dan pengecualian risiko](05-respons/e4-hardening-dan-patch.md) | [Kuis E](12-evaluasi/kuis-tingkat-e.md) |
| F — Cloud, otomasi, dan tata kelola | [F1 — Cloud, IAM, dan jejak audit](06-lanjutan/f1-cloud-dan-iam.md)<br>[F2 — Container, Kubernetes, CI/CD, dan SBOM](06-lanjutan/f2-container-cicd-dan-sbom.md)<br>[F3 — Otomasi SOC yang meminta izin](06-lanjutan/f3-otomasi-soc.md)<br>[F4 — Arsitektur dan tata kelola SOC](06-lanjutan/f4-arsitektur-dan-tata-kelola-soc.md) | [Kuis F](12-evaluasi/kuis-tingkat-f.md) |

Bahan lain: [kamus lengkap](11-kamus/INDEX.md) dan [portofolio serta anonimisasi](portofolio-dan-anonimisasi.md).

## Cara memakai satu modul

1. Jawab masalah pembuka sebelum membuka petunjuk.
2. Baca materi dan ikuti contoh yang dikerjakan.
3. Kerjakan lab set **utama**. Tulis alasan, bukan hanya angka.
4. Bandingkan dengan pembahasan. Catat kekeliruan Anda.
5. Jelaskan ulang dalam 90 detik kepada orang lain.
6. Ulangi dengan set **varian** beberapa hari kemudian.

## Apa yang dibuktikan, dan apa yang tidak

Menyelesaikan jalur ini menunjukkan bahwa Anda pernah menganalisis data sintetis, menulis keputusan, dan memperbaikinya. Jalur ini tidak memberi sertifikat, tidak menggantikan pengalaman kerja, dan tidak membuktikan kemampuan mengoperasikan produk tertentu. Soal objektif diperiksa otomatis; mutu penalaran memerlukan [penilai manusia](/blue-team/kompetensi).

## Batas keselamatan

- Hanya data sintetis dan berkas inert. Tidak ada pemindaian, percobaan kredensial, atau malware.
- Alat yang mengubah sistem dipasang di mesin virtual milik Anda sendiri.
- Jangan memakai log nyata yang memuat data orang lain.
- Jawaban lab tersimpan di browser Anda. Situs ini tidak mengirimkannya.
