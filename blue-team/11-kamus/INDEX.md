---
description: "88 istilah operasi pertahanan dengan definisi, contoh Kampus Arunika, dan materi terkait."
verified: 2026-12-24
related:
  - http-reference/glossary/INDEX.md
---

# Kamus Blue Team

> **Catatan:** Versi yang dapat dicari ada di [Kamus interaktif](/blue-team/kamus). Istilah HTTP dan API yang lebih rinci ada di [Glosarium API & HTTP](../../http-reference/glossary/INDEX.md).

Istilah bahasa Inggris dipertahankan ketika lazim muncul di alat dan lowongan kerja. Contoh memakai simulasi Kampus Arunika.

## Akun layanan

**Definisi:** Akun yang dipakai program, bukan orang.

**Alias:** service account

**Contoh:** svc-arsip menjalankan pemindahan berkas malam.

**Terkait:** Hak minimum

**Materi lengkap:** [C4 — Email dan identitas](../03-operasi-soc/c4-email-identitas-dan-akses.md)

## Alert

**Definisi:** Pemberitahuan bahwa suatu aturan atau ambang terpenuhi. Alert adalah permintaan untuk memeriksa, bukan kesimpulan.

**Contoh:** Tiga puluh login gagal dalam lima menit pada satu akun.

**Terkait:** Finding, Positif palsu, Triase

**Materi lengkap:** [A4 — Event, log, alert, incident](../01-fondasi/a4-event-log-alert-incident.md)

## Ancaman

**Definisi:** Penyebab yang berpotensi merugikan: orang, kesalahan, bencana, atau kegagalan alat.

**Alias:** threat

**Contoh:** Penghapusan data yang tidak sengaja termasuk ancaman.

**Terkait:** Risiko, Kerentanan

**Materi lengkap:** [A1 — Peran, aset, dan risiko](../01-fondasi/a1-peran-aset-dan-risiko.md)

## Anomali

**Definisi:** Penyimpangan dari baseline. Anomali belum berarti berbahaya.

**Contoh:** Volume naik saat pengisian KRS.

**Terkait:** Baseline

**Materi lengkap:** [C2 — SIEM dan baseline](../03-operasi-soc/c2-siem-baseline-dan-dashboard.md)

## Aset

**Definisi:** Sesuatu yang bernilai bagi organisasi: data, layanan, perangkat, atau pengetahuan.

**Contoh:** Basis Data Akademik (AST-07) menyimpan nilai mahasiswa.

**Terkait:** Risiko, Kekritisan

**Materi lengkap:** [A1 — Peran, aset, dan risiko](../01-fondasi/a1-peran-aset-dan-risiko.md)

## Baseline

**Definisi:** Gambaran keadaan yang biasa terjadi, sebagai pembanding.

**Contoh:** Median permintaan Senin pukul 08.00 selama empat minggu.

**Terkait:** Anomali

**Materi lengkap:** [C2 — SIEM dan baseline](../03-operasi-soc/c2-siem-baseline-dan-dashboard.md)

## CI/CD

**Definisi:** Proses otomatis untuk membangun, menguji, dan merilis perangkat lunak.

**Contoh:** Pipeline membangun image setelah perubahan disetujui.

**Terkait:** SBOM, Digest

**Materi lengkap:** [F2 — Container dan SBOM](../06-lanjutan/f2-container-cicd-dan-sbom.md)

## Confidence

**Definisi:** Seberapa kuat bukti mendukung suatu kesimpulan.

**Alias:** tingkat keyakinan

**Contoh:** Dua sumber mandiri setuju: keyakinan lebih tinggi.

**Terkait:** Severity, Hipotesis

**Materi lengkap:** [C3 — Antrean dan serah terima](../03-operasi-soc/c3-antrean-prioritas-dan-serah-terima.md)

## Container

**Definisi:** Aplikasi yang berjalan terisolasi dari sebuah image berisi ketergantungannya.

**Contoh:** Portal dijalankan sebagai tiga pod di Kubernetes.

**Terkait:** Digest, SBOM

**Materi lengkap:** [F2 — Container dan SBOM](../06-lanjutan/f2-container-cicd-dan-sbom.md)

## Containment

**Definisi:** Tindakan membatasi meluasnya dampak sambil penyelidikan berjalan.

**Alias:** pembatasan dampak

**Contoh:** Mematikan satu fitur, bukan seluruh portal.

