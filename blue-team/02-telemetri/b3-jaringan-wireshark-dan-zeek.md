---
description: "Paket, aliran, dan metadata; membaca koneksi bergaya Zeek, DNS, dan TLS; serta mengaitkannya dengan log aplikasi."
moduleId: B3
competency: "Menghubungkan metadata koneksi dengan log aplikasi dan menjelaskan ketidakcocokannya."
level: B
prerequisites: [B2]
readMinutes: 20
practiceMinutes: 75
tools: ["Tabel di browser","Wireshark (opsional)"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "Wireshark/TShark 4.6.9; Zeek 9.0.2 (dokumentasi)"
verified: 2026-12-24
evidence: "Tabel korelasi uid ↔ request_id beserta penjelasan yang tidak berpasangan."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related:
  - api-security/01-fundamentals/02-dari-domain-ke-koneksi-aman.md
---

# B3 — Jaringan: Wireshark, Zeek, DNS, dan metadata TLS

Tim jaringan memiliki enam koneksi ke portal. Tim aplikasi memiliki enam permintaan. "Cocok," kata keduanya. Setelah diperiksa, hanya lima yang berpasangan.

**Bagaimana satu permintaan bisa ada di aplikasi, tetapi tidak di jaringan?** Dan sebaliknya?

<details><summary>Bandingkan jawaban Anda

Permintaan dari luar kampus dapat mencapai portal tanpa melewati sensor internal, jadi hanya aplikasi yang mencatatnya. Sebaliknya, koneksi yang handshake-nya tidak selesai terlihat di jaringan tetapi tidak pernah menjadi permintaan HTTP. Jumlah yang sama kebetulan menutupi dua ketidakcocokan.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) membedakan rekaman paket dari log koneksi, (2) membaca status koneksi dan jumlah byte, (3) mencocokkan koneksi dengan log aplikasi, (4) menjelaskan pengaruh letak sensor.

> **Prasyarat:** [B2](../02-telemetri/b2-linux-journal-dan-syslog.md).  Membaca sekitar 20 menit; praktik sekitar 75 menit. Keduanya perkiraan penulis.

## Dua cara menyimpan bukti jaringan

| | Rekaman paket (PCAP) | Log koneksi (misalnya Zeek) |
|---|---|---|
| Isi | Setiap paket, termasuk muatannya | Satu baris ringkasan per koneksi |
| Ukuran | Besar | Kecil |
| Privasi | Tinggi risikonya | Lebih rendah, tetap mengungkap kebiasaan |
| Cocok untuk | Memeriksa detail satu masalah | Mencari pola berhari-hari |

