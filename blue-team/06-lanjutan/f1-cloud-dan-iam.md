---
description: "Tanggung jawab bersama, identitas cloud, hak minimum, jejak audit, akses root, dan biaya observabilitas."
moduleId: F1
competency: "Meninjau peristiwa cloud dan izin, lalu mengusulkan hak minimum beserta dampak operasionalnya."
level: F
prerequisites: [C4, E4]
readMinutes: 20
practiceMinutes: 80
tools: ["Tabel di browser","jq"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "AWS CloudTrail (dokumentasi, diakses Desember 2026)"
verified: 2026-12-24
evidence: "Usulan hak minimum dengan bukti pemakaian, dampak, dan rollback."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related:
  - owasp-top10/A01-broken-access-control.md
---

# F1 — Cloud, IAM, dan jejak audit

Role backup memiliki izin menghapus objek di semua bucket. Dalam satu hari log, izin itu tidak pernah dipakai. Rekan berkata, "Cabut saja sekarang."

**Apa yang mungkin rusak bila Anda setuju?**

<details><summary>Bandingkan jawaban Anda

Pembersihan backup lama mungkin berjalan bulanan. Satu hari log tidak memuatnya. Cari pemilik dan jadwal, persempit cakupannya ke bucket cadangan, lalu cabut bertahap dengan uji.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) membagi tanggung jawab penyedia dan pelanggan, (2) membaca peristiwa audit cloud, (3) membandingkan izin diberikan dengan izin dipakai, (4) merencanakan pencabutan bertahap.

> **Prasyarat:** [C4](../03-operasi-soc/c4-email-identitas-dan-akses.md), [E4](../05-respons/e4-hardening-dan-patch.md).  Membaca sekitar 20 menit; praktik sekitar 80 menit. Keduanya perkiraan penulis.

## Siapa bertanggung jawab atas apa

