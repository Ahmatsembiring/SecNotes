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
