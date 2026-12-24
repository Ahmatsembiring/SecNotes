---
description: "Citra pindah ke bagian Keuangan dan menerima *Access is denied* pada `\\\\fs01\\laporan`. Rekan satu tim dapat membukanya."
caseId: K-06
caseOs: "Windows Server"
caseRole: "System administrator"
caseLevel: intermediate
---

# Kasus 06 — Pengguna tidak dapat mengakses shared folder

| Sistem | Peran Anda | Tingkat |
|---|---|---|
| Windows Server | System administrator | Intermediate |

> [!NOTE]
> Kasus fiktif. Output disusun mengikuti format alat yang sebenarnya (**simulasi**) dan bukan rekaman sistem nyata.

## Permasalahan

Citra pindah ke bagian Keuangan dan menerima *Access is denied* pada `\\fs01\laporan`. Rekan satu tim dapat membukanya.

## Informasi awal

- Akses diatur dengan group `DL_Laporan_Baca`.
- Admin sudah menambahkan Citra ke `GG_Keuangan` pagi ini.
- Citra belum keluar dari Windows sejak kemarin.

## Tugas Anda

Tulis jawaban di **Catatan pribadi** pada halaman ini sebelum membuka bagian berikutnya.

1. Mengapa rekannya bisa dan Citra tidak?
2. Command apa yang dijalankan di komputer Citra?
3. Bagaimana memastikan akses lamanya sudah dicabut?

## Penyelidikan

<details><summary>Langkah 1: hipotesis dan data yang diperlukan</summary>

| Hipotesis | Pemeriksaan | Tanda yang mendukung |
|---|---|---|
| Token belum memuat group baru | `whoami /groups` | `GG_Keuangan` tidak tampil |
| Group tidak bertingkat dengan benar | `Get-ADGroupMember DL_Laporan_Baca -Recursive` | Citra tidak tampil |
| Share lebih ketat daripada NTFS | `Get-SmbShareAccess laporan` | Group tidak ada |

</details>

<details><summary>Langkah 2: hasil pemeriksaan (simulasi)</summary>

```powershell
PS> whoami /groups | findstr Keuangan
PS> Get-ADGroupMember DL_Laporan_Baca -Recursive | Where-Object Name -eq citra | Select-Object Name
Name
----
citra
```

Berhenti sejenak: apa kesimpulan Anda, dan hipotesis mana yang gugur?

</details>

## Pembahasan

<details><summary>Langkah 3: interpretasi dan akar permasalahan</summary>

**Interpretasi.** Keanggotaan di direktori sudah benar, tetapi token Citra tidak memuatnya (baris pertama kosong). Token dan tiket dibuat saat login.

**Akar permasalahan.** Citra belum login ulang sejak keanggotaan berubah.

</details>

<details><summary>Langkah 4: solusi, validasi, dan dokumentasi</summary>

**Solusi**

1. Minta Citra keluar lalu masuk kembali. Mengunci layar saja tidak cukup.
2. Cabut keanggotaan group dari bagian lamanya; perpindahan sering hanya menambah hak.

**Validasi.** `whoami /groups` memuat group baru, folder terbuka, dan folder bagian lama kini ditolak.

**Dokumentasi hasil.** Tambahkan "login ulang" dan "cabut group lama" ke prosedur mutasi pegawai.

</details>

## Nilai diri Anda

- [ ] Saya menulis hipotesis sebelum melihat data.
- [ ] Setiap hipotesis punya cara untuk dibantah.
- [ ] Saya membedakan gejala, pemicu, dan akar permasalahan.
- [ ] Validasi saya dilakukan dari sisi pengguna.

## Materi terkait

- [Identitas, token, dan ACL](../windows/permissions/identitas-dan-acl.md)
- [Struktur Active Directory](../windows-server/active-directory/struktur-ad.md)