Penyedia mengamankan **infrastruktur** cloud: gedung, perangkat keras, dan layanan dasarnya. Pelanggan mengamankan **pemakaiannya**: identitas, izin, data, konfigurasi, dan pencatatan. Batasnya bergeser menurut layanan. Pada mesin virtual Anda mengurus sistem operasi; pada penyimpanan objek Anda mengurus kebijakan akses dan datanya. Lihat [model tanggung jawab bersama AWS](https://aws.amazon.com/compliance/shared-responsibility-model/).

> **Analogi:** menyewa ruang di gedung perkantoran. Pengelola menjaga gerbang dan listrik; Anda mengunci pintu ruang sendiri. Batas analoginya: satu perubahan kebijakan di cloud dapat membuka "pintu" ke seluruh internet dalam hitungan detik, tanpa ada yang melihat pintunya terbuka.

## Identitas adalah batas utama

| Istilah | Arti |
|---|---|
| **IAM** | Pengelolaan identitas dan izin |
| **Role** | Identitas sementara yang dipakai layanan atau orang |
| **Kebijakan** | Aksi apa, pada sumber daya mana, dengan syarat apa |
| **Root** | Identitas pemilik akun dengan hak penuh; dipakai seminimal mungkin dan dilindungi MFA |
| **Kunci akses** | Kredensial jangka panjang; hindari bila role tersedia |

Kebijakan memiliki dua dimensi yang ditinjau terpisah: **aksi** (`s3:DeleteObject`) dan **cakupan** (`*` atau satu bucket). Mempersempit cakupan sering lebih aman daripada langsung mencabut aksi.

## Membaca jejak audit

```json
{"eventTime":"2026-05-26T07:00:00Z","eventSource":"s3.amazonaws.com","eventName":"PutBucketPolicy",
 "userIdentity":{"type":"IAMUser","arn":"arn:aws:iam::000000000000:user/op_3"},
 "sourceIPAddress":"198.51.100.24","readOnly":false,"errorCode":null}
```

Contoh buatan, mengikuti nama field [CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-record-contents.html).

1. **Kapan:** 14.00 WIB. `eventTime` memakai UTC.
2. **Siapa:** pengguna op_3. Akun dapat dipakai orang lain.
3. **Apa:** mengubah kebijakan bucket; `readOnly` false.
4. **Dari mana:** alamat di luar kampus. Untuk panggilan yang dibuat layanan cloud sendiri, kolom ini dapat berisi nama layanan.
5. **Berhasil?** Tidak ada `errorCode`.
6. **Belum diketahui:** isi kebijakannya. Lihat `requestParameters`.

`AccessDenied` juga bermakna: pekerjaan yang salah konfigurasi, atau seseorang mencoba hal yang bukan haknya. Pola, identitas, dan waktunya yang membedakan.

## Izin diberikan dan izin dipakai

```mermaid
flowchart LR
    G[Izin diberikan] --> S[Bandingkan]
    U[Izin dipakai pada periode] --> S
    S --> K[Kandidat]
    K --> O{Pemilik dan jadwal jarang?}
    O -- dibutuhkan --> P[Persempit cakupan]
    O -- tidak --> C[Cabut bertahap, uji, siap rollback]
```

Versi teks: selisih antara yang diberikan dan yang dipakai adalah kandidat. Pemilik memastikan pekerjaan yang jarang berjalan, lalu izin dipersempit atau dicabut bertahap.

Dua jebakan: nama operasi pada log tidak selalu sama dengan nama izin, dan identitas lain dapat memakai izin bernama sama.

## Biaya observabilitas

Peristiwa pengelolaan (membuat, mengubah, menghapus) jumlahnya kecil dan nilainya tinggi. Peristiwa data (membaca objek) jumlahnya besar. Catat penuh untuk data rahasia, sebagian untuk lainnya, dan tulis risikonya. Lindungi jejak audit di akun terpisah agar pengubah sistem tidak dapat menghapus catatannya.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| Mencabut izin berdasarkan satu hari log | Pekerjaan jarang tidak terlihat | Perpanjang pengamatan dan tanya pemilik | Izin sangat luas dan tidak bertuan |
| Menghitung izin tanpa menyaring identitas | Pemakaian orang lain ikut terhitung | Saring role yang ditinjau | Satu kunci dipakai banyak layanan |
| "Cloud aman karena penyedianya besar" | Konfigurasi milik pelanggan | Tinjau IAM, data publik, dan pencatatan | Data rahasia terbuka |

## Tugas terpandu dan mandiri

**Terpandu:** untuk peristiwa contoh di atas, tulis satu pertanyaan kepada op_3 yang tidak menuduh. **Mandiri:** lab ini memakai data lokal; tidak memerlukan akun cloud.

- **[BT-F1 — Hak cloud yang tidak pernah dipakai](/blue-team/lab/bt-f1)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Mana yang ditinjau lebih dulu: aksi luas pada satu bucket atau satu aksi pada semua bucket?
2. Mengapa jejak audit disimpan di akun terpisah?
3. Apa risiko pencabutan izin serentak?

**Jelaskan kembali dalam 90 detik:** jelaskan pembagian tanggung jawab cloud kepada kepala perpustakaan.

<details><summary>Kunci dan alasannya

1. Tergantung aksinya. Hapus pada semua bucket biasanya lebih berbahaya daripada baca pada satu bucket. Jelaskan dampak terburuk masing-masing.
2. Agar administrator atau penyusup pada satu akun tidak dapat menghapus catatan perbuatannya.
3. Beberapa pekerjaan gagal bersamaan dan penyebabnya sulit dibedakan. Lakukan satu per satu dengan uji.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: apa yang dijaga penyedia dan apa yang harus dijaga kampus.

</details>

## Ringkasan keputusan

- Tinjau aksi dan cakupan secara terpisah.
- Tidak dipakai dalam log berarti kandidat, belum keputusan.
- Lindungi pencatatan dari pihak yang dicatat.

**Berikutnya:** [F2](../06-lanjutan/f2-container-cicd-dan-sbom.md).

## Bacaan beranotasi

- [AWS, CloudTrail record contents](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-record-contents.html). Arti resmi tiap field.
- [AWS, Shared Responsibility Model](https://aws.amazon.com/compliance/shared-responsibility-model/). Pembagian tanggung jawab.
- [AWS, Security best practices in IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html). Rekomendasi penyedia tentang hak minimum dan MFA.

Semua tautan di atas diakses 24 Desember 2026.
