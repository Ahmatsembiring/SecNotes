---
description: "Image dan digest, konteks keamanan, rahasia, audit cluster, rantai pasok CI/CD, SBOM, dan sumber log deployment."
moduleId: F2
competency: "Menilai manifest, komponen, rahasia, dan sumber log sebuah deployment."
level: F
prerequisites: [F1]
readMinutes: 20
practiceMinutes: 80
tools: ["Tabel di browser","Editor teks","jq"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "Kubernetes (dokumentasi, Desember 2026); CycloneDX 1.7; SLSA 1.2"
verified: 2026-12-24
evidence: "Penilaian kontrol per baris manifest dan peta celah log."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related:
  - owasp-top10/A06-vulnerable-components.md
  - owasp-top10/A08-integrity-failures.md
  - owasp-mobile-top10/M02-inadequate-supply-chain-security.md
---

# F2 — Container, Kubernetes, CI/CD, dan SBOM

Aplikasi yang "tidak berubah sejak bulan lalu" tiba-tiba berperilaku berbeda setelah pod dimulai ulang. Manifest-nya sama persis.

**Bagaimana mungkin?** Lihat baris `image: registry.arunika.example/portal:terbaru`.

<details><summary>Bandingkan jawaban Anda

Tag `terbaru` dapat menunjuk image berbeda dari waktu ke waktu. Saat pod dimulai ulang, node dapat menarik image baru dengan tag yang sama. Digest menunjuk isi yang tetap.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) membaca manifest dari sudut keamanan, (2) membedakan tag dan digest, (3) memakai SBOM tanpa melebih-lebihkannya, (4) memetakan sumber log ke pertanyaan insiden.

> **Prasyarat:** [F1](../06-lanjutan/f1-cloud-dan-iam.md).  Membaca sekitar 20 menit; praktik sekitar 80 menit. Keduanya perkiraan penulis.

## Dari kode ke pod

```mermaid
flowchart LR
    G[Git] --> C[CI: bangun dan uji]
    C --> I[Image + digest + SBOM]
    I --> R[(Registry)]
    R --> K[Cluster]
    K --> P[Pod]
    C -. catatan CI .-> L[(Log)]
    R -. log registry .-> L
    K -. audit API dan event .-> L
    P -. log aplikasi .-> L
```

Versi teks: kode dibangun oleh CI menjadi image, disimpan di registry, lalu dijalankan cluster sebagai pod. Setiap langkah meninggalkan log yang menjawab pertanyaan berbeda.

- **Image** adalah paket berisi aplikasi dan ketergantungannya. **Container** adalah image yang berjalan sebagai proses terisolasi.
- **Pod** adalah satuan terkecil yang dijalankan Kubernetes.
- **Tag** adalah nama yang dapat dipindahkan. **Digest** (`@sha256:…`) adalah sidik jari isi.

> **Analogi:** tag seperti tulisan "menu hari ini" di papan; digest seperti foto hidangan tertentu. Batas analoginya: digest menjamin isinya sama, bukan bahwa isinya aman.

## Kontrol yang dibaca dari manifest

| Baris | Risiko bila tidak ada | Yang diharapkan |
|---|---|---|
| `runAsNonRoot: true` | Proses berjalan sebagai root di container | Ditulis dan image mendukungnya |
| `allowPrivilegeEscalation: false` | Proses dapat memperoleh hak lebih | Ditulis |
| `resources.limits` | Satu pod menghabiskan node | Ada batas |
| `secretKeyRef` | Rahasia tertulis di manifest dan Git | Merujuk Secret atau pengelola rahasia |
| Image dengan digest | Isi berubah tanpa terlihat | Digest dari hasil CI |

