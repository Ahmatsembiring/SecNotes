---
description: "Jalur pendalaman cloud security analyst: jejak audit lintas akun, konfigurasi berisiko, hilangnya visibilitas, dan pembagian tanggung jawab."
prerequisites: [C4, F1, F2]
practiceMinutes: 210
evidence: "Rekonstruksi peristiwa, rencana perbaikan konfigurasi, dan usulan pemantauan."
related:
  - owasp-top10/A01-broken-access-control.md
---

# Pendalaman — Cloud security analyst

> **Simulasi sintetis:** Lab jalur ini meniru nama field CloudTrail. Tidak ada akun cloud yang dipakai atau dibutuhkan.

Di cloud, satu panggilan API dapat membuka data, menghentikan pencatatan, atau membuat identitas baru. Pertahanannya dimulai dari dua pertanyaan: siapa yang dapat melakukan itu, dan siapa yang akan melihatnya?

## Prasyarat

[C4](../03-operasi-soc/c4-email-identitas-dan-akses.md), [F1](../06-lanjutan/f1-cloud-dan-iam.md), [F2](../06-lanjutan/f2-container-cicd-dan-sbom.md), dan sedikitnya satu proyek akhir.

## Kompetensi tambahan

**1. Peristiwa yang mengurangi penglihatan.** Penghentian pencatatan, perubahan tujuan log, dan penghapusan jejak didahulukan. Selama pencatatan berhenti, ketiadaan bukti tidak berarti apa pun. Cari sumber lain: log aplikasi, tagihan, dan catatan akses objek.

**2. Identitas lintas akun.** Nama sama di dua akun belum tentu orang sama, dan satu orang dapat memakai role berbeda. Telusuri peristiwa pengambilan role dan alamat asalnya.

**3. Konfigurasi menurut konteks.** Bucket publik yang memuat gambar situs wajar. Bucket publik yang memuat dokumen mahasiswa merupakan masalah mendesak. Klasifikasi data menentukan prioritas, bukan kata "publik".

**4. Pencegahan di jalur perubahan.** Setelah memperbaiki, tambahkan pemeriksaan pada kode infrastruktur dan alert pada peristiwa. Perbaikan manual saja akan terulang.

## Hasil kerja pembeda

- [ ] Rekonstruksi peristiwa penting: akun, identitas, alamat, waktu.
- [ ] Rencana perbaikan dengan persetujuan pemilik data, uji, dan rollback.
- [ ] Tabel tanggung jawab penyedia, tim cloud, dan pemilik data.
- [ ] Usulan pemantauan beserta volume, biaya, dan risiko yang tidak tertutup.

**[Kerjakan SP-4](/blue-team/lab/sp-4)**

## Kriteria penilaian senior

| Kriteria | Tanda sudah tercapai |
|---|---|
| Prioritas | Visibilitas dan data rahasia didahulukan dengan alasan |
| Kehati-hatian | Izin dicabut bertahap dan dapat dikembalikan |
| Biaya | Pemantauan disesuaikan nilai data |
| Tata kelola | Batas antar akun dan penanggung jawab jelas |

## Langkah lanjutan

Bila memiliki akun cloud pribadi, mulai dengan batas anggaran, MFA pada root, dan jejak audit, lalu hapus sumber daya setelah latihan. Jangan memakai akun kampus tanpa izin. Pembuatan akun dan pembayaran selalu keputusan Anda sendiri.

Kembali ke [jalur pendalaman](INDEX.md).
