---
description: "Jalur pendalaman incident responder dan DFIR: koreksi jam, timeline lintas host, penilaian containment, dan batas kesimpulan."
prerequisites: [B1, E1, E2]
practiceMinutes: 240
evidence: "Timeline terkoreksi, penilaian containment, laporan teknis, dan ringkasan pimpinan."
related: []
---

# Pendalaman — Incident responder dan DFIR

> **Simulasi sintetis:** Lab jalur ini memakai artefak teks fiktif tanpa berkas berbahaya.

**DFIR** (*Digital Forensics and Incident Response*) menggabungkan rekonstruksi kejadian dan pengambilan keputusan. Bagian tersulitnya sering bukan menemukan artefak, melainkan menyatakan seberapa yakin Anda.

## Prasyarat

[B1](../02-telemetri/b1-windows-event-dan-sysmon.md), [E1](../05-respons/e1-respons-insiden.md), [E2](../05-respons/e2-forensik-dan-integritas-bukti.md), dan [Proyek 3](../10-proyek-akhir/pro-3-gangguan-lintas-layanan.md).

## Kompetensi tambahan

**1. Koreksi jam.** Simpan tiga kolom: waktu tercatat, koreksi beserta asalnya, dan waktu UTC. Selisih jam dapat berubah sepanjang waktu; bila hanya diukur sekali, tuliskan sebagai asumsi.

**2. Menilai containment.** Jangan berhenti pada "akun dinonaktifkan 14.10". Tanyakan:

- Kapan akses terakhir yang terlihat, setelah waktu dikoreksi?
- Apakah sesi, token, dan akun lain ikut ditangani?
- Sumber apa yang tidak dapat menunjukkan akses lanjutan?

**3. Tangga bukti untuk data.**

| Pernyataan | Bukti minimal |
|---|---|
| Data dapat diakses | Izin dan akses akun |
| Data dibuka | Log pembacaan |
| Data dikumpulkan | Arsip atau salinan dibuat |
| Data dikirim keluar | Koneksi dan volume yang sesuai |

Setiap anak tangga memerlukan buktinya sendiri.

**4. Menulis untuk dua pembaca.** Laporan teknis memuat ID bukti dan metode. Ringkasan pimpinan memuat dampak, keputusan, dan ketidakpastian. Angkanya harus sama.

## Hasil kerja pembeda

- [ ] Timeline lintas host dengan koreksi yang dapat diulang.
- [ ] Penilaian containment dengan bukti sesudahnya.
- [ ] Laporan teknis dan ringkasan pimpinan yang konsisten.
- [ ] Daftar bukti yang dibutuhkan untuk menaikkan keyakinan.

**[Kerjakan SP-3](/blue-team/lab/sp-3)**

## Kriteria penilaian senior

| Kriteria | Tanda sudah tercapai |
|---|---|
| Ketelitian | Orang lain mendapat timeline sama dari data yang sama |
| Penilaian | Mengusulkan tindakan proporsional ketika bukti belum lengkap |
| Komunikasi | Menyampaikan ketidakpastian tanpa terdengar ragu-ragu |
| Pembelajaran | Playbook berubah setelah kasus, dengan pemilik |

> **Batasan etika:** Pekerjaan forensik nyata memerlukan izin, pelatihan, dan sering kali bagian hukum. Jangan memeriksa perangkat orang lain dengan bekal latihan ini.

Kembali ke [jalur pendalaman](INDEX.md).
