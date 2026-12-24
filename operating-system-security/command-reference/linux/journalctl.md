---
command: "journalctl"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Layanan & log"
description: "Membaca log terstruktur dari systemd journal."
synopsis: "journalctl [OPSI...] [FIELD=NILAI...]"
params: ["-u UNIT", "-b [N]", "-f", "-n N", "-e", "-p TINGKAT", "--since", "--until", "-k", "-g POLA", "-o FORMAT", "--disk-usage"]
privilege: "Pengguna biasa hanya melihat log miliknya; log sistem memerlukan root atau group `systemd-journal`/`adm`"
verified: tested
equivalents:
  cmd: "wevtutil"
  powershell: "Get-WinEvent"
spec:
  - { label: "journalctl(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/journalctl.1.html" }
---

# journalctl — Membaca log terstruktur dari systemd journal

Membaca log terstruktur dari systemd journal.

| Identitas | Keterangan |
|---|---|
| Nama command | `journalctl` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Layanan & log |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Satu tempat untuk log kernel, layanan, dan sistem, dengan penyaringan menurut unit, waktu, dan tingkat.

## Cara kerja internal

`systemd-journald` menerima stdout/stderr layanan, syslog, dan pesan kernel, lalu menyimpannya dalam format biner berindeks di `/run/log/journal` (sementara) atau `/var/log/journal` (persisten). Setiap entri memiliki field tepercaya berawalan `_` yang diisi journald sendiri, seperti `_PID` dan `_UID`, sehingga tidak dapat dipalsukan aplikasi.

## Sintaks

```text
journalctl [OPSI...] [FIELD=NILAI...]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-u UNIT` | Log satu unit. |
| `-b [N]` | Boot saat ini; `-b -1` boot sebelumnya. |
| `-f` | Ikuti langsung. |
| `-n N` | `N` baris terakhir. |
| `-e` | Lompat ke akhir. |
| `-p TINGKAT` | Tingkat minimal, mis. `-p err`. |
| `--since`, `--until` | Rentang waktu, mis. `--since "1 hour ago"`. |
| `-k` | Pesan kernel. |
| `-g POLA` | Saring isi pesan dengan regex. |
| `-o FORMAT` | `short-iso`, `json`, `cat`. |
| `--disk-usage` | Ruang yang dipakai. |

**Argument:** penyaring `FIELD=NILAI`, mis. `_COMM=sshd`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ journalctl -u latihan-web -n 4 --no-pager
Hint: You are currently not seeing messages from other users and the system.
      Users in groups 'adm', 'systemd-journal' can see all messages.
      Pass -q to turn off this notice.
Dec 24 04:02:34 lab01 latihan-web.sh[3109]: denyut 04:02:34
Dec 24 04:03:04 lab01 latihan-web.sh[3109]: denyut 04:03:04
Dec 24 04:03:34 lab01 latihan-web.sh[3109]: denyut 04:03:34
Dec 24 04:04:04 lab01 latihan-web.sh[3109]: denyut 04:04:04
```

Log dari stdout layanan, tanpa file log khusus.

```console
$ sudo journalctl -u latihan-gagal --no-pager -o cat
Started latihan-gagal.service - Layanan latihan yang sengaja gagal.
latihan-gagal.service: Main process exited, code=exited, status=203/EXEC
latihan-gagal.service: Failed with result 'exit-code'.
```

`-o cat` hanya menampilkan isi pesan, tanpa cap waktu.

### Penggunaan lanjutan yang aman

```console
$ sudo journalctl _COMM=sshd -g 'Accepted' -n 2 --no-pager -o short-iso
2026-12-24T03:56:07+00:00 lab01 sshd[2610]: Accepted publickey for siswa from 172.30.0.10 port 38980 ssh2: ED25519 SHA256:5n35s4OdfKYLfpg+KJ12fnCzK8811nLXh5ReKyx3N/I
2026-12-24T03:56:07+00:00 lab01 sshd[2601]: Accepted publickey for budi from 172.30.0.10 port 38972 ssh2: ED25519 SHA256:5n35s4OdfKYLfpg+KJ12fnCzK8811nLXh5ReKyx3N/I
```

Login SSH yang berhasil, disaring dengan field dan pola.

```console
$ sudo journalctl -u latihan-web -n 1 -o json --no-pager | jq '{unit:._SYSTEMD_UNIT, pid:._PID, pesan:.MESSAGE}'
{
  "unit": "latihan-web.service",
  "pid": "3109",
  "pesan": "denyut 04:04:04"
}
```

Data terstruktur siap diolah.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Dec 24 03:56:07` | Waktu (zona lokal) |
| `lab01` | Host |
| `latihan-web.sh[2709]:` | Pengenal dan PID |
| Sisa baris | Pesan |
| `-- Boot ... --` | Batas antar-boot |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; bukan nol bila gagal.
- **Hak akses:** Pengguna biasa hanya melihat log miliknya; log sistem memerlukan root atau group `systemd-journal`/`adm`.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menyimpulkan log kosong padahal kurang hak | Perhatikan petunjuk "You are currently not seeing messages"; gunakan `sudo`. |
| Mencari log boot sebelumnya yang hilang | Penyimpanan belum persisten: buat `/var/log/journal` atau atur `Storage=persistent`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Journal memenuhi disk | `journalctl --disk-usage`, lalu batasi `SystemMaxUse=` di `journald.conf`; `--vacuum-size=500M` memangkas arsip. |
| Pesan hilang saat ramai | Pembatasan laju; periksa "Suppressed N messages". |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca, kecuali `--vacuum-*` yang menghapus arsip log.
- **Relevansi keamanan:** Sumber bukti utama saat investigasi. Teruskan ke server log terpisah agar tidak dapat dihapus dari host yang disusupi.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `wevtutil` |
| Windows (PowerShell) | `Get-WinEvent` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan semua pesan tingkat warning ke atas sejak satu jam lalu, waktu format ISO.

<details><summary>Buka pembahasan latihan</summary>

`sudo journalctl -p warning --since "1 hour ago" -o short-iso --no-pager`. `-p warning` mencakup tingkat 0 sampai 4.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-journalctl
type: single
level: fundamental
question: "Server reboot mendadak semalam. Command mana yang menampilkan pesan terakhir sebelum mati?"
options:
  - text: "`journalctl -b`"
    why: "Log sejak boot saat ini."
  - text: "`dmesg`"
    why: "Buffer kernel boot saat ini saja."
  - text: "`journalctl -b -1 -e`"
    correct: true
    why: "`-b -1` memilih boot sebelumnya, `-e` langsung ke akhirnya."
  - text: "`journalctl -f`"
    why: "Hanya mengikuti log baru."
ref: "Halaman journalctl: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman journalctl, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [journalctl(1) — Linux manual page](https://man7.org/linux/man-pages/man1/journalctl.1.html)
- Materi terkait: [modul](../../linux/service-management/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
