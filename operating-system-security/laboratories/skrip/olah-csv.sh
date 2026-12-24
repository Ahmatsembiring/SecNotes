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
