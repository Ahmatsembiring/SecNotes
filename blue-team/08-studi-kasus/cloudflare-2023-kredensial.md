---
description: "Kasus publik: insiden keamanan Cloudflare November 2023 akibat kredensial yang tidak diganti, respons 35 menit setelah alert, dan pembatasan dampak."
verified: 2026-12-24
related:
  - owasp-top10/A07-auth-failures.md
---

# Cloudflare 2023: empat kredensial yang tersisa

> **Kasus publik bersumber:** Fakta berasal dari [laporan Cloudflare, 1 Februari 2024](https://blog.cloudflare.com/thanksgiving-2023-security-incident/). Rincian teknik penyerang sengaja diringkas. Bagian analisis adalah pendapat penyusun.

## Situasi

Pada Oktober 2023, gangguan keamanan di Okta membuat sejumlah kredensial Cloudflare terbuka. Cloudflare bermaksud mengganti semuanya. Satu token layanan dan tiga akun layanan, dari ribuan, tidak diganti karena keliru dianggap **tidak terpakai**.

## Keputusan Anda

Anda memimpin penggantian 3.000 kredensial. Pada akhir pekan, 2.996 selesai. Empat sisanya berstatus "tidak dipakai".

**Apa yang Anda minta sebelum menutup pekerjaan?**

<details><summary>Bandingkan jawaban Anda

Bila benar tidak dipakai, mencabutnya tidak merugikan siapa pun, jadi cabut. Bila ragu, minta bukti dari log pemakaian, pemilik, dan tanggal terakhir. "Tidak dipakai" adalah klaim yang memerlukan bukti sekuat "sudah diganti".

</details>

## Kronologi yang dilaporkan (UTC)

| Waktu | Kejadian |
|---|---|
| 18 Okt | Gangguan keamanan Okta |
| 14 Nov 09.22 | Penyerang mulai mencoba kredensial; akses ke Okta dan dashboard Cloudflare ditolak |
| 15 Nov 16.28 | Akses ke wiki dan sistem tiket internal berhasil |
| 16 Nov 14.36 | Penyerang membuat akun pengguna agar aksesnya bertahan |
| 22 Nov 14.18 | Akses menetap pada server Atlassian; sistem kode sumber dibuka |
| 23 Nov 15.58 | Akun layanan ditambahkan ke grup administrator |
| **16.00** | **Alert otomatis tentang perubahan itu** |
| 16.12 | SOC mulai menyelidiki |
| 16.35 | Akun layanan dinonaktifkan |
| 17.23 | Akun buatan penyerang ditemukan dan dinonaktifkan |
| 17.43 | Insiden internal dinyatakan |
| 21.31 | Aturan firewall untuk alamat yang dikenal dipasang |
| 24 Nov 10.44 | Aktivitas terakhir yang diketahui |
| 11.59 | Alat penyerang dihapus dari server |

Interval yang dapat dihitung: perubahan ke alert 2 menit; alert ke penyelidikan 12 menit; alert ke akun pertama nonaktif 35 menit; alert ke pernyataan insiden 1 jam 43 menit; akses pertama yang berhasil ke alert sekitar **8 hari**.

## Dampak yang dilaporkan

- Penyerang membuka 202 halaman wiki dan 36 tiket, serta melihat 120 repositori. Sebanyak 76 repositori diarsipkan di server; Cloudflare tidak dapat memastikan apakah dikirim keluar dan **memperlakukannya seolah terkirim**.
- Cloudflare menyatakan data dan sistem pelanggan tidak terdampak. Kontrol akses, aturan firewall, dan kunci keamanan fisik disebut membatasi pergerakan penyerang.

## Respons dan perbaikan menurut organisasi

- Lebih dari **5.000** kredensial produksi diganti.
- Triase forensik pada **4.893** sistem; seluruh mesin jaringan global dipasang ulang dan dimulai ulang.
- Peralatan pusat data yang belum beroperasi dikembalikan ke pabrikan untuk diperiksa, lalu diganti walaupun tidak ditemukan apa pun.
- CrowdStrike melakukan penilaian mandiri dan tidak menemukan aktivitas yang terlewat.
- Pekerjaan intensif berlangsung sampai 5 Januari.

## Tidak diungkap atau tidak pasti

- Apakah 76 repositori benar-benar dikirim keluar.
- Mengapa akun baru pada 16 November tidak memicu tindakan. Laporan tidak membahasnya.
- Identitas pelaku; laporan menyebutnya kemungkinan aktor negara.

## Analisis penyusun

Bagian ini bukan pernyataan Cloudflare.

1. **Alert yang tepat mengubah jalannya insiden.** Perubahan grup administrator jarang terjadi dan berdampak besar, sehingga cocok menjadi deteksi. Itu alasan [BT-D1](/blue-team/lab/bt-d1) memakainya.
2. **Waktu deteksi memiliki dua jawaban.** "Dua menit" benar untuk perubahan grup; "delapan hari" benar untuk akses pertama. Laporan yang jujur menyebut keduanya beserta titik awalnya.
3. **Menonaktifkan satu akun belum cukup.** Akun kedua ditemukan 48 menit kemudian, dan aktivitas terakhir terlihat keesokan harinya. Setelah containment, cari akses lain yang dibuat pihak yang sama.
4. **Ketidakpastian dijadikan keputusan.** Ketika tidak dapat memastikan data keluar, mereka memilih anggapan yang lebih aman dan menuliskannya sebagai anggapan.

> **Penting:** Laporan asli memuat alamat dan domain penyerang. Jangan membukanya. Indikator dari 2023 juga sudah kehilangan konteks waktu; lihat [D3](../04-deteksi/d3-threat-hunting-dan-intelijen.md).

## Latihan terapan

Kampus Arunika mendapat kabar bahwa penyedia email mengalami kebocoran token. Tulis kriteria "penggantian selesai" yang dapat diperiksa orang lain.

<details><summary>Contoh jawaban

Selesai bila: (1) inventaris kredensial terkait penyedia itu disetujui pemiliknya; (2) setiap baris berstatus diganti atau dicabut, dengan waktu dan pelaksana; (3) kredensial lama diuji ditolak oleh pemiliknya; (4) log pemakaian kredensial lama dipantau 30 hari; (5) tidak ada baris berstatus "tidak dipakai" tanpa pencabutan. Angka 30 hari adalah asumsi.

</details>

Berikutnya: [BT-E1](/blue-team/lab/bt-e1) melatih log keputusan insiden.
