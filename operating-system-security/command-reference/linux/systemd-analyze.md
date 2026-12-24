---
command: "systemd-analyze"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Layanan & log"
description: "Menganalisis waktu boot, memvalidasi unit dan jadwal, serta menilai keamanan layanan."
synopsis: "systemd-analyze [OPSI...] {time|blame|critical-chain|verify|calendar|security} [ARG...]"
params: ["time", "blame", "critical-chain", "verify FILE", "calendar EKSPRESI", "security [UNIT]"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "—"
  powershell: "Get-WinEvent -LogName 'Microsoft-Windows-Diagnostics-Performance/Operational'"
spec:
  - { label: "systemd-analyze(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/systemd-analyze.1.html" }
---

# systemd-analyze — Menganalisis waktu boot, memvalidasi unit dan jadwal, serta menilai keamanan layanan

Menganalisis waktu boot, memvalidasi unit dan jadwal, serta menilai keamanan layanan.

| Identitas | Keterangan |
|---|---|
| Nama command | `systemd-analyze` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Layanan & log |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mencari layanan yang memperlambat boot dan memeriksa unit sebelum dijalankan.

## Cara kerja internal

systemd mencatat waktu setiap perubahan keadaan unit. `blame` mengurutkan durasi masing-masing unit, sedangkan `critical-chain` menunjukkan rantai yang benar-benar menentukan lama boot, karena unit berjalan paralel.

## Sintaks

```text
systemd-analyze [OPSI...] {time|blame|critical-chain|verify|calendar|security} [ARG...]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `time` | Total waktu boot. |
| `blame` | Unit dari yang paling lama. |
| `critical-chain` | Rantai penentu waktu boot. |
| `verify FILE` | Periksa kesalahan unit. |
| `calendar EKSPRESI` | Uji ekspresi `OnCalendar`. |
| `security [UNIT]` | Skor paparan 0 (terkurung) sampai 10 (terbuka). |

**Argument:** sesuai sub-perintah.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ systemd-analyze verify /etc/systemd/system/latihan-gagal.service
latihan-gagal.service: Command /usr/local/bin/tidak-ada is not executable: No such file or directory
```

Kesalahan terdeteksi sebelum layanan dijalankan. (Exit status: `1`.)

```console
$ systemd-analyze calendar 'Mon..Fri 02:30' | sed -n '1,4p'
  Original form: Mon..Fri 02:30
Normalized form: Mon..Fri *-*-* 02:30:00
    Next elapse: Fri 2026-12-25 02:30:00 UTC
       From now: 22h left
```

Menampilkan bentuk baku dan waktu berikutnya.

### Penggunaan lanjutan yang aman

```console
$ systemd-analyze security latihan-web --no-pager | tail -2

→ Overall exposure level for latihan-web.service: 9.2 UNSAFE :-{
```

Skor tinggi berarti layanan hampir tidak dibatasi; ruang untuk hardening.

## Membaca output

| Bagian output | Arti |
|---|---|
| `✗` / `✓` | Pembatasan belum / sudah aktif |
| `EXPOSURE` | Bobot kontribusi setiap pengaturan |
| `UNSAFE`, `EXPOSED`, `MEDIUM`, `OK` | Penilaian keseluruhan |
| `Next elapse` | Waktu eksekusi berikutnya |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; bukan nol bila ditemukan masalah atau argumen salah.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menyalahkan unit teratas pada `blame` | Bisa jadi berjalan paralel. Periksa `critical-chain`. |
| Mengejar skor 0 | Pembatasan berlebihan merusak layanan. Terapkan bertahap dan uji. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Bootup is not yet finished` | Masih ada unit yang berjalan; lihat `systemctl list-jobs`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** `security` memberi daftar pembatasan yang dapat diterapkan: `NoNewPrivileges=`, `ProtectSystem=strict`, `PrivateTmp=`, `ProtectHome=`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | — |
| Windows (PowerShell) | `Get-WinEvent -LogName 'Microsoft-Windows-Diagnostics-Performance/Operational'` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tulis ekspresi `OnCalendar` untuk setiap 15 menit dan validasi.

<details><summary>Buka pembahasan latihan</summary>

`systemd-analyze calendar '*:0/15'`. `*:0/15` berarti setiap jam, mulai menit 0 dengan kelipatan 15.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-systemd-analyze
type: single
level: fundamental
question: "Boot memakan 90 detik. Sub-perintah mana yang menunjukkan jalur ketergantungan penyebabnya?"
options:
  - text: "`security`"
    why: "Menilai pembatasan keamanan."
  - text: "`calendar`"
    why: "Menguji jadwal."
  - text: "`critical-chain`"
    correct: true
    why: "Menampilkan rantai unit yang saling menunggu."
  - text: "`blame`"
    why: "Hanya durasi per unit tanpa hubungan."
ref: "Halaman systemd-analyze: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman systemd-analyze, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [systemd-analyze(1) — Linux manual page](https://man7.org/linux/man-pages/man1/systemd-analyze.1.html)
- Materi terkait: [modul](../../linux/service-management/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