**Terkait:** Insiden, Playbook

**Materi lengkap:** [E1 — Respons insiden](../05-respons/e1-respons-insiden.md)

## Correlation ID

**Definisi:** Pengenal yang dibawa satu permintaan melewati beberapa layanan.

**Alias:** request ID

**Contoh:** r3-014 muncul di Android, gateway, dan backend.

**Terkait:** Trace

**Materi lengkap:** [B4 — Observabilitas](../02-telemetri/b4-observabilitas-web-api-android.md)

## CVE

**Definisi:** Pengenal unik untuk kerentanan yang dipublikasikan.

**Alias:** Common Vulnerabilities and Exposures

**Contoh:** Format CVE-tahun-nomor.

**Terkait:** CVSS, KEV

**Materi lengkap:** [E4 — Hardening dan patch](../05-respons/e4-hardening-dan-patch.md)

## CVSS

**Definisi:** Skor keparahan teknis kerentanan. Skor dasar tidak memuat keadaan organisasi Anda.

**Alias:** Common Vulnerability Scoring System

**Contoh:** CVSS 9,8 pada host terisolasi dapat menunggu.

**Terkait:** EPSS, KEV

**Materi lengkap:** [E4 — Hardening dan patch](../05-respons/e4-hardening-dan-patch.md)

## Deteksi

**Definisi:** Aturan yang mengubah telemetri menjadi alert, lengkap dengan hipotesis, uji, dan pemilik.

**Alias:** detection rule

**Contoh:** Penambahan anggota grup istimewa tanpa nomor perubahan.

**Terkait:** Sigma, Fixture

**Materi lengkap:** [D1 — Rekayasa deteksi](../04-deteksi/d1-rekayasa-deteksi.md)

## Digest

**Definisi:** Pengenal image yang dihitung dari isinya. Berbeda dari tag yang dapat dipindahkan.

**Contoh:** portal@sha256:… selalu menunjuk isi yang sama.

**Terkait:** Container, Hash

**Materi lengkap:** [F2 — Container dan SBOM](../06-lanjutan/f2-container-cicd-dan-sbom.md)

## DKIM

**Definisi:** Tanda tangan digital domain pada email.

**Alias:** DomainKeys Identified Mail

**Contoh:** d=arunika.example pada header DKIM-Signature.

**Terkait:** SPF, DMARC

**Materi lengkap:** [C4 — Email dan identitas](../03-operasi-soc/c4-email-identitas-dan-akses.md)

## DMARC

**Definisi:** Kebijakan yang memeriksa apakah SPF atau DKIM lolos dan selaras dengan domain From. Kini didefinisikan RFC 9989.

**Contoh:** dmarc=fail header.from=arunika.example.

**Terkait:** SPF, DKIM

**Materi lengkap:** [C4 — Email dan identitas](../03-operasi-soc/c4-email-identitas-dan-akses.md)

## EDR

**Definisi:** Sensor pada komputer yang mengamati proses, berkas, dan akun.

**Alias:** Endpoint Detection and Response

**Contoh:** Induk proses dan baris perintah.

**Terkait:** NDR, FIM

**Materi lengkap:** [D4 — Sensor dan integritas](../04-deteksi/d4-sensor-endpoint-dan-integritas.md)

## Epoch

**Definisi:** Jumlah detik sejak 1 Januari 1970 00.00 UTC. Sebagian sumber memakai milidetik atau mikrodetik.

**Alias:** Unix time

**Contoh:** 1778202005 adalah 8 Mei 2026 08.00.05 WIB.

**Terkait:** UTC

**Materi lengkap:** [B2 — Linux journal dan syslog](../02-telemetri/b2-linux-journal-dan-syslog.md)

## EPSS

**Definisi:** Perkiraan peluang kerentanan dieksploitasi dalam 30 hari ke depan.

**Alias:** Exploit Prediction Scoring System

**Contoh:** EPSS 0,58 berarti perkiraan 58%.

**Terkait:** CVSS, KEV

**Materi lengkap:** [E4 — Hardening dan patch](../05-respons/e4-hardening-dan-patch.md)

## Eskalasi

**Definisi:** Meneruskan kasus kepada pihak yang memiliki kewenangan atau keahlian yang dibutuhkan.

**Contoh:** Analis meminta pemilik direktori mengonfirmasi perubahan grup.

**Terkait:** Triase

