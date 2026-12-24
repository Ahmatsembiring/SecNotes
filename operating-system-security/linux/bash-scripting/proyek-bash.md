---
description: "Skrip lengkap beserta penjelasan dan hasil eksekusi nyata."
moduleId: M11
---

# Delapan proyek Bash

Semua skrip ada di `laboratories/skrip/`, lulus `bash -n` dan ShellCheck, serta dijalankan di container Ubuntu 24.04 pada 2026-12-24. Hasil di bawah adalah rekaman dari sana. Skrip hanya membaca, kecuali `cadangan.sh` yang menulis ke folder tujuan dan menghapus arsip lamanya sendiri.

## 1. Laporan kesehatan sistem

```bash
#!/usr/bin/env bash
# Laporan kesehatan sistem: ringkas, hanya membaca.
set -euo pipefail

readonly BATAS_DISK=80
readonly BATAS_MEM=20

inti=$(nproc)
beban=$(cut -d' ' -f1 /proc/loadavg)
mem_tersedia=$(awk '/^MemTotal/ {t=$2} /^MemAvailable/ {a=$2} END {printf "%d", a/t*100}' /proc/meminfo)
disk_root=$(df --output=pcent / | tail -n 1 | tr -dc '0-9')

printf '== Laporan %s (%s) ==\n' "$(hostname)" "$(date '+%F %T')"
printf 'Beban 1 menit : %s pada %s inti\n' "$beban" "$inti"
printf 'RAM tersedia  : %s%%\n' "$mem_tersedia"
printf 'Disk /        : %s%% terpakai\n' "$disk_root"

status=0
if (( mem_tersedia < BATAS_MEM )); then
  echo "PERINGATAN: RAM tersedia di bawah ${BATAS_MEM}%"; status=1
fi
if (( disk_root > BATAS_DISK )); then
  echo "PERINGATAN: disk / di atas ${BATAS_DISK}%"; status=1
fi
exit "$status"
```

| Bagian | Penjelasan |
|---|---|
| `readonly` | Ambang di satu tempat agar mudah diubah |
| `cut ... /proc/loadavg` | Angka pertama adalah load 1 menit |
| `awk ... MemAvailable` | Persentase memori yang masih dapat dipakai, bukan `MemFree` |
| `tr -dc '0-9'` | Membuang spasi dan `%` agar dapat dibandingkan sebagai angka |
| `exit "$status"` | Pemantau dapat membaca hasil tanpa mengurai teks |

```console
$ ./laporan-kesehatan.sh
== Laporan lab01 (2026-12-24 04:18:56) ==
Beban 1 menit : 0.00 pada 12 inti
RAM tersedia  : 87%
Disk /        : 2% terpakai
```

## 2. Ringkasan log

```bash
#!/usr/bin/env bash
# Merangkum log akses web format "combined".
set -euo pipefail

log=${1:?Pemakaian: $0 FILE_LOG}
[[ -r $log ]] || { echo "Tidak dapat membaca: $log" >&2; exit 2; }

echo "Total permintaan: $(wc -l < "$log")"
echo "Per status:"
awk '{n[$9]++} END {for (s in n) printf "  %s %d\n", s, n[s]}' "$log" | sort -k2,2nr -k1,1n
echo "Alamat dengan 401 terbanyak:"
awk '$9 == 401 {n[$1]++} END {for (a in n) printf "  %s %d\n", a, n[a]}' "$log" | sort -k2,2nr | head -n 3
```

`${1:?...}` menghentikan skrip dengan pesan bila argument kosong. `n[$9]++` memakai array asosiatif awk: kunci status, nilai jumlah. `sort -k2,2nr -k1,1n` mengurutkan jumlah menurun, lalu status menaik.

```console
$ ./ringkas-log.sh log/akses.log
Total permintaan: 16
Per status:
  200 6
  401 4
  503 3
  302 1
  304 1
  404 1
Alamat dengan 401 terbanyak:
  203.0.113.55 4
```

## 3. Laporan pemakaian disk

```bash
#!/usr/bin/env bash
# Menampilkan direktori terbesar di bawah sebuah lokasi.
set -euo pipefail

lokasi=${1:-$HOME}
jumlah=${2:-5}

[[ -d $lokasi ]] || { echo "Bukan direktori: $lokasi" >&2; exit 2; }
[[ $jumlah =~ ^[1-9][0-9]*$ ]] || { echo "Jumlah harus bilangan bulat positif" >&2; exit 2; }

printf '%-10s %s\n' UKURAN DIREKTORI
du -x --max-depth=2 -k -- "$lokasi" 2>/dev/null | sort -rn | head -n "$jumlah" |
while IFS=$'\t' read -r kib dir; do
  printf '%-10s %s\n' "$(numfmt --from-unit=1024 --to=iec "$kib")" "$dir"
done
```

