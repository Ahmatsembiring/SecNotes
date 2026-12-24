---
description: "fork, exec, exit, wait, serta cara menghentikan proses dengan benar."
moduleId: M06
---

# Siklus hidup proses dan sinyal

## Dari lahir sampai selesai

```mermaid
stateDiagram-v2
  [*] --> R: fork + exec
  R --> S: menunggu kejadian
  S --> R: kejadian tiba
  R --> D: menunggu I/O disk
  D --> R: I/O selesai
  R --> T: SIGSTOP / Ctrl+Z
  T --> R: SIGCONT
  R --> Z: exit
  Z --> [*]: induk memanggil wait
```

`fork` menggandakan proses induk, `exec` mengganti isinya dengan program baru. Setelah `exit`, proses tinggal sebagai **zombie** (`Z`) sampai induknya mengambil exit status dengan `wait`.

- **Zombie** tidak memakai CPU maupun memori; hanya satu entri tabel. Sedikit zombie sesaat itu normal. Banyak zombie berarti induknya bermasalah.
- **Orphan** adalah proses yang induknya mati lebih dulu. PID 1 mengadopsinya. Ini bukan kerusakan.
- **`D`** (*uninterruptible sleep*) menunggu I/O dan tidak menanggapi `SIGKILL` sampai I/O selesai.

**Thread** adalah jalur eksekusi di dalam proses yang berbagi memori. Proses berbagi sedikit; thread berbagi hampir semuanya. `ps -eLf` menampilkan thread.

## Sinyal

| Sinyal | Nomor | Makna | Dapat ditangani |
|---|---|---|---|
| `SIGTERM` | 15 | Mohon berhenti; bawaan [`kill`](../../command-reference/linux/kill.md) | Ya |
| `SIGINT` | 2 | Ctrl+C | Ya |
| `SIGHUP` | 1 | Terminal terputus; pada daemon sering berarti muat ulang konfigurasi | Ya |
| `SIGSTOP` / `SIGCONT` | 19 / 18 | Jeda / lanjutkan | STOP tidak |
| `SIGKILL` | 9 | Kernel mengakhiri langsung | Tidak |

Exit status proses yang mati karena sinyal adalah `128 + nomor`: 143 berarti TERM, 137 berarti KILL.

## Menghentikan proses dengan benar

Latihan memakai proses buatan sendiri:

```bash
sleep 300 &                       # proses latihan
pid=$!
ps -p "$pid" -o pid,user,etime,cmd   # pastikan ini targetnya
kill "$pid"                       # minta dengan sopan
sleep 1; kill -0 "$pid" 2>/dev/null || echo "sudah berhenti"
```

`kill -9` adalah jalan terakhir. Program tidak sempat menulis data, menghapus file kunci, atau menutup transaksi. Untuk layanan, gunakan `systemctl stop`, karena systemd akan menjalankannya lagi bila dimatikan dari luar.

## Latar depan dan latar belakang

`command &` memulai di latar belakang; Ctrl+Z menjeda; [`bg`](../../command-reference/linux/bg.md) dan [`fg`](../../command-reference/linux/fg.md) memindahkannya. Pekerjaan itu terikat pada shell. Untuk pekerjaan yang harus bertahan setelah logout, gunakan `tmux` atau unit systemd.

## Relevansi keamanan

Periksa proses yang tidak Anda kenali **sebelum** menghentikannya, karena bukti di memori hilang setelahnya:

```bash
sudo readlink /proc/PID/exe        # program sebenarnya; "(deleted)" patut dicurigai
tr '\0' ' ' < /proc/PID/cmdline    # argument lengkap
pstree -aps PID                    # siapa yang menjalankannya
sudo ss -tnp | grep "pid=PID,"     # koneksinya
```

## Referensi

- [signal(7)](https://man7.org/linux/man-pages/man7/signal.7.html), [fork(2)](https://man7.org/linux/man-pages/man2/fork.2.html), [wait(2)](https://man7.org/linux/man-pages/man2/wait.2.html)
