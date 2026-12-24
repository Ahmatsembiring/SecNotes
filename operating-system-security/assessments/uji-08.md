---
description: "Delapan soal modul M08 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M08
---

# Uji M08 — Linux Service Management

Kerjakan setelah membaca modul dan menyelesaikan [LAB-08](../laboratories/LAB-08.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-08-01
type: single
level: beginner
question: "Command untuk menjalankan layanan sekarang **dan** setiap boot?"
options:
  - text: "`systemctl enable --now nginx`"
    correct: true
    why: "Menggabungkan `enable` dan `start`."
  - text: "`systemctl start nginx`"
    why: "Hanya sekarang."
  - text: "`systemctl enable nginx`"
    why: "Hanya saat boot berikutnya."
ref: "Modul M08: systemd dan unit file"
review: "Baca ulang \"systemd dan unit file\", lalu ulangi LAB-08 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-08-02
type: single
level: fundamental
question: "Setelah menyunting file unit, apa yang harus dijalankan?"
options:
  - text: "Reboot"
    why: "Tidak perlu."
  - text: "`systemctl reload` saja"
    why: "Itu memuat ulang konfigurasi aplikasi, bukan unit."
  - text: "`systemctl daemon-reload`, lalu restart layanan"
    correct: true
    why: "systemd menyimpan isi unit di memori."
ref: "Modul M08: systemd dan unit file"
review: "Baca ulang \"systemd dan unit file\", lalu ulangi LAB-08 sebelum mencoba lagi."
```

## Soal 3: Membaca output

```quiz
id: uji-08-03
type: output
level: intermediate
question: "Apa penyebab paling mungkin?"
code: "$ systemctl show hitung -p Result,ExecMainStatus\nResult=exit-code\nExecMainStatus=203"
lang: console
options:
  - text: "Program pada `ExecStart` tidak ada atau tidak dapat dijalankan"
    correct: true
    why: "203/EXEC. Periksa path, izin `x`, shebang, dan CRLF."
  - text: "Port sudah dipakai"
    why: "Itu kesalahan dari aplikasi, biasanya exit 1."
  - text: "Pengguna pada `User=` tidak ada"
    why: "Itu 217/USER."
ref: "Modul M08: systemd dan unit file"
review: "Baca ulang \"systemd dan unit file\", lalu ulangi LAB-08 sebelum mencoba lagi."
```

## Soal 4: Praktik

```quiz
id: uji-08-04
type: input
level: intermediate
question: "Jadwal cron untuk setiap Senin pukul 02.30? (lima kolom)"
explanation: "Urutannya menit, jam, tanggal, bulan, hari."
hint: "menit jam tanggal bulan hari"
accept: ["30 2 * * 1", "30 2 * * mon", "30 02 * * 1"]
ref: "Modul M08: Penjadwalan: cron dan systemd timer"
review: "Baca ulang \"Penjadwalan: cron dan systemd timer\", lalu ulangi LAB-08 sebelum mencoba lagi."
```

## Soal 5: Benar atau salah

```quiz
id: uji-08-05
type: truefalse
level: fundamental
statement: "Skrip cron yang berjalan di terminal pasti berjalan juga di cron."
explanation: "PATH dan environment cron jauh lebih sempit, dan direktori kerjanya berbeda. Gunakan path lengkap."
answer: false
ref: "Modul M08: Penjadwalan: cron dan systemd timer"
review: "Baca ulang \"Penjadwalan: cron dan systemd timer\", lalu ulangi LAB-08 sebelum mencoba lagi."
```

## Soal 6: Konsep

```quiz
id: uji-08-06
type: single
level: intermediate
question: "Apa kelebihan `Persistent=true` pada timer?"
options:
  - text: "Menyimpan log selamanya"
    why: "Diatur journald."
  - text: "Mengulang tugas yang gagal"
    why: "Gunakan `Restart=` pada service."
  - text: "Menjalankan tugas yang terlewat ketika mesin mati"
    correct: true
    why: "Cron biasa melewatkannya."
ref: "Modul M08: Penjadwalan: cron dan systemd timer"
review: "Baca ulang \"Penjadwalan: cron dan systemd timer\", lalu ulangi LAB-08 sebelum mencoba lagi."
```

## Soal 7: Studi kasus

```quiz
id: uji-08-07
type: case
level: advanced
scenario: "Layanan gagal, langsung hidup lagi, gagal lagi, lalu berhenti dengan `start-limit-hit`."
question: "Langkah yang benar?"
options:
  - text: "Hapus unit dan buat ulang"
    why: "Penyebabnya belum diketahui."
  - text: "Baca `journalctl -u`, perbaiki penyebab, lalu `reset-failed` dan start"
    correct: true
    why: "Batas itu melindungi sistem dari perulangan."
  - text: "Set `Restart=always` dan batas tak hingga"
    why: "Menyembunyikan penyebab dan membebani sistem."
ref: "Modul M08: systemd dan unit file"
review: "Baca ulang \"systemd dan unit file\", lalu ulangi LAB-08 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-08-08
type: explain
level: expert
question: "Jelaskan perbedaan `After=` dan `Requires=` dengan contoh."
model: "`After=` hanya mengatur urutan mulai; `Requires=` menyatakan ketergantungan. Aplikasi dengan `Requires=postgresql` tanpa `After=` dapat mulai bersamaan dan gagal terhubung, sehingga biasanya keduanya dipakai. Aplikasi tetap perlu mencoba ulang koneksi."
rubric:
  - "Urutan dibedakan dari ketergantungan"
  - "Contoh konkret"
  - "Menyebut keduanya dipakai bersama"
ref: "Modul M08: systemd dan unit file"
review: "Baca ulang \"systemd dan unit file\", lalu ulangi LAB-08 sebelum mencoba lagi."
```

## Materi yang diuji

- [systemd dan unit file](../linux/service-management/systemd-dan-unit.md)
- [Penjadwalan: cron dan systemd timer](../linux/service-management/penjadwalan.md)
- Modul [Linux Service Management](../linux/service-management/INDEX.md)