**Materi lengkap:** [C3 — Antrean dan serah terima](../03-operasi-soc/c3-antrean-prioritas-dan-serah-terima.md)

## Event

**Definisi:** Satu kejadian pada sistem, terlepas dari apakah dicatat.

**Contoh:** Seorang pengguna membuka halaman KRS.

**Terkait:** Log, Alert, Insiden

**Materi lengkap:** [A4 — Event, log, alert, incident](../01-fondasi/a4-event-log-alert-incident.md)

## Event ID

**Definisi:** Nomor jenis event pada suatu penyedia di Windows. Artinya bergantung pada pasangan penyedia dan ID.

**Contoh:** 4625 dari penyedia audit keamanan berarti login gagal.

**Terkait:** Kanal log, Sysmon

**Materi lengkap:** [B1 — Windows event dan Sysmon](../02-telemetri/b1-windows-event-dan-sysmon.md)

## FIM

**Definisi:** Pemantauan perubahan berkas.

**Alias:** File Integrity Monitoring

**Contoh:** konfig.yml berubah di luar rilis.

**Terkait:** Hash

**Materi lengkap:** [D4 — Sensor dan integritas](../04-deteksi/d4-sensor-endpoint-dan-integritas.md)

## Finding

**Definisi:** Hasil pencocokan aturan. Wazuh 5.0 memakai istilah ini untuk hal yang pada versi 4 disebut alert.

**Contoh:** Aturan pengosongan log cocok dengan satu event.

**Terkait:** Alert

**Materi lengkap:** [D1 — Rekayasa deteksi](../04-deteksi/d1-rekayasa-deteksi.md)

## Fixture

**Definisi:** Contoh data berlabel untuk menguji aturan.

**Contoh:** F301 harus berbunyi; F302 harus diam.

**Terkait:** Regresi

**Materi lengkap:** [D1 — Rekayasa deteksi](../04-deteksi/d1-rekayasa-deteksi.md)

## Hak minimum

**Definisi:** Memberi hak yang diperlukan saja, pada cakupan dan waktu yang diperlukan.

**Alias:** least privilege

**Contoh:** Role backup hanya dapat menulis ke bucket cadangan.

**Terkait:** IAM

**Materi lengkap:** [C4 — Email dan identitas](../03-operasi-soc/c4-email-identitas-dan-akses.md)

## Hardening

**Definisi:** Mengurangi bagian yang terbuka: layanan tidak terpakai, akun bawaan, izin longgar.

**Alias:** penguatan

**Contoh:** Mematikan login root lewat SSH.

**Terkait:** Hak minimum

**Materi lengkap:** [E4 — Hardening dan patch](../05-respons/e4-hardening-dan-patch.md)

## Hash

**Definisi:** Nilai ringkas yang dihitung dari isi berkas. Isi berbeda menghasilkan nilai berbeda untuk keperluan praktis.

**Contoh:** SHA-256 dari bukti-portal.log.

**Terkait:** Rantai penguasaan, FIM

**Materi lengkap:** [E2 — Forensik](../05-respons/e2-forensik-dan-integritas-bukti.md)

## Hipotesis

**Definisi:** Dugaan yang menyebut apa yang akan terlihat bila benar dan apa yang menyangkalnya.

**Contoh:** Bila koneksi habis karena indeks, kunci basis data terlihat sejak indeks dimulai.

**Terkait:** Threat hunting, Confidence

**Materi lengkap:** [D3 — Threat hunting](../04-deteksi/d3-threat-hunting-dan-intelijen.md)

## IAM

**Definisi:** Pengelolaan identitas dan izin.

**Alias:** Identity and Access Management

**Contoh:** Kebijakan yang mengizinkan satu aksi pada satu bucket.

**Terkait:** Hak minimum

**Materi lengkap:** [F1 — Cloud dan IAM](../06-lanjutan/f1-cloud-dan-iam.md)

## Idempoten

**Definisi:** Sifat operasi yang memberi keadaan akhir sama walaupun dijalankan berulang.

**Alias:** idempotent

**Contoh:** Pipeline diulang tanpa membuat tiket ganda.

**Terkait:** SOAR

**Materi lengkap:** [F3 — Otomasi](../06-lanjutan/f3-otomasi-soc.md)

## IDS

**Definisi:** Sistem yang mencocokkan lalu lintas atau kegiatan dengan pola. Versi yang dapat memblokir disebut IPS.

