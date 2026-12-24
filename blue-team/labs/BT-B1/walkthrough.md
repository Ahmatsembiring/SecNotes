# BT-B1 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Buka `proses.csv` set contoh dan urutkan menurut `time_utc`. Ada 9 catatan.
2. Cari `powershell`. Muncul catatan dengan `image` powershell dan catatan lain yang *induknya* powershell. Pisahkan dengan membaca kolomnya.
3. P304, P305 memiliki host, `pid` 6244, dan waktu yang sama. Yang satu dari Sysmon, yang lain dari audit Windows. Itu **satu proses yang dicatat dua sumber**, bukan dua proses. Jangan membuang salah satunya: catatan Sysmon memuat baris perintah, catatan 4688 menguatkan keberadaannya.
4. Anak langsung powershell: P306, P307. Susun pohonnya:

   ```text
   services.exe (812)
   └─ svchost.exe -s Schedule (6100)        Task Scheduler
      └─ powershell.exe (6244)              inventaris-aplikasi.ps1
         ├─ msinfo32.exe (6310)
         └─ pindai-inventaris.exe (6388)    --semua-berkas
   ```

5. Ubah zona ke WIB. Powershell dibuat 09:00:31 WIB.
6. Buka `perubahan.csv`. CHG-0506 berlaku 09.00–09.30 WIB untuk `WS-LAB-*`. Waktu, target, dan isinya cocok. **Kesimpulan sementara:** inventaris terjadwal, keyakinan sedang. Isi skrip belum diperiksa.

Kolom `command_line` kosong pada P302, P305, P308, P309. [Dokumentasi 4688](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4688) menyatakan field ini kosong secara bawaan dan memerlukan kebijakan tambahan. Kosong berarti tidak dicatat, bukan tidak ada argumen.
