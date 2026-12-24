---
description: "Perbedaan EDR, NDR, IDS, dan pemantauan integritas berkas, serta triase artefak tanpa menjalankannya."
moduleId: D4
competency: "Membandingkan hasil sensor berdasarkan titik pengamatannya dan mencocokkan perubahan berkas dengan rilis resmi."
level: D
prerequisites: [D3]
readMinutes: 18
practiceMinutes: 75
tools: ["Tabel di browser","PowerShell atau sha256sum"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "Wazuh 5.0 (dokumentasi FIM); Suricata (dokumentasi); PowerShell 5.1; coreutils"
verified: 2026-12-24
evidence: "Perbandingan dua sensor dan triase berkas yang tidak cocok dengan manifest."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related:
  - owasp-top10/A08-integrity-failures.md
---

# D4 — EDR, NDR, IDS, dan integritas berkas

EDR berkata "aman". NDR berkata "koneksi tidak biasa" untuk host yang sama. Rapat mulai berdebat sensor mana yang lebih baik.

**Pertanyaan apa yang lebih berguna daripada "mana yang benar"?**

<details><summary>Bandingkan jawaban Anda

"Apa yang dapat dan tidak dapat dilihat masing-masing?" EDR melihat proses pada host yang memiliki agen. NDR melihat koneksi yang melewati titiknya. Keduanya bisa benar tentang hal yang berbeda.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) menjelaskan titik pengamatan tiap sensor, (2) menafsirkan hasil sensor yang berbeda, (3) mencocokkan hash dengan manifest, (4) menangani berkas mencurigakan tanpa membukanya.

> **Prasyarat:** [D3](../04-deteksi/d3-threat-hunting-dan-intelijen.md).  Membaca sekitar 18 menit; praktik sekitar 75 menit. Keduanya perkiraan penulis.

## Siapa melihat apa

| Sensor | Letak | Kuat untuk | Buta terhadap |
|---|---|---|---|
| **EDR** (*Endpoint Detection and Response*) | Agen di host | Proses, berkas, akun, induk–anak | Perangkat tanpa agen, agen yang mati |
| **NDR** (*Network Detection and Response*) | Titik jaringan | Perangkat tanpa agen, pola komunikasi | Lalu lintas yang tidak lewat, isi terenkripsi |
| **IDS** (*Intrusion Detection System*) | Umumnya jaringan | Pola yang sudah dikenal | Pola baru, isi terenkripsi |
| **FIM** (*File Integrity Monitoring*) | Agen atau pemindai host | Berkas yang berubah | Alasan perubahan |

