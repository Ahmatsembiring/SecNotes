---
description: "Sepuluh panduan alat Blue Team dengan status pengujian terpisah untuk setiap bagian, disusun menurut pertanyaan yang ingin dijawab."
verified: 2026-12-24
related: []
---

# Panduan alat

> **Ringkasan:** Pilih alat dari pertanyaannya. Hampir semua lab dapat dimulai tanpa memasang apa pun, dan setiap panduan menulis mana yang benar-benar dijalankan.

| Saya ingin… | Panduan | Perlu dipasang? | Yang sudah diuji penyusun |
|---|---|---|---|
| Membaca log Windows | [Event Viewer dan Get-WinEvent](event-viewer-dan-get-winevent.md) | Tidak, bawaan Windows | Semua perintah |
| Melihat riwayat proses Windows | [Sysmon dan Process Explorer](sysmon-dan-process-explorer.md) | Ya, di mesin virtual | Hanya pemeriksaan awal |
| Membaca log Linux | [journalctl, grep, dan jq](journalctl-grep-dan-jq.md) | jq saja | Semua perintah |
| Memahami rekaman jaringan | [Wireshark dan Zeek](wireshark-dan-zeek.md) | Ya; tersedia versi portabel | TShark; Zeek belum |
| Menghitung dan menggabungkan tabel | [SQLite dan Python](sqlite-dan-python.md) | Ya, ringan | Semua |
| Memahami platform keamanan terpadu | [Wazuh](wazuh.md) | Ya, 8 GB RAM untuk server | Belum; ada jalur lokal |
| Menulis aturan deteksi | [Sigma dengan SQLite](sigma-dan-sqlite.md) | Ya, Python | Semua kecuali uji di Splunk |
| Mengenal KQL dan SPL | [Sentinel dan Splunk](sentinel-kql-dan-splunk-spl.md) | Akun atau pemasangan | Padanan SQL saja |
| Menjaga bukti digital | [Autopsy dan manifest bukti](autopsy-dan-manifest-bukti.md) | Autopsy opsional | Manifest; Autopsy belum |
| Menulis catatan dan tiket | [Git, Markdown, dan tiket](git-markdown-dan-tiket.md) | Git, ringan | Semua kecuali unggah |

## Urutan yang disarankan

1. **Minggu pertama:** [penampil log](/blue-team/penampil-log) di browser, lalu SQLite dan Python.
2. **Tingkat B:** Event Viewer atau journalctl, sesuai komputer Anda, kemudian Wireshark.
3. **Tingkat D:** Sigma.
4. **Bila ada mesin virtual dan waktu:** Sysmon, Wazuh, Autopsy.
5. **Bila siap mengelola akun dan biaya:** KQL gratis, Splunk, atau Sentinel.

## Arti status

| Status | Arti |
|---|---|
| LULUS | Dijalankan penyusun pada versi yang tertulis dan hasilnya sesuai |
| GAGAL | Dijalankan dan tidak berhasil; penyebab ditulis |
| BELUM DIUJI | Hanya diperiksa terhadap dokumentasi |
| TERBLOKIR | Tidak dapat dijalankan karena akun, biaya, atau perangkat |

Menyelesaikan contoh CSV tidak sama dengan mengoperasikan produknya. Tulis pengalaman Anda sesuai yang dilakukan.
