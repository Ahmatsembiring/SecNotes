---
description: "Severity, priority, confidence, SLA, eskalasi, antrean tiket, dan catatan pergantian shift."
moduleId: C3
competency: "Mengurutkan tiket dengan alasan, mengeskalasi dengan jelas, dan menyerahkan kasus tanpa kehilangan konteks."
level: C
prerequisites: [C2]
readMinutes: 17
practiceMinutes: 70
tools: ["Tabel di browser"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "Praktik operasional; FIRST TLP 2.0"
verified: 2026-12-24
evidence: "Urutan lima tiket dan catatan pergantian shift."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related: []
---

# C3 — Antrean, prioritas, dan serah terima

Lima tiket terbuka. Yang paling "kritis" berumur lima menit dengan bukti lemah. Yang "sedang" akan melewati batas tanggapan dalam tiga menit, dan jawabannya cukup satu kalimat.

**Mana yang Anda sentuh pertama kali?**

<details><summary>Bandingkan jawaban Anda

Kirim tanggapan satu kalimat untuk tiket yang hampir melewati batas, lalu segera kerjakan yang kritis. Prioritas mengatur perhatian utama, bukan melarang pekerjaan singkat. Pilihan lain sah selama Anda dapat menjelaskan akibat penundaannya.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) membedakan severity, priority, dan confidence, (2) mengurutkan tiket dengan alasan, (3) menulis eskalasi yang meminta keputusan, (4) menyusun serah terima.

> **Prasyarat:** [C2](../03-operasi-soc/c2-siem-baseline-dan-dashboard.md).  Membaca sekitar 17 menit; praktik sekitar 70 menit. Keduanya perkiraan penulis.

## Tiga kata yang tidak boleh tertukar

| Istilah | Menjawab | Ditentukan dari |
|---|---|---|
| **Severity** | Seberapa parah bila benar? | Dampak teknis dan data |
| **Confidence** | Seberapa yakin ini benar? | Jumlah dan kemandirian bukti |
| **Priority** | Dikerjakan kapan? | Severity, confidence, kekritisan aset, waktu, kapasitas |

Severity tinggi dengan confidence rendah berarti "periksa cepat", bukan "umumkan insiden". Severity rendah dengan confidence tinggi dapat menunggu.

> **Analogi:** triase di unit gawat darurat mendahulukan pasien yang keadaannya paling terancam, bukan yang datang pertama. Batas analoginya: gejala pasien terlihat langsung, sedangkan tiket keamanan sering memiliki gejala yang keliru atau bukti yang belum datang.

**SLA** (*Service Level Agreement*) adalah kesepakatan waktu, misalnya tanggapan pertama 60 menit. SLA adalah batas, bukan ukuran mutu. Tiket yang ditutup cepat tanpa bukti memenuhi SLA dan tetap gagal.

## Langkah triase

```mermaid
flowchart TD
    T[Tiket masuk] --> D{Duplikat atau bagian kasus lama?}
    D -- ya --> G[Gabungkan dengan alasan]
    D -- tidak --> P{Cocok dengan perubahan?}
    P -- isi, waktu, target cocok --> V[Verifikasi ke pemilik]
    P -- tidak --> B[Nilai bukti, dampak, aset]
    V --> B
    B --> E{Perlu keputusan pihak lain?}
    E -- ya --> K[Eskalasi]
    E -- tidak --> L[Selidiki atau tutup dengan alasan]
```

Versi teks: periksa duplikat, cocokkan dengan perubahan, nilai bukti serta dampak, lalu tentukan apakah pihak lain harus memutuskan.

**Kecocokan perubahan** memerlukan tiga hal: aset, waktu, dan isi. Perubahan yang ditolak atau dibatalkan tidak menjelaskan apa pun; bila kejadiannya tetap ada, pertanyaannya bertambah.

## Contoh dikerjakan

| Tiket | Severity | Confidence | Aset (1–5) | Sisa SLA |
|---|---|---|---|---|
| K-1: akun admin baru | 4 | sedang | 5 | 40 menit |
| K-2: situs berita lambat | 2 | tinggi | 2 | 5 menit |
| K-3: 503 pada API | 3 | tinggi | 5 | 55 menit |

