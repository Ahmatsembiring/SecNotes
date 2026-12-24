---
description: "Shebang, variabel, kutip, kondisi, perulangan, fungsi, dan array."
moduleId: M11
---

# Dasar Bash yang benar sejak awal

## Kerangka skrip

```bash
#!/usr/bin/env bash
set -euo pipefail

nama=${1:-dunia}
echo "Halo, $nama"
```

| Baris | Alasan |
|---|---|
| `#!/usr/bin/env bash` | *Shebang*: menentukan interpreter. Tanpa ini, skrip dapat dijalankan `sh` yang tidak mengenal fitur Bash |
| `set -e` | Berhenti ketika command gagal |
| `set -u` | Variabel yang belum diisi menjadi kesalahan |
| `set -o pipefail` | Pipeline gagal bila **salah satu** bagiannya gagal |
| `${1:-dunia}` | Argument pertama, atau nilai bawaan |

`set -e` bukan jaring pengaman sempurna: ia tidak berlaku di dalam `if`, `&&`, `||`, dan sebagian fungsi. Tetap periksa kegagalan penting secara eksplisit.

## Variabel, kutip, dan argument

```bash
file="laporan akhir.txt"     # tanpa spasi di sekitar =
cp -- "$file" cadangan/      # selalu dikutip
hari=$(date +%F)             # hasil command
jumlah=$(( 3 * 4 ))          # aritmetika
readonly BATAS=80            # konstanta
```

| Simbol | Isi |
|---|---|
| `$0`, `$1`…, `$#` | Nama skrip, argument, jumlahnya |
| `"$@"` | Semua argument, masing-masing tetap utuh |
| `$?` | Exit code command terakhir |
| `$$`, `$!` | PID shell, PID proses latar belakang terakhir |

Variabel biasa hanya hidup di shell itu. `export NAMA=nilai` menjadikannya **environment variable** yang diwarisi proses anak. Proses anak tidak dapat mengubah environment induknya.

## Kondisi

```bash
if [[ -f $file && -r $file ]]; then
  echo "dapat dibaca"
elif [[ -d $file ]]; then
  echo "ini direktori"
else
  echo "tidak ada" >&2
fi
```

| Uji | Benar bila |
|---|---|
| `-f`, `-d`, `-r`, `-x` | File biasa, direktori, dapat dibaca, dapat dieksekusi |
| `-z`, `-n` | Teks kosong, teks berisi |
| `==`, `!=`, `=~` | Sama, berbeda, cocok regex |
| `(( a > b ))` | Perbandingan angka |

`[[ 10 > 9 ]]` membandingkan **teks** dan bernilai salah. Untuk angka gunakan `(( 10 > 9 ))`.

## Perulangan

```bash
for f in log/*.log; do
  [[ -e $f ]] || continue          # bila tidak ada yang cocok
  printf '%s: %d baris\n' "$f" "$(wc -l < "$f")"
done

while IFS=, read -r id nama _; do  # membaca kolom CSV sederhana
  echo "$id -> $nama"
done < <(tail -n +2 data/pegawai.csv)
```

Jangan mengulang hasil `ls` atau `cat`; nama berspasi akan pecah. `cmd | while read` berjalan di subshell sehingga perubahan variabel hilang; `done < <(cmd)` mempertahankannya.

## Fungsi dan array

```bash
catat() { printf '%s %s\n' "$(date '+%F %T')" "$*" >&2; }

periksa_port() {
  local host=$1 port=$2
  timeout 2 bash -c ">/dev/tcp/$host/$port" 2>/dev/null
}

daftar=("web 01" "db-01")
daftar+=("cadangan")
for s in "${daftar[@]}"; do catat "server: $s"; done
echo "${#daftar[@]} server"
```

`local` mencegah variabel bocor keluar fungsi. `return` mengembalikan exit code 0–255; untuk mengembalikan teks gunakan `echo` dan tangkap dengan `$( )`.

## Referensi

- [Bash Reference Manual](https://www.gnu.org/software/bash/manual/bash.html)
