---
description: "Memahami event Sysmon dan tampilan Process Explorer, memasangnya hanya di lingkungan latihan, serta menganalisis ekspor proses tanpa memasang driver."
tools: ["Sysmon", "Process Explorer", "PowerShell"]
os: ["Windows 11", "Windows Server"]
versions: "Sysmon 15.31 (15 Desember 2026); Process Explorer 17.22 (9 Desember 2026)"
verified: 2026-12-24
evidence: "Pohon proses dengan GUID, waktu UTC, dan daftar celah."
related: []
---

# Sysmon dan Process Explorer

> **Ringkasan:** Process Explorer menunjukkan proses yang berjalan **sekarang**. Sysmon mencatat proses yang **pernah** dibuat sejak ia dipasang. Keduanya saling melengkapi.

## 1. Masalah yang diselesaikan dan batasnya

| Alat | Menjawab | Tidak menjawab |
|---|---|---|
| Process Explorer | Proses apa yang aktif, siapa induknya, berkas apa yang dibuka? | Apa yang terjadi dua jam lalu |
| Sysmon | Proses, koneksi, pemuatan berkas, dan DNS yang dicatat sesuai konfigurasi | Kejadian sebelum pemasangan atau yang dikecualikan konfigurasi |

Sysmon tidak menganalisis maupun menyembunyikan dirinya. Menilai apakah suatu proses wajar tetap memerlukan pemilik komputer dan catatan perubahan.

## 2. Sebelum memasang

