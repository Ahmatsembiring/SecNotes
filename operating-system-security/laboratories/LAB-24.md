---
description: "Membuat domain terisolasi"
labId: LAB-24
moduleRef: M24
labOs: "PowerShell (Windows Server)"
labLevel: advanced
minutes: 120
verified: docs
---

# LAB-24 — Domain latihan: OU, group, dan delegasi

**Belum diuji langsung.** Langkah disusun dan diperiksa terhadap dokumentasi resmi; output berlabel contoh hanya menunjukkan bentuknya.

## Informasi lab

| | |
|---|---|
| ID | LAB-24 |
| Sistem operasi | PowerShell (Windows Server) |
| Tingkat | advanced |
| Perkiraan waktu | 120 menit |
| Alat | VM Windows Server dari LAB-23 (4 GB RAM; klien Windows opsional 4 GB) |
| Dataset | Domain fiktif `latihan.example` |
| Prasyarat | LAB-23; jaringan Internal tanpa akses ke jaringan kantor atau kampus |

## Tujuan

- Membuat domain terisolasi.
- Menerapkan pola AGDLP.
- Mendelegasikan reset password tanpa memberi hak administrator.
- Mengaudit perubahan.

## Langkah

Jangan memasang domain controller atau DHCP pada jaringan yang bukan milik Anda. Buat checkpoint.

### 1. Alamat tetap dan role

```powershell
PS C:\LatihanOS> Install-WindowsFeature AD-Domain-Services -IncludeManagementTools; Test-ADDSForestInstallation -DomainName latihan.example -InstallDns
(diminta SafeModeAdministratorPassword, lalu hasil pemeriksaan prasyarat)
```

`Test-` memeriksa prasyarat tanpa mengubah apa pun.

```powershell
PS C:\LatihanOS> Install-ADDSForest -DomainName latihan.example -InstallDns
(server memulai ulang setelah selesai)
```

Simpan password DSRM; diperlukan untuk pemulihan.

### 2. Buat struktur

```powershell
PS C:\LatihanOS> $d='DC=latihan,DC=example'; 'Pegawai','Komputer','Grup' | ForEach-Object { New-ADOrganizationalUnit $_ -Path $d }
>> New-ADUser citra -Path "OU=Pegawai,$d" -AccountPassword (Read-Host -AsSecureString) -ChangePasswordAtLogon $true -Enabled $true
>> New-ADGroup GG_Keuangan -GroupScope Global -Path "OU=Grup,$d"; New-ADGroup DL_Laporan_Baca -GroupScope DomainLocal -Path "OU=Grup,$d"
>> Add-ADGroupMember GG_Keuangan citra; Add-ADGroupMember DL_Laporan_Baca GG_Keuangan
(tidak ada output bila berhasil)
```

Pengguna masuk group peran; group peran masuk group akses.

### 3. Verifikasi keanggotaan bertingkat

```powershell
PS C:\LatihanOS> Get-ADGroupMember DL_Laporan_Baca -Recursive | Select-Object Name
Name
----
citra
```

`citra` memperoleh akses tanpa pernah disebut di ACL folder.

### 4. Delegasikan reset password

Di *Active Directory Users and Computers*, klik kanan OU **Pegawai** → *Delegate Control* → pilih group helpdesk → *Reset user passwords and force password change at next logon*. Lalu uji: anggota helpdesk dapat mereset `citra`, tetapi tidak akun di luar OU itu.

### 5. Audit

```powershell
PS C:\LatihanOS> Get-WinEvent -FilterHashtable @{ LogName='Security'; Id=4728,4732,4724 } -MaxEvents 10 | Select-Object TimeCreated, Id
(event penambahan anggota dan reset password)
```

Pastikan perubahan yang baru Anda lakukan tercatat.

## Interpretasi

Seluruh akses dapat dijelaskan dari struktur group. Bila seseorang bertanya "mengapa citra bisa membaca folder itu?", jawabannya satu rantai yang jelas.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| Klien gagal bergabung domain | DNS klien harus menunjuk ke DC. |
| Kerberos gagal | Samakan waktu; selisih maksimum bawaan 5 menit. |
| Event 4728 tidak ada | Aktifkan audit *Security Group Management*. |

## Pembersihan

Kembalikan checkpoint. Domain latihan tidak untuk dipakai ulang.

## Pertanyaan evaluasi

1. Mengapa domain memakai `.example`?
2. Mengapa delegasi lebih baik daripada menambah helpdesk ke Domain Admins?

<details><summary>Pembahasan</summary>

1. Nama itu dicadangkan untuk contoh sehingga tidak bertabrakan dengan domain nyata.
2. Helpdesk hanya mendapat satu kemampuan pada satu OU; dampak akun yang disusupi jauh lebih kecil.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| AGDLP | Rantai group dapat dijelaskan | 4 |
| Delegasi | Uji positif dan negatif | 4 |
| Audit | Perubahan ditemukan di log | 2 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
