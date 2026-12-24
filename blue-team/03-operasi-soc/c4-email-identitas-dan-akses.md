---
description: "Autentikasi email, MFA tahan phishing, akun istimewa, akun layanan, siklus hidup akun, dan audit perubahan administratif."
moduleId: C4
competency: "Menafsirkan SPF, DKIM, DMARC, dan audit akun lalu memberi rekomendasi kepada pemilik."
level: C
prerequisites: [C3]
readMinutes: 22
practiceMinutes: 80
tools: ["Tabel di browser","Editor teks"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "RFC 9989 (DMARC, 2026); RFC 7208; RFC 8601; NIST SP 800-63B-4"
verified: 2026-12-24
evidence: "Telaah header email dan rekomendasi per akun."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related:
  - owasp-top10/A07-auth-failures.md
  - api-security/06-authorization/01-model-otorisasi-rbac-abac.md
---

# C4 — Email, identitas, dan hak akses

Email bertanda `spf=pass` meminta mahasiswa memverifikasi akun. Seorang teman berkata, "Lolos SPF, berarti asli."

**Domain siapa yang sebenarnya lolos?** Coba jawab sebelum melanjutkan.

<details><summary>Bandingkan jawaban Anda

Domain pengirim amplop (*MAIL FROM*), yang tidak terlihat pengguna. Penyerang dapat memakai domainnya sendiri di amplop dan lolos SPF, sambil menulis domain kampus pada From. DMARC memeriksa apakah keduanya selaras.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) menafsirkan SPF, DKIM, dan DMARC, (2) membaca header dari sumber tepercaya, (3) menilai kekuatan MFA, (4) menyusun rekomendasi akun tanpa mengambil alih keputusan.

> **Prasyarat:** [C3](../03-operasi-soc/c3-antrean-prioritas-dan-serah-terima.md).  Membaca sekitar 22 menit; praktik sekitar 80 menit. Keduanya perkiraan penulis.

## Tiga pemeriksaan, tiga pertanyaan

