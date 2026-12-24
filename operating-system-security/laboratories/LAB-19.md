---
description: "Mencari pola di banyak file"
labId: LAB-19
moduleRef: M19
labOs: "CMD (Windows)"
labLevel: fundamental
minutes: 30
verified: tested
---

# LAB-19 — Command Prompt: mencari, menyalin, dan batch

**Diuji** pada 2026-12-24 di Windows 11. Output di bawah adalah rekaman; nama komputer dan akun disamarkan.

## Informasi lab

| | |
|---|---|
| ID | LAB-19 |
| Sistem operasi | CMD (Windows) |
| Tingkat | fundamental |
| Perkiraan waktu | 30 menit |
| Alat | cmd.exe, findstr, robocopy |
| Dataset | `C:\LatihanOS` |
| Prasyarat | LAB-18 |

## Tujuan

- Mencari pola di banyak file.
- Menyalin dengan robocopy dan membaca exit code.
- Menulis batch kecil.

## Langkah

### 1. Lihat dan cari

```bat
C:\LatihanOS> tree /f /a proyek
Folder PATH listing for volume System
Volume serial number is 1A2B-3C4D
C:\LATIHANOS\PROYEK
|   .env.contoh
|   README.txt
|
\---src
        config.ini
        sapa.sh
```

`/a` memakai karakter ASCII sehingga aman disalin ke laporan.

```bat
C:\LatihanOS> findstr /n /c:"ERROR" log\aplikasi.log
3:2026-12-20T08:05:40 ERROR koneksi-db gagal host=db-01 alasan="connection refused"
4:2026-12-20T08:05:44 ERROR laporan id=77 status=503
5:2026-12-20T08:05:50 ERROR laporan id=78 status=503
6:2026-12-20T08:06:02 ERROR laporan id=79 status=503
```

`/n` memberi nomor baris, `/c:` mencari teks utuh.

### 2. Hitung

```bat
C:\LatihanOS> find /c "Failed password" log\auth.log
---------- LOG\AUTH.LOG: 4
```

Hasilnya harus 4, sama dengan `grep -c` di Linux.

### 3. Simulasikan lalu salin

```bat
C:\LatihanOS> robocopy data cadangan /e /l /njh /njs /ndl
	    New File  		     135	C:\LatihanOS\data\jabatan.csv
	    New File  		     380	C:\LatihanOS\data\pegawai.csv
	    New File  		     535	C:\LatihanOS\data\server.json
```

`/l` hanya menampilkan rencana; belum ada yang disalin.

```bat
C:\LatihanOS> robocopy data cadangan /e /njh /njs /ndl /nfl & call echo kode=%^ERRORLEVEL%
kode=1
```

Kode 1 berarti ada file yang disalin. Ini **sukses**, bukan kesalahan.

```bat
C:\LatihanOS> robocopy data cadangan /e /njh /njs /ndl /nfl & call echo kode=%^ERRORLEVEL%
kode=0
```

Kode 0: tidak ada yang perlu disalin.

### 4. Batch kecil

```bat
C:\LatihanOS> (echo @echo off& echo for %%F in ^(log\*.log^) do echo %%~nxF %%~zF byte) > ukuran.cmd & type ukuran.cmd & .\ukuran.cmd
@echo off
for %%F in (log\*.log) do echo %%~nxF %%~zF byte
akses.log 1513 byte
aplikasi.log 482 byte
auth.log 962 byte
```

Di dalam file batch variabel perulangan ditulis dengan dua tanda persen. Anda juga dapat menulisnya dengan Notepad.

## Interpretasi

Kode keluar harus dibaca menurut dokumentasi tiap program. Skrip yang menganggap semua nilai selain 0 sebagai kegagalan akan melaporkan backup sukses sebagai gagal.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| `%%F was unexpected at this time` | Bentuk `%%F` hanya untuk file batch; di prompt gunakan `%F`. |
| Batch menampilkan karakter aneh | Simpan sebagai ANSI atau jalankan `chcp 65001`. |

## Pembersihan

`rmdir /s /q cadangan & del ukuran.cmd`

## Pertanyaan evaluasi

1. Kapan kode robocopy berarti gagal?
2. Apa beda `find` dan `findstr`?

<details><summary>Pembahasan</summary>

1. Mulai 8: ada file yang tidak dapat disalin. 16 berarti kesalahan serius.
2. `find` hanya teks biasa, `findstr` mendukung pola dan pencarian rekursif.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Pencarian | Jumlah 4 diperoleh | 3 |
| Exit code | 0 dan 1 dijelaskan | 4 |
| Batch | Berjalan dan dijelaskan | 3 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
