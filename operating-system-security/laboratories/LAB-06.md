---
description: "Mengamati proses buatan sendiri"
labId: LAB-06
moduleRef: M06
labOs: "Linux"
labLevel: fundamental
minutes: 25
verified: tested
---

# LAB-06 — Proses, prioritas, dan sinyal

**Diuji** pada 2026-12-24 di container Ubuntu 24.04. Output di bawah adalah rekaman; PID, waktu, dan ukuran Anda akan berbeda.

## Informasi lab

| | |
|---|---|
| ID | LAB-06 |
| Sistem operasi | Linux |
| Tingkat | fundamental |
| Perkiraan waktu | 25 menit |
| Alat | procps |
| Dataset | Proses latihan buatan sendiri |
| Prasyarat | LAB-01 |

## Tujuan

- Mengamati proses buatan sendiri.
- Mengubah prioritas.
- Menghentikan dengan rapi dan membaca exit status.

## Langkah

### 1. Buat beban latihan

```console
$ sh -c 'while :; do :; done' & pid=$!; sleep 2; ps -p $pid -o pid,ppid,stat,ni,pcpu,cmd
    PID    PPID STAT  NI %CPU CMD
   5215    5200 R      0  100 sh -c while :; do :; done
```

Perulangan kosong memakai satu inti penuh. `R` berarti sedang berjalan.

### 2. Lihat pemakaian terkini

```console
$ top -b -n 1 -p $pid | tail -2
    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
   5215 siswa     20   0    2808   1832   1732 R 100.0   0.0   0:02.21 sh
```

Pastikan PID-nya milik proses latihan.

### 3. Turunkan prioritas

```console
$ renice -n 15 -p $pid; ps -o pid,ni -p $pid
5215 (process ID) old priority 0, new priority 15
    PID  NI
   5215  15
```

Proses mengalah bila CPU diperebutkan.

### 4. Jeda dan lanjutkan

```console
$ kill -STOP $pid; ps -o stat= -p $pid; kill -CONT $pid; ps -o stat= -p $pid
TN
RN
```

`T` berarti dijeda.

### 5. Hentikan dan baca statusnya

```console
$ kill $pid; wait $pid; echo "exit=$?"
exit=143
```

143 = 128 + 15 (SIGTERM).

## Interpretasi

Mengubah prioritas tidak mengurangi `%CPU` bila tidak ada pesaing. Exit status 143 membuktikan proses berakhir karena permintaan, bukan kesalahan.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| `No such process` | Shell baru tidak mengenal `$pid`; cari dengan `pgrep -af 'while :'`. |
| Kipas laptop tetap kencang | Pastikan proses latihan sudah berakhir: `ps -p $pid`. |

## Pembersihan

`kill $pid` bila masih berjalan.

## Pertanyaan evaluasi

1. Mengapa tidak langsung memakai `kill -9`?
2. Mengapa `%CPU` tetap sekitar 100% setelah `renice`?

<details><summary>Pembahasan</summary>

1. SIGKILL tidak dapat ditangani, sehingga program tidak sempat menutup file atau menyimpan data.
2. Nilai nice hanya berpengaruh ketika ada proses lain yang memperebutkan inti yang sama.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Target benar | PID diverifikasi sebelum sinyal dikirim | 4 |
| Urutan | TERM dipakai lebih dulu | 3 |
| Exit status | 143 dijelaskan | 3 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
