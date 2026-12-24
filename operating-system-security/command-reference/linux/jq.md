---
command: "jq"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Pengolahan teks"
description: "Menyaring dan mengubah data JSON."
synopsis: "jq [OPSI]... 'FILTER' [FILE]..."
params: ["-r", "-c", "-s", "-e", "--arg NAMA NILAI"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "—"
  powershell: "ConvertFrom-Json"
spec:
  - { label: "jq Manual", url: "https://jqlang.org/manual/" }
---

# jq — Menyaring dan mengubah data JSON

Menyaring dan mengubah data JSON.

| Identitas | Keterangan |
|---|---|
| Nama command | `jq` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Pengolahan teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

JSON dipakai API, `docker inspect`, `ip -j`, dan `journalctl -o json`. `jq` membacanya secara struktural, bukan sebagai teks.

## Cara kerja internal

Input diurai menjadi nilai JSON, dilewatkan ke rangkaian filter yang dihubungkan `|`, lalu dicetak kembali sebagai JSON. Filter dapat menghasilkan nol, satu, atau banyak nilai; `.[]` misalnya memancarkan setiap elemen array.

## Sintaks

```text
jq [OPSI]... 'FILTER' [FILE]...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-r` | Cetak string tanpa kutip. |
| `-c` | Output ringkas satu baris per nilai. |
| `-s` | Kumpulkan semua input menjadi satu array. |
| `-e` | Exit status mengikuti hasil (`1` bila `null` atau `false`). |
| `--arg NAMA NILAI` | Teruskan string ke filter dengan aman. |

**Argument:** `FILTER` dalam kutip tunggal, lalu file; tanpa file membaca standard input.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ jq '.server[0]' data/server.json
{
  "nama": "web-01",
  "os": "Ubuntu 24.04",
  "peran": "web",
  "cpu": 2,
  "ram_gb": 4,
  "disk_persen": 41,
  "aktif": true
}
```

Elemen pertama array `server`, dirapikan.

```console
$ jq -r '.server[].nama' data/server.json
web-01
web-02
db-01
cadangan-01
```

`[]` memancarkan setiap elemen; `-r` menghilangkan tanda kutip.

### Penggunaan lanjutan yang aman

```console
$ jq -r '.server[] | select(.disk_persen > 75) | [.nama, .disk_persen] | @tsv' data/server.json
web-02	91
db-01	78
```

Saring, pilih kolom, lalu ubah menjadi teks berpemisah tab untuk `sort` atau `awk`.

```console
$ jq -c --arg p web '[.server[] | select(.peran == $p) | .ram_gb] | {jumlah: length, total_ram: add}' data/server.json
{"jumlah":2,"total_ram":8}
```

Agregasi: kumpulkan ke array, lalu hitung.

```console
$ echo '{"a": 1,}' | jq .
jq: parse error: Expected another key-value pair at line 1, column 9
```

JSON tidak valid ditolak dengan lokasi kesalahan. (Exit status: `5`.)

## Membaca output

| Bagian output | Arti |
|---|---|
| `{ }` dan `[ ]` | Object dan array |
| `"teks"` | String (tanpa kutip bila `-r`) |
| `null` | Kunci tidak ada atau memang kosong |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `2` masalah pemakaian atau input; `3` filter tidak dapat dikompilasi; `5` error saat menjalankan filter atau input tidak valid.
- **Hak akses:** Pengguna biasa. Butuh `r` pada file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengurai JSON dengan `grep` atau `cut` | Rusak ketika urutan kunci atau spasi berubah. |
| Lupa `-r` saat nilai dipakai di skrip | Variabel berisi tanda kutip. |
| Menyisipkan variabel shell ke filter | Gunakan `--arg` agar nilai tidak mengubah filter. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Cannot index array with string` | Anda berada di array; tambahkan `[]`. |
| `parse error` | Input bukan JSON; lihat dulu dengan `head -c 200`. Sering kali isinya halaman error HTML. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca. `jq ... f > f` mengosongkan file; tulis ke file baru.
- **Relevansi keamanan:** Validasi struktur sebelum memakai data dari API. Gunakan `--arg` untuk mencegah penyisipan filter.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | — |
| Windows (PowerShell) | `ConvertFrom-Json` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan nama server yang tidak aktif dan OS-nya dalam bentuk `nama (os)`.

<details><summary>Buka pembahasan latihan</summary>

`jq -r '.server[] | select(.aktif | not) | "\(.nama) (\(.os))"' data/server.json` → `cadangan-01 (Debian 13)`. `\( )` menyisipkan nilai ke dalam string.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-jq
type: single
level: fundamental
question: "`jq '.server.nama' data/server.json` gagal dengan `Cannot index array with string \"nama\"`. Perbaikannya?"
options:
  - text: "`grep nama`"
    why: "Menghindari masalah, bukan memahami strukturnya."
  - text: "`jq '.server[].nama'`"
    correct: true
    why: "`server` adalah array, jadi elemennya harus dipancarkan dulu dengan `[]`."
  - text: "`jq -r '.server.nama'`"
    why: "`-r` hanya mengubah format cetak."
  - text: "`jq '.nama'`"
    why: "Kunci `nama` tidak ada di tingkat teratas."
ref: "Halaman jq: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman jq, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [jq Manual](https://jqlang.org/manual/)
- Materi terkait: [modul](../../linux/text-processing/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
