---
description: "Delapan soal modul M22 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M22
---

# Uji M22 — Windows Process and Service dan Windows Event Log

Kerjakan setelah membaca modul dan menyelesaikan [LAB-22](../laboratories/LAB-22.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-22-01
type: single
level: beginner
question: "Alat grafis bawaan untuk membaca log Windows?"
options:
  - text: "Task Manager"
    why: "Menampilkan proses dan performa."
  - text: "Registry Editor"
    why: "Menampilkan konfigurasi."
  - text: "Event Viewer"
    correct: true
    why: "Membuka log Application, System, dan Security."
ref: "Modul M22: Membaca Windows Event Log"
review: "Baca ulang \"Membaca Windows Event Log\", lalu ulangi LAB-22 sebelum mencoba lagi."
```

## Soal 2: Mencocokkan

```quiz
id: uji-22-02
type: matching
level: fundamental
question: "Cocokkan Event ID."
explanation: "Selalu baca bersama nama provider."
pairs:
  - { left: "4624", right: "Login berhasil" }
  - { left: "4625", right: "Login gagal" }
  - { left: "7045", right: "Layanan baru dipasang" }
  - { left: "1102", right: "Log Security dibersihkan" }
ref: "Modul M22: Membaca Windows Event Log"
review: "Baca ulang \"Membaca Windows Event Log\", lalu ulangi LAB-22 sebelum mencoba lagi."
```

## Soal 3: Konsep

```quiz
id: uji-22-03
type: single
level: fundamental
question: "Program gagal karena sebuah file tidak ditemukan. Alat paling tepat?"
options:
  - text: "Process Monitor"
    correct: true
    why: "Merekam akses file dan registry beserta hasilnya."
  - text: "Resource Monitor"
    why: "Menampilkan pemakaian sumber daya."
  - text: "Services"
    why: "Mengelola layanan."
ref: "Modul M22: Memantau proses dan layanan Windows"
review: "Baca ulang \"Memantau proses dan layanan Windows\", lalu ulangi LAB-22 sebelum mencoba lagi."
```

## Soal 4: Praktik

```quiz
id: uji-22-04
type: input
level: intermediate
question: "Logon Type untuk Remote Desktop pada event 4624?"
explanation: "2 = konsol, 3 = jaringan, 10 = RemoteInteractive."
hint: "Angka dua digit."
accept: ["10"]
ref: "Modul M22: Membaca Windows Event Log"
review: "Baca ulang \"Membaca Windows Event Log\", lalu ulangi LAB-22 sebelum mencoba lagi."
```

## Soal 5: Membaca output

```quiz
id: uji-22-05
type: output
level: intermediate
question: "Kesimpulan yang benar?"
code: "PS> Get-WinEvent -FilterHashtable @{ LogName='Security'; Id=4625 } -MaxEvents 1\nNo events were found that match the specified selection criteria."
lang: powershell
options:
  - text: "Log Security rusak"
    why: "Tidak ada bukti."
  - text: "Belum dapat disimpulkan; ulangi dengan hak yang cukup"
    correct: true
    why: "Tanpa hak baca, pesannya sama dengan tidak ada event."
  - text: "Tidak pernah ada login gagal"
    why: "Bisa jadi hanya tidak terlihat."
ref: "Modul M22: Membaca Windows Event Log"
review: "Baca ulang \"Membaca Windows Event Log\", lalu ulangi LAB-22 sebelum mencoba lagi."
```

## Soal 6: Benar atau salah

```quiz
id: uji-22-06
type: truefalse
level: intermediate
statement: "Sysmon memblokir proses mencurigakan."
explanation: "Fungsi utamanya mencatat. Penilaian dilakukan analis atau SIEM."
answer: false
ref: "Modul M22: Membaca Windows Event Log"
review: "Baca ulang \"Membaca Windows Event Log\", lalu ulangi LAB-22 sebelum mencoba lagi."
```

## Soal 7: Studi kasus

```quiz
id: uji-22-07
type: case
level: advanced
scenario: "`scvhost.exe` berjalan dari `C:\\Users\\Public`."
question: "Tindakan pertama seorang analis?"
options:
  - text: "Abaikan karena namanya milik Windows"
    why: "Yang asli `svchost.exe` di System32."
  - text: "Catat path, hash, tanda tangan, induk, dan koneksi, lalu eskalasi"
    correct: true
    why: "Nama mirip dan lokasi tidak lazim layak diselidiki, dan bukti harus dijaga."
  - text: "Hapus file itu segera"
    why: "Menghilangkan bukti."
ref: "Modul M22: Memantau proses dan layanan Windows"
review: "Baca ulang \"Memantau proses dan layanan Windows\", lalu ulangi LAB-22 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-22-08
type: explain
level: expert
question: "Jelaskan cara menghubungkan login mencurigakan dengan tindakan sesudahnya."
model: "Ambil Logon ID dari event 4624, lalu cari event lain dengan Logon ID sama, misalnya 4688 dan 4672, pada host itu. Susun menurut waktu UTC, tambahkan asal alamat dan jenis login, dan pisahkan fakta dari penafsiran."
rubric:
  - "Logon ID disebut"
  - "Beberapa event dihubungkan"
  - "Fakta dibedakan dari penafsiran"
ref: "Modul M22: Membaca Windows Event Log"
review: "Baca ulang \"Membaca Windows Event Log\", lalu ulangi LAB-22 sebelum mencoba lagi."
```

## Materi yang diuji

- [Membaca Windows Event Log](../windows/event-logs/membaca-event-log.md)
- [Memantau proses dan layanan Windows](../windows/processes/proses-dan-layanan.md)
- Modul [Windows Process and Service](../windows/processes/INDEX.md)
- Modul [Windows Event Log](../windows/event-logs/INDEX.md)
