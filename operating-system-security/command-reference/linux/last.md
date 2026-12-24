---
command: "last"
os: linux
shells: ["bash", "zsh", "sh"]
category: "User & permission"
description: "Menampilkan riwayat login, logout, dan reboot."
synopsis: "last [OPSI] [PENGGUNA...] [TTY...]"
params: ["-n N", "-N", "-F", "-i", "-x", "-s WAKTU", "-t WAKTU"]
privilege: "Pengguna biasa untuk `last`"
verified: tested
equivalents:
  cmd: "wevtutil qe Security /q:\"*[System[(EventID=4624)]]\""
  powershell: "Get-WinEvent -FilterHashtable @{LogName='Security';Id=4624}"
spec:
  - { label: "last(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/last.1.html" }
---

# last — Menampilkan riwayat login, logout, dan reboot

Menampilkan riwayat login, logout, dan reboot.

| Identitas | Keterangan |
|---|---|
| Nama command | `last` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | User & permission |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Melihat ke belakang: siapa login kapan, dari mana, dan berapa lama.

## Cara kerja internal

Membaca `/var/log/wtmp` dari akhir ke awal, lalu memasangkan catatan login dan logout. `lastb` membaca `/var/log/btmp` yang berisi login gagal. File ini dirotasi, sehingga riwayat terbatas. Distribusi yang meninggalkan `wtmp` (mis. Debian 13) memindahkan fungsinya ke `wtmpdb`.

## Sintaks

```text
last [OPSI] [PENGGUNA...] [TTY...]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-n N`, `-N` | Batasi `N` baris. |
| `-F` | Tanggal lengkap dengan tahun. |
| `-i` | Tampilkan alamat IP. |
| `-x` | Sertakan shutdown dan perubahan runlevel. |
| `-s WAKTU`, `-t WAKTU` | Sejak dan sampai waktu tertentu. |

**Argument:** nama pengguna atau terminal, opsional; `reboot` menampilkan riwayat boot.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ last -n 3
siswa    pts/0        172.30.0.10      Thu Dec 24 03:53   still logged in
budi     pts/0        172.30.0.10      Thu Dec 24 03:53 - 03:53  (00:00)
reboot   system boot  6.18.33.2-micros Thu Dec 24 03:42   still running

wtmp begins Thu Dec 24 03:42:53 2026
```

Terbaru di atas. Baris `wtmp begins` menunjukkan sejak kapan riwayat tersedia.

### Penggunaan lanjutan yang aman

```console
$ last -F -i budi | head -2
budi     pts/0        172.30.0.10      Thu Dec 24 03:53:53 2026 - Thu Dec 24 03:53:53 2026  (00:00)
```

Tahun dan IP penting saat menyusun linimasa.

## Membaca output

| Bagian output | Arti |
|---|---|
| `still logged in` | Sesi masih aktif |
| `(00:12)` | Durasi sesi (jam:menit) |
| `crash` / `down` | Sesi berakhir karena mati mendadak / shutdown |
| `wtmp begins ...` | Awal catatan yang tersedia |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` gagal.
- **Hak akses:** Pengguna biasa untuk `last`. `lastb` membutuhkan root.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menyimpulkan "tidak pernah login" dari output kosong | Riwayat mungkin sudah dirotasi. Periksa `/var/log/wtmp.1` dengan `last -f`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `last: command not found` | Paketnya terpisah atau diganti; pada Debian 13 gunakan `wtmpdb last`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Bandingkan jam dan asal login dengan pola normal. `wtmp` dapat diubah root, sehingga log yang dikirim ke server terpisah lebih dapat dipercaya.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `wevtutil qe Security /q:"*[System[(EventID=4624)]]"` |
| Windows (PowerShell) | `Get-WinEvent -FilterHashtable @{LogName='Security';Id=4624}` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan login `siswa` sejak hari ini saja.

<details><summary>Buka pembahasan latihan</summary>

`last -s today siswa`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-last
type: single
level: fundamental
question: "File apa yang dibaca `last`?"
options:
  - text: "`/var/log/wtmp`"
    correct: true
    why: "Berisi riwayat login dan logout."
  - text: "`/run/utmp`"
    why: "Sesi aktif saat ini, dibaca `who`."
  - text: "`/var/log/btmp`"
    why: "Login gagal, dibaca `lastb`."
  - text: "`/etc/passwd`"
    why: "Daftar akun, bukan riwayat."
ref: "Halaman last: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman last, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [last(1) — Linux manual page](https://man7.org/linux/man-pages/man1/last.1.html)
- Materi terkait: [modul](../../linux/permissions/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
