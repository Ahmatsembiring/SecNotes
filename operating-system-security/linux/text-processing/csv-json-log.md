---
description: "Memilih alat sesuai format, dengan dataset latihan yang bisa Anda cocokkan."
moduleId: M04
---

# Mengolah CSV, JSON, dan log

Contoh memakai dataset latihan `~/latihan`. Cara menyiapkannya ada di LAB-01.

## CSV sederhana dengan awk

```console
$ awk -F, 'NR>1 {jml[$4]++; total[$4]+=$5} END {for (k in jml) printf "%-10s %d orang rata-rata %d\n", k, jml[k], total[k]/jml[k]}' data/pegawai.csv | sort
Bandung    2 orang rata-rata 7750000
Jakarta    2 orang rata-rata 9150000
Lampung    3 orang rata-rata 8166666
Surabaya   1 orang rata-rata 7900000
```

`-F,` menetapkan pemisah, `NR>1` melewati header, dan `END` berjalan setelah semua baris dibaca. `awk` tidak memahami kolom berkutip seperti `"Lampung, Indonesia"`. Untuk CSV seperti itu gunakan alat khusus (`csvkit`, Miller) atau `Import-Csv` di PowerShell.

## JSON dengan jq

Jangan mengurai JSON dengan `grep` atau `cut`; satu perubahan spasi merusaknya. [`jq`](../../command-reference/linux/jq.md) memahami strukturnya:

```bash
jq '.' data/server.json                                  # rapikan dan validasi
jq -r '.server[] | select(.disk_persen > 85) | .nama' data/server.json
```

`-r` membuang tanda kutip. Bila nama field berbeda, `jq 'keys'` menunjukkan isinya.

## Log akses web

Format *combined* memisahkan kolom dengan spasi: `$1` alamat, `$7` path, `$9` status, `$10` ukuran.

| Pertanyaan | Command |
|---|---|
| Status apa saja dan berapa banyak? | `awk '{print $9}' log/akses.log \| sort \| uniq -c \| sort -rn` |
| Path mana yang menghasilkan 5xx? | `awk '$9 ~ /^5/ {print $7}' log/akses.log \| sort \| uniq -c` |
| Siapa yang paling banyak ditolak? | `awk '$9==401 {print $1}' log/akses.log \| sort \| uniq -c` |

Pada dataset ini hasilnya 6 × `200`, 4 × `401`, 3 × `503`, dan masing-masing 1 × `302`, `304`, `404`, total 16 baris.

## Menggabungkan sumber

Pengguna melaporkan `/laporan` gagal. Log akses menunjukkan **kapan** dan **siapa** (503), sedangkan log aplikasi menjelaskan **mengapa**:

```bash
awk '$9==503 {print $4}' log/akses.log
grep ERROR log/aplikasi.log
```

Samakan zona waktu sebelum membandingkan. Log akses memakai `+0700`, sementara log lain bisa memakai UTC.

## Kesalahan yang sering terjadi

- Menganggap `uniq` menghitung semua duplikat; ia hanya melihat baris **bersebelahan**.
- `sort` tanpa `-n` mengurutkan `10` sebelum `9`.
- Menjalankan `sed -i` tanpa cadangan. Gunakan `sed -i.bak`.

## Relevansi keamanan

Isi log berasal dari luar dan **tidak dapat dipercaya**. Penyerang dapat memasukkan karakter kendali terminal ke User-Agent. Tampilkan dengan `less` (tanpa `-R`) atau `cat -v`, dan jangan pernah menyusun command shell dari isi log. Pembahasan kasus lengkap tersedia di [Jalur Blue Team](/blue-team).

## Referensi

- [GNU Awk User's Guide](https://www.gnu.org/software/gawk/manual/gawk.html)
- [jq Manual](https://jqlang.org/manual/)
- [NGINX: ngx_http_log_module](https://nginx.org/en/docs/http/ngx_http_log_module.html)
