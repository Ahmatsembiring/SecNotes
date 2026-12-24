---
description: "Pengantar Windows dan Linux bagi analis pemula: pengguna, grup, proses, layanan, izin berkas, sinkronisasi waktu, dan cara membandingkan keadaan host dengan acuan."
moduleId: A3
competency: "Membaca akun, grup, proses, layanan, izin, dan waktu pada dua sistem, lalu membandingkannya dengan acuan."
level: A
prerequisites: [A2]
readMinutes: 20
practiceMinutes: 55
tools: ["Tabel di browser","PowerShell","Shell Linux"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "Windows 11 (PowerShell 5.1); Ubuntu 26.04 di WSL2 (systemd 259)"
verified: 2026-12-24
evidence: "Inventaris dua host dan catatan penyimpangan beserta pertanyaannya."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related: []
---

# A3 — Windows dan Linux untuk pembela

Dua host akan masuk pemantauan. Administrator berkata, "Keduanya standar." Anda melihat layanan log berhenti di satu host dan jamnya meleset tiga menit.

**Pilih satu untuk ditangani lebih dulu:** akun Guest yang aktif, port 8080 yang terbuka, atau layanan log yang berhenti? Tulis alasannya.

<details><summary>Bandingkan jawaban Anda

Layanan log yang berhenti layak didahulukan. Tanpa log, Anda tidak dapat menilai apakah akun Guest pernah dipakai atau port 8080 pernah diakses. Selisih jam menyusul karena memengaruhi urutan semua kejadian. Port tanpa acuan belum tentu salah. Pilihan akun Guest masih dapat dibela bila host itu dipakai umum, asalkan celah log tetap dilaporkan.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) menjelaskan pengguna, grup, proses, dan layanan, (2) membaca izin dasar pada dua sistem, (3) membandingkan keadaan host dengan acuan, (4) mengenali penyimpangan yang merusak bukti.

> **Prasyarat:** [A2](../01-fondasi/a2-perjalanan-permintaan.md).  Membaca sekitar 20 menit; praktik sekitar 55 menit. Keduanya perkiraan penulis.

## Konsep yang sama, nama yang berbeda

| Konsep | Windows | Linux | Mengapa penting bagi pembela |
|---|---|---|---|
| Identitas | Akun lokal atau domain, memiliki SID | Pengguna, memiliki UID | "Siapa" pada setiap log |
| Kelompok hak | Grup, misalnya Administrators | Grup, misalnya sudo | Penambahan anggota berarti penambahan hak |
| Hak tertinggi | SYSTEM, Administrator | root (UID 0) | Proses dengan hak ini berdampak ke seluruh host |
| **Proses** (program yang berjalan) | PID, proses induk | PID, PPID | Hubungan induk–anak menjelaskan asal program |
| **Layanan** (program latar belakang) | Service Control Manager | systemd unit | Layanan yang berhenti dapat memutus bukti |
| Izin berkas | ACL (daftar izin per identitas) | rwx untuk pemilik, grup, lainnya; ACL opsional | Siapa yang dapat membaca atau mengubah |
| Log utama | Event Log | journald, sering ditambah syslog | Sumber timeline |

Pembahasan mendalam setiap sistem berada di [jalur Operating System Security](/operating-system-security). Modul ini mengambil bagian yang diperlukan untuk membaca bukti.

> **Analogi:** proses seperti pegawai yang sedang bertugas, akun seperti kartu identitasnya, dan izin seperti daftar ruangan yang boleh dimasuki. Batas analoginya: satu program dapat berjalan sebagai beberapa proses sekaligus dengan identitas berbeda, dan sebuah layanan dapat bekerja tanpa ada orang yang login.

## Membaca izin

Pada Linux, `0640` dibaca per digit setelah nol pertama: pemilik 6 (4 baca + 2 tulis), grup 4 (baca), lainnya 0. `0644` menambahkan hak baca untuk **semua pengguna lokal**. Satu digit itu menentukan apakah berkas konfigurasi berisi rahasia terbuka.

Pada Windows, izin berbentuk daftar **Allow** dan **Deny** untuk tiap akun atau grup, dan sering diwariskan dari folder di atasnya. Karena itu periksa grupnya juga, bukan hanya nama akun.

## Waktu adalah bagian dari bukti

Log dari dua host hanya dapat diurutkan bila jamnya selaras. Selisih 184 detik membuat login terlihat terjadi setelah berkas dibaca. Catat tiga hal: waktu menurut host, waktu acuan, dan selisihnya. Jangan mengubah waktu di dalam log.

## Contoh dikerjakan: memeriksa satu temuan

Data latihan: grup `sudo` pada SRV-WEB-01 berisi `ops.sari;deploy`, acuannya `ops.sari`, dengan tiket CHG-0512.

