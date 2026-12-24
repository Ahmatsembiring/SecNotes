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
