---
description: "Kanal dan penyedia event Windows, event 4624, 4625, dan 4688, telemetri Sysmon, relasi proses, serta celah audit yang harus dilaporkan."
moduleId: B1
competency: "Menyusun timeline proses Windows beserta sumber, relasi induk–anak, dan batas auditnya."
level: B
prerequisites: [A4]
readMinutes: 20
practiceMinutes: 60
tools: ["Tabel di browser","PowerShell"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "Windows 11; Sysmon 15.31 (Desember 2026); PowerShell 5.1"
verified: 2026-12-24
evidence: "Timeline dan pohon proses dengan ID bukti serta daftar keterbatasan audit."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related: []
---

# B1 — Windows event dan Sysmon

Asisten laboratorium melapor, "Komputer lambat sekitar pukul 14.00, dan saya melihat PowerShell sebentar di Task Manager." Sekarang pukul 16.00. Task Manager tampak normal.

**Ke mana Anda mencari jawaban, dan mengapa Task Manager tidak membantu?**

<details><summary>Bandingkan jawaban Anda

Task Manager menampilkan keadaan sekarang. Pertanyaannya tentang dua jam lalu, sehingga Anda memerlukan riwayat: event pembuatan proses dari audit Windows atau Sysmon. Nama PowerShell sendiri belum menunjukkan apa pun. Yang penting adalah siapa yang menjalankannya, dari proses induk apa, dan dengan perintah apa.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) membaca kanal, penyedia, dan Event ID, (2) menyusun relasi induk–anak proses, (3) membandingkan 4688 dengan Sysmon Event ID 1, (4) menulis keterbatasan audit.

> **Prasyarat:** [A4](../01-fondasi/a4-event-log-alert-incident.md).  Membaca sekitar 20 menit; praktik sekitar 60 menit. Keduanya perkiraan penulis.

## Bagaimana sebuah event Windows terbentuk

```mermaid
flowchart LR
    K[Kejadian: proses dibuat] --> P[Penyedia event]
    P --> C[Kanal: Security, System, Sysmon/Operational]
    C --> F[(Berkas .evtx)]
    F --> V[Event Viewer atau Get-WinEvent]
    F --> S[Pengiriman ke SIEM]
```

Versi teks: komponen Windows (**penyedia**) menulis event ke sebuah **kanal**. Kanal disimpan sebagai berkas EVTX. Event Viewer, PowerShell, dan pengirim SIEM membaca dari tempat yang sama.

**Event ID** hanya bermakna bersama penyedianya. ID 1 dari Sysmon berarti proses dibuat; ID 1 dari penyedia lain berarti hal lain.

| Event | Sumber | Isi yang dipakai | Batas |
|---|---|---|---|
| 4624 | Security | Login berhasil, jenis login, asal | Jenis login menentukan arti: 2 interaktif, 3 jaringan, 5 layanan, 10 jarak jauh |
| 4625 | Security | Login gagal dan kode alasan | Kode 0xC000006A sandi salah, 0xC0000064 akun tidak ada |
| [4688](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4688) | Security | Proses baru dan induknya | Baris perintah kosong secara bawaan; perlu kebijakan tambahan |
| Sysmon 1 | Sysmon/Operational | Proses, baris perintah, hash, induk | Hanya ada bila Sysmon dipasang dan konfigurasinya tidak menyaringnya |
| Sysmon 3 | Sysmon/Operational | Koneksi jaringan per proses | Tidak aktif secara bawaan |
| Sysmon 16, 255 | Sysmon/Operational | Konfigurasi berubah, kesalahan | Penting untuk menilai celah data |

[Sysmon](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon) mencatat waktu event dalam UTC. Event Viewer menampilkan waktu **Logged** menurut zona komputer Anda. Saat membandingkan keduanya, tulis zonanya.

> **Analogi:** kamera di pintu masuk (4688) mencatat siapa yang datang. Petugas dengan buku catatan (Sysmon) menambahkan surat tugas dan ciri-cirinya. Batas analoginya: keduanya tidak memutar ulang isi pekerjaan. Mengetahui program berjalan tidak sama dengan mengetahui apa yang dilakukannya.

## Relasi induk–anak

Setiap proses dibuat oleh proses lain. Rantai ini sering lebih informatif daripada nama program.

Contoh dikerjakan (data latihan, bukan keluaran komputer nyata):

| Catatan | Waktu UTC | PID | Program | PID induk | Program induk |
|---|---|---|---|---|---|
| N1 | 03:00:10 | 900 | svchost.exe | 700 | services.exe |
| N2 | 03:00:12 | 2212 | powershell.exe | 900 | svchost.exe |
| N3 | 03:00:15 | 2300 | robocopy.exe | 2212 | powershell.exe |