| Mekanisme | Pertanyaan | Domain yang diperiksa |
|---|---|---|
| **SPF** ([RFC 7208](https://www.rfc-editor.org/rfc/rfc7208)) | Bolehkah server ini mengirim untuk domain amplop? | MAIL FROM (terlihat di Return-Path) |
| **DKIM** | Apakah tanda tangan sah dan isi yang ditandatangani tidak berubah? | `d=` pada tanda tangan |
| **DMARC** ([RFC 9989](https://www.rfc-editor.org/info/rfc9989)) | Apakah SPF **atau** DKIM lolos **dan selaras** dengan From? | Domain pada From |

RFC 9989 terbit Mei 2026 dan bersama RFC 9990 dan 9991 menggantikan RFC 7489. Banyak artikel lama masih merujuk nomor lama.

```mermaid
flowchart TD
    M[Pesan masuk] --> S{SPF lolos dan selaras dengan From?}
    M --> K{DKIM lolos dan selaras dengan From?}
    S -- ya --> P[DMARC pass]
    K -- ya --> P
    S -- tidak --> X{Keduanya tidak?}
    K -- tidak --> X
    X -- ya --> F[DMARC fail: ikuti kebijakan domain]
```

Versi teks: DMARC lolos bila sedikitnya satu dari SPF atau DKIM lolos sekaligus selaras dengan domain From. Bila keduanya tidak, DMARC gagal.

> **Analogi:** kurir menunjukkan kartu dari perusahaan kurirnya (SPF), sedangkan surat memakai kop kampus (From). Kartu asli tidak membuktikan kopnya asli. DMARC membandingkan keduanya. Batas analoginya: domain yang mirip dapat memiliki kartu dan kop yang sama-sama "asli" untuk domain palsunya sendiri.

## Contoh dikerjakan

```text
Authentication-Results: mx.arunika.example;
 spf=pass smtp.mailfrom=promo.example;
 dkim=none;
 dmarc=fail header.from=arunika.example
```

1. `mx.arunika.example` adalah server kampus, jadi hasil ini boleh dipercaya. Header serupa dari nama lain dapat ditulis pengirim.
2. SPF lolos untuk **promo.example**.
3. Tidak ada DKIM.
4. From memakai arunika.example. Tidak selaras. DMARC gagal.
5. Fakta: pesan tidak terbukti berasal dari domain kampus. Dugaan: peniruan. Kemungkinan lain: layanan pengirim massal resmi yang belum dikonfigurasi. Tanyakan Unit TI apakah promo.example dipakai.

Pesan yang diteruskan milis sering gagal SPF tetapi tetap lolos DMARC lewat DKIM. Memblokir semua SPF fail akan membuang pesan sah.

## Identitas dan MFA

**MFA** (*multi-factor authentication*) meminta lebih dari satu jenis bukti. Kekuatannya berbeda:

| Cara | Menahan sandi bocor | Menahan halaman login tiruan |
|---|---|---|
| Kode SMS | Ya, dengan risiko pengalihan nomor | Tidak |
| Kode aplikasi (TOTP) | Ya | Tidak, kode dapat diketik di halaman tiruan |
| Passkey atau kunci keamanan (FIDO2) | Ya | Ya, terikat pada alamat situs |

[NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html) mensyaratkan verifier AAL2 menawarkan pilihan tahan phishing dan menyatakan OTP serta kode lewat SMS tidak termasuk. Dahulukan akun administrator. Siapkan juga prosedur pemulihan: reset MFA lewat telepon tanpa verifikasi akan membatalkan manfaat passkey.

## Tinjauan akun

| Temuan | Pertanyaan kepada pemilik |
|---|---|
| Pemilik sudah keluar, akun aktif | Data apa yang harus dipindahkan sebelum dinonaktifkan? |
| Akun layanan tanpa pemilik | Proses apa yang memakainya? Kapan terakhir? |
| Lama tidak login | Apakah ada pekerjaan tahunan? |
| Hak administrator tanpa nomor perubahan | Siapa yang menyetujui dan sampai kapan? |

**Hak minimum** (*least privilege*) berarti memberi hak yang diperlukan, untuk waktu yang diperlukan. Konsep otorisasi di aplikasi dibahas di [modul Authorization](../../api-security/06-authorization/01-model-otorisasi-rbac-abac.md).

Gabungan fakta lebih kuat daripada fakta tunggal. Akun layanan lama, tanpa pemilik, dan baru dimasukkan ke grup administrator layak dieskalasi sebelum akun lain.

## Membalas pelapor

Orang yang melapor sedang membantu Anda. Ucapkan terima kasih, beri langkah yang bisa dilakukan sekarang, dan jangan menyalahkan. Pelapor yang malu tidak akan melapor lagi.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| "DMARC pass berarti aman" | Domain mirip juga dapat lolos | Baca domain huruf demi huruf dan nilai isinya | Banyak penerima mendapat domain mirip |
| Membaca Authentication-Results mana pun | Pengirim dapat menulis header palsu | Pakai yang ditambahkan server sendiri | Server tidak menghapus header palsu |
| Menonaktifkan akun layanan yang tampak mati | Proses jarang dapat gagal | Cari pemilik dan jadwal, lalu nonaktifkan bertahap | Akun memiliki hak istimewa |

## Tugas terpandu dan mandiri

**Terpandu:** pada set contoh, tulis tiga domain dari `contoh-surat.eml`: From, MAIL FROM, dan `d=`. Jelaskan mana yang selaras. **Mandiri:**

- **[BT-C4 — Email palsu dan akun yang terlupakan](/blue-team/lab/bt-c4)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Pesan gagal SPF tetapi lolos DMARC. Bagaimana mungkin?
2. Mengapa TOTP tidak disebut tahan phishing?
3. Akun admin tanpa nomor perubahan ditemukan. Apa langkah pertama?

**Jelaskan kembali dalam 90 detik:** jelaskan kepada mahasiswa mengapa email yang "lolos pemeriksaan" masih bisa menipu.

<details><summary>Kunci dan alasannya

1. DKIM lolos dan selaras dengan From. Lazim pada pesan yang diteruskan.
2. Pengguna dapat mengetik kode itu di halaman tiruan, lalu kode diteruskan ke situs asli selama masih berlaku. Passkey terikat pada alamat situs sehingga tidak dapat dipakai di sana.
3. Konfirmasi lewat jalur lain kepada penyetuju dan pemilik direktori, sambil menyiapkan bukti. Penonaktifan diputuskan pemilik atau playbook yang sudah disetujui.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: domain mana yang diperiksa dan apa yang tidak dibuktikan.

</details>

## Ringkasan keputusan

- Tanyakan selalu: domain mana yang lolos?
- Dahulukan MFA tahan phishing untuk administrator.
- Rekomendasi akun ditujukan kepada pemilik, lengkap dengan bukti dan pertanyaan.

**Berikutnya:** [D1](../04-deteksi/d1-rekayasa-deteksi.md).

## Bacaan beranotasi

- [RFC 9989, DMARC](https://www.rfc-editor.org/info/rfc9989). Standar DMARC yang berlaku sejak 2026.
- [RFC 7208, SPF](https://www.rfc-editor.org/rfc/rfc7208). Arti pass, fail, softfail, dan none.
- [RFC 8601, Authentication-Results](https://www.rfc-editor.org/rfc/rfc8601). Header hasil pemeriksaan dan batas kepercayaannya.
- [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html). Persyaratan autentikasi dan definisi tahan phishing.

Semua tautan di atas diakses 24 Desember 2026.