**Alias:** Intrusion Detection System

**Contoh:** Suricata dalam mode pemantauan.

**Terkait:** NDR

**Materi lengkap:** [D4 — Sensor dan integritas](../04-deteksi/d4-sensor-endpoint-dan-integritas.md)

## Ingest

**Definisi:** Proses masuknya data ke penyimpanan. Waktu ingest berbeda dari waktu kejadian.

**Alias:** ingestion

**Contoh:** Log backend masuk lima menit setelah kejadian.

**Terkait:** Parser, Retensi

**Materi lengkap:** [C1 — Mutu log](../03-operasi-soc/c1-pengumpulan-dan-mutu-log.md)

## Insiden

**Definisi:** Kejadian yang dinyatakan memerlukan penanganan terkoordinasi oleh orang yang berwenang.

**Alias:** incident

**Contoh:** Koordinator menyatakan insiden setelah data nilai terbukti terbuka.

**Terkait:** Alert, Containment

**Materi lengkap:** [E1 — Respons insiden](../05-respons/e1-respons-insiden.md)

## IOC

**Definisi:** Petunjuk teknis yang dikaitkan dengan gangguan, misalnya domain atau hash. Nilainya bergantung pada waktu dan konteks.

**Alias:** indicator of compromise

**Contoh:** Domain yang berlaku 3–10 Mei.

**Terkait:** Threat hunting, TLP

**Materi lengkap:** [D3 — Threat hunting](../04-deteksi/d3-threat-hunting-dan-intelijen.md)

## Journal

**Definisi:** Penyimpanan log terstruktur milik systemd di Linux, dibaca dengan journalctl.

**Alias:** systemd-journald

**Contoh:** Field PRIORITY dan _SYSTEMD_UNIT.

**Terkait:** Syslog

**Materi lengkap:** [B2 — Linux journal dan syslog](../02-telemetri/b2-linux-journal-dan-syslog.md)

## Kanal log

**Definisi:** Tempat Windows menyimpan kelompok event, misalnya Security atau System.

**Alias:** event channel

**Contoh:** Sysmon menulis ke Microsoft-Windows-Sysmon/Operational.

**Terkait:** Event ID

**Materi lengkap:** [B1 — Windows event dan Sysmon](../02-telemetri/b1-windows-event-dan-sysmon.md)

## Kekritisan

**Definisi:** Seberapa besar akibatnya bila aset terganggu, termasuk bagi layanan yang bergantung padanya.

**Contoh:** Direktori pengguna jarang dilihat langsung, tetapi portal dan email berhenti tanpanya.

**Terkait:** Aset, Priority

**Materi lengkap:** [A1 — Peran, aset, dan risiko](../01-fondasi/a1-peran-aset-dan-risiko.md)

## Kerentanan

**Definisi:** Kelemahan yang dapat dimanfaatkan atau memicu kerugian.

**Alias:** vulnerability

**Contoh:** Versi perangkat lunak yang memiliki celah tercatat.

**Terkait:** CVE, CVSS, Risiko

**Materi lengkap:** [E4 — Hardening dan patch](../05-respons/e4-hardening-dan-patch.md)

## KEV

**Definisi:** Katalog CISA berisi kerentanan yang terbukti dieksploitasi.

**Alias:** Known Exploited Vulnerabilities

**Contoh:** Item pada katalog ini didahulukan.

**Terkait:** CVSS, EPSS

**Materi lengkap:** [E4 — Hardening dan patch](../05-respons/e4-hardening-dan-patch.md)

## Kontrol

**Definisi:** Tindakan atau alat yang mengurangi kemungkinan atau dampak. Kontrol yang belum diuji belum dapat diandalkan.

**Contoh:** MFA untuk administrator; uji pemulihan bulanan.

**Terkait:** Risiko, Kontrol pengganti

**Materi lengkap:** [A1 — Peran, aset, dan risiko](../01-fondasi/a1-peran-aset-dan-risiko.md)

## Kontrol pengganti

**Definisi:** Kontrol sementara ketika perbaikan utama belum mungkin.

**Alias:** compensating control

**Contoh:** Pembatasan jaringan untuk server yang belum dapat ditambal.

**Terkait:** Kontrol

**Materi lengkap:** [E4 — Hardening dan patch](../05-respons/e4-hardening-dan-patch.md)

## KPI

