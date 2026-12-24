---
description: "Apa yang diukur, kapan memberi peringatan, dan bagaimana membuktikan backup."
moduleId: M17
---

# Memantau server

## Empat sinyal utama

| Sinyal | Pertanyaan | Contoh |
|---|---|---|
| Latensi | Berapa lama permintaan dilayani? | p95 < 500 ms |
| Lalu lintas | Berapa banyak permintaan? | permintaan/detik |
| Kesalahan | Berapa persen gagal? | 5xx < 1% |
| Kejenuhan | Seberapa penuh resource? | `available` RAM, antrean disk |

Tiga yang pertama dirasakan pengguna. CPU 95% tanpa kenaikan latensi bukan keadaan darurat; latensi naik dengan CPU 20% adalah masalah.

## Metrik host

| Resource | Metrik yang tepat | Yang menyesatkan |
|---|---|---|
| CPU | Load dibanding jumlah inti, `wa`, `st` | Persentase sesaat |
| Memori | `available`, `si/so` | `free` |
| Disk | Persentase pakai **dan** laju pertumbuhan, inode, `await` | `%util` saja |
| Jaringan | Error, drop, retransmisi (`ss -ti`, `ip -s link`) | Total byte |
| Layanan | Aktif, jumlah restart (`NRestarts`) | "Proses ada" |

## Health check

- **Liveness**: apakah proses masih hidup? Bila tidak, mulai ulang.
- **Readiness**: apakah siap melayani, termasuk koneksi database? Bila tidak, berhenti mengirim lalu lintas, tetapi jangan mulai ulang.

Menggabungkan keduanya menyebabkan seluruh aplikasi dimulai ulang bersamaan saat database lambat.

```bash
curl -fsS -m 3 -o /dev/null https://latihan.test/sehat || echo "GAGAL"
```

Periksa dari **luar** host juga. Server yang mati tidak dapat melaporkan kematiannya.

## Alert yang baik

Setiap alert harus menjawab: apa yang terjadi, seberapa parah, dan **apa yang harus dilakukan**. Bila tidak ada tindakan, jadikan laporan, bukan alert.

| Buruk | Baik |
|---|---|
| CPU > 80% | p95 > 1 detik selama 10 menit |
| Disk > 80% | Disk akan penuh dalam 24 jam menurut laju saat ini |
| Ada baris ERROR | Rasio 5xx > 2% selama 5 menit |

## Memantau log

Kirim log ke server terpisah, samakan waktunya (NTP, UTC), dan pantau juga **ketiadaan** log: sumber yang mendadak diam sering berarti gangguan, atau seseorang mematikan pencatatan.

## Verifikasi backup

| Tingkat | Bukti |
|---|---|
| 1 | Tugas berakhir dengan exit 0 |
| 2 | File ada, ukurannya wajar, checksum cocok |
| 3 | Dapat dipulihkan ke lingkungan uji |
| 4 | Aplikasi berjalan dengan data hasil pemulihan |

Hanya tingkat 3 dan 4 yang membuktikan backup. Lakukan minimal tiap triwulan dan catat lamanya.

## Referensi

- [Google SRE Book: Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)
- [Prometheus documentation](https://prometheus.io/docs/introduction/overview/)
