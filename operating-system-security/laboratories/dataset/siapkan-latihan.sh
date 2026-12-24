#!/usr/bin/env bash
# Menyalin dataset latihan ke ~/latihan. Aman dijalankan ulang: folder lama
# dipindahkan ke ~/latihan.lama-<waktu>, tidak pernah dihapus.
set -euo pipefail
sumber="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
tujuan="$HOME/latihan"
if [[ -e "$tujuan" ]]; then
  cadangan="$tujuan.lama-$(date +%Y%m%d-%H%M%S)"
  mv -- "$tujuan" "$cadangan"
  echo "Folder lama dipindahkan ke $cadangan"
fi
mkdir -p -- "$tujuan"
cp -R -- "$sumber"/{catatan.txt,data,log,proyek,arsip} "$tujuan"/
chmod 644 "$tujuan/proyek/src/sapa.sh"
echo "Dataset siap di $tujuan"