**Definisi:** Ukuran untuk menilai pencapaian. Setiap KPI memerlukan pendamping agar tidak mudah dimanipulasi.

**Alias:** Key Performance Indicator

**Contoh:** Waktu tanggapan bersama persentase tiket yang dibuka ulang.

**Terkait:** SLA

**Materi lengkap:** [F4 — Tata kelola SOC](../06-lanjutan/f4-arsitektur-dan-tata-kelola-soc.md)

## Log

**Definisi:** Catatan tentang event yang ditulis suatu sumber.

**Contoh:** Baris dengan waktu, layanan, status, dan ID permintaan.

**Terkait:** Event, Telemetri

**Materi lengkap:** [A4 — Event, log, alert, incident](../01-fondasi/a4-event-log-alert-incident.md)

## Metrik

**Definisi:** Angka yang diukur berkala.

**Contoh:** Rasio 5xx per menit.

**Terkait:** Trace, Log

**Materi lengkap:** [B4 — Observabilitas](../02-telemetri/b4-observabilitas-web-api-android.md)

## MFA

**Definisi:** Autentikasi dengan lebih dari satu jenis bukti.

**Alias:** multi-factor authentication

**Contoh:** Kata sandi ditambah passkey.

**Terkait:** Passkey, Phishing

**Materi lengkap:** [C4 — Email dan identitas](../03-operasi-soc/c4-email-identitas-dan-akses.md)

## MITRE ATT&CK

**Definisi:** Kumpulan nama dan penjelasan perilaku penyerang yang teramati. Di jalur ini hanya dipakai untuk pemetaan.

**Contoh:** Perubahan grup istimewa dipetakan ke manipulasi akun.

**Terkait:** Deteksi

**Materi lengkap:** [D1 — Rekayasa deteksi](../04-deteksi/d1-rekayasa-deteksi.md)

## NDR

**Definisi:** Sensor yang mengamati lalu lintas jaringan.

**Alias:** Network Detection and Response

**Contoh:** Printer tanpa agen terlihat berkomunikasi tiap menit.

**Terkait:** EDR, IDS

**Materi lengkap:** [D4 — Sensor dan integritas](../04-deteksi/d4-sensor-endpoint-dan-integritas.md)

## Negatif palsu

**Definisi:** Aturan diam pada kejadian yang memerlukan tindakan.

**Alias:** false negative

**Contoh:** Nomor perubahan kedaluwarsa tidak terdeteksi.

**Terkait:** Recall

**Materi lengkap:** [D2 — Kualitas deteksi](../04-deteksi/d2-kualitas-deteksi.md)

## Normalisasi

**Definisi:** Menyamakan nama, tipe, dan satuan field antar sumber.

**Contoh:** client dan remote_addr menjadi src_ip.

**Terkait:** Parser

**Materi lengkap:** [C1 — Mutu log](../03-operasi-soc/c1-pengumpulan-dan-mutu-log.md)

## Parser

**Definisi:** Program yang memecah teks log menjadi field.

**Contoh:** Baris dengan status OK ditolak karena kontrak meminta angka.

**Terkait:** Normalisasi, Ingest

**Materi lengkap:** [C1 — Mutu log](../03-operasi-soc/c1-pengumpulan-dan-mutu-log.md)

## Passkey

**Definisi:** Kredensial berbasis kunci yang terikat pada alamat situs sehingga tahan terhadap halaman tiruan.

**Alias:** FIDO2, WebAuthn

**Contoh:** Login administrator dengan kunci keamanan.

**Terkait:** MFA

**Materi lengkap:** [C4 — Email dan identitas](../03-operasi-soc/c4-email-identitas-dan-akses.md)

## PCAP

**Definisi:** Berkas rekaman paket jaringan.

**Alias:** packet capture

**Contoh:** rekaman.pcap pada BT-B3 berisi 33 paket.

**Terkait:** Zeek, Wireshark

**Materi lengkap:** [B3 — Wireshark dan Zeek](../02-telemetri/b3-jaringan-wireshark-dan-zeek.md)

## Phishing

**Definisi:** Penipuan yang meniru pihak tepercaya agar korban memberi data atau melakukan tindakan.

**Contoh:** Email verifikasi akun dari domain yang mirip.

**Terkait:** MFA, DMARC

**Materi lengkap:** [C4 — Email dan identitas](../03-operasi-soc/c4-email-identitas-dan-akses.md)

