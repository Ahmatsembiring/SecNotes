---
command: "bg"
os: linux
shells: ["bash", "zsh", "sh (builtin)"]
category: "Proses & resource"
description: "Melanjutkan pekerjaan yang dijeda di latar belakang."
synopsis: "bg [JOBSPEC...]"
params: []
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "start /b"
  powershell: "Start-Job"
spec:
  - { label: "Bash Manual: Job Control Builtins", url: "https://www.gnu.org/software/bash/manual/html_node/Job-Control-Builtins.html" }
---

# bg — Melanjutkan pekerjaan yang dijeda di latar belakang

Melanjutkan pekerjaan yang dijeda di latar belakang.

| Identitas | Keterangan |
|---|---|
| Nama command | `bg` |
| Sistem operasi | Linux |
| Shell | bash, zsh, sh (builtin) |
| Kategori | Proses & resource |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Dipakai ketika Anda lupa menambahkan `&` pada proses yang lama.

## Cara kerja internal

Mengirim `SIGCONT` tanpa menyerahkan terminal. Proses latar belakang yang mencoba membaca ketikan akan dijeda lagi oleh `SIGTTIN`.

## Sintaks

```text
bg [JOBSPEC...]
```

## Parameter

Command ini tidak memerlukan parameter untuk pemakaian sehari-hari.

**Argument:** satu atau beberapa jobspec.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ sleep 60 & kill -STOP %1; sleep 0.3; jobs; bg %1; jobs; kill %1
[1]+  Stopped                 sleep 60
[1]+ sleep 60 &
[1]+  Running                 sleep 60 &
```

`kill -STOP` meniru penjedaan; `bg` membuatnya `Running` kembali.

## Membaca output

`[1]+ command &` menandakan pekerjaan kini berjalan di latar belakang.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; bukan nol bila pekerjaan tidak ada.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menempatkan program interaktif di latar belakang | Akan langsung dijeda karena butuh ketikan. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Output pekerjaan bercampur dengan prompt | Alihkan sejak awal: `command > log 2>&1 &`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Pekerjaan latar belakang tanpa log sulit dilacak; arahkan outputnya ke file.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `start /b` |
| Windows (PowerShell) | `Start-Job` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Anda menjalankan `sha256sum besar.iso` dan ternyata lama. Pindahkan ke latar belakang tanpa mengulang.

<details><summary>Buka pembahasan latihan</summary>

Ctrl+Z lalu `bg`. Tambahkan `disown` bila ingin tetap berjalan setelah logout.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-bg
type: single
level: fundamental
question: "Urutan yang benar untuk memindahkan proses berjalan ke latar belakang?"
options:
  - text: "Ctrl+C lalu `bg`"
    why: "Ctrl+C mengakhiri proses."
  - text: "`bg` lalu Ctrl+Z"
    why: "Prompt belum tersedia saat proses di latar depan."
  - text: "`kill -9` lalu `bg`"
    why: "Proses sudah mati."
  - text: "Ctrl+Z lalu `bg`"
    correct: true
    why: "Jeda dulu agar prompt kembali, lalu lanjutkan di latar belakang."
ref: "Halaman bg: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman bg, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Bash Manual: Job Control Builtins](https://www.gnu.org/software/bash/manual/html_node/Job-Control-Builtins.html)
- Materi terkait: [modul](../../linux/processes/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
