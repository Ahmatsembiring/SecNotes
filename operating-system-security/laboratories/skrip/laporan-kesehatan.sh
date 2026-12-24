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
