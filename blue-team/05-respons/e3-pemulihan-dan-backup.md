---
description: "Backup dan uji pemulihan, RPO, RTO, validasi pemilik, rekonsiliasi data, dan pemantauan setelah pemulihan."
moduleId: E3
competency: "Memulihkan salinan data ke tempat baru, membandingkan isinya, dan menilai hasil terhadap target."
level: E
prerequisites: [E2]
readMinutes: 18
practiceMinutes: 80
tools: ["Python 3","Tabel di browser"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "NIST SP 800-34 Rev. 1; Python 3.14"
verified: 2026-12-24
evidence: "Laporan perbandingan data serta RPO dan RTO aktual."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related: []
---

# E3 — Pemulihan, backup, RTO, dan RPO

Laporan backup malam: "BERHASIL" selama 90 hari berturut-turut. Hari ini basis data rusak dan pemulihan gagal.

**Apa yang sebenarnya dibuktikan kata "BERHASIL" itu?**

<details><summary>Bandingkan jawaban Anda

Bahwa sebuah pekerjaan selesai tanpa melaporkan galat. Belum terbukti berkasnya lengkap, dapat dibaca versi basis data sekarang, atau dapat dipulihkan dalam waktu yang dibutuhkan. Hanya uji pemulihan yang membuktikan itu.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) membedakan RPO dan RTO, (2) memulihkan tanpa menimpa, (3) membandingkan jumlah dan isi, (4) menetapkan kriteria pulih.

> **Prasyarat:** [E2](../05-respons/e2-forensik-dan-integritas-bukti.md).  Membaca sekitar 18 menit; praktik sekitar 80 menit. Keduanya perkiraan penulis.

## Dua target yang sering tertukar

- **RPO** (*Recovery Point Objective*): seberapa banyak data, dalam satuan waktu, yang boleh hilang. Melihat ke **belakang** dari saat gangguan.
- **RTO** (*Recovery Time Objective*): berapa lama layanan boleh terhenti. Melihat ke **depan**.

```mermaid
flowchart LR
    B[Backup terakhir 08.25] -->|RPO aktual 95 menit| G[Gangguan 10.00]
    G -->|menyala setelah 130 menit| M[Layanan menyala 12.10]
    M -->|validasi 75 menit| V[Tervalidasi 13.25]
```

Versi teks: data setelah 08.25 berisiko hilang, yaitu 95 menit. Layanan menyala pukul 12.10, tetapi baru dinyatakan benar pukul 13.25. RTO aktual dihitung sampai titik yang disepakati; tulis titik mana yang dipakai.

Target ditetapkan pemilik layanan berdasarkan dampak. [NIST SP 800-34 Rev. 1](https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final) menyebut analisis dampak bisnis sebagai dasarnya. Target yang tidak didukung jadwal backup hanya harapan: backup harian tidak mungkin menjamin RPO satu jam.

> **Analogi:** menyimpan tugas di laptop. RPO adalah berapa jam ketikan yang rela Anda ulang; RTO adalah kapan Anda harus bisa mengetik lagi. Batas analoginya: tugas Anda dipakai satu orang, sedangkan data layanan terus berubah oleh ribuan orang, sehingga memulihkan salinan lama dapat menimbulkan pertentangan data baru.

## Backup yang layak dipercaya

| Pertanyaan | Mengapa |
|---|---|
| Apakah ada salinan di tempat dan akun terpisah? | Kerusakan atau akun yang sama tidak menghapus keduanya |
| Apakah ada salinan yang tidak dapat diubah selama periode tertentu? | Menahan penghapusan sengaja |
| Kapan terakhir dipulihkan dan oleh siapa? | Bukti fungsi |
| Apakah kunci enkripsinya tersedia saat sistem utama mati? | Backup tanpa kunci tidak berguna |
| Siapa yang menerima pesan gagal? | Kegagalan yang diam sering ditemukan terlambat |

## Contoh dikerjakan: jumlah benar, isi salah

