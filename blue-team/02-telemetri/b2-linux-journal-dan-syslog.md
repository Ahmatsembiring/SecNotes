---
description: "Journal systemd, syslog, tingkat keparahan, log layanan, rotasi, dan cara menangani periode tanpa data."
moduleId: B2
competency: "Merekonstruksi gangguan layanan Linux dan menyatakan periode tanpa data dengan jujur."
level: B
prerequisites: [B1]
readMinutes: 18
practiceMinutes: 60
tools: ["Tabel di browser","jq","journalctl"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "systemd 259 (WSL2 Ubuntu 26.04); jq 1.8.2; RFC 5424"
verified: 2026-12-24
evidence: "Timeline gangguan dengan periode kosong yang ditandai."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related: []
---

# B2 — Linux journal, syslog, dan rotasi

Portal beberapa kali gagal pukul 11.10. Setelah pukul 11.22 log tenang, lalu muncul lagi pukul 11.38. Administrator menulis, "Pulih sejak 11.22."

**Setuju atau tidak?** Sebutkan satu bukti yang akan membuat Anda berubah pikiran.

<details><summary>Bandingkan jawaban Anda

Belum dapat disetujui. Log yang tenang dapat berarti layanan sehat atau catatan tidak sampai. Bukti yang membantu berasal dari jalur lain, misalnya log load balancer yang menunjukkan respons 200 selama 11.22–11.38. Jarak antar catatan biasanya sekitar satu menit, jadi enam belas menit tanpa catatan justru mencurigakan.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) menjelaskan jalur log dari layanan ke berkas, (2) membaca field penting journal, (3) membedakan sepi, terlambat, dan hilang, (4) meminta sumber pengganti.

> **Prasyarat:** [B1](../02-telemetri/b1-windows-event-dan-sysmon.md).  Membaca sekitar 18 menit; praktik sekitar 60 menit. Keduanya perkiraan penulis.

## Jalur sebuah catatan

```mermaid
flowchart LR
    S[Layanan portal] --> J[systemd-journald]
    N[Kernel] --> J
    J --> D[(Journal lokal)]
    J --> R[rsyslog]
    R --> T[(Berkas teks)]
    R --> P[Server log pusat]
    T --> O[Rotasi: ganti nama, kompres, hapus]
```

Versi teks: layanan dan kernel menulis ke journald. Journal menyimpannya secara lokal. rsyslog dapat meneruskan ke berkas teks dan server pusat. Berkas teks diputar secara berkala. Data dapat hilang di setiap cabang tanpa memengaruhi cabang lain. Itulah kesempatan Anda mencari pengganti.

