---
description: "Arti event, log, alert, dan incident; baseline, zona waktu, duplikasi, dan field kosong; serta triase pertama pada kasus portal Kampus Arunika."
moduleId: A4
competency: "Menilai mutu sampel log, menghitung tanpa bias duplikat, dan menulis eskalasi yang membedakan fakta dari dugaan."
level: A
prerequisites: [A3]
readMinutes: 20
practiceMinutes: 45
tools: ["Tabel di browser","Python atau PowerShell"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "NIST SP 800-61 Rev. 3; NIST Glossary; RFC 3339"
verified: 2026-12-24
evidence: "Lembar triase BT-001 beserta catatan eskalasi maksimal 100 kata."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related:
  - api-security/11-logging-monitoring/01-logging-dan-monitoring-api.md
  - owasp-top10/A09-logging-monitoring.md
---

# A4 — Event, log, alert, dan incident

Pukul 09.05 tiket masuk: "Mahasiswa melaporkan portal tidak dapat dibuka pada 09.00 WIB. Apakah semua layanan terdampak?" Anda memegang delapan baris log. Dua di antaranya sama persis.

**Tulis jawaban satu kalimat untuk pelapor** sebelum menghitung apa pun. Simpan kalimat itu; kita akan memeriksanya di akhir.

<details><summary>Bandingkan jawaban Anda

Jawaban yang aman pada tahap ini: "Kami menerima laporannya dan sedang memeriksa portal serta layanan lain; kabar berikutnya pukul 09.20." Kalimat seperti "portal diserang" atau "semua layanan mati" belum memiliki dasar.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) membedakan event, log, alert, dan incident, (2) mengubah UTC ke WIB, (3) menangani duplikat dan field kosong, (4) menulis eskalasi yang jujur tentang batas data.

> **Prasyarat:** [A3](../01-fondasi/a3-windows-dan-linux.md).  Membaca sekitar 20 menit; praktik sekitar 45 menit. Keduanya perkiraan penulis.

## Empat kata yang sering tertukar

| Istilah | Arti | Contoh Kampus Arunika |
|---|---|---|
| **Event** | Kejadian yang dapat diamati pada sistem atau jaringan | Portal menjawab 503 pada R02 |
| **Log** | Catatan tentang event | Baris E02 di `events.csv` |
| **Alert** | Pemberitahuan bahwa suatu kondisi terpenuhi | "503 portal melewati 10% dalam 5 menit" |
| **Incident** | Kejadian yang membahayakan keamanan informasi atau sistem dan perlu ditangani | Data nilai terbaca pihak tidak berhak |