1. **Fakta:** `deploy` memiliki hak sudo dan berbeda dari acuan.
2. **Penjelasan yang tersedia:** ada nomor perubahan.
3. **Yang harus dicocokkan:** apakah CHG-0512 memang meminta hak itu, untuk host itu, dan sampai kapan.
4. **Belum diketahui:** apakah hak itu masih diperlukan.
5. **Keputusan:** status "menunggu konfirmasi", bukan "aman" dan bukan "pelanggaran".

## Mengumpulkan keadaan secara aman

Perintah berikut hanya membaca. Jalankan pada komputer sendiri.

```powershell
Get-LocalUser | Select-Object Name, Enabled, LastLogon
Get-Process | Sort-Object StartTime -Descending -ErrorAction SilentlyContinue | Select-Object -First 5 Name, Id, StartTime
Get-Service EventLog, W32Time | Select-Object Name, Status, StartType
```

```bash
id
ps -eo pid,ppid,user,lstart,cmd --sort=-start_time | head -6
systemctl is-active systemd-journald
timedatectl
```

`Get-Process` tanpa hak administrator tidak dapat membaca `StartTime` untuk sebagian proses sistem; kolomnya kosong. Itu keterbatasan hak, bukan tanda bahaya. Pada WSL2, waktu mengikuti host Windows, sehingga `timedatectl` dapat menampilkan status sinkronisasi yang berbeda dari Linux penuh.

Keluaran perintah menunjukkan **keadaan saat ini**. Program yang berjalan lima menit lalu dan sudah selesai tidak akan terlihat. Riwayat berasal dari log, yang dibahas di tingkat B.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| Menandai semua perbedaan sebagai ancaman | Banyak perbedaan berasal dari perubahan sah atau acuan usang | Cocokkan dengan tiket dan tanya pemilik | Hak administrator bertambah tanpa penjelasan |
| Menganggap sepi berarti sehat | Layanan log mungkin berhenti | Periksa layanan log dan waktu terakhir | Host penting tidak mengirim log |
| Mencocokkan nama grup berbahasa Inggris saja | Nama grup bawaan mengikuti bahasa Windows | Pakai `Get-LocalGroup` atau SID | Grup istimewa tidak dapat dipastikan isinya |

## Tugas terpandu dan mandiri

**Terpandu:** jalankan perintah di atas pada komputer Anda. Tulis lima baris inventaris dengan kolom objek, keadaan, acuan, dan pertanyaan. Samarkan nama akun sebelum membagikannya. **Mandiri:** kerjakan lab berikut.

- **[BT-A3 — Inventaris dua host latihan](/blue-team/lab/bt-a3)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Apa beda proses dan layanan?
2. Mengapa selisih jam lebih berbahaya daripada kelihatannya?
3. Host menunjukkan port 8080 terbuka tanpa acuan. Apa status temuan itu?

**Jelaskan kembali dalam 90 detik:** jelaskan mengapa layanan log yang berhenti dapat lebih mendesak daripada akun yang tidak semestinya aktif.

<details><summary>Kunci dan alasannya

1. Proses adalah program yang sedang berjalan. Layanan adalah pekerjaan latar belakang yang dikelola sistem dan dijalankan sebagai satu atau beberapa proses. Layanan dapat terdaftar tanpa sedang berjalan.
2. Karena memengaruhi urutan sebab-akibat pada semua penyelidikan lintas host, dan kesalahannya tidak terlihat bila Anda hanya membaca satu host.
3. Belum dinilai. Cari proses yang membukanya, pemilik, dan kebutuhannya. Setelah itu baru ditentukan apakah ia perubahan sah, kelupaan, atau masalah.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: hubungan antara bukti yang hilang dan kemampuan menilai temuan lain.

</details>

## Ringkasan keputusan

- Bandingkan dengan acuan. Tanpa acuan, statusnya "belum dinilai".
- Dahulukan penyimpangan yang merusak bukti: log dan waktu.
- Perintah membaca keadaan sekarang; riwayat ada di log.

**Berikutnya:** [A4](../01-fondasi/a4-event-log-alert-incident.md).

## Bacaan beranotasi

- [Microsoft Learn, Get-LocalUser](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.localaccounts/get-localuser). Dokumentasi resmi cmdlet akun lokal.
- [systemd, systemctl(1)](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html). Status dan pengelolaan unit.
- [Microsoft Learn, systemd di WSL](https://learn.microsoft.com/en-us/windows/wsl/systemd). Perbedaan WSL dengan Linux penuh dan cara memeriksa systemd.
- [RFC 3227](https://www.rfc-editor.org/rfc/rfc3227). Panduan pengumpulan bukti; memuat anjuran mencatat selisih jam.

Semua tautan di atas diakses 24 Desember 2026.
