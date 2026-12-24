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
