---
command: "fg"
os: linux
shells: ["bash", "zsh", "sh (builtin)"]
category: "Proses & resource"
description: "Membawa pekerjaan latar belakang ke latar depan."
synopsis: "fg [JOBSPEC]"
params: []
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "—"
  powershell: "Receive-Job -Wait"
spec:
  - { label: "Bash Manual: Job Control Builtins", url: "https://www.gnu.org/software/bash/manual/html_node/Job-Control-Builtins.html" }
---

# fg — Membawa pekerjaan latar belakang ke latar depan

Membawa pekerjaan latar belakang ke latar depan.

| Identitas | Keterangan |
|---|---|
| Nama command | `fg` |
| Sistem operasi | Linux |
| Shell | bash, zsh, sh (builtin) |
| Kategori | Proses & resource |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Melanjutkan program yang dijeda (Ctrl+Z) atau yang berjalan di latar belakang agar kembali menerima ketikan.

## Cara kerja internal

Shell menyerahkan terminal kepada process group pekerjaan itu (`tcsetpgrp`), mengirim `SIGCONT` bila dijeda, lalu menunggu sampai selesai.

## Sintaks

```text
fg [JOBSPEC]
```

## Parameter

Command ini tidak memerlukan parameter untuk pemakaian sehari-hari.

**Argument:** jobspec; tanpa argument memakai pekerjaan terkini.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ sleep 2 & fg %1
sleep 2
```

Shell mencetak command-nya lalu menunggu sampai selesai.

## Membaca output

Command pekerjaan yang dilanjutkan, diikuti output program itu.

## Exit code dan hak akses

- **Exit code:** Exit status pekerjaan; bukan nol bila pekerjaan tidak ada atau *job control* tidak aktif.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengira Ctrl+Z menghentikan program | Hanya menjeda (`SIGTSTP`). Lanjutkan dengan `fg` atau `bg`; hentikan dengan Ctrl+C. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `fg: no job control` | Skrip tidak mengaktifkan job control; gunakan `wait`. |
| `fg: current: no such job` | Tidak ada pekerjaan; periksa `jobs`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Editor yang dijeda dan terlupa dapat meninggalkan file terkunci atau konfigurasi setengah jadi.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | — |
| Windows (PowerShell) | `Receive-Job -Wait` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Buka `less catatan.txt`, jeda, jalankan `date`, lalu kembali ke `less`.

<details><summary>Buka pembahasan latihan</summary>

`less catatan.txt`, Ctrl+Z, `date`, `fg`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-fg
type: single
level: fundamental
question: "Sinyal apa yang dikirim shell agar pekerjaan yang dijeda berjalan lagi?"
options:
  - text: "`SIGTERM`"
    why: "Meminta proses berakhir."
  - text: "`SIGHUP`"
    why: "Menandakan terminal terputus."
  - text: "`SIGSTOP`"
    why: "Menjeda proses."
  - text: "`SIGCONT`"
    correct: true
    why: "Melanjutkan proses yang berhenti."
ref: "Halaman fg: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman fg, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Bash Manual: Job Control Builtins](https://www.gnu.org/software/bash/manual/html_node/Job-Control-Builtins.html)
- Materi terkait: [modul](../../linux/processes/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