`-x` menahan `du` di satu filesystem. `IFS=$'\t' read` memisahkan ukuran dan path pada tab sehingga nama berspasi tetap utuh. `numfmt` mengubah KiB menjadi satuan yang mudah dibaca setelah pengurutan selesai.

```console
$ ./laporan-disk.sh /home/siswa/latihan 4
UKURAN     DIREKTORI
76K        /home/siswa/latihan
24K        /home/siswa/latihan/proyek
16K        /home/siswa/latihan/log
16K        /home/siswa/latihan/data
$ ./laporan-disk.sh . -3
Jumlah harus bilangan bulat positif
```

## 4. Cadangan dengan verifikasi dan rotasi

```bash
#!/usr/bin/env bash
# Mencadangkan satu direktori, memverifikasi, dan menyimpan N salinan terakhir.
set -euo pipefail

sumber=${1:?Pemakaian: $0 SUMBER TUJUAN [SIMPAN]}
tujuan=${2:?Pemakaian: $0 SUMBER TUJUAN [SIMPAN]}
simpan=${3:-3}

[[ -d $sumber ]] || { echo "Sumber tidak ada: $sumber" >&2; exit 2; }
[[ $simpan =~ ^[1-9][0-9]*$ ]] || { echo "SIMPAN harus angka positif" >&2; exit 2; }
mkdir -p -- "$tujuan"

nama=$(basename -- "$sumber")
arsip="$tujuan/$nama-$(date +%Y%m%d-%H%M%S).tar.gz"
kerja=$(mktemp -d)
trap 'rm -rf -- "$kerja"' EXIT

tar -czf "$arsip.sebagian" -C "$(dirname -- "$sumber")" -- "$nama"
tar -xzf "$arsip.sebagian" -C "$kerja"
diff -r -- "$sumber" "$kerja/$nama" >/dev/null || { echo "Verifikasi GAGAL" >&2; exit 1; }
mv -- "$arsip.sebagian" "$arsip"
echo "Tersimpan dan terverifikasi: $(basename -- "$arsip")"

mapfile -t lama < <(find "$tujuan" -maxdepth 1 -name "$nama-*.tar.gz" | sort -r | tail -n +"$((simpan + 1))")
for f in "${lama[@]}"; do
  rm -- "$f"
  echo "Dihapus karena melebihi $simpan salinan: $(basename -- "$f")"
done
```

| Langkah | Alasan |
|---|---|
| `.sebagian` | Arsip yang belum selesai tidak pernah tampak sebagai cadangan sah |
| Ekstrak lalu `diff -r` | Membuktikan arsip dapat dipulihkan, bukan sekadar ada |
| `mv` | Perubahan nama bersifat atomik di filesystem yang sama |
| `tail -n +N` | Melewati N salinan terbaru; sisanya dihapus |

```console
$ ./cadangan.sh proyek ~/cadangan 2
Tersimpan dan terverifikasi: proyek-20261224-041858.tar.gz
Dihapus karena melebihi 2 salinan: proyek-20261224-041856.tar.gz
```

Untuk file yang sedang ditulis, `diff` dapat gagal. Hentikan aplikasinya atau gunakan snapshot.

## 5. Laporan status layanan

```bash
#!/usr/bin/env bash
# Memeriksa daftar layanan systemd. Exit 1 bila ada yang tidak aktif.
set -uo pipefail

(( $# > 0 )) || { echo "Pemakaian: $0 LAYANAN..." >&2; exit 2; }

gagal=0
printf '%-18s %-10s %s\n' LAYANAN AKTIF BOOT
for layanan in "$@"; do
  aktif=$(systemctl is-active "$layanan" 2>/dev/null)
  boot=$(systemctl is-enabled "$layanan" 2>/dev/null)
  printf '%-18s %-10s %s\n' "$layanan" "${aktif:-?}" "${boot:-tidak-ada}"
  [[ $aktif == active ]] || gagal=$((gagal + 1))
done
echo "Tidak aktif: $gagal"
(( gagal == 0 ))
```

`set -e` sengaja tidak dipakai, karena `systemctl is-active` mengembalikan bukan nol untuk layanan mati dan itu justru data yang dicari.

```console
$ ./status-layanan.sh nginx cron latihan-web latihan-gagal
LAYANAN            AKTIF      BOOT
nginx              active     disabled
cron               active     enabled
latihan-web        active     enabled
latihan-gagal      failed     static
Tidak aktif: 1
```

Perhatikan `nginx`: aktif sekarang tetapi `disabled`, sehingga tidak akan berjalan setelah reboot.

## 6. Mengolah CSV

