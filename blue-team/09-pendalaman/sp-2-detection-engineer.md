---
description: "Jalur pendalaman detection engineer: merawat portofolio aturan, kesehatan sumber, dan pernyataan cakupan yang jujur."
prerequisites: [D1, D2, D4]
practiceMinutes: 210
evidence: "Rencana 30 hari, satu aturan yang diperbaiki beserta fixture, dan pernyataan cakupan."
related: []
---

# Pendalaman — Detection engineer

> **Simulasi sintetis:** Lab jalur ini memakai data fiktif.

Menulis aturan pertama itu menyenangkan. Pekerjaan sebenarnya dimulai ketika ada 80 aturan, separuhnya tidak pernah berbunyi, dan tidak ada yang ingat alasannya dibuat.

## Prasyarat

[D1](../04-deteksi/d1-rekayasa-deteksi.md), [D2](../04-deteksi/d2-kualitas-deteksi.md), [D4](../04-deteksi/d4-sensor-endpoint-dan-integritas.md), [panduan Sigma](../07-panduan-alat/sigma-dan-sqlite.md), dan [Proyek 2](../10-proyek-akhir/pro-2-deteksi-yang-terlalu-sering.md).

## Kompetensi tambahan

**1. Tiga arti nol alert.**

| Arti | Cara membedakan |
|---|---|
| Perilakunya memang tidak terjadi | Uji dengan fixture; sumber sehat |
| Sumber atau field hilang | Periksa kesehatan dan kelengkapan field |
| Logika aturan salah | Fixture positif gagal |

**2. Siklus hidup.** Setiap aturan memiliki pemilik, versi, fixture, tanggal tinjau, dan alasan pensiun. Pensiunkan aturan yang tidak memiliki tindakan analis, bukan yang sekadar jarang berbunyi.

**3. Pernyataan cakupan.** Pemetaan ATT&CK menunjukkan perilaku yang **dibahas** sebuah aturan. Pernyataan yang dapat dipertanggungjawabkan berbunyi: "Kami dapat melihat perubahan keanggotaan grup pada direktori pusat, diuji 6 Mei dengan enam fixture; perubahan grup lokal pada server Linux belum terlihat."

**4. Perubahan lewat tinjauan rekan.** Aturan, fixture, hasil uji, dan alasan masuk dalam satu perubahan Git yang ditinjau orang lain.

## Hasil kerja pembeda

- [ ] Rencana 30 hari dari data kinerja aturan dan sumber.
- [ ] Satu aturan diperbaiki, lengkap dengan regresi terhadap kasus lama.
- [ ] Repositori yang dapat dijalankan orang lain dari README.
- [ ] Pernyataan cakupan untuk pimpinan, termasuk yang belum terlihat.

**[Kerjakan SP-2](/blue-team/lab/sp-2)**

## Kriteria penilaian senior

| Kriteria | Tanda sudah tercapai |
|---|---|
| Mutu uji | Fixture memuat kasus yang mencoba mematahkan aturan |
| Kejujuran metrik | Asal label, jumlah kasus, dan data yang tidak diperiksa disebut |
| Biaya | Penyetelan diprioritaskan menurut jam analis yang dihemat dan risiko |
| Pemeliharaan | Orang lain dapat merawat aturan tanpa Anda |

## Langkah lanjutan

Ambil satu aturan komunitas dari repositori Sigma, pelajari positif palsunya, dan buat fixture sintetis sendiri. Tulis apa yang tidak dapat Anda uji tanpa telemetri nyata.

Kembali ke [jalur pendalaman](INDEX.md).
