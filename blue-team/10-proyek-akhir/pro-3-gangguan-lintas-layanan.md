---
description: "Proyek 3: menelusuri gangguan yang terlihat di Android, web, gateway, dan backend dengan zona waktu berbeda dan log yang terlambat."
prerequisites: [B4, E1, E3]
practiceMinutes: 240
evidence: "Timeline gabungan, dua hipotesis, laporan teknis, dan ringkasan eksekutif."
related:
  - http-reference/status-codes/503-service-unavailable.md
  - api-security/11-logging-monitoring/01-logging-dan-monitoring-api.md
---

# Proyek 3 — Gangguan lintas web, API, dan Android

> **Simulasi sintetis:** Seluruh data fiktif.

Tim web menyalahkan API, tim API menyalahkan basis data, tim Android menyalahkan jaringan. Setiap tim memiliki log yang mendukung ceritanya. Tugas Anda menyatukan semuanya.

**[Buka PRO-3 di halaman praktik](/blue-team/lab/pro-3)**

## Urutan yang menghemat waktu

1. **Zona waktu dulu.** Tulis zona tiap berkas sebelum membaca isinya.
2. **Hapus pengiriman ganda.** Pakai `log_id`, catat berapa yang dihapus.
3. **Pisahkan yang tidak sampai.** Permintaan Android yang gagal sebelum gateway bukan bagian dari rasio 503.
4. **Satukan dalam satu tabel**: UTC, WIB, sumber, ID, fakta.
5. **Tulis dua hipotesis** beserta bukti yang akan menggugurkan masing-masing.
6. Baru buka perubahan. Bila dibuka lebih dulu, Anda cenderung hanya mencari dukungan untuknya.

## Yang diserahkan

| Hasil kerja | Pembaca | Templat |
|---|---|---|
| Timeline gabungan | Tim teknis | [Kronologi CSV](/blue-team/templat) |
| Laporan insiden teknis | Pemilik layanan | [Laporan insiden](/blue-team/templat) |
| Ringkasan eksekutif satu halaman | Pimpinan | [Ringkasan eksekutif](/blue-team/templat) |
| Rekomendasi pemulihan | Penyetuju | [Rencana pemulihan](/blue-team/templat) |

Laporan teknis dan ringkasan eksekutif harus menyatakan hal yang sama dengan kedalaman berbeda. Periksa angkanya satu per satu.

## Yang dicari penilai

- "Berkorelasi dengan" dan "disebabkan oleh" tidak tertukar.
- Koreksi jam dapat diulang orang lain.
- Pemulihan menyebut penyetuju, uji, dan langkah mundur.
- Data yang terlambat masuk disebut pada keterbatasan.

## Pertanyaan setelah selesai

1. Kesimpulan mana yang berubah setelah log backend dibuka?
2. Field apa yang, bila ada sejak awal, menghemat satu jam?
3. Bagaimana Anda menyampaikan hasil ini kepada tim yang merasa disalahkan?

Kembali: [B4](../02-telemetri/b4-observabilitas-web-api-android.md), [E1](../05-respons/e1-respons-insiden.md). Berikutnya: [Proyek 4](pro-4-pimpin-operasi-pertahanan.md).
