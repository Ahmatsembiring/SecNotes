---
description: "Mengelola bukti digital dengan manifest dan hash, serta alur kerja Autopsy untuk folder dummy atau image latihan yang legal dan tidak berisi malware."
tools: ["PowerShell", "coreutils", "Autopsy"]
os: ["Windows 11", "Linux"]
versions: "PowerShell 5.1; Autopsy 4.23.1 (7 Mei 2026), dokumentasi pengguna 4.22.1"
verified: 2026-12-24
evidence: "Manifest, hasil verifikasi, dan catatan rantai penguasaan."
related: []
---

# Autopsy dan manifest bukti

> **Ringkasan:** Forensik dimulai dari bukti yang terjaga, bukan dari aplikasi. Bagian pertama memakai alat bawaan sistem. Autopsy adalah pilihan lanjutan.

## 1. Masalah yang diselesaikan dan batasnya

**Manifest** membuktikan salinan masih sama dengan saat dikumpulkan. **Autopsy** membantu memeriksa image disk atau folder: struktur berkas, berkas terhapus, garis waktu, pencarian kata, dan pencocokan hash.

Keduanya tidak menentukan niat, tidak membuktikan siapa yang duduk di depan komputer, dan tidak memutuskan apakah bukti layak dipakai secara hukum.

> **Batasan etika:** Pakai hanya folder dummy buatan sendiri, data [BT-E2](/blue-team/lab/bt-e2), atau image latihan dari penerbit yang mengizinkannya. Jangan memeriksa perangkat orang lain. Jangan memakai image yang berisi malware.

## 2. Sebelum memasang Autopsy