## Playbook

**Definisi:** Langkah yang disepakati sebelum kejadian, lengkap dengan pelaksana dan pemutus.

**Contoh:** Playbook folder cloud terbuka.

**Terkait:** Containment

**Materi lengkap:** [E1 — Respons insiden](../05-respons/e1-respons-insiden.md)

## Positif palsu

**Definisi:** Aturan berbunyi pada kejadian yang tidak memerlukan tindakan.

**Alias:** false positive

**Contoh:** Perubahan grup yang sudah disetujui.

**Terkait:** Precision

**Materi lengkap:** [D2 — Kualitas deteksi](../04-deteksi/d2-kualitas-deteksi.md)

## Precision

**Definisi:** Bagian alert yang benar: TP ÷ (TP + FP).

**Alias:** presisi

**Contoh:** 15 benar dari 45 alert = 33,3%.

**Terkait:** Recall, Positif palsu

**Materi lengkap:** [D2 — Kualitas deteksi](../04-deteksi/d2-kualitas-deteksi.md)

## Priority

**Definisi:** Urutan pengerjaan berdasarkan severity, keyakinan, kekritisan aset, waktu, dan kapasitas.

**Alias:** prioritas

**Contoh:** Tiket sedang dengan tenggat tiga menit dijawab singkat lebih dulu.

**Terkait:** Severity, SLA

**Materi lengkap:** [C3 — Antrean dan serah terima](../03-operasi-soc/c3-antrean-prioritas-dan-serah-terima.md)

## ProcessGuid

**Definisi:** Pengenal unik proses pada Sysmon, dipakai untuk menghubungkan event tanpa tertukar akibat ProcessId yang dipakai ulang.

**Contoh:** Event proses dan koneksi memiliki GUID sama.

**Terkait:** Sysmon

**Materi lengkap:** [B1 — Windows event dan Sysmon](../02-telemetri/b1-windows-event-dan-sysmon.md)

## Rantai penguasaan

**Definisi:** Catatan siapa memegang bukti, kapan, dan untuk apa.

**Alias:** chain of custody

**Contoh:** CoC-304 memiliki jeda empat setengah jam.

**Terkait:** Hash

**Materi lengkap:** [E2 — Forensik](../05-respons/e2-forensik-dan-integritas-bukti.md)

## Recall

**Definisi:** Bagian kasus yang tertangkap: TP ÷ (TP + FN).

**Contoh:** 15 dari 20 kasus = 75%.

**Terkait:** Precision, Negatif palsu

**Materi lengkap:** [D2 — Kualitas deteksi](../04-deteksi/d2-kualitas-deteksi.md)

## Regresi

**Definisi:** Kasus yang dulu tertangani lalu gagal setelah perubahan.

**Contoh:** Versi 2 melewatkan F303.

**Terkait:** Fixture, Rollback

**Materi lengkap:** [D1 — Rekayasa deteksi](../04-deteksi/d1-rekayasa-deteksi.md)

## Retensi

**Definisi:** Lama data disimpan sebelum dihapus, ditentukan oleh tujuan, biaya, dan kewajiban.

**Alias:** retention

**Contoh:** Log koneksi 30 hari, audit direktori 180 hari.

**Terkait:** Ingest

**Materi lengkap:** [F4 — Tata kelola SOC](../06-lanjutan/f4-arsitektur-dan-tata-kelola-soc.md)

## Risiko

**Definisi:** Kemungkinan suatu kejadian merugikan aset, beserta dampaknya. Risiko dapat dikurangi, dihindari, dialihkan, atau diterima.

**Contoh:** Server arsip tanpa patch dan terpapar internet memiliki risiko lebih tinggi daripada yang terisolasi.

**Terkait:** Aset, Ancaman, Kerentanan

**Materi lengkap:** [A1 — Peran, aset, dan risiko](../01-fondasi/a1-peran-aset-dan-risiko.md)

## Rollback

**Definisi:** Mengembalikan ke keadaan sebelumnya yang diketahui baik.

**Contoh:** Aturan versi 1 diaktifkan lagi.

**Terkait:** Regresi

**Materi lengkap:** [D1 — Rekayasa deteksi](../04-deteksi/d1-rekayasa-deteksi.md)

## RPO

**Definisi:** Batas kehilangan data yang diterima, dalam satuan waktu ke belakang dari gangguan.

**Alias:** Recovery Point Objective

