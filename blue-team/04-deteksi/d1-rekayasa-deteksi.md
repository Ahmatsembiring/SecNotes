---
description: "Detection engineering dari hipotesis, sumber data, aturan, fixture berlabel, uji regresi, sampai rilis dan rollback."
moduleId: D1
competency: "Menulis, menguji, dan mengubah versi aturan deteksi dengan contoh positif, negatif, dan rencana pengembalian."
level: D
prerequisites: [C4]
readMinutes: 20
practiceMinutes: 90
tools: ["Tabel di browser","SQLite","sigma-cli (opsional)"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "Sigma specification; sigma-cli 4.2.0; pySigma 2.5.0; backend sqlite 2.3.0"
verified: 2026-12-24
evidence: "Spesifikasi deteksi, fixture berlabel, hasil uji dua versi, dan rencana rollback."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related: []
---

# D1 — Rekayasa deteksi

Aturan baru menurunkan alert dari 40 menjadi 6 per hari. Tim bertepuk tangan.

**Apa bukti yang Anda minta sebelum ikut bertepuk tangan?**

<details><summary>Bandingkan jawaban Anda

Hasil kedua versi pada kejadian berlabel yang sama. Alert berkurang karena derau hilang atau karena kasus penting ikut hilang. Hanya contoh yang jawabannya sudah diketahui yang dapat membedakannya.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) menulis hipotesis yang dapat diuji, (2) memilih sumber dan field, (3) membuat contoh positif dan negatif, (4) membandingkan dua versi dan merencanakan rollback.

> **Prasyarat:** [C4](../03-operasi-soc/c4-email-identitas-dan-akses.md).  Membaca sekitar 20 menit; praktik sekitar 90 menit. Keduanya perkiraan penulis.

## Aturan sebagai perangkat lunak

**Detection engineering** memperlakukan aturan seperti kode: punya tujuan, versi, uji, peninjau, dan jadwal pemeliharaan.

```mermaid
flowchart LR
    H[Hipotesis] --> S[Sumber dan field]
    S --> R[Aturan]
    R --> F[Uji pada fixture berlabel]
    F -- gagal --> R
    F -- lolos --> B[Berjalan berdampingan]
    B --> P[Rilis]
    P --> M[Pantau mutu]
    M --> R
    P -. rollback .-> L[Versi lama]
```

Versi teks: mulai dari hipotesis, pastikan datanya ada, tulis aturan, uji pada contoh berlabel, jalankan berdampingan, rilis, lalu pantau. Versi lama selalu siap dikembalikan.

> **Analogi:** aturan seperti detektor asap. Terlalu peka membuatnya berbunyi saat memasak; terlalu tumpul membuatnya diam saat kebakaran. Batas analoginya: asap tidak mengubah perilaku agar luput dari detektor, sedangkan sistem dan orang yang Anda pantau terus berubah.

## Spesifikasi sebelum sintaks

| Bagian | Contoh |
|---|---|
| Hipotesis | Penambahan anggota ke grup istimewa di luar perubahan yang disetujui perlu ditinjau |
| Sumber | Log audit direktori |
| Field wajib | action, group_name, member, actor, change_id, waktu |
| Logika | group_add pada grup istimewa |
| Positif palsu yang diperkirakan | Perubahan sah, otomasi penyediaan akun |
| Tindakan analis | Cocokkan nomor perubahan, hubungi penyetuju |
| Celah | Grup yang tidak terdaftar, sumber mati |
| Pemilik | Tim deteksi |

Aturan yang tidak memiliki tindakan analis akan menghasilkan alert yang ditutup tanpa dibaca.

## Contoh dikerjakan: aturan kecil

