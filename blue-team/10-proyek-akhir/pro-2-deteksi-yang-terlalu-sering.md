---
description: "Proyek 2: menurunkan derau deteksi tanpa kehilangan kasus, lalu membuktikannya pada data yang belum pernah dilihat."
prerequisites: [D1, D2]
practiceMinutes: 210
evidence: "Aturan v3, hasil latih dan uji, serta rencana rilis dan rollback."
related: []
---

# Proyek 2 — Deteksi yang terlalu sering berbunyi

> **Simulasi sintetis:** Seluruh data fiktif.

Aturan login gagal berbunyi begitu sering sehingga analis menutupnya tanpa membaca. Seorang rekan mengusulkan perbaikan yang membuat grafik tampak bagus. Anda diminta membuktikan apakah perbaikan itu aman.

**[Buka PRO-2 di halaman praktik](/blue-team/lab/pro-2)**

## Aturan percobaan

```mermaid
flowchart LR
    L[latih.csv: pahami dan perbaiki] --> B[Bekukan v3 dan catat waktunya]
    B --> U[uji.csv: ukur satu kali]
    U --> R[Laporkan apa adanya]
```

Versi teks: susun aturan memakai data latih, bekukan, lalu ukur satu kali pada data uji. Bila Anda mengubah aturan setelah melihat hasil uji, hasil itu tidak lagi bersih dan harus ditulis demikian.

## Yang diserahkan

| Hasil kerja | Isi minimal |
|---|---|
| Analisis v1 | Kelompok positif palsu dan penyebabnya |
| Penilaian v2 | Kasus yang hilang, bukan hanya alert yang berkurang |
| Aturan v3 | SQL atau Sigma, versi, dan waktu dibekukan |
| Tabel hasil | TP, FP, FN, precision, recall untuk latih dan uji |
| [Spesifikasi deteksi](/blue-team/templat) | Hipotesis, sumber, positif palsu, tindakan, celah |
| Rencana rilis | Berdampingan, pemicu rollback, pemutus |

## Yang dicari penilai

- Jumlah mentah ditulis bersama persentase.
- Data uji tidak dipakai untuk menyetel.
- Dampak diterjemahkan ke jam analis dan risiko kasus terlewat.
- Hasil yang mengecewakan tetap dilaporkan. Aturan yang turun mutunya pada data uji adalah temuan yang baik bila dijelaskan.

## Pertanyaan setelah selesai

1. Berapa kasus positif pada data uji? Seberapa jauh satu kasus menggeser recall?
2. Apa yang akan dilakukan penyetel yang tidak jujur untuk mendapat angka lebih baik?
3. Kapan aturan Anda harus dipensiunkan?

Kembali: [D1](../04-deteksi/d1-rekayasa-deteksi.md), [D2](../04-deteksi/d2-kualitas-deteksi.md). Berikutnya: [Proyek 3](pro-3-gangguan-lintas-layanan.md).