```bash
#!/usr/bin/env bash
# Merangkum gaji per kota dari CSV sederhana (tanpa koma di dalam kolom).
set -euo pipefail

csv=${1:?Pemakaian: $0 FILE_CSV}
[[ $(head -n 1 "$csv" | tr -d '\r') == "id,nama,divisi,kota,gaji" ]] || { echo "Header tidak sesuai" >&2; exit 3; }

awk -F, '
  NR == 1 { next }
  NF != 5 || $5 !~ /^[0-9]+$/ { printf "Baris %d dilewati\n", NR > "/dev/stderr"; next }
  { orang[$4]++; total[$4] += $5 }
  END { for (k in orang) printf "%s,%d,%d\n", k, orang[k], total[k] / orang[k] }
' "$csv" | sort -t, -k3,3nr | { echo "kota,jumlah,rata_rata"; cat; }
```

Header diperiksa lebih dulu agar perubahan format tidak menghasilkan angka yang salah diam-diam. Baris tidak valid dilaporkan ke stderr, bukan dibuang tanpa pesan.

```console
$ ./olah-csv.sh data/pegawai.csv
kota,jumlah,rata_rata
Jakarta,2,9150000
Lampung,3,8166666
Surabaya,1,7900000
Bandung,2,7750000
```

## 7. Mengolah JSON

```bash
#!/usr/bin/env bash
# Menandai server yang tidak aktif atau disknya melebihi ambang.
set -euo pipefail

berkas=${1:?Pemakaian: $0 FILE_JSON [AMBANG]}
ambang=${2:-85}
command -v jq >/dev/null || { echo "jq belum terpasang" >&2; exit 127; }
jq empty "$berkas"

jq -r --argjson ambang "$ambang" '
  .server[]
  | select(.aktif == false or .disk_persen > $ambang)
  | [.nama, (if .aktif then "aktif" else "tidak aktif" end), "disk \(.disk_persen)%"]
  | @tsv' "$berkas"
```

`jq empty` memvalidasi JSON tanpa mencetak apa pun. `--argjson` mengirim ambang sebagai angka, bukan menyisipkannya ke teks program jq.

```console
$ ./olah-json.sh data/server.json 85
web-02	aktif	disk 91%
cadangan-01	tidak aktif	disk 63%
```

## 8. Laporan integritas file

```bash
#!/usr/bin/env bash
# Membuat dan memeriksa baseline SHA-256 sebuah direktori.
set -euo pipefail

aksi=${1:-}; dir=${2:-}; dasar=${3:-}
if [[ ! $aksi =~ ^(buat|periksa)$ || -z $dir || -z $dasar ]]; then
  echo "Pemakaian: $0 buat|periksa DIREKTORI FILE_BASELINE" >&2; exit 2
fi
[[ -d $dir ]] || { echo "Bukan direktori: $dir" >&2; exit 2; }

hitung() { ( cd -- "$dir" && find . -type f -print0 | sort -z | xargs -0 -r sha256sum ); }

if [[ $aksi == buat ]]; then
  hitung > "$dasar"
  echo "Baseline: $(wc -l < "$dasar") file"
  exit 0
fi

sekarang=$(mktemp); trap 'rm -f -- "$sekarang"' EXIT
hitung > "$sekarang"
awk '
  { hash = $1; nama = substr($0, 67) }
  FNR == NR { lama[nama] = hash; next }
  !(nama in lama)      { print "BARU    " nama; beda = 1; next }
  lama[nama] != hash   { print "BERUBAH " nama; beda = 1 }
  { delete lama[nama] }
  END { for (n in lama) { print "HILANG  " n; beda = 1 } if (!beda) print "Utuh"; exit beda }
' "$dasar" "$sekarang"
```

`-print0`, `sort -z`, dan `xargs -0` memakai pemisah NUL sehingga nama apa pun aman. Pada program awk, `FNR == NR` hanya benar saat membaca file pertama (baseline); setelah itu setiap file dibandingkan. Hash SHA-256 selalu 64 karakter ditambah dua spasi, sehingga nama dimulai di karakter ke-67.

```console
$ ./integritas.sh buat proyek dasar.txt
Baseline: 4 file
$ ./integritas.sh periksa proyek dasar.txt
BERUBAH ./README.txt
BARU    ./baru.txt
HILANG  ./src/sapa.sh
```

Simpan baseline di host lain. Bila berada di mesin yang sama, orang yang dapat mengubah file juga dapat mengubah baseline-nya.

## Tantangan lanjutan

1. Tambahkan opsi `--json` pada laporan kesehatan.
2. Jalankan laporan setiap pagi dengan systemd timer dari [Linux Service Management](../../linux/service-management/INDEX.md).
3. Buat pengujian kecil: jalankan setiap skrip dengan argument salah dan pastikan exit code-nya 2.