IDS memberi tahu. Versi yang dapat memblokir disebut IPS. [Suricata](https://docs.suricata.io/) dapat berjalan sebagai keduanya tergantung penempatannya.

```mermaid
flowchart TB
    subgraph Host
      P[Proses] --> F[Berkas]
    end
    E((EDR)) -.-> P
    I((FIM)) -.-> F
    P --> N[Jaringan kampus] --> L[Luar]
    D((NDR atau IDS)) -.-> N
    C[Printer tanpa agen] --> N
```

Versi teks: EDR mengamati proses, FIM mengamati berkas, NDR atau IDS mengamati jaringan. Printer tidak memiliki agen, sehingga hanya terlihat di jaringan.

> **Analogi:** kamera di dalam ruangan dan kamera di gerbang. Rekaman keduanya berbeda karena letaknya. Batas analoginya: tingkat "tinggi" dari dua produk memakai skala masing-masing, sehingga tidak dapat dibandingkan langsung seperti dua foto kejadian sama.

## Hash dan manifest

**Hash** SHA-256 adalah sidik jari isi berkas. Dua berkas dengan hash sama praktis identik isinya. **Manifest rilis** adalah daftar berkas dan hash yang disetujui.

| Path di manifest | Hash sama | Arti |
|---|---|---|
| Ya | Ya | Perubahan sesuai rilis |
| Ya | Tidak | Berkas rilis, tetapi isinya lain |
| Tidak | — | Di luar rilis; perlu penjelasan terpisah |

Manifest harus berasal dari jalur yang tidak dapat diubah oleh pihak yang mengubah berkas. Hash yang disimpan di server yang sama membuktikan sedikit.

## Contoh dikerjakan

FIM: `/srv/api/konfig.yml` berubah pukul 21.05 WIB oleh `svc-rilis`. Manifest memuat path itu dengan hash lain.

1. **Fakta:** isi berkas berbeda dari yang disetujui; ditulis akun rilis; waktunya di dalam jendela.
2. **Penjelasan biasa:** nilai konfigurasi diisi saat pemasangan, sehingga hash selalu berbeda.
3. **Penjelasan mengkhawatirkan:** akun rilis dipakai untuk menyisipkan perubahan.
4. **Pembeda:** minta perbedaan isi (*diff*) dengan rahasia disamarkan, serta catatan CI untuk pekerjaan itu.
5. **Keputusan:** tahan penutupan tiket. Bila konfigurasi memang diisi saat pemasangan, usulkan agar manifest memuat hash templat dan proses pengisiannya dicatat.

## Menangani berkas yang belum dipercaya

Jangan membukanya, mengunggahnya ke layanan publik, atau menyalinnya ke komputer kerja. Berkas internal yang diunggah ke pemindai publik dapat terbaca pihak lain. Catat path, hash, ukuran, waktu, pemilik, dan proses penulisnya. Serahkan analisis isi kepada tim yang memiliki lingkungan khusus.

Karantina oleh EDR juga sebuah perubahan. Catat waktunya, karena layanan dapat rusak akibat karantina yang salah.

## Menyetel FIM

Memantau seluruh disk menghasilkan derau. Pilih berkas yang jarang berubah tetapi berdampak besar: konfigurasi, halaman masuk, tugas terjadwal, dan biner layanan. Kecualikan log dan cache dengan alasan tertulis. [Dokumentasi FIM Wazuh](https://documentation.wazuh.com/current/user-manual/capabilities/file-integrity/index.html) menjelaskan pilihan pemantauan pada satu produk.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| Memilih "sensor yang benar" | Titik pengamatannya berbeda | Tuliskan apa yang dilihat tiap sensor | Kedua sensor bertentangan pada hal yang sama-sama terlihat |
| Percaya karena ditulis akun rilis | Akun menunjukkan penulis, bukan isi | Cocokkan hash dan catatan CI | Isi tidak dapat dijelaskan |
| Mengunggah berkas ke pemindai publik | Data internal terbuka | Cari dengan hash menurut kebijakan, atau serahkan | Berkas diduga berbahaya |

## Tugas terpandu dan mandiri

**Terpandu:** hitung hash `edr.csv` set contoh, ubah satu huruf pada **salinannya**, lalu hitung lagi. **Mandiri:**

- **[BT-D4 — Dua sensor, satu perubahan resmi](/blue-team/lab/bt-d4)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Printer berkomunikasi tiap 60 detik menurut NDR dan tidak ada di EDR. Apa langkah Anda?
2. Hash cocok dengan manifest. Apakah berkas pasti aman?
3. Mengapa FIM saja tidak cukup?

**Jelaskan kembali dalam 90 detik:** jelaskan mengapa dua sensor yang berbeda pendapat bisa sama-sama benar.

<details><summary>Kunci dan alasannya

1. Cari pemilik dan fungsinya, bandingkan tujuan dan jadwal dengan server cetak atau pemantau, lalu catat bahwa EDR tidak dapat memberi data untuk perangkat itu.
2. Berkas sama dengan yang disetujui. Bila rilisnya sendiri bermasalah, hash tetap cocok. Itulah alasan proses build juga perlu dilindungi.
3. FIM menjawab apa yang berubah dan kapan. Alasan dan proses penyebabnya datang dari sumber lain.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: titik pengamatan dan titik buta.

</details>

## Ringkasan keputusan

- Tulis titik pengamatan sebelum membandingkan hasil.
- Pisahkan pertanyaan path dan isi.
- Berkas yang belum dipercaya dicatat dan diserahkan, tidak dibuka.

**Berikutnya:** [E1](../05-respons/e1-respons-insiden.md).

## Bacaan beranotasi

- [Wazuh, File integrity monitoring](https://documentation.wazuh.com/current/user-manual/capabilities/file-integrity/index.html). Cara kerja FIM pada satu produk.
- [Suricata documentation](https://docs.suricata.io/). Mode IDS dan IPS serta keluarannya.
- [Microsoft Learn, Get-FileHash](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-filehash). Menghitung hash di Windows.

Semua tautan di atas diakses 24 Desember 2026.
