---
command: "tr"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Pengolahan teks"
description: "Mengganti, menghapus, atau merapatkan karakter dari standard input."
synopsis: "tr [OPSI]... SET1 [SET2]"
params: ["-d", "-s", "-c"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "—"
  powershell: "\"'teks'.ToUpper() ; -replace\""
spec:
  - { label: "tr(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/tr.1.html" }
  - { label: "GNU Coreutils: tr", url: "https://www.gnu.org/software/coreutils/manual/html_node/tr-invocation.html" }
---

# tr — Mengganti, menghapus, atau merapatkan karakter dari standard input

Mengganti, menghapus, atau merapatkan karakter dari standard input.

| Identitas | Keterangan |
|---|---|
| Nama command | `tr` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Pengolahan teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mengubah huruf besar/kecil, membuang carriage return, dan merapatkan spasi.

## Cara kerja internal

`tr` bekerja per byte: setiap karakter di `SET1` dipetakan ke posisi yang sama di `SET2`. Ia tidak mengenal kata, regex, maupun nama file, dan GNU `tr` belum mendukung karakter multibyte.

## Sintaks

```text
tr [OPSI]... SET1 [SET2]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-d` | Hapus karakter di `SET1`. |
| `-s` | Rapatkan pengulangan karakter menjadi satu. |
| `-c` | Pakai komplemen `SET1` (semua selain itu). |

**Argument:** `SET1` dan `SET2`; mendukung rentang `a-z` dan kelas `[:upper:]`, `[:digit:]`, `[:space:]`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ echo "Server Web" | tr '[:lower:]' '[:upper:]'
SERVER WEB
```

Kelas karakter lebih aman daripada `a-z` pada berbagai locale.

```console
$ printf 'a\r\nb\r\n' | tr -d '\r' | cat -A
a$
b$
```

Mengubah akhir baris Windows menjadi Linux.

### Penggunaan lanjutan yang aman

```console
$ df / | tail -1 | tr -s ' ' | cut -d' ' -f5
2%
```

`-s` merapatkan spasi sehingga `cut` dapat dipakai.

```console
$ echo "user=andi;id=101" | tr -c '[:alnum:]\n' '_'
user_andi_id_101
```

Semua karakter selain alfanumerik menjadi garis bawah; cara sederhana membersihkan nama file.

## Membaca output

Teks hasil pemetaan ke standard output; file asal tidak berubah.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` error.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `tr abc xyz file` | `tr` tidak menerima nama file. Gunakan `tr abc xyz < file`. |
| Mengira `tr 'halo' 'hai'` mengganti kata | Penggantian per karakter. Untuk kata gunakan `sed`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `extra operand` | Glob tanpa kutip diperluas shell; apit set dengan kutip tunggal. |
| Huruf beraksen rusak | Keterbatasan multibyte; gunakan `sed` atau `awk`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada; tetapi `tr ... < f > f` mengosongkan file.
- **Relevansi keamanan:** Pembersihan input dengan `tr -cd` memakai pendekatan daftar yang diizinkan, lebih aman daripada membuang karakter yang dianggap berbahaya satu per satu.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | — |
| Windows (PowerShell) | `"'teks'.ToUpper()`, `-replace"` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Dari `/dev/urandom`, buat string acak 16 karakter alfanumerik.

<details><summary>Buka pembahasan latihan</summary>

`tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 16; echo`. `-dc` menghapus semua selain set yang diizinkan.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-tr
type: single
level: fundamental
question: "`echo \"aabbcc\" | tr -s 'b'` menghasilkan?"
options:
  - text: "`abc`"
    why: "Hanya bila set mencakup `abc`."
  - text: "`aabbcc`"
    why: "`-s` merapatkan `bb` menjadi `b`."
  - text: "`aabcc`"
    correct: true
    why: "Hanya pengulangan `b` yang dirapatkan."
  - text: "`aacc`"
    why: "Itu hasil `tr -d 'b'`."
ref: "Halaman tr: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman tr, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [tr(1) — Linux manual page](https://man7.org/linux/man-pages/man1/tr.1.html)
- [GNU Coreutils: tr](https://www.gnu.org/software/coreutils/manual/html_node/tr-invocation.html)
- Materi terkait: [modul](../../linux/text-processing/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
