---
description: "Memahami alur Wazuh 5.0 dari agen sampai finding, kebutuhan pemasangan di mesin virtual latihan, cara membaca hasil, dan jalur lokal tanpa server."
tools: ["Wazuh"]
os: ["Ubuntu 24.04/26.04", "RHEL 9/10", "Amazon Linux 2023"]
versions: "Wazuh 5.0.0 (15 Desember 2026); perbandingan dengan 4.14"
verified: 2026-12-24
evidence: "Catatan satu finding dengan event asli, aturan, dan keputusan analis."
related: []
---

# Wazuh

> **Ringkasan:** Wazuh adalah platform keamanan sumber terbuka yang mengumpulkan log, memeriksa berkas, dan mencocokkan aturan. Panduan ini ditulis untuk versi 5.0. Banyak tutorial lama membahas 4.x, yang alurnya berbeda.

## 1. Masalah yang diselesaikan dan batasnya

Wazuh menyatukan log dari banyak komputer, memantau integritas berkas, dan menampilkan hasil pencocokan aturan. Wazuh tidak menentukan dampak bisnis, tidak mengetahui jendela perubahan kampus, dan tidak melihat komputer tanpa agen. Mengaktifkan respons otomatis adalah keputusan pemilik layanan.

## 2. Alur versi 5.0

```mermaid
flowchart LR
    A[Agen di endpoint] -->|1517/TCP| M[Manajer: decode, normalisasi, pengayaan]
    M --> I[(Pengindeks: event tersimpan)]
    I --> D[Detektor: jadwal, bawaan 1 menit]
    D --> F[Finding]
    F --> W[Dashboard]
```

Versi teks: agen mengirim log ke manajer. Manajer mengubahnya menjadi dokumen JSON terstruktur dan mengirimnya ke pengindeks. Detektor pada pengindeks menjalankan aturan secara berkala dan menghasilkan *finding* yang dibaca di dashboard.

| Hal | 4.x | 5.0 |
|---|---|---|
| Hasil deteksi | Alert | **Finding** |
| Tempat pencocokan | Manajer, saat log masuk | Pengindeks, menurut jadwal detektor |
| Format aturan | XML dengan level 0–15 | Berbasis **Sigma**, level informational sampai critical |
| Port agen | 1514 dan 1515 | 1517/TCP |

Akibat praktis: finding dapat muncul beberapa saat setelah event. Event yang masuk ketika detektor dihentikan **tidak dievaluasi belakangan**, menurut dokumentasi detektor.

> **Kesalahpahaman umum:** "Tidak ada finding berarti tidak ada kejadian." Finding hanya muncul bila log masuk, terurai benar, dan ada aturan aktif yang cocok.

## 3. Sebelum memasang

