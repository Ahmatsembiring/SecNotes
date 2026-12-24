---
description: "Otomasi SOC: validasi skema, deduplikasi, pengayaan lokal, idempotensi, kegagalan aman, dan persetujuan manusia."
moduleId: F3
competency: "Membangun pipeline offline yang memvalidasi, menghapus duplikat, memperkaya, dan membuat draf tiket."
level: F
prerequisites: [F2]
readMinutes: 18
practiceMinutes: 90
tools: ["Python 3","Tabel di browser"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "Python 3.14 (pustaka standar)"
verified: 2026-12-24
evidence: "Keluaran pipeline, daftar penolakan, dan satu uji tambahan."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related:
  - owasp-top10/A08-integrity-failures.md
---

# F3 — Otomasi SOC yang meminta izin

Otomasi baru menonaktifkan akun setelah sepuluh login gagal. Pada hari pertama, 140 mahasiswa terkunci karena aplikasi menyimpan kata sandi lama.

**Bagian mana yang seharusnya otomatis, dan bagian mana yang tidak?**

<details><summary>Bandingkan jawaban Anda

Pengumpulan bukti, pengelompokan, dan pembuatan draf layak otomatis. Penonaktifan akun memengaruhi orang secara langsung, sehingga memerlukan persetujuan atau sedikitnya batas jumlah dan jalan mundur. Aturannya juga perlu diuji pada data lama sebelum diberi hak bertindak.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) memilih pekerjaan yang layak diotomasi, (2) memvalidasi masukan dan mencatat penolakan, (3) membuat pipeline yang dapat diulang, (4) menempatkan persetujuan manusia.

> **Prasyarat:** [F2](../06-lanjutan/f2-container-cicd-dan-sbom.md).  Membaca sekitar 18 menit; praktik sekitar 90 menit. Keduanya perkiraan penulis.

## Apa yang layak diotomasi

| Pertanyaan | Bila "ya" |
|---|---|
| Apakah pekerjaan sering dan berlangkah tetap? | Cocok diotomasi |
| Apakah kesalahannya mudah dibatalkan? | Dapat berjalan sendiri |
| Apakah berdampak pada orang atau layanan? | Minta persetujuan |
| Apakah masukannya dapat diubah pihak luar? | Validasi ketat |

> **Analogi:** asisten yang menyiapkan berkas dan menempelkan catatan, lalu meletakkannya di meja Anda untuk ditandatangani. Batas analoginya: asisten akan bertanya ketika sesuatu terasa ganjil, sedangkan skrip melanjutkan dengan kecepatan penuh kecuali Anda menulis kapan ia harus berhenti.

## Pipeline

```mermaid
flowchart LR
    Q[antrean.jsonl] --> V{JSON dan skema sah?}
    V -- tidak --> X[ditolak.jsonl + alasan]
    V -- ya --> D{ID sudah dilihat?}
    D -- ya --> H[Hitung duplikat]
    D -- tidak --> E[Pengayaan dari aset.csv]
    E --> T[draf-tiket.jsonl]
    T --> M[/Persetujuan manusia/]
    M --> K[Tiket dikirim di luar pipeline]
```

Versi teks: setiap baris divalidasi, dicek duplikatnya, diperkaya dari berkas lokal, lalu menjadi draf. Pipeline berhenti di draf. Pengiriman terjadi setelah manusia menyetujui.

**JSONL** menyimpan satu objek JSON per baris. Satu baris rusak tidak merusak baris lain, dan nomor barisnya dapat dilaporkan.

## Contoh dikerjakan

Masukan tiga baris:

```text
{"event_id":"A1","severity":"tinggi","asset_id":"AST-01"}
{"event_id":"A1","severity":"tinggi","asset_id":"AST-01"}
{"event_id":"A2","severity":"parah","asset_id":"AST-02"}
```

Kode ringkas:

```python
import json

TINGKAT = {"rendah", "sedang", "tinggi", "kritis"}
dilihat, draf, ditolak = set(), [], []
for nomor, teks in enumerate(open("tiga.jsonl", encoding="utf-8"), start=1):
    kejadian = json.loads(teks)
    if kejadian["severity"] not in TINGKAT:
        ditolak.append((nomor, "severity tidak dikenal"))
    elif kejadian["event_id"] not in dilihat:
        dilihat.add(kejadian["event_id"])
        draf.append(kejadian)
print(len(draf), "draf;", ditolak)
```