- **journald** menyimpan catatan terstruktur: setiap catatan memiliki banyak field, bukan hanya satu kalimat.
- **syslog** adalah format dan cara pengiriman log yang lebih tua dan sangat umum ([RFC 5424](https://www.rfc-editor.org/rfc/rfc5424)).
- **Rotasi** mengganti berkas log agar tidak memenuhi disk. Berkas lama diberi nama lain, dikompres, lalu dihapus menurut kebijakan.

| Field journal | Arti |
|---|---|
| `__REALTIME_TIMESTAMP` | Waktu diterima journald, **mikrodetik** sejak epoch UTC |
| `_SYSTEMD_UNIT` | Unit asal, diisi sistem |
| `SYSLOG_IDENTIFIER` | Nama menurut pengirim |
| `PRIORITY` | 0 darurat sampai 7 debug; 3 berarti error |
| `MESSAGE` | Isi pesan |

Field berawalan garis bawah diisi journald dan tidak dapat dipalsukan program pengirim. `SYSLOG_IDENTIFIER` dan `MESSAGE` berasal dari program itu sendiri. Bila keduanya bertentangan, percayai yang diisi sistem.

> **Analogi:** journal seperti buku besar di kantor cabang, syslog pusat seperti salinan yang dikirim ke kantor utama. Bila kurir mogok, buku cabang masih ada, sampai halamannya dibuang. Batas analoginya: buku kertas tidak terhapus sendiri, sedangkan rotasi berjalan otomatis setiap hari, termasuk ketika Anda sedang menyelidiki.

## Sepi, terlambat, atau hilang?

| Keadaan | Ciri | Cara membedakan |
|---|---|---|
| Sepi | Memang sedikit kejadian | Baseline jam yang sama; sumber lain juga sepi |
| Terlambat | Waktu kejadian lama, waktu masuk baru | Bandingkan dua waktu |
| Hilang | Jeda jauh melewati kebiasaan | Pesan pengirim log, nomor urut, sumber lain tetap ramai |

## Contoh dikerjakan: menemukan jeda

Waktu catatan (detik relatif, data latihan): 0, 58, 121, 184, 905, 960.

1. Selisih berurutan: 58, 63, 63, **721**, 55.
2. Selisih biasa sekitar satu menit. 721 detik adalah dua belas menit.
3. Catatan terakhir sebelum jeda berasal dari pengirim log: "pengiriman ditunda". Itu mendukung **hilang**, bukan sepi.
4. Kalimat laporan: "Tidak ada data antara detik 184 dan 905. Keadaan layanan pada periode itu tidak diketahui."

Pesan yang mendukung satu penjelasan belum menyingkirkan yang lain. Layanan bisa saja juga gagal di dalam jeda itu.

## Memilih periode dan layanan

```bash
journalctl -u ssh --since "2026-05-14 11:00" --until "2026-05-14 11:45" --utc -o short-iso
journalctl -p err -b
journalctl --list-boots
journalctl --disk-usage
```

`-u` memilih unit, `-p err` memilih error dan yang lebih parah, `-b` membatasi pada boot sekarang, `--utc` menampilkan UTC. `--since` tanpa zona ditafsirkan sebagai waktu lokal host. Penjelasan lengkap ada di [panduan journalctl, grep, dan jq](../07-panduan-alat/journalctl-grep-dan-jq.md).

Pesan seperti "No entries" dapat berarti tidak ada kejadian, rentang salah, atau Anda tidak memiliki hak membaca. Uji dengan rentang yang pasti berisi.

## Mengamankan log sebelum hilang

Begitu Anda tahu ada gangguan, minta administrator menyalin journal dan berkas rotasi untuk rentang terkait. Permintaan itu lebih mendesak daripada analisisnya, sebab rotasi tidak menunggu. Jangan meminta rotasi dimatikan tanpa batas; disk penuh akan menciptakan gangguan baru.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| "Tidak ada error, jadi sudah pulih" | Log mungkin tidak masuk | Hitung jeda dan cari sumber lain | Jeda terjadi pada layanan penting |
| Menggabungkan log teks dan journal tanpa zona | Berkas teks sering memakai waktu lokal | Tulis asumsi zona, uji dengan satu kejadian sama | Zona tidak dapat dipastikan |
| Meminta log setelah analisis selesai | Rotasi mungkin sudah menghapusnya | Minta penyimpanan di awal | Retensi lebih pendek daripada umur kasus |

## Tugas terpandu dan mandiri

**Terpandu:** di WSL2 atau Linux, jalankan `journalctl -n 20 -o json` lalu temukan lima field pada tabel di atas. Bila journal kosong, pakai data contoh lab. **Mandiri:**

- **[BT-B2 — Portal terputus dan log menghilang](/blue-team/lab/bt-b2)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Apa beda `_SYSTEMD_UNIT` dan `SYSLOG_IDENTIFIER`?
2. Administrator berkata log hilang karena rotasi. Apa pertanyaan berikutnya?
3. Bagaimana Anda menulis periode tanpa data dalam timeline?

**Jelaskan kembali dalam 90 detik:** jelaskan mengapa log yang tenang tidak membuktikan layanan pulih.

<details><summary>Kunci dan alasannya

1. Yang pertama diisi journald berdasarkan proses pengirim, yang kedua diisi program. Yang pertama lebih dapat dipercaya.
2. Apakah salinan sudah dikirim ke server pusat atau backup, berapa lama retensinya, dan apakah rotasi untuk rentang yang masih ada dapat ditunda.
3. Sebagai satu baris tersendiri dengan awal, akhir, penyebab yang diduga, dan sumber pengganti yang diminta.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: tiga keadaan yang mungkin dan bukti untuk membedakannya.

</details>

## Ringkasan keputusan

- Hitung jeda antar catatan, bukan hanya isi pesannya.
- Periode tanpa data ditulis sebagai tidak diketahui.
- Minta log diamankan sebelum rotasi menghapusnya.

**Berikutnya:** [B3](../02-telemetri/b3-jaringan-wireshark-dan-zeek.md).

## Bacaan beranotasi

- [systemd, journalctl(1)](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html). Opsi pemilihan waktu, unit, dan format.
- [systemd, journal fields](https://www.freedesktop.org/software/systemd/man/latest/systemd.journal-fields.html). Arti field dan perbedaan field tepercaya.
- [RFC 5424, The Syslog Protocol](https://www.rfc-editor.org/rfc/rfc5424). Standar format dan tingkat keparahan.
- [NIST SP 800-92](https://csrc.nist.gov/pubs/sp/800/92/final). Panduan pengelolaan log. Terbit 2006; prinsipnya masih dipakai, contoh teknologinya tua.

Semua tautan di atas diakses 24 Desember 2026.