[Pod Security Standards](https://kubernetes.io/docs/concepts/security/pod-security-standards/) mengelompokkan pengaturan menjadi Privileged, Baseline, dan Restricted.

**Secret** Kubernetes memakai base64, yaitu pengodean, bukan enkripsi. [Dokumentasinya](https://kubernetes.io/docs/concepts/configuration/secret/) menyatakan bahwa secara bawaan Secret disimpan tanpa enkripsi di etcd. Aktifkan enkripsi, batasi pembacaan, dan ganti rahasia yang pernah masuk Git.

## Contoh dikerjakan

```yaml
containers:
  - name: berita
    image: registry.arunika.example/berita:2.1
    env:
      - name: API_KEY
        value: "DIHAPUS-SAAT-SANITASI"
```

| Fakta | Risiko | Perbaikan | Uji |
|---|---|---|---|
| Image memakai tag | Isi dapat berubah | Pakai digest | Digest pod sama dengan catatan CI |
| Rahasia ditulis sebagai nilai | Terbaca di Git dan API | Pindahkan **dan ganti** | Nilai lama ditolak |
| Tidak ada securityContext | Bergantung pada bawaan image | Tulis eksplisit | Pod berjalan sebagai bukan root |

Belum diketahui: apakah cluster memiliki kebijakan yang menolak konfigurasi ini.

## SBOM dan rantai pasok

**SBOM** (*Software Bill of Materials*) adalah daftar komponen. [CycloneDX](https://cyclonedx.org/) dan SPDX adalah format yang umum. SBOM menjawab "di mana kita memakai komponen X?" dengan cepat, termasuk dependensi **transitif** yang dibawa pustaka lain.

SBOM tidak menjawab apakah kelemahannya dapat dicapai, dan hanya setepat proses pembuatannya. [SLSA](https://slsa.dev/) menambahkan pertanyaan lain: dapatkah kita membuktikan image ini dibangun dari kode itu oleh sistem build itu?

## Peta log

| Pertanyaan insiden | Sumber |
|---|---|
| Siapa mengubah deployment atau membaca Secret? | Audit API cluster |
| Image mana yang berjalan? | Status pod, registry |
| Dari commit mana asalnya? | Catatan CI |
| Mengapa pod dimulai ulang? | Event cluster (biasanya disimpan singkat) |
| Apa yang dilakukan pengguna? | Log aplikasi |

[Audit Kubernetes](https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/) memiliki tingkat None, Metadata, Request, dan RequestResponse. Untuk Secret, pakai Metadata agar nilainya tidak ikut tercatat.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| Mengira base64 itu enkripsi | Siapa pun dapat mengembalikannya | Batasi akses, enkripsi etcd, ganti rahasia | Rahasia produksi pernah masuk Git |
| "Punya SBOM, berarti aman" | SBOM hanya daftar | Cocokkan dengan advisori dan pemilik | Komponen kritis tanpa pemilik |
| Mengandalkan event cluster saat insiden | Retensinya singkat | Kirim ke penyimpanan log | Kejadian lebih tua daripada retensi |

## Tugas terpandu dan mandiri

**Terpandu:** perbaiki potongan manifest di atas di editor. Jangan menerapkannya ke cluster. **Mandiri:**

- **[BT-F2 — Menilai rilis dari manifest dan SBOM](/blue-team/lab/bt-f2)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Apa yang dijamin digest, dan apa yang tidak?
2. Rahasia ditemukan di riwayat Git. Cukupkah menghapus commit-nya?
3. Mengapa dependensi transitif sering terlewat?

**Jelaskan kembali dalam 90 detik:** jelaskan mengapa manifest yang sama dapat menjalankan program berbeda.

<details><summary>Kunci dan alasannya

1. Digest menjamin isi image sama dengan yang ditunjuk. Digest tidak menjamin image bebas kelemahan atau dibangun dari kode yang benar.
2. Tidak. Salinan mungkin sudah tersebar. Ganti rahasianya, lalu bersihkan riwayat bila diperlukan.
3. Tidak tertulis langsung di daftar proyek. SBOM atau pohon dependensi memperlihatkannya.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: beda tag dan digest.

</details>

## Ringkasan keputusan

- Tulis kontrol secara eksplisit; jangan bergantung pada bawaan.
- Memindahkan rahasia selalu disertai penggantian.
- Mulai peta log dari pertanyaan insiden.

**Berikutnya:** [F3](../06-lanjutan/f3-otomasi-soc.md).

## Bacaan beranotasi

- [Kubernetes, Pod Security Standards](https://kubernetes.io/docs/concepts/security/pod-security-standards/). Tiga tingkat kebijakan pod.
- [Kubernetes, Auditing](https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/). Tingkat dan kebijakan audit.
- [NIST SP 800-190](https://csrc.nist.gov/pubs/sp/800/190/final). Risiko dan perlindungan container (2017).
- [SLSA](https://slsa.dev/). Tingkat jaminan rantai pasok build.

Semua tautan di atas diakses 24 Desember 2026.
