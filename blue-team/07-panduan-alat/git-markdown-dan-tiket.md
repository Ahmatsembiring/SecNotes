---
description: "Menyimpan catatan kasus dengan Git dan Markdown, menulis tiket yang dapat ditindaklanjuti, dan mencegah rahasia masuk ke riwayat."
tools: ["Git", "Markdown", "Templat tiket"]
os: ["Windows 11", "Linux", "macOS"]
versions: "Git 2.55.0"
verified: 2026-12-24
evidence: "Repositori kasus dengan riwayat perubahan dan satu tiket lengkap."
related: []
---

# Git, Markdown, dan templat tiket

> **Ringkasan:** Catatan yang baik menjawab apa yang diketahui, sejak kapan, dan berdasarkan bukti apa. Git menyimpan perubahannya; templat menjaga kelengkapannya.

## 1. Masalah yang diselesaikan dan batasnya

**Git** mencatat setiap versi berkas. **Markdown** adalah teks biasa dengan penanda judul, tabel, dan daftar. **Tiket** menyatukan bukti, keputusan, pemilik, dan tenggat.

Git bukan tempat bukti asli. Riwayatnya dapat diubah oleh orang dengan akses, dan berkas besar membuatnya lambat. Simpan bukti asli di penyimpanan bukti; simpan catatan, aturan, kueri, dan **data sintetis** di Git.

## 2. Sebelum memasang

| Hal | Keterangan |
|---|---|
| Unduhan | [git-scm.com/downloads](https://git-scm.com/downloads) |
| Lisensi | GPL versi 2 |
| Hak | Pengguna biasa; pemasang tertentu meminta administrator |
| Penyimpanan | Beberapa ratus MB |
| Cek versi | `git --version` |

**Jalur tanpa instalasi:** unduh [templat tiket](/blue-team/templat), isi di editor teks, dan simpan salinan bertanggal.

**Pembersihan:** hapus folder repositori latihan.

## 3. Kesiapan dan identitas

```bash
git init -b main kasus-bt-001
cd kasus-bt-001
git config user.name "analis-latihan"
git config user.email "analis@arunika.example"
```

Nama dan email **ikut tersimpan pada setiap commit** dan terlihat oleh siapa pun yang membuka repositori. Perintah di atas hanya berlaku untuk repositori ini. Untuk portofolio publik, pakai identitas yang memang ingin Anda tampilkan.

## 4. Langkah kerja satu kasus

```bash
printf '# BT-001\n\nKesimpulan: belum ada.\n' > catatan.md
git add catatan.md
git commit -m "Buka kasus BT-001"
```

Ubah kesimpulan setelah menemukan bukti, lalu:

```bash
git diff
git commit -am "Catat bukti E22"
git log --format="%s"
```

```text
-Kesimpulan: belum ada.
+Kesimpulan: portal gagal pada E22.
```

```text
Catat bukti E22
Buka kasus BT-001
```

| Perintah | Arti |
|---|---|
| `git status` | Berkas yang berubah dan belum disimpan |
| `git diff` | Perbedaan isi; `-` dihapus, `+` ditambah |
| `git add` | Memilih isi untuk commit berikutnya |
| `git commit -am` | Menyimpan semua berkas **terlacak** yang berubah; berkas baru tidak ikut |
| `git log` | Riwayat |

Di Windows Anda mungkin melihat `LF will be replaced by CRLF`. Itu tentang akhir baris, bukan kesalahan. Untuk data yang hash-nya penting, tambahkan `*.csv -text` ke `.gitattributes`, agar Git tidak mengubah isinya.

## 5. Pesan commit yang berguna

| Lemah | Lebih baik |
|---|---|
| `update` | `Ubah penyebab dari "server mati" menjadi "batas koneksi" berdasarkan L104` |
| `fix` | `Kembalikan aturan v1: v2 melewatkan F303` |

Pesan menjawab **mengapa**, karena `git diff` sudah menunjukkan apa.

## 6. Tiket yang bisa ditindaklanjuti

```markdown
# T-1042 — Portal mengembalikan 503

- **Status:** eskalasi ke pemilik portal
- **Rentang:** 10.14–10.17 WIB (03.14–03.17 UTC), 5 Mei 2026
- **Fakta:** E22 portal 503; E21 dan E24 portal 200; E23 api 200
- **Dampak:** 1 dari 4 kejadian portal gagal; E25 tanpa status
- **Dugaan:** gangguan sesaat. Keyakinan rendah
- **Belum diketahui:** penyebab; arti status kosong E25
- **Keputusan diminta:** apakah ada perubahan pukul 10.15 WIB?
- **Pemilik:** Unit TI Aplikasi — **Tenggat:** 11.00 WIB
```

Uji tiket Anda dengan satu pertanyaan: dapatkah orang yang belum pernah mendengar kasus ini bertindak tanpa menelepon? Versi kosong dan terisi ada di [halaman templat](/blue-team/templat).

## 7. Mencegah rahasia masuk

```text
# .gitignore
.env
*.pem
*.key
bukti-asli/
```

`.gitignore` tidak berlaku untuk berkas yang **sudah** terlacak. Periksa `git status` dan `git diff --staged` sebelum setiap commit.

> **Penting:** Bila rahasia telanjur masuk commit, anggap sudah bocor. **Ganti rahasianya lebih dulu.** Menghapus berkas pada commit berikutnya tidak menghapusnya dari riwayat.

## 8. Masalah umum dan ekspor

| Gejala | Penyebab | Perbaikan |
|---|---|---|
| `Author identity unknown` | Identitas belum diatur | Atur `user.name` dan `user.email` |
| Berkas baru tidak ikut commit | `-am` hanya untuk berkas terlacak | `git add` |
| Hash CSV berubah setelah diunduh orang lain | Konversi akhir baris | `.gitattributes` dengan `-text` |
| Commit terlalu besar | Semua hal disatukan | Satu commit untuk satu keputusan |

**Ekspor:** `git archive --format=zip -o kasus.zip HEAD` menghasilkan ZIP tanpa folder riwayat. Berguna untuk mengirim hasil akhir tanpa seluruh catatan kerja.

## 9. Latihan mandiri

Buat repositori untuk satu lab yang sudah Anda kerjakan. Minimal tiga commit: data dan pertanyaan, temuan, koreksi setelah membaca pembahasan. Commit koreksi harus menjelaskan apa yang tadinya keliru.

<details><summary>Contoh hasil

```text
Koreksi: hitung kejadian unik, bukan baris; 6 pengiriman = 5 kejadian
Catat temuan: E22 portal 503, api tetap 200
Tambah data contoh BT-001 dan pertanyaan tiket
```

Riwayat yang memperlihatkan koreksi lebih meyakinkan bagi pewawancara daripada satu commit "final".

</details>

- [ ] Tidak ada data pribadi, rahasia, atau log nyata.
- [ ] Pesan commit menjelaskan alasan.
- [ ] README menyebut mana data sintetis dan mana hasil praktik sendiri.

## Status pengujian

| Bagian | Status | Keterangan |
|---|---|---|
| init, add, commit, diff, log, archive | LULUS | Git 2.55.0 pada Windows 11 |
| Mengunggah ke layanan Git | BELUM DIUJI | Sengaja tidak dilakukan |

> **Referensi:** Diakses 24 Desember 2026: [Git Reference](https://git-scm.com/docs), [gitattributes](https://git-scm.com/docs/gitattributes), [gitignore](https://git-scm.com/docs/gitignore).
