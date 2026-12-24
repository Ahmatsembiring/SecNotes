---
description: "Menulis unit yang berjalan sebagai pengguna biasa"
labId: LAB-08
moduleRef: M08
labOs: "Linux dengan systemd"
labLevel: intermediate
minutes: 40
verified: tested
---

# LAB-08 — Membuat layanan dan timer sendiri

**Diuji** pada 2026-12-24 di container Ubuntu 24.04. Output di bawah adalah rekaman; PID, waktu, dan ukuran Anda akan berbeda.

## Informasi lab

| | |
|---|---|
| ID | LAB-08 |
| Sistem operasi | Linux dengan systemd |
| Tingkat | intermediate |
| Perkiraan waktu | 40 menit |
| Alat | systemd |
| Dataset | Skrip kecil buatan sendiri |
| Prasyarat | LAB-06 |

## Tujuan

- Menulis unit yang berjalan sebagai pengguna biasa.
- Mendiagnosis kegagalan 203/EXEC.
- Menjadwalkan dengan timer.

## Langkah

### 1. Tulis unit dengan kesalahan yang disengaja

```console
$ printf '[Unit]\nDescription=Hitung latihan\n\n[Service]\nType=oneshot\nUser=siswa\nExecStart=/usr/local/bin/hitung.sh\n' | sudo tee /etc/systemd/system/hitung.service >/dev/null; systemd-analyze verify /etc/systemd/system/hitung.service
hitung.service: Command /usr/local/bin/hitung.sh is not executable: No such file or directory
```

Program belum ada. Pemeriksaan menemukannya sebelum layanan dijalankan.

### 2. Lihat kegagalannya

```console
$ sudo systemctl daemon-reload; sudo systemctl start hitung; systemctl show hitung -p Result,ExecMainStatus
Job for hitung.service failed because the control process exited with error code.
See "systemctl status hitung.service" and "journalctl -xeu hitung.service" for details.
Result=exit-code
ExecMainStatus=203
```

Status 203 berarti program tidak dapat dijalankan.

### 3. Perbaiki

```console
$ printf '#!/bin/bash\necho "halo dari $(id -un), $(date +%%T)"\n' | sudo tee /usr/local/bin/hitung.sh >/dev/null; sudo chmod 755 /usr/local/bin/hitung.sh; sudo systemctl start hitung; journalctl -q -u hitung -n 3 -o cat --no-pager
halo dari siswa, 04:29:07
```

Pesan skrip otomatis masuk journal, dijalankan sebagai `siswa`.

### 4. Jadwalkan

```console
$ printf '[Unit]\nDescription=Jadwal hitung\n\n[Timer]\nOnCalendar=*:0/15\nPersistent=true\n\n[Install]\nWantedBy=timers.target\n' | sudo tee /etc/systemd/system/hitung.timer >/dev/null; sudo systemctl daemon-reload; sudo systemctl enable --now hitung.timer 2>&1; systemctl list-timers hitung.timer --no-pager | head -2
Created symlink /etc/systemd/system/timers.target.wants/hitung.timer → /etc/systemd/system/hitung.timer.
NEXT                        LEFT LAST PASSED UNIT         ACTIVATES
Thu 2026-12-24 04:30:00 UTC  52s -         - hitung.timer hitung.service
```

Yang diaktifkan adalah **timer**-nya, bukan service-nya.

## Interpretasi

`verify` menangkap kesalahan lebih awal. `Type=oneshot` cocok untuk tugas yang selesai sendiri, sehingga status `inactive (dead)` setelah berhasil adalah normal.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| `203/EXEC` padahal file ada | Periksa bit `x`, shebang, dan akhir baris CRLF. |
| Timer tidak berjalan | `systemctl list-timers --all` dan `systemd-analyze calendar`. |

## Pembersihan

`sudo systemctl disable --now hitung.timer; sudo rm /etc/systemd/system/hitung.{service,timer} /usr/local/bin/hitung.sh; sudo systemctl daemon-reload; sudo systemctl reset-failed`

## Pertanyaan evaluasi

1. Mengapa `daemon-reload` diperlukan?
2. Kelebihan timer ini dibanding cron?

<details><summary>Pembahasan</summary>

1. systemd menyimpan isi unit di memori; tanpa itu perubahan file tidak terbaca.
2. Log otomatis di journal, jadwal terlewat dikejar (`Persistent=true`), dan tidak tumpang tindih.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Diagnosis | 203 dihubungkan ke `ExecStart` | 4 |
| Hak minimum | `User=` bukan root | 3 |
| Jadwal | Timer tampil di `list-timers` | 3 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
