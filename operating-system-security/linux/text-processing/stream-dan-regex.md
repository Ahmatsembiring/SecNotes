---
description: "Bagaimana data mengalir antar-command dan cara menulis pola yang tepat."
moduleId: M04
---

# Stream, pengalihan, dan regex

## Tiga aliran

| Nomor | Nama | Bawaan | Pengalihan |
|---|---|---|---|
| 0 | stdin | Keyboard | `< file` |
| 1 | stdout | Layar | `> file`, `>> file` |
| 2 | stderr | Layar | `2> file` |

Pipe `|` hanya mengalirkan **stdout**. Pesan kesalahan tetap tampil di layar, sehingga data tidak tercampur.

```bash
cmd > hasil.txt 2> galat.txt    # pisahkan
cmd > semua.txt 2>&1            # gabungkan (urutan penting)
cmd 2>/dev/null                 # buang kesalahan, hanya bila memang disengaja
```

`2>&1 > file` salah urutan: stderr diarahkan ke stdout **yang lama** (layar) sebelum stdout dipindah.

> [!WARNING]
> `sort data.txt > data.txt` menghasilkan file kosong. Shell mengosongkan file tujuan sebelum `sort` membacanya. Gunakan `sort -o data.txt data.txt`.

## Regex yang paling sering dipakai

| Pola | Cocok dengan |
|---|---|
| `^` / `$` | Awal / akhir baris |
| `.` | Satu karakter apa pun |
| `[0-9]`, `[^,]` | Satu karakter dalam / di luar himpunan |
| `*`, `+`, `?` | Nol+, satu+, nol atau satu |
| `{3}` | Tepat tiga kali |
| `(a\|b)` | a atau b |
| `\.` | Titik literal |

`+`, `?`, `|`, `{}`, `()` membutuhkan `grep -E` atau `sed -E`. Regex berbeda dari wildcard shell: `*.log` adalah wildcard, bukan regex.

Titik yang lupa diloloskan adalah kesalahan umum: `203.0.113.55` juga cocok dengan `203a0b113c55`. Untuk teks literal gunakan `grep -F`.

## Menyusun pipeline secara bertahap

Tugas: alamat IP mana yang paling sering gagal login pada `log/auth.log`?

```console
$ grep 'Failed password' log/auth.log | grep -oE 'from [0-9.]+' | cut -d' ' -f2 | sort | uniq -c | sort -rn
      3 203.0.113.55
      1 192.0.2.24
```

Bangun satu tahap demi satu tahap dan lihat hasil antaranya:

1. `grep` memilih baris yang relevan.
2. `grep -o` mengambil bagian yang cocok saja.
3. `cut` membuang kata `from`.
4. `sort` mengelompokkan nilai sama, syarat `uniq`.
5. `uniq -c` menghitung.
6. `sort -rn` mengurutkan dari yang terbanyak.

## Memeriksa hasil

Pipeline yang berjalan belum tentu benar. Hitung dengan cara lain: jumlah kolom pertama harus sama dengan `grep -c 'Failed password' log/auth.log`, yaitu 4. Bila berbeda, ada baris yang tidak terambil polanya.

## Referensi

- [grep(1)](https://man7.org/linux/man-pages/man1/grep.1.html)
- [regex(7)](https://man7.org/linux/man-pages/man7/regex.7.html)
- [Bash Manual: Redirections](https://www.gnu.org/software/bash/manual/html_node/Redirections.html)
