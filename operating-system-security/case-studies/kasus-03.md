---
description: "Aplikasi menampilkan \"tidak dapat terhubung ke database\". Memulai ulang database gagal."
caseId: K-03
caseOs: "Linux Server"
caseRole: "System administrator"
caseLevel: advanced
---

# Kasus 03 — Layanan database berhenti

| Sistem | Peran Anda | Tingkat |
|---|---|---|
| Linux Server | System administrator | Advanced |

> [!NOTE]
> Kasus fiktif. Output disusun mengikuti format alat yang sebenarnya (**simulasi**) dan bukan rekaman sistem nyata.

## Permasalahan

Aplikasi menampilkan "tidak dapat terhubung ke database". Memulai ulang database gagal.

## Informasi awal

- MariaDB pada server khusus dengan partisi `/var/lib/mysql` 100 GB.
- Kemarin tim mengimpor data besar.
- Belum ada yang memeriksa backup terakhir.

## Tugas Anda

Tulis jawaban di **Catatan pribadi** pada halaman ini sebelum membuka bagian berikutnya.

1. Apa yang **tidak** boleh Anda lakukan sebelum mengetahui penyebabnya?
2. Log mana yang paling dekat dengan kejadian?
3. Bagaimana memastikan data tetap utuh setelah pulih?

## Penyelidikan

<details><summary>Langkah 1: hipotesis dan data yang diperlukan</summary>

| Hipotesis | Pemeriksaan | Tanda yang mendukung |
|---|---|---|
| Disk penuh | `df -h`, `df -i` | 100% pada partisi data |
| Konfigurasi salah | `journalctl -u mariadb` | Pesan opsi tidak dikenal |
| Data rusak | Log InnoDB | Pesan korupsi halaman |

</details>

<details><summary>Langkah 2: hasil pemeriksaan (simulasi)</summary>

```console
$ sudo journalctl -u mariadb -n 3 -o cat --no-pager
[ERROR] mariadbd: Disk full (/var/lib/mysql/...); waiting for someone to free some space...
[ERROR] InnoDB: Write to file failed at offset ..., 16384 bytes should have been written
mariadb.service: Failed with result 'exit-code'.
$ df -h /var/lib/mysql | tail -1
/dev/sdb1       100G  100G     0 100% /var/lib/mysql
$ sudo du -sh /var/lib/mysql/* | sort -rh | head -3
61G	/var/lib/mysql/mysql-bin.000142
22G	/var/lib/mysql/toko
9.8G	/var/lib/mysql/mysql-bin.000141
```

Berhenti sejenak: apa kesimpulan Anda, dan hipotesis mana yang gugur?

</details>

## Pembahasan

<details><summary>Langkah 3: interpretasi dan akar permasalahan</summary>

**Interpretasi.** Bukan data yang membengkak, melainkan *binary log* akibat impor besar. Tidak ada tanda korupsi; tulisan gagal karena ruang habis.

**Akar permasalahan.** Binary log tanpa batas masa simpan pada partisi yang sama dengan data, tanpa pemantauan kapasitas.

</details>

<details><summary>Langkah 4: solusi, validasi, dan dokumentasi</summary>

**Solusi**

1. Beri ruang dengan aman: perbesar volume, atau pindahkan file **bukan** database. Jangan menghapus file di `/var/lib/mysql` secara manual.
2. Setelah database hidup, bersihkan lewat database: `PURGE BINARY LOGS BEFORE ...`, setelah memastikan replika dan backup tidak lagi membutuhkannya.
3. Atur `binlog_expire_logs_seconds`.

**Validasi.** Layanan aktif, `mariadb-check` tanpa kesalahan, jumlah baris tabel penting masuk akal, dan aplikasi berhasil menyimpan data.

**Dokumentasi hasil.** Catat lama gangguan, status backup, dan alert baru pada 80% kapasitas.

</details>

## Nilai diri Anda

- [ ] Saya menulis hipotesis sebelum melihat data.
- [ ] Setiap hipotesis punya cara untuk dibantah.
- [ ] Saya membedakan gejala, pemicu, dan akar permasalahan.
- [ ] Validasi saya dilakukan dari sisi pengguna.

## Materi terkait

- [Layanan, koneksi, akun, dan transaksi](../linux-server/database/akun-dan-hak-akses.md)
- [Kapasitas disk dan backup](../linux/storage/kapasitas-dan-backup.md)
