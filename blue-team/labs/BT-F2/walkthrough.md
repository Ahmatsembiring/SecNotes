# BT-F2 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Buka `deployment.yml` set contoh. Cari `image:`. Tag `:terbaru` dapat menunjuk isi berbeda besok. Digest `@sha256:` menunjuk isi yang tetap.
2. Cari `securityContext`. Hanya `allowPrivilegeEscalation: false` yang tertulis. `runAsNonRoot` tidak ada. Tidak tertulis berarti bergantung pada nilai bawaan image; catat sebagai belum terpenuhi.
3. Bandingkan dengan `kontrol.csv`. Belum terpenuhi: K301, K302. Terpenuhi 60%.
4. Gabungkan `komponen.csv` dengan `advisori.csv`. Komponen `pustaka-log` build 70 di bawah 90, jadi berita terdampak. Komponen itu transitif: pustaka-log. Tim aplikasi mungkin tidak merasa memakainya.
5. Buka `sumber-log.csv`. 1 sumber tidak dikumpulkan, yaitu audit API cluster. Akibatnya, "siapa yang mengubah deployment?" tidak terjawab.

## Membaca SBOM dengan jq

```bash
jq -r '.components[] | [.name, .version] | @tsv' sbom.json
```

SBOM memberi tahu apa yang ada di dalam, bukan apakah kelemahannya dapat dicapai oleh pengguna.