Hasil: `1 draf; [(3, 'severity tidak dikenal')]`. Baris kedua adalah duplikat. Hitungan lengkapnya: 1 draf + 1 duplikat + 1 ditolak = 3 baris.

Kode ringkas ini sengaja belum menangani JSON rusak, field hilang, atau zona waktu. Bandingkan dengan `pipeline.py` di lab dan cari tiga perbedaannya.

## Sifat pipeline yang baik

- **Idempoten:** dijalankan dua kali menghasilkan keluaran sama, bukan tiket ganda.
- **Gagal terlihat:** berhenti atau melapor, tidak melanjutkan dengan data kosong.
- **Dapat ditelusuri:** setiap draf menyebut baris sumber dan versi aturan.
- **Hak minimum:** pipeline draf tidak memerlukan hak menonaktifkan akun.
- **Memiliki batas:** berhenti bila jumlah tindakan melewati ambang.

## Isi log adalah data

Ringkasan kejadian dapat berisi teks yang ditulis pihak luar. Jangan memasukkannya ke perintah shell, kueri, atau HTML tanpa penanganan. Bila tim memakai model bahasa untuk meringkas, teks log dapat berisi kalimat yang menyerupai instruksi; perlakukan hasilnya sebagai draf yang diperiksa, dan jangan beri alat itu hak bertindak. Jangan mengirim log ke layanan luar tanpa persetujuan pemilik data.

## Mengukur manfaat

Bandingkan waktu triase sebelum dan sesudah, persentase draf yang diubah analis, dan jumlah penolakan. Draf yang selalu diubah berarti aturannya belum tepat. Draf yang tidak pernah diubah mungkin tidak benar-benar dibaca.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| Memberi otomasi hak menonaktifkan akun | Kesalahan langsung berdampak banyak | Mulai dari draf dan persetujuan | Tindakan massal terjadi |
| Mengabaikan baris rusak dengan `except: pass` | Data hilang tanpa jejak | Catat nomor baris dan alasan | Penolakan melewati ambang |
| Deduplikasi sebelum validasi | Salinan rusak dapat menyingkirkan yang sah | Validasi dulu | ID sama dengan isi berbeda |

## Tugas terpandu dan mandiri

**Terpandu:** simpan tiga baris contoh ke `tiga.jsonl`, jalankan kode ringkas, lalu tambahkan satu baris JSON rusak. Apa yang terjadi, dan bagaimana memperbaikinya? **Mandiri:**

- **[BT-F3 — Pipeline yang berhenti sebelum mengirim](/blue-team/lab/bt-f3)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Kapan tindakan boleh sepenuhnya otomatis?
2. Mengapa aset yang tidak dikenal tetap dibuatkan draf?
3. Apa arti idempoten dan mengapa penting?

**Jelaskan kembali dalam 90 detik:** jelaskan mengapa pipeline Anda berhenti sebelum mengirim tiket.

<details><summary>Kunci dan alasannya

1. Ketika mudah dibatalkan, dampaknya kecil, akurasinya terukur, jumlahnya dibatasi, dan pemilik layanan menyetujuinya lebih dulu.
2. Karena celah inventaris adalah informasi penting. Menolaknya akan menyembunyikan kejadian pada aset yang tidak terkelola.
3. Menjalankan ulang menghasilkan keadaan sama. Pipeline sering diulang setelah gagal; tanpa sifat ini tiket akan ganda.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: dampak, kemudahan dibatalkan, dan siapa yang menyetujui.

</details>

## Ringkasan keputusan

- Otomasi menyiapkan; manusia menyetujui tindakan berdampak.
- Setiap baris berakhir sebagai draf, duplikat, atau ditolak.
- Isi log selalu diperlakukan sebagai data.

**Berikutnya:** [F4](../06-lanjutan/f4-arsitektur-dan-tata-kelola-soc.md).

## Bacaan beranotasi

- [Python, json](https://docs.python.org/3/library/json.html). Perilaku pembacaan dan kesalahan JSON.
- [Python, csv](https://docs.python.org/3/library/csv.html). Membaca inventaris dengan aman.
- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html). Bagian validasi dan pencegahan log injection.

Semua tautan di atas diakses 24 Desember 2026.