Hipotesis: "Log audit yang dihapus di luar pemeliharaan perlu ditinjau." Format [Sigma](https://sigmahq.io/docs/):

```yaml
title: Log audit dikosongkan
id: 0b0c8f52-6a0e-4a35-9d0f-9a1f0d7a1c11
status: experimental
logsource:
  product: arunika
  service: audit
detection:
  selection:
    action: log_cleared
  pemeliharaan:
    actor: svc-pemeliharaan
  condition: selection and not pemeliharaan
level: high
```

- `logsource` menyebut jenis log, bukan nama tabel.
- `selection` dan `pemeliharaan` adalah kelompok syarat dengan nama bebas.
- `condition` menggabungkannya.

Fixture minimal:

| ID | Isi | Harapan |
|---|---|---|
| P1 | log_cleared oleh op_3 | Berbunyi |
| N1 | log_cleared oleh svc-pemeliharaan | Diam |
| N2 | log_rotated oleh op_3 | Diam |
| P2 | log_cleared oleh svc-pemeliharaan **dari host lain** | Berbunyi |

P2 gagal: pengecualian berdasarkan nama akun saja terlalu longgar. Fixture yang baik memuat kasus yang mencoba mematahkan aturan, bukan hanya yang membuatnya terlihat berhasil.

## Dua uji yang berbeda

1. **Konversi atau sintaks:** alat berhasil mengubah aturan menjadi kueri. Ini membuktikan aturan terbaca.
2. **Perilaku:** kueri menghasilkan kejadian yang diharapkan pada fixture. Ini menguji deteksinya.

Keduanya masih belum membuktikan data produksi memakai nama field yang sama. Itu diperiksa pada tahap berdampingan.

## Uji regresi dan perubahan versi

**Regresi** adalah kasus yang dulu tertangkap lalu terlewat setelah perubahan. Setiap perubahan aturan menjalankan **seluruh** fixture, termasuk kasus dari insiden lama. Simpan aturan, fixture, dan hasilnya dalam satu commit Git.

Rencana pengembalian menjawab: apa pemicunya, siapa yang memutuskan, bagaimana caranya, dan bagaimana memastikan versi lama benar-benar aktif lagi.

## Pemetaan ATT&CK

[MITRE ATT&CK](https://attack.mitre.org/) menyediakan nama bersama untuk perilaku. Pakai untuk menjelaskan perilaku yang diamati dan telemetri yang dibutuhkan. Satu aturan yang dipetakan ke sebuah teknik hanya melihat sebagian bentuknya, sehingga "teknik tertutup" adalah klaim yang terlalu besar.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| Menulis aturan sebelum memeriksa data | Field mungkin tidak ada atau kosong | Lihat contoh data dan kesehatan sumber dulu | Sumber yang dibutuhkan tidak tersedia |
| Menguji hanya kasus positif | Derau baru terlihat setelah rilis | Sertakan negatif yang mirip | Positif palsu melampaui kapasitas |
| Pengecualian berdasarkan satu nama | Nama dapat dipakai pihak lain | Tambahkan host, waktu, atau nomor perubahan | Pengecualian menyentuh akun istimewa |

## Tugas terpandu dan mandiri

**Terpandu:** ubah aturan contoh di atas agar P2 berbunyi. Tulis satu fixture negatif baru untuk membuktikan perubahan Anda tidak terlalu luas. **Mandiri:** pakai [panduan Sigma](../07-panduan-alat/sigma-dan-sqlite.md) bila ingin mengonversi aturan.

- **[BT-D1 — Aturan baru yang melupakan kasus lama](/blue-team/lab/bt-d1)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Mengapa konversi yang berhasil belum cukup?
2. Kapan Anda mengembalikan versi lama?
3. Apa isi fixture negatif yang baik?

**Jelaskan kembali dalam 90 detik:** jelaskan mengapa alert yang lebih sedikit belum tentu deteksi yang lebih baik.

<details><summary>Kunci dan alasannya

1. Konversi memeriksa bentuk aturan. Deteksi bergantung pada isi data dan logikanya, yang diuji dengan fixture berlabel.
2. Ketika ada regresi pada kasus penting, volume keluar dari rentang yang disepakati, atau field yang dibutuhkan hilang. Pemicunya ditetapkan sebelum rilis.
3. Kejadian sah yang sangat mirip dengan kasus positif, sehingga batas aturan benar-benar diuji.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: peran label, regresi, dan contoh negatif.

</details>

## Ringkasan keputusan

- Tulis spesifikasi dan fixture sebelum merapikan sintaks.
- Uji perilaku, bukan hanya konversi.
- Setiap rilis memiliki pemicu rollback dan pemutusnya.

**Berikutnya:** [D2](../04-deteksi/d2-kualitas-deteksi.md).

## Bacaan beranotasi

- [Sigma, Rules](https://sigmahq.io/docs/basics/rules.html). Struktur aturan dan artinya.
- [Sigma, Conditions](https://sigmahq.io/docs/basics/conditions.html). Cara menggabungkan pilihan.
- [Sigma CLI](https://sigmahq.io/docs/guide/getting-started.html). Memasang dan mengonversi aturan.
- [MITRE ATT&CK](https://attack.mitre.org/). Kosakata perilaku; dipakai untuk pemetaan, bukan daftar langkah.

Semua tautan di atas diakses 24 Desember 2026.