| Hal | Keterangan |
|---|---|
| Unduhan resmi | [autopsy.com/download](https://www.autopsy.com/download/). Pemasang dan ZIP ditandatangani |
| Lisensi | Apache License 2.0 |
| OS | Windows dengan pemasang; Linux dan macOS memerlukan langkah tambahan |
| RAM | Dokumentasi menganjurkan minimal 16 GB |
| Penyimpanan | Beberapa GB ditambah ukuran kasus |
| Hak | Pengguna biasa untuk folder dan image; administrator untuk disk lokal |
| Cek versi | Help → About |

Dokumentasi Autopsy menyebut antivirus dapat mengarantina hasil di folder kasus. Pada komputer kerja, **jangan mematikan antivirus**. Pakai mesin virtual latihan dan data yang tidak berbahaya sehingga masalah itu tidak muncul.

**Jalur tanpa instalasi:** bagian 3 dan 4 cukup untuk menyelesaikan BT-E2.

## 3. Manifest dengan alat bawaan

**PowerShell**

```powershell
New-Item -ItemType Directory -Force bukti | Out-Null
Set-Content bukti\catatan.txt "Contoh bukti dummy" -Encoding ascii
Get-ChildItem bukti -File | ForEach-Object {
  [pscustomobject]@{
    nama       = $_.Name
    ukuran     = $_.Length
    sha256     = (Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLower()
    dicatat_utc = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
  }
} | Export-Csv manifest.csv -NoTypeInformation -Encoding UTF8
```

**Verifikasi**

```powershell
Import-Csv manifest.csv | ForEach-Object {
  $kini = (Get-FileHash (Join-Path bukti $_.nama) -Algorithm SHA256).Hash.ToLower()
  "{0}: {1}" -f $_.nama, $(if ($kini -eq $_.sha256) { 'COCOK' } else { 'BERBEDA' })
}
```

Hasil pertama `catatan.txt: COCOK`. Tambahkan satu huruf ke **berkas dummy**, ulangi, dan hasilnya `catatan.txt: BERBEDA`.

**Linux**

```bash
(cd bukti && sha256sum *) > manifest.sha256
(cd bukti && sha256sum -c ../manifest.sha256)
```

`sha256sum -c` menampilkan `OK` atau `FAILED` per berkas.

> **Praktik baik:** Manifest disimpan **di luar** folder bukti dan, dalam kasus nyata, di tempat dengan akses berbeda. Bila keduanya bersama, pengubah bukti dapat memperbarui hash-nya juga.

## 4. Rantai penguasaan

| Waktu (UTC) | Bukti | Dari | Kepada | Tujuan | Hash diperiksa |
|---|---|---|---|---|---|
| 2026-05-09 04.00 | EV-301 | Server web | p_31 | Pengumpulan | Dihitung pertama kali |
| 2026-05-09 06.30 | EV-301 | p_31 | p_32 | Analisis | Cocok |

Contoh format. Setiap baris memiliki pelepas, penerima, dan alasan. Jeda antar baris dijelaskan, bukan disembunyikan.

## 5. Alur Autopsy

Dari panduan resmi 4.22.1. Pakai folder `bukti` di atas:

1. **Create New Case**: beri nama `LATIHAN-01`, pilih folder kosong. Isi nomor kasus dan nama penguji dengan peran, misalnya `p_31`.
2. **Add Data Source**: pilih **Logical Files**, tambahkan folder. Untuk image disk, pilih berkas pertama; format raw dan E01 didukung.
3. **Zona waktu**: untuk image disk, sesuaikan dengan zona sistem asal. Kesalahan di sini menggeser seluruh garis waktu.
4. **Ingest modules**: untuk latihan cukup *Hash Lookup*, *File Type Identification*, dan *Keyword Search*. Modul tambahan memperlambat proses.
5. Tunggu bilah proses di kanan bawah selesai sebelum menyimpulkan tidak ada hasil.
6. **Pohon kiri**: *Data Sources* menampilkan struktur asli; *Views* mengelompokkan menurut jenis; *Results* berisi keluaran modul.
7. Pilih berkas, lihat isi dan metadata di kanan bawah.
8. **Tag** temuan penting beserta alasannya.
9. **Timeline** untuk urutan waktu, lalu **Generate Report** untuk ekspor.

| Bila yang terlihat berbeda | Kemungkinan |
|---|---|
| Results kosong | Modul belum selesai atau tidak dipilih |
| Waktu bergeser beberapa jam | Zona sumber data salah |
| Berkas terhapus tidak muncul | *Logical Files* memang tidak memuatnya; perlu image disk |
| Aplikasi lambat | Kurangi modul; periksa RAM |

## 6. Membaca hasil

| Yang terlihat | Yang boleh ditulis | Yang belum boleh |
|---|---|---|
| Berkas dibuat 09.42 | "Metadata menyatakan dibuat 09.42" | "Pengguna membuatnya 09.42" |
| Hash cocok daftar dikenal | "Isi sama dengan berkas pada daftar X" | "Pasti aman" atau "pasti berbahaya" |
| Riwayat browser memuat situs | "Profil ini mencatat kunjungan" | "Orang ini mengunjunginya" |

Metadata waktu dapat berubah karena penyalinan. Berkas yang disalin ke folder latihan memiliki waktu pembuatan baru; itu bukan bukti pemalsuan.

**Ekspor bukti:** laporan Autopsy (HTML atau XLS), manifest, versi alat, modul yang dijalankan, dan pengaturan zona waktu.

## 7. Latihan mandiri

Buat folder dummy berisi tiga berkas teks. Buat manifest, ubah satu berkas, ganti nama satu lainnya, lalu jalankan verifikasi. Jelaskan perbedaan kedua hasilnya.

<details><summary>Contoh hasil

Berkas yang diubah dilaporkan BERBEDA. Berkas yang diganti namanya menghasilkan kesalahan "tidak ditemukan", karena manifest mencari nama lama. Isinya sebenarnya sama: hitung hash berkas dengan nama baru dan bandingkan. Laporan yang baik menyebut "nama berubah, isi identik".

</details>

- [ ] Hash dihitung sebelum berkas dibuka.
- [ ] Manifest berada di luar folder bukti.
- [ ] Setiap perpindahan tercatat.
- [ ] Batas kesimpulan ditulis.

## Status pengujian

| Bagian | Status | Keterangan |
|---|---|---|
| Manifest dan verifikasi PowerShell | LULUS | Windows 11, cocok dan berbeda sama-sama diuji |
| `sha256sum` dan `sha256sum -c` | LULUS | coreutils di Git Bash |
| Autopsy | BELUM DIUJI | Tidak dipasang; langkah mengikuti dokumentasi resmi |

> **Referensi:** Diakses 24 Desember 2026: [Autopsy User's Guide 4.22.1](https://sleuthkit.org/autopsy/docs/user-docs/4.22.1/), [Quick Start](https://sleuthkit.org/autopsy/docs/user-docs/4.22.1/quick_start_guide.html), [Get-FileHash](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-filehash). Modul terkait: [E2](../05-respons/e2-forensik-dan-integritas-bukti.md).