[Wireshark](https://www.wireshark.org/docs/wsug_html_chunked/) membuka dan mengurai rekaman paket. [Zeek](https://docs.zeek.org/en/current/) mengamati lalu lintas dan menulis log terstruktur per protokol: `conn.log`, `dns.log`, `ssl.log`. Lab ini memakai PCAP yang dibentuk program dan log *bergaya* Zeek dari model yang sama.

> **Analogi:** PCAP seperti rekaman video lengkap, log koneksi seperti daftar panggilan telepon: siapa, kapan, berapa lama. Batas analoginya: daftar panggilan dibuat operator pusat yang melihat semuanya, sedangkan sensor jaringan hanya melihat jalur tempat ia dipasang.

## Membaca satu baris koneksi

| Field | Contoh | Bacaan |
|---|---|---|
| `ts` | 1778812205.02 | Detik epoch UTC → 15 Mei 2026 09.30.05 WIB |
| `uid` | C11Arnk01 | ID untuk menghubungkan log Zeek satu sama lain |
| `id.orig_h`, `id.orig_p` | 10.20.14.31, 51001 | Pihak yang memulai |
| `id.resp_h`, `id.resp_p` | 203.0.113.20, 443 | Tujuan |
| `orig_bytes`, `resp_bytes` | 517, 2662 | Muatan tiap arah, tanpa header |
| `conn_state` | SF | Cara koneksi berlangsung |

Status yang sering muncul ([rujukan Zeek](https://docs.zeek.org/en/current/reference/logs/conn.html)): **SF** selesai normal, **S0** percobaan tanpa balasan, **REJ** ditolak, **RSTR** tujuan memutus dengan RST setelah terbentuk.

S0 berarti "tidak terlihat balasan". Server mungkin mati, firewall membuang paket, atau balasannya lewat jalur lain yang tidak diawasi sensor.

## Letak sensor menentukan kebenaran yang terlihat

```mermaid
flowchart LR
    I[Mahasiswa di luar] --> LB[Portal]
    K[Klien kampus] --> X((Sensor))
    X --> LB
    LB --> A[Log aplikasi]
```

Versi teks: klien kampus melewati sensor sebelum mencapai portal; mahasiswa di luar tidak. Log aplikasi melihat keduanya, tetapi hanya setelah permintaan benar-benar diterima.

## Contoh dikerjakan: mencocokkan

Koneksi latihan: mulai 02:10:00 UTC, port asal 40022, SF. Log aplikasi: `09:10:00+07:00`, IP sama, `client_port` 40022, `/jadwal`, 200.

1. Samakan zona: 09.10.00 WIB = 02:10:00 UTC. Cocok.
2. Samakan kunci: IP dan port asal cocok.
3. Periksa kemungkinan kebetulan: port dapat dipakai ulang, tetapi waktunya sama.
4. Gabungkan: jaringan memberi lama dan ukuran, aplikasi memberi path dan status.
5. Bila ada proxy, IP di aplikasi adalah milik proxy. Anda memerlukan log proxy atau ID permintaan.

## DNS dan TLS sebagai petunjuk

- **NXDOMAIN** berarti nama tidak ada. Satu kejadian biasanya salah ketik. Ratusan nama acak dari satu host layak ditanyakan.
- **Nama server (SNI)** menunjukkan situs yang dituju, bukan halaman.
- **Sertifikat baru** dapat berasal dari perpanjangan rutin. Cocokkan dengan kalender perubahan.
- **Pola berkala** dapat berasal dari pemantau, pembaruan, atau printer. Tanyakan proses pembuatnya kepada sensor endpoint.

## Privasi

Rekaman paket dapat memuat kata sandi pada protokol tanpa enkripsi dan kebiasaan orang. Rekam hanya jaringan milik sendiri atau dengan izin tertulis, batasi waktu dan alamatnya, dan hapus menurut jadwal. Lab ini sengaja tidak meminta Anda menangkap lalu lintas apa pun.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| Membandingkan jumlah, bukan pasangan | Dua kesalahan dapat saling menutupi | Cocokkan kunci dan waktu satu per satu | Banyak koneksi tanpa pasangan |
| "S0 berarti server mati" | Banyak penyebab lain | Minta log firewall dan sudut pandang server | S0 dari banyak klien ke satu layanan |
| Mengaku mengetahui isi TLS | Isinya terenkripsi | Sebutkan metadata yang tersedia | Isi memang diperlukan: minta log aplikasi lewat pemiliknya |

## Tugas terpandu dan mandiri

**Terpandu:** buka `rekaman.pcap` set contoh dengan [panduan Wireshark dan Zeek](../07-panduan-alat/wireshark-dan-zeek.md). Tanpa instalasi, pakai `conn.jsonl` di browser. **Mandiri:**

- **[BT-B3 — Mencocokkan koneksi dengan log aplikasi](/blue-team/lab/bt-b3)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Kapan Anda memilih log koneksi, bukan PCAP?
2. Mengapa byte di Conversations Wireshark lebih besar daripada `resp_bytes`?
3. Aplikasi mencatat permintaan yang tidak terlihat sensor. Apa kesimpulan pertama Anda?

**Jelaskan kembali dalam 90 detik:** jelaskan mengapa dua tim dengan data berbeda bisa sama-sama benar.

<details><summary>Kunci dan alasannya

1. Untuk mencari pola pada rentang panjang atau banyak host, dan ketika isi paket tidak diperlukan. PCAP dipakai untuk pertanyaan sempit yang membutuhkan rincian protokol.
2. Wireshark menghitung seluruh frame termasuk header. `resp_bytes` hanya muatan.
3. Periksa jalurnya. Permintaan mungkin tidak melewati sensor, sensor kehilangan paket, atau jamnya berbeda. Belum ada alasan menyebutnya penyusupan.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: letak sensor, kapan aplikasi mulai mencatat, dan kunci untuk mencocokkan.

</details>

## Ringkasan keputusan

- Cocokkan pasangan dengan kunci dan waktu.
- Tuliskan letak sensor pada setiap kesimpulan jaringan.
- Metadata TLS menunjukkan hubungan, bukan isi.

**Berikutnya:** [B4](../02-telemetri/b4-observabilitas-web-api-android.md).

## Bacaan beranotasi

- [Wireshark User's Guide](https://www.wireshark.org/docs/wsug_html_chunked/). Panduan resmi antarmuka dan display filter.
- [Zeek, conn.log](https://docs.zeek.org/en/current/reference/logs/conn.html). Arti field dan status koneksi.
- [Zeek, dns.log](https://docs.zeek.org/en/current/reference/logs/dns.html). Field pertanyaan dan jawaban DNS.
- [Wireshark, Time stamps](https://www.wireshark.org/docs/wsug_html_chunked/ChAdvTimestamps.html). Cara Wireshark menyimpan dan menampilkan waktu.

Semua tautan di atas diakses 24 Desember 2026.
