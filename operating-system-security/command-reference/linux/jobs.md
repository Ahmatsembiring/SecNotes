---
command: "jobs"
os: linux
shells: ["bash", "zsh", "sh (builtin)"]
category: "Proses & resource"
description: "Menampilkan pekerjaan yang dikelola shell saat ini."
synopsis: "jobs [-lnprs] [JOBSPEC...]"
params: ["-l", "-p", "-r", "-s"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "start /b"
  powershell: "Get-Job"
spec:
  - { label: "Bash Manual: Job Control", url: "https://www.gnu.org/software/bash/manual/html_node/Job-Control-Basics.html" }
---

# jobs — Menampilkan pekerjaan yang dikelola shell saat ini

Menampilkan pekerjaan yang dikelola shell saat ini.

| Identitas | Keterangan |
|---|---|
| Nama command | `jobs` |
| Sistem operasi | Linux |
| Shell | bash, zsh, sh (builtin) |
| Kategori | Proses & resource |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Melihat pekerjaan latar belakang atau yang dijeda dari shell ini.

## Cara kerja internal

Shell menempatkan setiap pipeline pada *process group* sendiri dan memberinya nomor pekerjaan (`%1`, `%2`). Daftar ini hanya diketahui shell yang membuatnya, sehingga `jobs` adalah builtin.

## Sintaks

```text
jobs [-lnprs] [JOBSPEC...]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-l` | Sertakan PID. |
| `-p` | Hanya PID. |
| `-r` | Hanya yang berjalan. |
| `-s` | Hanya yang dijeda. |

**Argument:** *jobspec*: `%1`, `%nama`, `%%` atau `%+` (terkini), `%-` (sebelumnya).

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ sleep 60 & sleep 90 & jobs -l
[1]-  3217 Running                 sleep 60 &
[2]+  3218 Running                 sleep 90 &
```

`&` menjalankan di latar belakang.

```console
$ kill %1; sleep 0.2; jobs
[1]-  Terminated              sleep 60
[2]+  Running                 sleep 90 &
```

Pekerjaan dapat dirujuk dengan `%N`.

## Membaca output

| Bagian output | Arti |
|---|---|
| `[1]` | Nomor pekerjaan |
| `+` / `-` | Pekerjaan terkini / sebelumnya |
| `Running`, `Stopped`, `Done`, `Terminated` | Keadaan |
| `&` di akhir | Berjalan di latar belakang |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; bukan nol bila jobspec tidak valid.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mencari pekerjaan dari terminal lain | `jobs` hanya untuk shell ini; gunakan `ps`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Pekerjaan berhenti saat logout | Shell mengirim `SIGHUP`. Gunakan `disown`, `nohup`, `tmux`, atau lebih baik unit systemd. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Untuk pekerjaan jangka panjang gunakan layanan systemd agar ada log, batas resource, dan pemilik yang jelas.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `start /b` |
| Windows (PowerShell) | `Get-Job` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Jalankan tiga `sleep` di latar belakang, lalu hentikan semuanya dengan satu command.

<details><summary>Buka pembahasan latihan</summary>

`sleep 100 & sleep 200 & sleep 300 &` lalu `kill $(jobs -p)`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-jobs
type: single
level: fundamental
question: "Apa beda nomor pekerjaan dan PID?"
options:
  - text: "PID hanya untuk root"
    why: "Semua proses punya PID."
  - text: "Nomor pekerjaan dibuat kernel"
    why: "Dibuat shell."
  - text: "Nomor pekerjaan hanya berlaku di satu shell; PID berlaku di seluruh sistem"
    correct: true
    why: "Karena itu `%1` di terminal lain merujuk hal berbeda."
  - text: "Keduanya sama"
    why: "`[1] 2345` menampilkan dua angka berbeda."
ref: "Halaman jobs: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman jobs, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Bash Manual: Job Control](https://www.gnu.org/software/bash/manual/html_node/Job-Control-Basics.html)
- Materi terkait: [modul](../../linux/processes/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