| Hal | Sysmon | Process Explorer |
|---|---|---|
| Unduhan resmi | [Microsoft Learn: Sysmon](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon) | [Microsoft Learn: Process Explorer](https://learn.microsoft.com/en-us/sysinternals/downloads/process-explorer) |
| Lisensi | Perjanjian lisensi Sysinternals | Sama; lihat [FAQ lisensi](https://learn.microsoft.com/en-us/sysinternals/license-faq) |
| Hak | Administrator; memasang layanan dan driver | Pengguna biasa cukup; administrator melihat lebih banyak detail |
| Penyimpanan | Kanal log dapat tumbuh cepat; tergantung konfigurasi | Kecil, tanpa pemasangan |
| Cek versi | `Sysmon64.exe -s` menampilkan skema; versi ada di properti berkas | Menu Help → About |

> **Peringatan:** Sysmon memasang driver sistem. Pasang hanya pada **mesin virtual latihan milik Anda**. Jangan memasangnya pada komputer kampus, kantor, atau laboratorium tanpa izin tertulis. Buat snapshot mesin virtual lebih dulu.

**Jalur tanpa instalasi:** kerjakan [BT-B1](/blue-team/lab/bt-b1) dan [SP-3](/blue-team/lab/sp-3). Keduanya memakai ekspor sintetis dengan nama field yang mirip.

## 3. Pemasangan di mesin virtual

1. Unduh dari halaman resmi dan ekstrak ke `C:\Latihan\Sysmon`.
2. Klik kanan `Sysmon64.exe` → Properties → **Digital Signatures**. Penandatangan harus Microsoft.
3. Tulis konfigurasi minimal, simpan sebagai `latihan.xml`:

```xml
<Sysmon schemaversion="4.82">
  <HashAlgorithms>SHA256</HashAlgorithms>
  <EventFiltering>
    <ProcessCreate onmatch="exclude" />
    <NetworkConnect onmatch="include">
      <DestinationPort condition="is">443</DestinationPort>
    </NetworkConnect>
  </EventFiltering>
</Sysmon>
```

`onmatch="exclude"` tanpa isi berarti **catat semua**. `onmatch="include"` mencatat **hanya** yang cocok. Tertukar di sini adalah penyebab umum log kosong. Nomor skema 4.82 mengikuti contoh di dokumentasi resmi; periksa skema versi Anda dengan `Sysmon64.exe -s`.

4. Jalankan PowerShell sebagai administrator:

```powershell
.\Sysmon64.exe -accepteula -i .\latihan.xml
Get-WinEvent -LogName 'Microsoft-Windows-Sysmon/Operational' -MaxEvents 3 |
  Format-List TimeCreated, Id, Message
```

**Siap** bila muncul event. Event ID 16 menandakan konfigurasi berubah.

| Opsi | Arti |
|---|---|
| `-i [berkas]` | Pasang, dengan konfigurasi bila ada |
| `-c [berkas]` | Ganti konfigurasi; tanpa berkas menampilkan yang aktif |
| `-s` | Cetak skema |
| `-u` | Copot |

**Pembersihan:** `.\Sysmon64.exe -u`, lalu kembalikan snapshot.

## 4. Event yang paling sering dipakai

| ID | Arti | Field kunci |
|---|---|---|
| 1 | Proses dibuat | UtcTime, ProcessGuid, Image, CommandLine, User, Hashes, ParentProcessGuid |
| 3 | Koneksi jaringan | ProcessGuid, DestinationIp, DestinationPort. **Nonaktif secara bawaan** |
| 5 | Proses berakhir | ProcessGuid |
| 11 | Berkas dibuat | TargetFilename |
| 16 | Konfigurasi berubah | Catat sebagai konteks |
| 22 | Kueri DNS | QueryName |
| 255 | Kesalahan Sysmon | Celah data |

Gunakan **ProcessGuid**, bukan ProcessId, untuk menghubungkan event. Windows memakai ulang ProcessId.

## 5. Langkah: menyusun pohon proses

1. Tentukan rentang dalam UTC. Nilai `UtcTime` Sysmon sudah UTC.
2. Ambil Event ID 1 pada rentang itu.
3. Mulai dari proses yang dilaporkan, cari induknya lewat `ParentProcessGuid`, lalu ulangi sampai ke proses awal sesi.
4. Cari anaknya: proses yang `ParentProcessGuid`-nya sama dengan GUID proses tadi.
5. Tambahkan ID 3, 11, dan 22 dengan GUID sama.
6. Tandai proses tanpa induk tercatat: mungkin dibuat sebelum pencatatan mulai.

```text
explorer.exe        {G-01}  06:58:02Z  u_lab3
└─ winword.exe      {G-02}  07:01:10Z  laporan.docx
   └─ powershell.exe {G-03} 07:01:16Z  baris perintah tercatat
```

Contoh format sintetis. Yang dapat ditulis sebagai fakta: Word memulai PowerShell enam detik setelah dibuka oleh sesi u_lab3. Yang belum: apakah itu makro resmi.

**Di Process Explorer:** panel atas menampilkan pohon proses. Klik dua kali sebuah proses untuk melihat path, baris perintah, dan induknya di tab **Image**. Menu *Options → Verify Image Signatures* memeriksa tanda tangan.

> **Catatan:** Process Explorer menyediakan opsi memeriksa berkas ke VirusTotal. Jangan mengaktifkannya untuk berkas internal, karena informasi dikirim ke pihak ketiga.

## 6. Masalah yang sering muncul

| Gejala | Penyebab | Perbaikan |
|---|---|---|
| Log kosong setelah pemasangan | `include` tanpa aturan, atau skema tidak cocok | Jalankan `-c` tanpa berkas untuk melihat konfigurasi aktif |
| Tidak ada Event ID 3 | Koneksi jaringan nonaktif secara bawaan | Tambahkan aturan NetworkConnect |
| Hash tidak cocok dengan daftar | Algoritma berbeda; bawaan Sysmon SHA1 | Tetapkan SHA256 pada konfigurasi |
| Induk tidak ditemukan | Dibuat sebelum pencatatan atau log tertimpa | Tulis "induk tidak tercatat"; jangan menebak |

**Ekspor bukti:** `wevtutil epl Microsoft-Windows-Sysmon/Operational sysmon.evtx`, lalu catat hash seperti pada [panduan Event Viewer](event-viewer-dan-get-winevent.md).

## 7. Latihan mandiri

Ambil `proses.csv` set contoh dari [BT-B1](/blue-team/lab/bt-b1). Gambarkan pohonnya dan tulis satu proses yang induknya tidak dapat dipastikan.

<details><summary>Ciri hasil yang baik

- Pohon memakai GUID atau pasangan ID dan waktu.
- Setiap cabang menyebut waktu UTC.
- Ada bagian "tidak tercatat" yang menjelaskan sebabnya.
- Kesimpulan membedakan "dimulai oleh" dan "dilakukan oleh orang".

</details>

- [ ] Induk dicari dengan GUID, bukan nama.
- [ ] Zona waktu tertulis.
- [ ] Tidak ada berkas yang dijalankan ulang untuk "memastikan".

## Status pengujian

| Bagian | Status | Keterangan |
|---|---|---|
| Pesan ketika kanal Sysmon tidak ada | LULUS | Dijalankan pada Windows 11 tanpa Sysmon |
| Pemasangan Sysmon dan konfigurasi XML | BELUM DIUJI | Driver tidak dipasang pada komputer pengguna; opsi diperiksa dari dokumentasi |
| Process Explorer | BELUM DIUJI | Diperiksa dari dokumentasi |

> **Referensi:** Diakses 24 Desember 2026: [Sysmon](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon), [Process Explorer](https://learn.microsoft.com/en-us/sysinternals/downloads/process-explorer).
