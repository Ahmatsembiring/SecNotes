---
description: "Jalur pengumpulan log, parsing, normalisasi, waktu ingest, retensi, metrik mutu data, dan penanganan baris yang ditolak."
moduleId: C1
competency: "Menilai kelengkapan, ketepatan waktu, dan keabsahan log sebelum dipakai untuk mendeteksi."
level: C
prerequisites: [B4]
readMinutes: 18
practiceMinutes: 75
tools: ["Tabel di browser","Python 3"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "Python 3.14; RFC 3339; NIST SP 800-92"
verified: 2026-12-24
evidence: "Kamus data, metrik kelengkapan, dan daftar baris yang ditolak beserta alasannya."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related:
  - api-security/11-logging-monitoring/01-logging-dan-monitoring-api.md
---

# C1 — Pengumpulan log, parser, dan mutu data

Tim aplikasi memperbarui format log pada Jumat malam. Senin pagi dashboard menampilkan login gagal turun 60%. Manajer senang.

**Apa satu pertanyaan yang Anda ajukan sebelum ikut senang?**

<details><summary>Bandingkan jawaban Anda

"Berapa baris yang ditolak parser sejak Jumat malam?" Penurunan yang bertepatan dengan perubahan format lebih mungkin berasal dari data yang hilang daripada dari keamanan yang membaik. Jumlah baris mentah, diterima, dan ditolak akan menjawabnya.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) menjelaskan parsing dan normalisasi, (2) menghitung kelengkapan dan keterlambatan, (3) menangani baris rusak tanpa menyembunyikannya, (4) menulis kamus data.

> **Prasyarat:** [B4](../02-telemetri/b4-observabilitas-web-api-android.md).  Membaca sekitar 18 menit; praktik sekitar 75 menit. Keduanya perkiraan penulis.

## Dari teks menjadi data

```mermaid
flowchart LR
    A[Aplikasi menulis] --> K[Kolektor: beri waktu terima]
    K --> P{Parser}
    P -- sah --> N[Normalisasi: nama field, UTC, tipe]
    P -- tidak sah --> T[(Penampungan baris ditolak)]
    N --> S[(Penyimpanan)]
    S --> D[Deteksi dan dashboard]
    T --> M[Metrik penolakan]
```

Versi teks: kolektor menambahkan waktu terima. Parser memecah teks menjadi field dan memeriksa keabsahannya. Baris sah dinormalkan lalu disimpan; baris tidak sah masuk penampungan dan dihitung.

- **Parsing** mengubah teks menjadi field bernama.
- **Normalisasi** menyamakan nama, tipe, dan satuan antar sumber. `src_ip`, `client`, dan `remote_addr` menjadi satu nama.
- **Pengayaan** menambahkan konteks, misalnya pemilik aset.

> **Analogi:** petugas penerimaan paket memeriksa label, menulis jam datang, lalu menaruh paket di rak yang benar. Paket tanpa label masuk rak khusus, bukan tempat sampah. Batas analoginya: paket aneh terlihat mencolok, sedangkan baris log yang ditolak lenyap tanpa suara kecuali Anda sengaja menghitungnya.

## Dua waktu, dua kegunaan

| Waktu | Arti | Dipakai untuk |
|---|---|---|
| **Waktu kejadian** (*event time*) | Kapan terjadi menurut sumber | Timeline, urutan sebab-akibat |
| **Waktu ingest** | Kapan diterima | Kesehatan jalur log, keterlambatan |

Keterlambatan = waktu ingest − waktu kejadian. Nilai negatif berarti kejadian "terjadi setelah diterima". Itu tanda jam pengirim salah. Aturan yang mencari kejadian lima menit terakhir berdasarkan waktu kejadian akan melewatkan log yang terlambat lima belas menit.

## Lima ukuran mutu

| Ukuran | Rumus atau pertanyaan | Contoh batas (asumsi) |
|---|---|---|
| Kelengkapan baris | diterima ÷ diterima parser mentah | ≥ 99% |
| Kelengkapan field | baris dengan field terisi ÷ semua baris | Tergantung field |
| Ketepatan waktu | median dan persentil 95 keterlambatan | P95 ≤ 60 detik |
| Keunikan | ID unik ÷ semua baris | Mendekati 100% |
| Keabsahan | nilai sesuai tipe dan daftar | 100% setelah parser |

Batas di atas contoh latihan. Tetapkan bersama pemilik sumber.

