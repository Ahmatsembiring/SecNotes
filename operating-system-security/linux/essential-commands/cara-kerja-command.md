---
description: "Struktur command, kutip, wildcard, dan urutan kerja shell."
moduleId: M03
---

# Cara membaca dan menyusun command

## Anatomi

```text
sudo   cp    -a --verbose   /etc/hosts   ~/cadangan/
│      │     │              │            └ argument 2 (tujuan)
│      │     │              └ argument 1 (sumber)
│      │     └ opsi: pendek (-a) dan panjang (--verbose)
│      └ command
└ menjalankan command berikutnya sebagai root
```

Pada halaman manual, `[ ]` berarti opsional, `...` berarti boleh berulang, dan huruf besar atau miring adalah nilai yang Anda isi.

## Yang dikerjakan shell sebelum command berjalan

Shell mengubah baris Anda **lebih dulu**, baru menjalankan program:

1. Ekspansi kurung kurawal: `{a,b}.txt` → `a.txt b.txt`
2. Tilde dan variabel: `~`, `$HOME`, `$(date +%F)`
3. Pemisahan kata berdasarkan spasi
4. Wildcard: `*.log` → daftar file yang cocok
5. Pengalihan: `>`, `<`, `|`

Akibatnya, program tidak pernah melihat `*`. Pada `rm *.log`, yang diterima `rm` adalah daftar nama. Karena itu selalu uji pola dengan `echo` atau `ls`:

```bash
ls -d -- *.log      # lihat dulu apa yang cocok
rm -i -- *.log      # baru hapus dengan konfirmasi
```

`--` menandai akhir opsi, sehingga file bernama `-rf` tidak dianggap opsi.

## Kutip

| Bentuk | Variabel diperluas? | Wildcard diperluas? |
|---|---|---|
| `$file` | Ya, lalu dipecah menurut spasi | Ya |
| `"$file"` | Ya, tetap satu kata | Tidak |
| `'$file'` | Tidak | Tidak |

Aturan praktis: **selalu tulis `"$variabel"`** kecuali Anda sengaja ingin memecahnya.

## Menghubungkan command

| Penghubung | Arti |
|---|---|
| `a ; b` | Jalankan `b` apa pun hasil `a` |
| `a && b` | Jalankan `b` hanya bila `a` berhasil |
| `a \|\| b` | Jalankan `b` hanya bila `a` gagal |
| `a \| b` | Output `a` menjadi input `b` |
| `a &` | Jalankan di latar belakang |

Exit status `0` berarti berhasil. Periksa dengan `echo $?` segera setelah command. Beberapa command memakai nilai lain secara khusus, misalnya [`grep`](../../command-reference/linux/grep.md) memberi `1` bila tidak ada yang cocok.

## Kebiasaan aman untuk command yang mengubah data

1. **Pastikan tempatnya:** `hostname; pwd`.
2. **Lihat sasarannya:** `ls` dengan pola yang sama.
3. **Buat cadangan:** `cp -a file file.bak`.
4. **Pakai konfirmasi:** `cp -i`, `mv -i`, `rm -i`.
5. **Verifikasi hasil:** `ls -l`, `diff`, atau `sha256sum`.

Sumber bencana paling umum adalah variabel kosong. `rm -rf "$DIR/"` menjadi `rm -rf /` bila `DIR` tidak terisi. Di dalam skrip, `${DIR:?}` menghentikan command bila variabel kosong.

## Mencari bantuan sendiri

| Kebutuhan | Command |
|---|---|
| Penjelasan lengkap | `man ls` |
| Ringkasan opsi | `ls --help` |
| Builtin shell | `help cd` |
| Belum tahu nama command | `apropos -s 1 'copy files'` |
| Jenis command | `type -a ls` |

## Troubleshooting

| Pesan | Arti | Langkah |
|---|---|---|
| `command not found` (127) | Tidak ada di `PATH` | `type -a`, periksa paket |
| `Permission denied` (126) | Ada tetapi tidak boleh dijalankan | `ls -l`, opsi mount `noexec` |
| `Argument list too long` | Wildcard menghasilkan terlalu banyak nama | `find ... -exec ... +` |
| Prompt berubah menjadi `>` | Kutip atau kurung belum ditutup | Ctrl+C |

## Coba jelaskan kembali

Jelaskan mengapa `grep "$kata" $file` dan `grep "$kata" "$file"` dapat memberi hasil berbeda untuk file bernama `laporan akhir.txt`.

## Referensi

- [Bash Manual: Shell Expansions](https://www.gnu.org/software/bash/manual/html_node/Shell-Expansions.html)
- [GNU Coreutils Manual](https://www.gnu.org/software/coreutils/manual/)
