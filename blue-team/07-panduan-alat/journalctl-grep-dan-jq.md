---
description: "Menyaring journal Linux dengan journalctl, mencari teks dengan grep, dan mengolah JSON dengan jq, termasuk jalur untuk log teks biasa."
tools: ["journalctl", "grep", "awk", "jq"]
os: ["Linux dengan systemd", "WSL2"]
versions: "systemd 259 (Ubuntu 26.04 di WSL2); jq 1.8.2; GNU grep"
verified: 2026-12-24
evidence: "Ekspor JSONL satu layanan pada satu rentang waktu dan ringkasan hitungannya."
related: []
---

# journalctl, grep, dan jq

> **Ringkasan:** `journalctl` memilih catatan, `grep` mencari pola teks, dan `jq` membaca field JSON. Pakai field bila tersedia; pakai pencarian teks bila tidak ada pilihan lain.

## 1. Masalah yang diselesaikan dan batasnya

- **journalctl** membaca journal systemd pada satu mesin.
- **grep** mencari baris yang cocok pada berkas teks apa pun.
- **jq** menyaring dan mengubah JSON.

Tidak satu pun menyatukan jam antar server atau mengetahui bahwa layanan lupa mencatat. Anda yang menentukan arti `failed`, `error`, dan ketiadaan catatan.

## 2. Sebelum memasang

