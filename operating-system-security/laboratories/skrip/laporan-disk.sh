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