## Contoh dikerjakan: membaca satu baris

Baris mentah:

```text
2026-05-19T01:02:27Z | 2026-05-19T08:02:23+07:00 api user=u_117 action=lihat_nilai status=200
```

1. Sebelum `|`: waktu terima, UTC.
2. Setelahnya: waktu kejadian +07:00 → 01:02:23 UTC. Keterlambatan empat detik.
3. Sumber `api`, dikenal.
4. `status=200` dapat menjadi angka.
5. Hasil normalisasi: `event_time_utc=2026-05-19T01:02:23Z, source=api, user_ref=u_117, status=200`.

Bila status tertulis `OK`, jangan mengubahnya menjadi 200 berdasarkan perkiraan. Tolak, catat alasannya, dan tanyakan arti nilainya. Setelah pemilik aplikasi memastikan, buat pemetaan tertulis lalu proses ulang baris yang ditampung.

## Kamus data

Untuk setiap field tulis: nama, arti, tipe, satuan atau zona, sumber, boleh kosong atau tidak, contoh, dan klasifikasi privasi. Kamus menjadi kontrak: perubahan format tanpa pemberitahuan adalah pelanggaran kontrak yang dapat dideteksi oleh metrik penolakan.

## Retensi

Simpan cukup lama untuk menjawab pertanyaan penyelidikan, tidak lebih lama daripada tujuan dan aturan yang berlaku. [UU Nomor 27 Tahun 2022](https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022) mengatur pelindungan data pribadi di Indonesia; penerapannya pada log perlu ditafsirkan bersama bagian hukum. Pisahkan log panas yang cepat dicari dari arsip yang lebih murah, dan tulis siapa yang boleh membukanya.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| Membuang baris rusak tanpa hitungan | Dashboard tampak sehat saat parser rusak | Simpan, hitung, dan beri alert | Penolakan naik mendadak |
| Mengganti waktu yang aneh dengan waktu ingest | Bukti asli hilang | Simpan keduanya dan beri tanda | Jam banyak host meleset |
| Hanya melaporkan rata-rata keterlambatan | Beberapa nilai besar tersembunyi | Median, P95, dan daftar terlambat | Aturan deteksi melewatkan jendela |

## Tugas terpandu dan mandiri

**Terpandu:** baca `parser.py` set contoh. Temukan baris kode yang membuat `status=OK` ditolak. **Mandiri:**

- **[BT-C1 — Parser yang jujur tentang baris rusak](/blue-team/lab/bt-c1)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Volume login gagal turun tajam setelah rilis. Apa yang Anda periksa berurutan?
2. Mengapa waktu ingest tidak boleh menggantikan waktu kejadian?
3. Kapan sebuah field boleh kosong?

**Jelaskan kembali dalam 90 detik:** jelaskan mengapa angka yang membaik di dashboard bisa menjadi kabar buruk.

<details><summary>Kunci dan alasannya

1. Jumlah baris mentah, jumlah ditolak dan alasannya, field yang kosong, keterlambatan, baru kemudian perilaku pengguna.
2. Karena menggambarkan jalur pengiriman, bukan kejadian. Urutan peristiwa akan mengikuti kecepatan jaringan.
3. Ketika kamus data menyatakannya dan alasannya masuk akal, misalnya tidak ada pengguna sebelum login.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: di mana data dapat hilang dan metrik apa yang memperlihatkannya.

</details>

## Ringkasan keputusan

- Baris masuk = diterima + ditolak. Selalu periksa persamaan ini.
- Simpan waktu kejadian dan waktu ingest.
- Jangan mengubah nilai yang tidak dipahami; tanyakan kepada pemilik sumber.

**Berikutnya:** [C2](../03-operasi-soc/c2-siem-baseline-dan-dashboard.md).

## Bacaan beranotasi

- [NIST SP 800-92](https://csrc.nist.gov/pubs/sp/800/92/final). Dasar pengelolaan log organisasi (2006). Rancangan revisinya tersedia, tetapi belum final saat diakses.
- [RFC 3339](https://www.rfc-editor.org/rfc/rfc3339). Format waktu yang disarankan untuk kontrak log.
- [Python, datetime](https://docs.python.org/3/library/datetime.html). Perilaku `fromisoformat` dan waktu dengan zona.
- [OWASP Logging Vocabulary](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html). Contoh kosakata event yang konsisten.

Semua tautan di atas diakses 24 Desember 2026.