| Alat | OS | Lisensi | Sumber resmi | Hak | Cek versi |
|---|---|---|---|---|---|
| journalctl | Linux dengan systemd | LGPL-2.1-or-later | Bagian dari distribusi | Log sendiri: pengguna biasa. Log sistem: grup `adm`, `systemd-journal`, atau `sudo` | `journalctl --version` |
| grep | Hampir semua Linux | GPLv3+ | Bagian dari distribusi | Hak baca berkas | `grep --version` |
| jq | Linux, macOS, Windows | MIT | [jqlang.org/download](https://jqlang.org/download/) | Pengguna biasa | `jq --version` |

Di Windows, pakai WSL2. Pada distro WSL terbaru systemd aktif secara bawaan. Periksa dengan `systemctl is-system-running`; `running` atau `degraded` berarti systemd berjalan.

**Jalur tanpa instalasi:** buka `journal.jsonl` dari [BT-B2](/blue-team/lab/bt-b2) di [penampil log](/blue-team/penampil-log).

**Pembersihan:** hapus berkas ekspor. jq dapat dicopot dengan `sudo apt-get remove jq`.

## 3. Pemeriksaan kesiapan

```bash
journalctl --version | head -1
journalctl --disk-usage
journalctl --list-boots --no-pager | tail -2
```

```text
systemd 259 (259.5-0ubuntu3.4)
Archived and active journals take up 632.4M in the file system.
```

Baris daftar boot tidak ditampilkan karena memuat pengenal mesin. Angka 0 berarti boot sekarang, -1 boot sebelumnya. Bila hanya ada satu boot padahal mesin sering dimulai ulang, journal mungkin tidak disimpan permanen.

## 4. Arti opsi

| Opsi | Arti |
|---|---|
| `-u portal.service` | Hanya satu unit |
| `--since`, `--until` | Rentang; menerima `"2026-05-07 08:00"` atau `"1 hour ago"` |
| `-p warning` | Tingkat warning **dan yang lebih parah** (angka 0–4) |
| `-b`, `-b -1` | Boot sekarang atau sebelumnya |
| `-k` | Pesan kernel |
| `-o json` | Satu objek JSON per baris |
| `-o short-iso` | Waktu ISO dengan zona |
| `--utc` | Tampilkan dalam UTC |
| `--no-pager` | Jangan buka penampil halaman |
| `-f` | Ikuti catatan baru; berhenti dengan Ctrl+C |

Zona waktu terlihat jelas pada uji ini:

```bash
journalctl --utc -n 1 -o short-iso --no-pager | cut -c1-25
journalctl -n 1 -o short-iso --no-pager | cut -c1-25
```

```text
2026-12-24T04:24:18+00:00
2026-12-24T11:24:18+07:00
```

Keduanya kejadian yang sama. Baca selalu bagian `+00:00` atau `+07:00`.

## 5. Langkah: dari laporan ke ringkasan

Contoh memakai data sintetis dari [BT-B2](/blue-team/lab/bt-b2), set contoh.

**5.1 Hitung semua baris.**

```bash
jq -s length journal.jsonl
```

Hasil: `41`. `-s` menggabungkan semua objek menjadi satu daftar.

**5.2 Lihat sumbernya.**

```bash
jq -r '._SYSTEMD_UNIT // "(kosong)"' journal.jsonl | sort | uniq -c
```

```text
      3 init.scope
     36 portal.service
      2 rsyslog.service
```

`//` memberi nilai pengganti ketika field tidak ada.

**5.3 Ambil yang penting dan ubah waktunya.**

```bash
jq -r 'select(.PRIORITY | tonumber <= 4)
  | [(.__REALTIME_TIMESTAMP | tonumber / 1000000 | floor | todate),
     ._SYSTEMD_UNIT, .PRIORITY, .MESSAGE] | @tsv' journal.jsonl
```

```text
2026-05-07T01:08:00Z  portal.service   3  koneksi basis data ditolak: batas koneksi tercapai
2026-05-07T01:08:01Z  init.scope       4  portal.service: Main process exited, code=exited, status=1/FAILURE
2026-05-07T01:08:02Z  init.scope       4  portal.service: Failed with result 'exit-code'.
2026-05-07T01:19:45Z  rsyslog.service  4  action 'fwd-log' suspended, retry 0
```

`__REALTIME_TIMESTAMP` memakai **mikrodetik** sejak 1970 UTC, sehingga dibagi satu juta. Semua nilai journal berupa teks, karena itu diperlukan `tonumber`.

Membacanya: aplikasi menulis penyebab yang dialaminya, systemd mencatat akibatnya satu detik kemudian. Sebelas menit setelah itu pengiriman log tertunda. Hubungan kejadian terakhir dengan dua yang pertama belum diketahui.

## 6. Bila hanya ada log teks

```bash
grep -nE 'ERROR|status=5[0-9]{2}' layanan.log
awk '{print $3}' layanan.log | sort | uniq -c
```

```text
8:2026-05-07 08:08:00 ERROR koneksi basis data ditolak: batas koneksi tercapai
      1 ERROR
     35 INFO
```

`-n` menampilkan nomor baris, `-E` memakai pola diperluas. Perhatikan: waktunya **tidak memiliki zona**. Tanyakan pemilik layanan atau cocokkan dengan sumber lain, lalu tulis cara Anda menentukannya. Di sini 08:08:00 cocok dengan 01:08:00Z, sehingga log memakai WIB.

Untuk melihat konteks: `grep -n -B2 -A2 ERROR layanan.log`.

## 7. Ekspor dan masalah umum

```bash
journalctl -u portal.service --since "2026-05-07 08:00" --until "2026-05-07 09:00" \
  -o json --no-pager > portal.jsonl
sha256sum portal.jsonl > portal.jsonl.sha256
wc -l portal.jsonl
```

| Gejala | Arti | Perbaikan |
|---|---|---|
| `-- No entries --` | Tidak ada catatan yang cocok; nama unit salah juga menghasilkan ini | Periksa `systemctl list-units --type=service` |
| Muncul saran bergabung ke grup `adm` atau `systemd-journal` | Anda hanya melihat log sendiri | Minta ekspor kepada administrator |
| `jq: parse error` | Ada baris bukan JSON | `jq -R 'fromjson? // empty'` melewati baris rusak; **hitung** yang dilewati |
| Angka perbandingan aneh | Membandingkan teks | Pakai `tonumber` |
| Tidak ada data sebelum boot | Journal tidak permanen | Catat sebagai celah |

## 8. Latihan mandiri

Dari `journal.jsonl`, hitung baris portal per menit antara 01.05 dan 01.12 UTC, dan temukan menit tanpa catatan.

<details><summary>Contoh jawaban

```bash
jq -r 'select(._SYSTEMD_UNIT == "portal.service")
  | .__REALTIME_TIMESTAMP | tonumber / 1000000 | floor | todate | .[11:16]' journal.jsonl |
  sort | uniq -c
```

Pada rentang itu menit 01:07 dan 01:11 tidak muncul. Portal pada data ini hanya mencatat sekitar satu baris per menit, sehingga satu menit kosong saja belum berarti layanan mati. Menit 01:07 perlu diperiksa lebih dulu karena tepat sebelum kegagalan 01:08:00; bukti yang membedakan adalah catatan systemd dan metrik permintaan.

</details>

- [ ] Jumlah baris sebelum dan sesudah penyaringan dicatat.
- [ ] Zona waktu log teks dijelaskan dasarnya.
- [ ] Menit kosong ditafsirkan bersama sumber lain.

## Status pengujian

| Bagian | Status | Keterangan |
|---|---|---|
| journalctl, zona waktu, ekspor JSON | LULUS | Ubuntu 26.04 di WSL2, 24 Desember 2026 |
| jq | LULUS | jq 1.8.2 di Git Bash pada data BT-B2 |
| grep dan awk | LULUS | Git Bash; sintaks yang sama tersedia di Linux |
| Distro selain Ubuntu | BELUM DIUJI | |

> **Referensi:** Diakses 24 Desember 2026: [journalctl](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html), [systemd.journal-fields](https://www.freedesktop.org/software/systemd/man/latest/systemd.journal-fields.html), [jq manual](https://jqlang.org/manual/). Modul terkait: [B2](../02-telemetri/b2-linux-journal-dan-syslog.md).