| ID | Sumber | Pulih |
|---|---|---|
| A | 18 SKS | 18 SKS |
| B | 21 SKS | **20 SKS** |
| C | 15 SKS | 15 SKS |
| D | 12 SKS | *(tidak ada)* |

1. Jumlah: 3 dari 4 tersedia, 75%.
2. Isi: dari 3 yang ada, 2 sama. B memuat versi lama.
3. D dibuat setelah backup; B diubah setelah backup.
4. Pemeriksaan jumlah saja menemukan D dan melewatkan B.
5. Keputusan: bekukan pengubahan B dan D, cari perubahan pada log transaksi, minta persetujuan Bagian Akademik sebelum mengoreksi.

## Urutan pemulihan yang aman

1. Pastikan penyebab sudah ditangani, agar data tidak rusak lagi.
2. Simpan keadaan rusak bila diperlukan sebagai bukti.
3. Pulihkan ke **tempat baru**.
4. Bandingkan jumlah, isi, dan hubungan antar data.
5. Minta pemilik memvalidasi alur nyata.
6. Buka bertahap, pantau, dan siapkan langkah mundur.
7. Rekonsiliasi data yang hilang dengan persetujuan tertulis.

## Kapan dinyatakan pulih?

Tuliskan kriterianya sebelum mulai: layanan menjawab, data dibandingkan, pemilik menyetujui, dan metrik stabil selama periode yang disepakati. Pantau lebih rapat pada hari-hari pertama. Bila penyebabnya insiden keamanan, periksa juga apakah backup diambil setelah penyusupan terjadi.

Kasus [GitLab 2017](../08-studi-kasus/gitlab-2017-basis-data.md) menunjukkan beberapa cara backup yang ternyata tidak berfungsi ketika dibutuhkan.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| Menimpa sistem lama saat memulihkan | Tidak ada jalan mundur dan bukti hilang | Pulihkan ke tempat baru | Sistem lama telanjur ditimpa |
| Menghitung baris saja | Isi versi lama tidak terlihat | Bandingkan nilai per ID | Data keuangan atau akademik berbeda |
| Mengumumkan pulih saat layanan menyala | Data belum divalidasi | Pisahkan "menyala" dan "tervalidasi" | Pengguna sudah mengubah data lama |

## Tugas terpandu dan mandiri

**Terpandu:** jalankan `pulihkan.py` dua kali pada set contoh dan pastikan hasil pertama tidak tertimpa. **Mandiri:**

- **[BT-E3 — Backup berhasil, data belum tentu kembali](/blue-team/lab/bt-e3)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Backup dibuat tiap 24 jam. RPO yang diminta 1 jam. Apa jawaban Anda?
2. Mengapa RTO perlu definisi titik akhir?
3. Kapan backup terbaru justru tidak dipakai?

**Jelaskan kembali dalam 90 detik:** jelaskan mengapa "backup berhasil" bukan akhir cerita.

<details><summary>Kunci dan alasannya

1. Jadwal itu tidak dapat memenuhinya. Tawarkan backup lebih sering atau pengiriman log transaksi beserta biayanya, atau minta persetujuan RPO yang lebih longgar.
2. Menyala dan tervalidasi dapat terpaut jam. Tanpa definisi, dua tim melaporkan angka berbeda untuk kejadian sama.
3. Ketika backup diambil setelah data rusak atau penyusupan dimulai.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: apa yang dibuktikan uji pemulihan.

</details>

## Ringkasan keputusan

- RPO melihat ke belakang, RTO ke depan.
- Bandingkan isi, bukan hanya jumlah.
- Pemilik layanan yang menyatakan data benar.

**Berikutnya:** [E4](../05-respons/e4-hardening-dan-patch.md).

## Bacaan beranotasi

- [NIST SP 800-34 Rev. 1](https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final). Perencanaan kontinjensi, analisis dampak, dan target pemulihan (2010, masih berlaku).
- [GitLab, Postmortem of database outage of January 31](https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/). Laporan organisasi yang mengalaminya.
- [Python, shutil](https://docs.python.org/3/library/shutil.html). Fungsi penyalinan yang dipakai di lab.

Semua tautan di atas diakses 24 Desember 2026.