1. Mulai dari yang ditanyakan: N2, powershell.exe.
2. Naik lewat PID induk: 900 → svchost.exe → 700 services.exe. Ini pola tugas terjadwal atau layanan.
3. Turun lewat PID: N3 adalah anaknya. Program penyalin berkas, cocok dengan backup.
4. Cocokkan dengan perubahan: apakah ada backup terjadwal pukul 10.00 WIB?
5. Tuliskan batas: isi skrip belum dilihat.

**PID dipakai ulang.** Dua proses berbeda dapat memiliki PID sama pada waktu berbeda. Cocokkan juga waktu dan host. Sysmon menyediakan *ProcessGuid* untuk mengatasi hal ini. Event 4688 menulis PID dalam heksadesimal: `0x1864` sama dengan 6244.

## Celah yang harus dicari

- Audit pembuatan proses tidak aktif: tidak ada 4688, bukan berarti tidak ada proses.
- Baris perintah kosong: pertanyaan "skrip mana?" mungkin tidak terjawab.
- Log diputar: event lama hilang ketika ukuran kanal penuh. Periksa event tertua.
- Penyaringan Sysmon: konfigurasi yang menekan derau juga menghilangkan bukti.
- Isi skrip PowerShell berada pada event 4104 bila script block logging aktif. Log itu dapat memuat rahasia yang ditulis di skrip.

Laporkan celah sebagai bagian hasil: "Sebelum 13.40 tidak ada data karena kanal sudah diputar."

## Keputusan

PowerShell, `cmd`, dan tugas terjadwal adalah alat kerja administrator. Naikkan prioritas bila beberapa hal bertemu: induk yang tidak lazim, waktu di luar perubahan, akun yang tidak semestinya, dan tujuan jaringan baru. Satu ciri saja menghasilkan pertanyaan, bukan kesimpulan.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| "Ada PowerShell, berarti disusupi" | PowerShell dipakai administrator dan produk resmi | Periksa induk, akun, perintah, dan perubahan | Perintah tidak dapat dijelaskan pemiliknya |
| Menghitung 4688 dan Sysmon 1 sebagai dua proses | Dua penyedia mencatat kejadian sama | Cocokkan host, PID, dan waktu | Hanya salah satu yang mencatat padahal keduanya aktif |
| Mengabaikan baris perintah kosong | Pembaca mengira tidak ada argumen | Tulis "tidak dicatat" dan sebutkan kebijakannya | Celah audit ada di host kritis |

## Tugas terpandu dan mandiri

**Terpandu:** ikuti [panduan Event Viewer dan Get-WinEvent](../07-panduan-alat/event-viewer-dan-get-winevent.md) untuk membaca log komputer Anda sendiri. Bila Anda ingin melihat proses yang sedang berjalan, lanjutkan dengan [Sysmon dan Process Explorer](../07-panduan-alat/sysmon-dan-process-explorer.md). Pemasangan Sysmon tidak wajib. **Mandiri:**

- **[BT-B1 — Laboratorium komputer melambat pukul 14.00](/blue-team/lab/bt-b1)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Mengapa Event ID saja tidak cukup untuk mencari arti sebuah event?
2. Apa yang Anda lakukan bila command line kosong pada 4688?
3. Kapan proses terjadwal tetap perlu diselidiki?

**Jelaskan kembali dalam 90 detik:** jelaskan mengapa riwayat proses berbeda dari tampilan Task Manager.

<details><summary>Kunci dan alasannya

1. ID bersifat lokal bagi penyedia. Sebutkan penyedia, kanal, dan ID bersama-sama.
2. Cari sumber lain seperti Sysmon 1, event 4104, atau tugas terjadwal. Bila tidak ada, laporkan sebagai keterbatasan dan usulkan kebijakan pencatatan beserta risikonya: baris perintah dapat memuat rahasia.
3. Ketika waktu, target, atau isinya tidak sesuai perubahan yang disetujui, atau ketika skripnya dapat diubah pengguna biasa.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: dari mana riwayat berasal dan apa yang membuatnya tidak lengkap.

</details>

## Ringkasan keputusan

- Sebut penyedia, kanal, ID, waktu, dan host pada setiap bukti.
- Baca rantai induk–anak sebelum menilai nama program.
- Celah audit adalah temuan, bukan catatan kaki.

**Berikutnya:** [B2](../02-telemetri/b2-linux-journal-dan-syslog.md).

## Bacaan beranotasi

- [Microsoft Learn, Sysmon 15.31](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon). Daftar Event ID, opsi, dan catatan bahwa waktu memakai UTC.
- [Microsoft Learn, Event 4688](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4688). Arti tiap field dan syarat baris perintah.
- [Microsoft Learn, Event 4624](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4624). Tabel jenis login.
- [Microsoft Learn, Get-WinEvent](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent). Cara membaca kanal dan berkas EVTX.

Semua tautan di atas diakses 24 Desember 2026.
