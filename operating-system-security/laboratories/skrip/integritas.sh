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
