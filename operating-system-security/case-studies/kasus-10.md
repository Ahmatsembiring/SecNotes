---
description: "SIEM menampilkan 60 login gagal dalam tiga menit pada `PC-KEU-07`, disusul satu login berhasil."
caseId: K-10
caseOs: "Windows"
caseRole: "SOC analyst"
caseLevel: advanced
---

# Kasus 10 — Analis SOC memeriksa sebuah host

| Sistem | Peran Anda | Tingkat |
|---|---|---|
| Windows | SOC analyst | Advanced |

> [!NOTE]
> Kasus fiktif. Output disusun mengikuti format alat yang sebenarnya (**simulasi**) dan bukan rekaman sistem nyata.

## Permasalahan

SIEM menampilkan 60 login gagal dalam tiga menit pada `PC-KEU-07`, disusul satu login berhasil.

## Informasi awal

- Host milik bagian Keuangan, di luar jam kerja.
- Anda hanya memiliki akses baca ke log dan alat EDR.
- Prosedur mengharuskan eskalasi bila ada tanda kompromi.

## Tugas Anda

Tulis jawaban di **Catatan pribadi** pada halaman ini sebelum membuka bagian berikutnya.

1. Field mana pada 4625 dan 4624 yang Anda bandingkan?
2. Penjelasan tidak berbahaya apa yang mungkin?
3. Bukti apa yang memutuskan eskalasi?

## Penyelidikan

<details><summary>Langkah 1: hipotesis dan data yang diperlukan</summary>

| Hipotesis | Pemeriksaan | Tanda yang mendukung |
|---|---|---|
| Password tersimpan yang sudah kedaluwarsa | 4625 Logon Type 3/5 dari host sama | Berulang teratur, akun layanan |
| Pengguna lupa password | Jumlah kecil, Type 2/7 | Jeda manusiawi |
| Percobaan menebak password | Satu sumber, banyak percobaan cepat | Lalu 4624 dari sumber sama |

</details>

<details><summary>Langkah 2: hasil pemeriksaan (simulasi)</summary>

```powershell
PS> $hasil | Format-Table Jumlah, Id, Akun, Asal, Tipe, Kode
Jumlah Id   Akun  Asal         Tipe Kode
------ --   ----  ----         ---- ----
    60 4625 citra 198.51.100.7 10   0xC000006A
     1 4624 citra 198.51.100.7 10
PS> $sesudah | Format-Table Waktu, Id, Ringkas
Waktu    Id   Ringkas
-----    --   -------
22:41:09 4624 citra, LogonId 0x5A2F1
22:41:55 4688 powershell.exe, induk explorer.exe, LogonId 0x5A2F1
22:43:12 4698 tugas terjadwal baru dibuat, LogonId 0x5A2F1
```

Berhenti sejenak: apa kesimpulan Anda, dan hipotesis mana yang gugur?

</details>

## Pembahasan

<details><summary>Langkah 3: interpretasi dan akar permasalahan</summary>

**Interpretasi.** Akun ada tetapi password salah (`0xC000006A`), 60 kali dalam tiga menit lewat Remote Desktop dari satu alamat luar, lalu berhasil. Dengan **Logon ID** yang sama, sesi itu membuat tugas terjadwal. Rangkaian ini tidak cocok dengan pengguna yang lupa password.

**Akar permasalahan.** Kemungkinan besar akun diambil alih melalui Remote Desktop yang terjangkau dari internet. Tingkat keyakinan tinggi, menunggu konfirmasi pemilik akun.

</details>

<details><summary>Langkah 4: solusi, validasi, dan dokumentasi</summary>

**Solusi**

1. Eskalasi segera sesuai prosedur dan minta isolasi jaringan host. **Jangan mematikan** komputer.
2. Tim berwenang menonaktifkan akun, mencabut sesi, dan mengamankan bukti.
3. Perbaikan: RDP hanya lewat VPN atau gateway dengan MFA, kebijakan kunci akun, dan pemantauan 4698.

**Validasi.** Cari alamat dan akun yang sama di seluruh host untuk menentukan cakupan. Konfirmasikan kepada Citra lewat telepon, bukan email.

**Dokumentasi hasil.** Tulis kronologi dalam UTC, pisahkan fakta dari penilaian, sertakan kueri yang dipakai agar dapat diulang.

</details>

## Nilai diri Anda

- [ ] Saya menulis hipotesis sebelum melihat data.
- [ ] Setiap hipotesis punya cara untuk dibantah.
- [ ] Saya membedakan gejala, pemicu, dan akar permasalahan.
- [ ] Validasi saya dilakukan dari sisi pengguna.

## Materi terkait

- [Membaca Windows Event Log](../windows/event-logs/membaca-event-log.md)
- [Memantau proses dan layanan Windows](../windows/processes/proses-dan-layanan.md)
