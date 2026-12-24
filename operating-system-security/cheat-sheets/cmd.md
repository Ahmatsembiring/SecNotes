---
description: "Command harian cmd.exe dalam satu halaman."
---

# Cheat Sheet Command Prompt

Ringkasan untuk mengingat, bukan pengganti dokumentasi. Klik nama command untuk parameter, risiko, dan contoh.

## File

| Command | Kegunaan |
|---|---|
| [`dir /a /o-s`](../command-reference/cmd/dir.md) | Semua file, terbesar lebih dulu |
| [`tree /f /a`](../command-reference/cmd/tree.md) | Struktur folder |
| [`robocopy src dst /e /l`](../command-reference/cmd/robocopy.md) | Simulasi salin; hapus `/l` untuk menjalankan |
| [`move a b`](../command-reference/cmd/move.md) | Pindah atau ganti nama |
| [`del /p *.tmp`](../command-reference/cmd/del.md) | Hapus dengan konfirmasi |

## Teks

| Command | Kegunaan |
|---|---|
| [`type file`](../command-reference/cmd/type.md) | Tampilkan isi |
| [`findstr /s /n /i pola *.log`](../command-reference/cmd/findstr.md) | Cari di semua subfolder |
| [`find /c "teks" file`](../command-reference/cmd/find.md) | Hitung baris yang cocok |

## Sistem dan proses

| Command | Kegunaan |
|---|---|
| [`systeminfo`](../command-reference/cmd/systeminfo.md) | Informasi sistem |
| [`tasklist /svc`](../command-reference/cmd/tasklist.md) | Proses beserta layanannya |
| [`taskkill /pid PID`](../command-reference/cmd/taskkill.md) | Minta proses berhenti |
| [`schtasks /query /fo table`](../command-reference/cmd/schtasks.md) | Tugas terjadwal |
| [`whoami /all`](../command-reference/cmd/whoami.md) | Identitas, group, dan privilege |
| [`sfc /verifyonly`](../command-reference/cmd/sfc.md) | Periksa file sistem tanpa memperbaiki |

## Jaringan

| Command | Kegunaan |
|---|---|
| [`ipconfig /all`](../command-reference/cmd/ipconfig.md) | Konfigurasi IP |
| [`ping host`](../command-reference/cmd/ping.md) | Uji jangkauan |
| [`tracert -d host`](../command-reference/cmd/tracert.md) | Jalur tanpa mencari nama |
| [`nslookup nama`](../command-reference/cmd/nslookup.md) | Query DNS |
| [`netstat -ano`](../command-reference/cmd/netstat.md) | Koneksi beserta PID |

## Permission

| Command | Kegunaan |
|---|---|
| [`icacls folder`](../command-reference/cmd/icacls.md) | Lihat ACL |
| [`icacls folder /save acl.txt /t`](../command-reference/cmd/icacls.md) | Simpan ACL sebelum mengubah |