**Contoh:** Backup 95 menit sebelum gangguan: RPO aktual 95 menit.

**Terkait:** RTO

**Materi lengkap:** [E3 — Pemulihan](../05-respons/e3-pemulihan-dan-backup.md)

## RTO

**Definisi:** Batas lama layanan boleh terhenti.

**Alias:** Recovery Time Objective

**Contoh:** Tervalidasi 80 menit setelah gangguan.

**Terkait:** RPO

**Materi lengkap:** [E3 — Pemulihan](../05-respons/e3-pemulihan-dan-backup.md)

## SBOM

**Definisi:** Daftar komponen dalam perangkat lunak.

**Alias:** Software Bill of Materials

**Contoh:** Mencari semua layanan yang memakai suatu pustaka.

**Terkait:** Container, CVE

**Materi lengkap:** [F2 — Container dan SBOM](../06-lanjutan/f2-container-cicd-dan-sbom.md)

## Selisih jam

**Definisi:** Perbedaan jam suatu perangkat terhadap acuan.

**Alias:** clock skew

**Contoh:** Jam ponsel 23 detik lebih lambat daripada gateway.

**Terkait:** UTC, Timeline

**Materi lengkap:** [B4 — Observabilitas](../02-telemetri/b4-observabilitas-web-api-android.md)

## Severity

**Definisi:** Seberapa parah akibatnya bila dugaan benar.

**Alias:** tingkat keparahan

**Contoh:** Akun administrator yang disalahgunakan memiliki severity tinggi.

**Terkait:** Confidence, Priority

**Materi lengkap:** [C3 — Antrean dan serah terima](../03-operasi-soc/c3-antrean-prioritas-dan-serah-terima.md)

## SIEM

**Definisi:** Platform yang mengumpulkan log, menyediakan pencarian, menjalankan aturan, dan menampilkan hasilnya.

**Alias:** Security Information and Event Management

**Contoh:** Microsoft Sentinel dan Splunk.

**Terkait:** Baseline, Alert

**Materi lengkap:** [C2 — SIEM dan baseline](../03-operasi-soc/c2-siem-baseline-dan-dashboard.md)

## Sigma

**Definisi:** Format terbuka untuk menulis aturan deteksi yang dapat dikonversi ke beberapa bahasa kueri.

**Contoh:** sigma convert -t sqlite aturan.yml.

**Terkait:** Deteksi

**Materi lengkap:** [D1 — Rekayasa deteksi](../04-deteksi/d1-rekayasa-deteksi.md)

## SLA

**Definisi:** Kesepakatan tingkat layanan, misalnya batas waktu tanggapan pertama.

**Alias:** Service Level Agreement

**Contoh:** Tanggapan pertama 60 menit untuk severity tinggi.

**Terkait:** Priority

**Materi lengkap:** [C3 — Antrean dan serah terima](../03-operasi-soc/c3-antrean-prioritas-dan-serah-terima.md)

## SOAR

**Definisi:** Platform yang menjalankan langkah respons secara terprogram.

**Alias:** Security Orchestration, Automation and Response

**Contoh:** Membuat draf tiket dan mengumpulkan konteks otomatis.

**Terkait:** Idempoten, Playbook

**Materi lengkap:** [F3 — Otomasi](../06-lanjutan/f3-otomasi-soc.md)

## SOC

**Definisi:** Kumpulan orang, proses, dan alat yang memantau, menyelidiki, dan mengoordinasikan respons keamanan. SOC tidak selalu berupa ruangan atau bekerja 24 jam.

**Alias:** Security Operations Center

**Contoh:** Tim tiga orang dengan jam kerja dan jaga panggilan juga dapat disebut SOC.

**Terkait:** Triase, SIEM

**Materi lengkap:** [F4 — Tata kelola SOC](../06-lanjutan/f4-arsitektur-dan-tata-kelola-soc.md)

## SPF

**Definisi:** Mekanisme DNS yang menyatakan server mana yang boleh mengirim untuk domain amplop (MAIL FROM).

**Alias:** Sender Policy Framework

**Contoh:** spf=pass smtp.mailfrom=promo.example.

**Terkait:** DKIM, DMARC

**Materi lengkap:** [C4 — Email dan identitas](../03-operasi-soc/c4-email-identitas-dan-akses.md)

## Syslog

