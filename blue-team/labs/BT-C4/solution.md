# BT-C4 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | message_id mana yang gagal DMARC? | M102, M106 | M203, M204 |
| t2 | message_id mana yang SPF-nya pass tetapi DMARC-nya fail? | M102 | M204 |
| t3 | Akun admin aktif mana yang belum memakai MFA tahan phishing? | a_102, a_106 | a_201 |
| t4 | Akun mana yang masih aktif padahal pemiliknya sudah keluar? | a_105 | a_202, a_207 |
| t5 | Akun aktif mana yang tidak login lebih dari 90 hari sebelum audit? | a_104, a_105 | a_203, a_205, a_207 |
| t6 | audit_id mana yang tidak mencantumkan nomor perubahan? | AU102, AU103 | AU202 |

## Email, set utama

Gagal DMARC: M102, M106. Di antaranya M102 lolos SPF karena domain amplopnya kirim-massal.example, bukan domain kampus.

M105 lolos semua pemeriksaan, padahal domainnya **arunika-portal.example**, bukan arunika.example. Pendaftar domain mirip dapat memasang SPF, DKIM, dan DMARC dengan benar. Lolos autentikasi menjawab "domain ini memang pengirimnya", bukan "domain ini milik kampus".

M103 kebalikannya: SPF gagal karena lewat milis, DKIM sah dan selaras. Memblokir setiap SPF fail akan membuang pesan sah.

M106 gagal DMARC dan berasal dari vendor. Mungkin salah konfigurasi vendor. Hubungi vendor lewat kontak yang sudah tersimpan, bukan lewat balasan pesan.

## Akun, set utama

| Temuan | Akun | Permintaan kepada pemilik |
|---|---|---|
| Admin tanpa MFA tahan phishing | a_102, a_106 | Jadwalkan pindah ke passkey; siapkan prosedur pemulihan |
| Pemilik sudah keluar | a_105 | Konfirmasi ke kepegawaian, lalu nonaktifkan dan pindahkan data |
| Tidak login lebih dari 90 hari | a_104, a_105 | Cari pemilik; akun layanan dapat dipakai proses yang jarang berjalan |

a_104 adalah akun layanan tanpa pemilik yang diketahui, lama tidak login, dan **baru ditambahkan ke Domain Admins** (AU103) tanpa nomor perubahan. Gabungan tiga fakta itu lebih penting daripada masing-masing. Eskalasikan lebih dulu. AU102 (reset MFA tanpa nomor perubahan) menyusul, karena reset MFA dapat membuka jalan masuk bila permintaannya palsu.

NIST SP 800-63B-4 tidak menggolongkan kata sandi, OTP, dan kode lewat SMS sebagai autentikator tahan phishing. TOTP tetap jauh lebih baik daripada tanpa MFA.

## Contoh balasan

> Terima kasih sudah melapor. Pesan itu tidak berasal dari sistem email kampus. Mohon jangan membalas atau membuka tautannya. Bila sudah terlanjur mengisi kata sandi, ubah lewat portal resmi yang Anda ketik sendiri, lalu beri tahu kami. Melapor cepat sangat membantu; Anda tidak melakukan kesalahan.

## Set varian

M202 memiliki DKIM fail tetapi DMARC pass karena SPF lolos dan selaras. M204 lolos SPF dan DKIM, namun untuk domain penyedia survei sehingga DMARC fail. Kemungkinan layanan sah yang belum dikonfigurasi.

## Jawaban lain yang tetap sah

Batas 90 hari adalah kebijakan latihan. Batas lain sah bila Anda menyebut dasarnya dan memperlakukan akun layanan secara terpisah.