1. Skor awal severity × aset: K-1 = 20, K-3 = 15, K-2 = 4.
2. Sesuaikan: K-2 hampir melewati SLA dan tanggapannya singkat. Kirim konfirmasi penerimaan (dua menit).
3. K-1: bukti sedang, dampak besar. Eskalasi ke pemilik direktori sekarang.
4. K-3: sambil menunggu jawaban K-1, kirim bukti ke pemilik API.
5. Tulis alasannya: "K-1 didahulukan karena hak administrator berdampak ke semua layanan; konfirmasi hanya dapat diberikan pemilik direktori."

Rumus skor membantu memulai. Bila rumus dan akal sehat berbeda, jelaskan perbedaannya; jangan diam-diam mengabaikan salah satunya.

## Eskalasi yang bisa dijawab

Eskalasi buruk: "Tolong cek, mencurigakan." Eskalasi baik memuat bukti, dampak, keputusan yang diminta, dan tenggat:

> Pukul 06.25 WIB a_ops2 menambahkan a_417 ke Domain Admins tanpa nomor perubahan (B-303). Bila tidak sah, akun itu dapat mengubah semua layanan. **Mohon konfirmasi: apakah penambahan ini Anda setujui?** Bila tidak ada jawaban sampai 07.20, kami meneruskan ke koordinator SOC. Kami belum mengubah apa pun.

Hubungi lewat jalur yang tidak bergantung pada akun yang dicurigai.

## Serah terima

Untuk setiap kasus terbuka tulis: **status, bukti yang sudah diperiksa, langkah berikut, pemilik, tenggat.** Uji catatan Anda: dapatkah orang lain melanjutkan tanpa menelepon? Contoh terisi tersedia di [kumpulan templat](/blue-team/templat).

Saat membagikan ke luar tim, beri tanda batas penyebaran. [TLP 2.0](https://www.first.org/tlp/) memakai RED, AMBER+STRICT, AMBER, GREEN, dan CLEAR.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| Mengerjakan tiket menurut urutan datang | Dampak besar menunggu | Nilai dampak, keyakinan, dan waktu | Antrean melebihi kapasitas shift |
| Menutup karena "ada perubahan" | Isinya mungkin tidak cocok | Cocokkan aset, waktu, isi, dan status | Perubahan ditolak tetapi kejadiannya ada |
| Serah terima "masih dipantau" | Tidak ada langkah berikut | Tulis langkah, pemilik, tenggat | Kasus berpindah shift lebih dari sekali tanpa kemajuan |

## Tugas terpandu dan mandiri

**Terpandu:** ambil contoh tiga tiket di atas, ubah confidence K-1 menjadi rendah, lalu tulis ulang urutannya. Apa yang berubah dan apa yang tidak? **Mandiri:**

- **[BT-C3 — Lima tiket dan satu analis](/blue-team/lab/bt-c3)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Bagaimana Anda memperlakukan severity 4 dengan confidence rendah?
2. Rekan menutup sepuluh tiket dalam lima menit. Apa yang Anda lihat?
3. Apa tanda eskalasi yang baik?

**Jelaskan kembali dalam 90 detik:** jelaskan mengapa tiket paling parah tidak selalu dikerjakan sampai selesai lebih dulu.

<details><summary>Kunci dan alasannya

1. Cari cepat satu bukti yang paling membedakan. Batasi waktunya, misalnya lima belas menit, lalu eskalasi bila dampaknya tidak memungkinkan menunggu.
2. Alasan penutupannya. Bisa saja benar karena satu penyebab sama. Tanpa alasan tertulis, sebagian perlu dibuka ulang berdasarkan risikonya.
3. Penerima dapat mengambil keputusan dari satu pesan: ada bukti, dampak, pertanyaan tunggal, dan tenggat.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: beda severity, confidence, dan priority.

</details>

## Ringkasan keputusan

- Tulis alasan setiap kali urutan berbeda dari skor.
- Eskalasi meminta satu keputusan dengan tenggat.
- Serah terima dinilai dari kemampuan orang lain melanjutkan.

**Berikutnya:** [C4](../03-operasi-soc/c4-email-identitas-dan-akses.md).

## Bacaan beranotasi

- [FIRST, Traffic Light Protocol 2.0](https://www.first.org/tlp/). Standar tanda batas penyebaran informasi.
- [FIRST CSIRT Services Framework 2.1](https://www.first.org/standards/frameworks/csirts/csirt_services_framework_v2.1). Layanan triase dan koordinasi.
- [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final). Rekomendasi prioritas dan komunikasi insiden.

Semua tautan di atas diakses 24 Desember 2026.