**Definisi:** Standar format dan pengiriman pesan log. RFC 5424 mendefinisikan format yang memuat prioritas, waktu, host, dan aplikasi.

**Contoh:** Router mengirim pesan ke server log pusat.

**Terkait:** Journal

**Materi lengkap:** [B2 — Linux journal dan syslog](../02-telemetri/b2-linux-journal-dan-syslog.md)

## Sysmon

**Definisi:** Layanan dan driver Sysinternals yang mencatat proses, koneksi, dan kegiatan lain sesuai konfigurasi.

**Alias:** System Monitor

**Contoh:** Event ID 1 mencatat pembuatan proses beserta GUID.

**Terkait:** Event ID, ProcessGuid

**Materi lengkap:** [B1 — Windows event dan Sysmon](../02-telemetri/b1-windows-event-dan-sysmon.md)

## Telemetri

**Definisi:** Data yang dikirim sistem tentang keadaannya: log, metrik, dan jejak permintaan.

**Contoh:** Durasi permintaan API per menit.

**Terkait:** Log, Metrik, Trace

**Materi lengkap:** [B4 — Observabilitas](../02-telemetri/b4-observabilitas-web-api-android.md)

## Threat hunting

**Definisi:** Pencarian terencana berdasarkan hipotesis atas tanda yang belum memicu alert.

**Contoh:** Mencari login interaktif akun layanan selama 30 hari.

**Terkait:** Hipotesis, IOC

**Materi lengkap:** [D3 — Threat hunting](../04-deteksi/d3-threat-hunting-dan-intelijen.md)

## Timeline

**Definisi:** Urutan fakta dalam satu zona waktu beserta sumbernya.

**Alias:** linimasa

**Contoh:** Tabel UTC, WIB, sumber, ID bukti, fakta.

**Terkait:** Selisih jam

**Materi lengkap:** [E2 — Forensik](../05-respons/e2-forensik-dan-integritas-bukti.md)

## TLP

**Definisi:** Tanda batas penyebaran informasi: RED, AMBER+STRICT, AMBER, GREEN, CLEAR.

**Alias:** Traffic Light Protocol

**Contoh:** TLP:AMBER hanya untuk organisasi dan kliennya yang perlu tahu.

**Terkait:** IOC

**Materi lengkap:** [D3 — Threat hunting](../04-deteksi/d3-threat-hunting-dan-intelijen.md)

## Trace

**Definisi:** Rangkaian langkah satu permintaan di beberapa layanan, dihubungkan trace ID.

**Alias:** distributed trace

**Contoh:** Portal ke gateway ke API ke basis data.

**Terkait:** Correlation ID

**Materi lengkap:** [B4 — Observabilitas](../02-telemetri/b4-observabilitas-web-api-android.md)

## Triase

**Definisi:** Penilaian cepat untuk menentukan apa yang dikerjakan lebih dulu dan oleh siapa.

**Alias:** triage

**Contoh:** Lima tiket diurutkan menurut dampak, bukti, dan tenggat.

**Terkait:** Severity, Priority

**Materi lengkap:** [C3 — Antrean dan serah terima](../03-operasi-soc/c3-antrean-prioritas-dan-serah-terima.md)

## UTC

**Definisi:** Acuan waktu dunia. Akhiran Z pada waktu ISO 8601 berarti UTC. WIB adalah UTC+7.

**Contoh:** 01.08Z sama dengan 08.08 WIB.

**Terkait:** Selisih jam, Epoch

**Materi lengkap:** [A4 — Event, log, alert, incident](../01-fondasi/a4-event-log-alert-incident.md)

## Wireshark

**Definisi:** Aplikasi untuk membaca paket jaringan secara rinci. TShark adalah versi baris perintahnya.

**Contoh:** Saringan dns.flags.rcode == 3 menampilkan nama yang tidak ditemukan.

**Terkait:** PCAP, Zeek

**Materi lengkap:** [B3 — Wireshark dan Zeek](../02-telemetri/b3-jaringan-wireshark-dan-zeek.md)

## Zeek

**Definisi:** Alat pemantau jaringan yang mengubah lalu lintas menjadi log koneksi, DNS, TLS, dan lainnya.

**Contoh:** conn_state S0: permintaan tanpa jawaban.

**Terkait:** PCAP, NDR

**Materi lengkap:** [B3 — Wireshark dan Zeek](../02-telemetri/b3-jaringan-wireshark-dan-zeek.md)