[Glosarium NIST](https://csrc.nist.gov/glossary/term/event) mendefinisikan event sebagai kejadian apa pun yang dapat diamati. Sebagian besar event bersifat biasa. Alert adalah hasil sebuah aturan, sehingga dapat salah. Incident adalah keputusan manusia berdasarkan bukti dan kriteria organisasi.

Gangguan layanan juga perlu ditangani, tetapi belum tentu insiden **keamanan**. Penyebabnya bisa kapasitas, perubahan, atau perangkat rusak. Tulis "gangguan layanan, penyebab belum diketahui" sampai ada bukti.

> **Analogi:** event adalah hujan turun, log adalah catatan petugas cuaca, alert adalah sirene ketika air melewati garis, dan incident adalah keputusan bahwa banjir harus ditangani. Batas analoginya: hujan tetap terjadi walaupun tidak dicatat. Begitu pula event; ketiadaan log bukan bukti tidak terjadi apa-apa.

## Dari kejadian ke keputusan

```mermaid
flowchart LR
    E[Event di portal] --> L[Baris log]
    L --> K[Pengiriman ke kolektor]
    K --> N[Normalisasi dan deduplikasi]
    N --> R[Aturan]
    R --> A[Alert]
    A --> T[Triase manusia]
    T --> I{Kriteria insiden?}
    I -- ya --> C[Koordinasi insiden]
    I -- tidak --> G[Gangguan, perubahan, atau tutup]
```

Versi teks: kejadian dicatat, dikirim, dinormalkan, diperiksa aturan, menjadi alert, lalu dinilai manusia. Kesalahan dapat masuk di setiap panah: log tidak ditulis, terkirim dua kali, terlambat, atau salah diurai.

## Empat pemeriksaan mutu sebelum menghitung

1. **Zona waktu.** `2026-05-12T02:00:03Z` memakai `Z`, artinya UTC. WIB = UTC + 7, jadi 09.00.03. Format ini mengikuti [RFC 3339](https://www.rfc-editor.org/rfc/rfc3339).
2. **Duplikat.** Baris dengan `event_id` sama adalah satu kejadian yang dikirim dua kali. Pengiriman ulang lazim terjadi ketika kolektor tidak menerima konfirmasi.
3. **Field kosong.** Kosong berarti tidak tercatat. Kosong bukan nol, bukan gagal, dan bukan berhasil.
4. **Cakupan.** Berapa lama, layanan mana, dan siapa yang tidak terwakili?

## Contoh dikerjakan: mengapa urutan langkah mengubah hasil

Data kecil ini berbeda dari lab:

| event_id | layanan | status |
|---|---|---|
| X1 | email | 200 |
| X2 | email | 503 |
| X2 | email | 503 |
| X3 | email | 200 |

- **Tanpa deduplikasi:** 2 dari 4 baris berstatus 503 = 50%.
- **Setelah deduplikasi:** X2 dihitung sekali, 1 dari 3 kejadian = 33,3%.

Pengiriman ganda menaikkan proporsi gangguan dari sepertiga menjadi separuh. Kalimat yang benar: "Satu dari tiga kejadian email **pada sampel ini** berstatus 503." Kalimat yang salah: "Email mengalami gangguan 33%." Sampel ini tidak mewakili seluruh email.

Keputusan: minta sampel lebih besar dan metrik kesehatan. Keyakinan rendah, karena hanya tiga kejadian.

## Baseline

**Baseline** adalah gambaran keadaan biasa untuk dibandingkan: jam yang sama, hari yang sejenis, kelompok yang sama. Satu 503 per seribu permintaan mungkin biasa; dua dari empat tidak. Tanpa baseline, katakan "belum ada pembanding".

## Menulis eskalasi

Pesan yang baik memuat lima hal: yang terlihat, waktu beserta zona, dampak yang diketahui, yang belum diketahui, dan permintaan yang jelas.

> Portal menjawab 503 pada dua dari empat kejadian unik antara 08.59.50 dan 09.02.00 WIB (E02, E04). Respons 200 terlihat lagi pada 09.02.00 (E06). Penyebab, jumlah pengguna, dan keadaan API belum dapat dipastikan. Mohon metrik kesehatan portal 08.45–09.15 WIB dan daftar perubahan pagi ini. Belum ada bukti insiden keamanan. Pembaruan berikut 09.20.

Contoh ini memakai data BT-001. Tulis versi Anda sendiri lebih dulu, lalu bandingkan.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| Menghitung persentase dari baris mentah | Duplikat ikut terhitung | Deduplikasi menurut `event_id`, lalu hitung | Duplikat sangat banyak: jalur log mungkin rusak |
| Mengisi status kosong dengan 200 | Mengubah ketidaktahuan menjadi fakta | Laporkan jumlah kosong terpisah | Field kosong mendadak meningkat |
| Menyatakan pulih karena satu respons 200 | Satu sampel tidak membuktikan pemulihan | Minta metrik pada rentang lebih panjang | 503 muncul lagi |

## Tugas terpandu dan mandiri

**Terpandu dan mandiri dalam satu paket.** BT-001 adalah lab pertama dan tidak memerlukan instalasi. Kerjakan dengan tabel di browser, lalu ulangi dengan Python atau PowerShell memakai CSV yang Anda unduh. Setelah selesai, buka kembali kalimat yang Anda tulis di awal modul. Apa yang Anda ubah?

- **[BT-001 — Portal tidak dapat dibuka pukul 09.00](/blue-team/lab/bt-001)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Aturan berbunyi. Apakah sudah terjadi insiden?
2. Mengapa deduplikasi dilakukan sebelum menghitung proporsi?
3. Data menunjukkan API menjawab 200 tiga kali dan satu status kosong. Apakah API sehat?

**Jelaskan kembali dalam 90 detik:** jelaskan perbedaan event, log, alert, dan incident memakai contoh dari hidup sehari-hari yang bukan hujan.

<details><summary>Kunci dan alasannya

1. Belum tentu. Alert menyatakan sebuah kondisi terpenuhi. Insiden dinyatakan setelah bukti dan dampaknya dinilai menurut kriteria organisasi.
2. Karena satu kejadian yang terkirim dua kali akan mendapat bobot ganda, baik pada pembilang maupun penyebut.
3. Tidak dapat dipastikan. Tiga keberhasilan pada sampel kecil dan satu status tidak diketahui. Katakan "tidak terlihat kegagalan API pada sampel ini; satu status tidak tercatat".

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: mengapa alert bisa salah dan siapa yang memutuskan sebuah insiden.

</details>

## Ringkasan keputusan

- Periksa zona waktu, duplikat, field kosong, dan cakupan sebelum menghitung.
- Persentase selalu disertai penyebut dan batas sampelnya.
- Gangguan layanan belum tentu insiden keamanan. Tulis penyebab sebagai belum diketahui sampai terbukti.

**Berikutnya:** [B1](../02-telemetri/b1-windows-event-dan-sysmon.md).

## Bacaan beranotasi

- [NIST CSRC Glossary, event](https://csrc.nist.gov/glossary/term/event). Definisi resmi yang dipakai di modul ini.
- [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final). Kerangka respons insiden dan hubungannya dengan manajemen risiko.
- [RFC 3339](https://www.rfc-editor.org/rfc/rfc3339). Format waktu internet; menjelaskan arti Z dan offset.
- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html). Atribut kapan, di mana, siapa, dan apa pada sebuah event.

Semua tautan di atas diakses 24 Desember 2026.
