---
command: "kill"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Proses & resource"
description: "Mengirim sinyal ke proses, paling sering untuk memintanya berhenti."
synopsis: "kill [-SINYAL | -s SINYAL] PID..."
params: ["-15", "-TERM", "-9", "-KILL", "-1", "-HUP", "-STOP", "-CONT", "-0", "-l"]
privilege: "Pemilik proses, atau root untuk proses pengguna lain"
verified: tested
equivalents:
  cmd: "taskkill /pid"
  powershell: "Stop-Process"
spec:
  - { label: "kill(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/kill.1.html" }
  - { label: "signal(7) — Linux manual page", url: "https://man7.org/linux/man-pages/man7/signal.7.html" }
---

# kill — Mengirim sinyal ke proses, paling sering untuk memintanya berhenti

Mengirim sinyal ke proses, paling sering untuk memintanya berhenti.

| Identitas | Keterangan |
|---|---|
| Nama command | `kill` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Proses & resource |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Meminta proses berhenti rapi, memuat ulang konfigurasi, atau, bila terpaksa, menghentikannya paksa.

## Cara kerja internal

`kill` memanggil system call `kill` yang menitipkan sinyal ke proses. `SIGTERM` (15, bawaan) dapat ditangani: proses menutup file dan koneksi lebih dulu. `SIGKILL` (9) dan `SIGSTOP` tidak dapat ditangani; kernel langsung mengakhiri atau menjeda proses.

## Sintaks

```text
kill [-SINYAL | -s SINYAL] PID...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-15`, `-TERM` | Berhenti dengan rapi (bawaan). |
| `-9`, `-KILL` | Hentikan paksa. |
| `-1`, `-HUP` | Banyak daemon memuat ulang konfigurasi. |
| `-STOP`, `-CONT` | Jeda dan lanjutkan. |
| `-0` | Hanya memeriksa keberadaan proses dan izin. |
| `-l` | Daftar sinyal. |

**Argument:** satu atau beberapa PID atau jobspec; PID negatif berarti process group.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ sleep 300 & p=$!; kill $p; wait $p; echo "status=$?"
status=143
```

143 = 128 + 15: proses berakhir karena SIGTERM.

```console
$ sleep 300 & p=$!; kill -9 $p; wait $p 2>/dev/null; echo "status=$?"
status=137
```

137 = 128 + 9: SIGKILL. Angka ini juga muncul saat container dihentikan paksa atau kehabisan memori.

### Penggunaan lanjutan yang aman

```console
$ sleep 300 & p=$!; kill -0 $p && echo "PID masih ada"; kill $p; sleep 0.2; kill -0 $p
PID masih ada
bash: line 13: kill: (3082) - No such process
```

`-0` tidak mengirim sinyal apa pun, hanya memeriksa. (Exit status: `1`.)

```console
$ kill -l 1 9 15
HUP
KILL
TERM
```

Menerjemahkan nomor menjadi nama sinyal.

## Membaca output

`kill` diam bila berhasil. `Terminated` atau `Killed` dicetak shell, bukan `kill`.

## Exit code dan hak akses

- **Exit code:** `0` bila sinyal terkirim (bukan berarti proses sudah berhenti); `1` gagal.
- **Hak akses:** Pemilik proses, atau root untuk proses pengguna lain.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Langsung `kill -9` | Data dapat rusak dan file kunci tertinggal. Kirim `TERM`, tunggu, periksa, baru pertimbangkan `KILL`. |
| Menghentikan proses yang dikelola systemd dengan `kill` | Dapat langsung dijalankan ulang. Gunakan `systemctl stop`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `No such process` | Sudah berakhir. |
| Proses bertahan setelah `-9` | Berada di keadaan `D` atau zombie; atasi I/O atau induknya. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Menghentikan PID yang salah dapat mematikan layanan. Periksa dulu `ps -p PID -o user,etime,cmd`. Berlatihlah hanya dengan proses buatan sendiri.
- **Relevansi keamanan:** Sebelum menghentikan proses mencurigakan, kumpulkan bukti: `/proc/PID/exe`, `cmdline`, koneksi `ss -tnp`, dan file terbuka `lsof -p`. Setelah dihentikan, data itu hilang.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `taskkill /pid` |
| Windows (PowerShell) | `Stop-Process` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tulis urutan penghentian aman untuk PID `1234`: minta berhenti, tunggu paling lama 10 detik, lalu paksa bila perlu.

<details><summary>Buka pembahasan latihan</summary>

`kill 1234; for i in {1..10}; do kill -0 1234 2>/dev/null || break; sleep 1; done; kill -0 1234 2>/dev/null && kill -9 1234`. `timeout` dan `systemctl stop` menerapkan pola yang sama.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-kill
type: single
level: fundamental
question: "Container berakhir dengan exit code `137`. Penyebab paling masuk akal?"
options:
  - text: "Proses menerima SIGKILL, misalnya karena batas memori"
    correct: true
    why: "137 = 128 + 9."
  - text: "Command tidak ditemukan"
    why: "Itu `127`."
  - text: "Berhenti rapi karena SIGTERM"
    why: "Itu `143` atau `0` bila ditangani."
  - text: "Kesalahan sintaks skrip"
    why: "Biasanya `2`."
ref: "Halaman kill: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman kill, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [kill(1) — Linux manual page](https://man7.org/linux/man-pages/man1/kill.1.html)
- [signal(7) — Linux manual page](https://man7.org/linux/man-pages/man7/signal.7.html)
- Materi terkait: [modul](../../linux/processes/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
