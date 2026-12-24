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
