---
description: "Menjalankan dan memahami skrip"
labId: LAB-11
moduleRef: M11
labOs: "Linux"
labLevel: intermediate
minutes: 45
verified: tested
---

# LAB-11 — Skrip laporan dan integritas

**Diuji** pada 2026-12-24 di container Ubuntu 24.04. Output di bawah adalah rekaman; PID, waktu, dan ukuran Anda akan berbeda.

## Informasi lab

| | |
|---|---|
| ID | LAB-11 |
| Sistem operasi | Linux |
| Tingkat | intermediate |
| Perkiraan waktu | 45 menit |
| Alat | Bash, ShellCheck (opsional) |
| Dataset | `laboratories/skrip`, dataset latihan |
| Prasyarat | LAB-04; salin folder `skrip` ke `~/skrip` |

## Tujuan

- Menjalankan dan memahami skrip.
- Memeriksa penanganan kesalahan.
- Mendeteksi perubahan file.

## Langkah

### 1. Periksa sebelum menjalankan

```console
$ bash -n ~/skrip/ringkas-log.sh && echo "sintaks benar"; sed -n '1,7p' ~/skrip/ringkas-log.sh
sintaks benar
#!/usr/bin/env bash
# Merangkum log akses web format "combined".
set -euo pipefail

log=${1:?Pemakaian: $0 FILE_LOG}
[[ -r $log ]] || { echo "Tidak dapat membaca: $log" >&2; exit 2; }
```

Baca dulu, baru jalankan.

### 2. Jalankan dengan input benar dan salah

```console
$ ~/skrip/ringkas-log.sh log/akses.log | head -4; ~/skrip/ringkas-log.sh tidak-ada.log; echo "exit=$?"
Total permintaan: 16
Per status:
  200 6
  401 4
Tidak dapat membaca: tidak-ada.log
exit=2
```

Kesalahan ditulis ke stderr dan exit status 2.

### 3. Buat baseline

```console
$ ~/skrip/integritas.sh buat proyek dasar.txt; ~/skrip/integritas.sh periksa proyek dasar.txt; echo "exit=$?"
Baseline: 4 file
Utuh
exit=0
```

Keadaan acuan.

### 4. Ubah dan deteksi

```console
$ echo "debug = true" >> proyek/src/config.ini; ~/skrip/integritas.sh periksa proyek dasar.txt; echo "exit=$?"; diff <(tail -1 proyek/src/config.ini) <(echo "debug = true") && echo "perubahan dikenali"
BERUBAH ./src/config.ini
exit=1
perubahan dikenali
```

Hash menunjukkan **file mana**; `diff` menunjukkan **apa** yang berubah.

## Interpretasi

Skrip yang baik gagal dengan jelas. Exit status memungkinkan skrip lain, cron, atau pemantau mengambil keputusan tanpa membaca teksnya.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| `Permission denied` | `chmod +x ~/skrip/*.sh`. |
| `bad interpreter: ^M` | Ubah akhir baris: `sed -i 's/\r$//' ~/skrip/*.sh`. |

## Pembersihan

`rm dasar.txt` dan kembalikan `config.ini` dari dataset.

## Pertanyaan evaluasi

1. Mengapa baseline sebaiknya disimpan di host lain?
2. Apa akibat menghapus `pipefail`?

<details><summary>Pembahasan</summary>

1. Orang yang mampu mengubah file juga mampu membuat ulang baseline pada mesin yang sama.
2. Kegagalan `awk` atau `grep` di tengah pipeline tertutup oleh keberhasilan command terakhir.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Membaca kode | Tiga baris pertama dijelaskan | 3 |
| Uji negatif | Exit 2 dibuktikan | 3 |
| Deteksi | Perubahan ditemukan dan dijelaskan | 4 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