| Hal | Keterangan |
|---|---|
| Sumber resmi | [documentation.wazuh.com/current/quickstart.html](https://documentation.wazuh.com/current/quickstart.html) |
| Lisensi | Sumber terbuka; periksa berkas lisensi tiap komponen |
| Server | Linux 64-bit: Ubuntu 24.04/26.04 LTS, RHEL 9/10, Amazon Linux 2023 |
| Kebutuhan 1–25 agen | 4 vCPU, RAM 8 GB, penyimpanan 120 GB untuk finding 90 hari |
| Hak | `sudo` pada mesin virtual latihan |
| Port | 443 dashboard, 1517 agen |
| Jaringan | Mesin virtual tanpa akses dari luar komputer Anda |

> **Peringatan:** Laptop dengan RAM 8 GB tidak cukup untuk menjalankan Wazuh bersama sistem utama. Jangan memasang agen pada komputer kampus atau milik orang lain. Pasang hanya bila Anda memiliki sumber daya dan memang ingin mempelajari produknya; semua lab inti dapat diselesaikan tanpa Wazuh.

**Jalur tanpa instalasi:** kerjakan [BT-D1](/blue-team/lab/bt-d1) dengan [panduan Sigma](sigma-dan-sqlite.md). Anda berlatih logika yang sama—event ternormalisasi, aturan, hasil—tanpa mengoperasikan produknya. Tulis di portofolio sebagai "analisis aturan Sigma", bukan "pengalaman Wazuh".

## 4. Pemasangan di mesin virtual

Dari quickstart resmi. Unduh dulu, baca, baru jalankan:

```bash
curl -sO https://packages.wazuh.com/production/5.x/installation-assistant/wazuh-install-5.0.0.sh
less wazuh-install-5.0.0.sh
sudo bash ./wazuh-install-5.0.0.sh -a -id
```

Dokumentasi menyebut sekitar sepuluh menit. Di akhir muncul alamat dashboard, pengguna `admin`, dan kata sandi. Simpan di pengelola kata sandi, jangan di catatan lab atau tangkapan layar.

Peringatan sertifikat di browser wajar pada pemasangan ini, karena Wazuh membuat otoritas sertifikat sendiri. Menerimanya hanya masuk akal untuk alamat mesin virtual Anda sendiri.

**Pemeriksaan kesiapan**

1. Dashboard terbuka dan Anda dapat masuk.
2. Agen latihan berstatus aktif.
3. Event dari agen terlihat **sebelum** Anda mencari finding.
4. Detektor untuk integrasi yang dipakai aktif di **Ruleset management → Detectors**.

**Pembersihan:** matikan dan hapus mesin virtual. Itu lebih bersih daripada mencopot satu per satu.

## 5. Tur dan langkah membaca finding

| Tempat | Kegunaan |
|---|---|
| Threat intelligence → Threat Hunting → Findings | Daftar hasil deteksi |
| Ruleset management → Rules | Isi aturan |
| Ruleset management → Detectors | Aturan apa yang berjalan, pada indeks apa, seberapa sering |
| Indeks `wazuh-events-v5-<kategori>` | Event ternormalisasi |

Langkah kerja:

1. Buka satu finding. Catat waktu event, bukan hanya waktu finding.
2. Buka aturannya. Baca kondisi, bukan hanya judul.
3. Buka event sumber. Field `event.original` menyimpan log mentah.
4. Bandingkan log mentah dengan field hasil decode. Apakah pengguna, alamat, dan waktunya benar?
5. Cari event 15 menit sebelum dan sesudahnya dari agen yang sama.
6. Cocokkan dengan perubahan dan pemilik.
7. Tulis keputusan beserta yang belum diketahui.

Bila letak menu berbeda, versi Anda mungkin bukan 5.0. Periksa versi di bagian About dashboard, lalu buka dokumentasi versi itu.

Contoh catatan (data sintetis BT-D1, bukan layar Wazuh):

```text
Event      : F301, 2026-05-06 02:00:00Z (09.00 WIB)
Aturan     : penambahan anggota grup istimewa tanpa nomor perubahan, level high
Log mentah : group_add a_ops1 → a_311, Domain Admins, change_id kosong
Penilaian  : perlu ditinjau; penyetuju belum menjawab
Belum tahu : apakah ada persetujuan lisan
```

## 6. Masalah umum

| Gejala | Periksa berurutan |
|---|---|
| Tidak ada finding | Agen aktif? Event masuk? Integrasi diaktifkan? Detektor berjalan? Aturan dipilih? |
| Finding terlambat | Jadwal detektor dan keterlambatan agen |
| Aturan standar terlalu ribut | Aturan standar tidak dapat diubah langsung. Buat detektor kustom yang mengecualikannya, dan mulai segera setelah detektor lama dihentikan |
| Port 1514 tidak merespons | Panduan 4.x dipakai pada 5.0 |
| Penyimpanan cepat penuh | Pencatatan event mentah atau retensi terlalu besar |

**Ekspor bukti:** simpan JSON event, nama dan versi aturan, waktu dalam UTC, dan penyaring yang dipakai. Tangkapan layar melengkapi, tidak menggantikan JSON.

## 7. Latihan mandiri

Tanpa memasang Wazuh, ambil satu baris `direktori` dari BT-D1. Tulis bagaimana baris itu melewati empat tahap: log mentah, hasil normalisasi, aturan, finding. Tandai satu titik kegagalan pada setiap tahap.

<details><summary>Contoh hasil

| Tahap | Isi | Dapat gagal karena |
|---|---|---|
| Mentah | `group_add a_ops1 a_311 "Domain Admins"` | Agen berhenti |
| Normalisasi | action, actor, member, group_name | Format berubah sehingga group_name kosong |
| Aturan | Grup istimewa tanpa change_id | Nama grup dalam bahasa lain |
| Finding | Level high | Detektor dihentikan |

</details>

- [ ] Setiap tahap memiliki cara pemeriksaan.
- [ ] Tidak ada klaim pernah mengoperasikan Wazuh bila belum.

## Status pengujian

| Bagian | Status | Keterangan |
|---|---|---|
| Pemasangan dan dashboard | BELUM DIUJI | Tidak dijalankan pada komputer pengguna; perintah diperiksa dari dokumentasi 5.0 |
| Latihan alternatif | LULUS | Memakai data BT-D1 yang diuji dengan Sigma dan SQLite |

Versi 5.0 baru terbit pada 15 Desember 2026. Periksa ulang langkah di atas terhadap dokumentasi sebelum memasang.

> **Referensi:** Diakses 24 Desember 2026: [Quickstart](https://documentation.wazuh.com/current/quickstart.html), [Data analysis](https://documentation.wazuh.com/current/user-manual/data-analysis/index.html), [Release notes](https://documentation.wazuh.com/current/release-notes/index.html).
