---
command: "find"
os: cmd
shells: ["cmd.exe"]
category: "Teks"
description: "Mencari baris yang memuat teks persis di dalam file."
synopsis: "find [/v] [/c] [/n] [/i] \"TEKS\" [FILE...]"
params: ["/v", "/c", "/n", "/i"]
privilege: "Hak baca"
verified: tested
equivalents:
  linux: "grep -F"
  powershell: "Select-String -SimpleMatch"
spec:
  - { label: "Windows Commands: find", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/find" }
---

# find — Mencari baris yang memuat teks persis di dalam file

Mencari baris yang memuat teks persis di dalam file.

| Identitas | Keterangan |
|---|---|
| Nama command | `find` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Pencarian teks sederhana dan penghitungan baris.

## Cara kerja internal

Program eksternal (`find.exe`) yang mencocokkan teks literal, tanpa regex. Tanda kutip ganda wajib. Namanya sama dengan `find` di Linux, tetapi fungsinya berbeda: `find` Linux mencari file.

## Sintaks

```text
find [/v] [/c] [/n] [/i] "TEKS" [FILE...]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/v` | Baris yang tidak memuat teks. |
| `/c` | Hitung baris. |
| `/n` | Nomor baris. |
| `/i` | Abaikan huruf besar/kecil. |

**Argument:** teks berkutip, lalu file; tanpa file membaca pipeline.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> find /c "Failed password" log\auth.log
---------- LOG\AUTH.LOG: 4
```

Jumlah baris yang cocok.

```bat
C:\LatihanOS> find /i /n "error" log\aplikasi.log
---------- LOG\APLIKASI.LOG
[3]2026-12-20T08:05:40 ERROR koneksi-db gagal host=db-01 alasan="connection refused"
[4]2026-12-20T08:05:44 ERROR laporan id=77 status=503
[5]2026-12-20T08:05:50 ERROR laporan id=78 status=503
[6]2026-12-20T08:06:02 ERROR laporan id=79 status=503
```

Dengan nomor baris.

## Membaca output

`---------- NAMA FILE` diikuti baris yang cocok, atau `: N` dengan `/c`.

## Exit code dan hak akses

- **Exit code:** `0` ditemukan; `1` tidak ditemukan; `2` file tidak ada atau switch salah.
- **Hak akses:** Hak baca.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Tanpa tanda kutip ganda | Muncul `Parameter format not correct`. |
| Mencari pola regex | Gunakan `findstr /r`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Di Git Bash/WSL, `find` berperilaku lain | Yang dijalankan adalah `find` Linux. Tulis `find.exe`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Hitung cepat login gagal atau kesalahan dalam log teks.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `grep -F` |
| Windows (PowerShell) | `Select-String -SimpleMatch` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Hitung semua baris di `data\pegawai.csv`.

<details><summary>Buka pembahasan latihan</summary>

`find /c /v "" data\pegawai.csv`. Tidak ada baris yang "memuat kosong", sehingga `/v ""` menghitung semuanya.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-find
type: single
level: fundamental
question: "Apa fungsi `find /c /v \"\" file.txt`?"
options:
  - text: "Mencari baris kosong"
    why: "`/v` justru membalik kecocokan."
  - text: "Menghapus baris kosong"
    why: "`find` tidak mengubah file."
  - text: "Mencari file bernama kosong"
    why: "`find` di Windows mencari isi."
  - text: "Menghitung seluruh baris file"
    correct: true
    why: "Setara `wc -l`."
ref: "Halaman find: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman find, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: find](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/find)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
