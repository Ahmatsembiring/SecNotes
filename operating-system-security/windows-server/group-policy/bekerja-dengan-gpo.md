---
description: "Urutan LSDOU, filter, praktik baik, dan troubleshooting."
moduleId: M23B
---

# Bekerja dengan Group Policy

**Group Policy Object** (GPO) berisi pengaturan komputer dan pengguna yang ditautkan ke site, domain, atau OU.

## Urutan penerapan

```mermaid
flowchart LR
  L["Local"] --> S["Site"] --> D["Domain"] --> O1["OU induk"] --> O2["OU anak"]
```

Yang diterapkan **terakhir menang**. Jadi OU terdekat mengalahkan domain. Pengecualian: tautan **Enforced** tidak dapat ditimpa, dan **Block Inheritance** menahan warisan yang tidak enforced.

Kebijakan password untuk akun domain hanya berlaku dari GPO yang ditautkan di **tingkat domain**. Kebutuhan berbeda per kelompok memakai *Fine-Grained Password Policy*.

## Kapan diterapkan

Pengaturan komputer saat boot, pengaturan pengguna saat login, lalu disegarkan sekitar setiap 90 menit (ditambah acak sampai 30 menit); domain controller setiap 5 menit. `gpupdate /force` memintanya sekarang. Sebagian pengaturan tetap membutuhkan restart atau login ulang.

## Praktik baik

- Satu tujuan per GPO dengan nama jelas, misalnya `KOMP-Firewall-Aktif`.
- Jangan mengubah *Default Domain Policy* selain untuk kebijakan akun.
- Uji di OU percobaan.
- Cadangkan: `Backup-GPO -All -Path D:\CadanganGPO`.
- Mulai dari *Microsoft Security Baselines*, bukan dari daftar kosong.

## Troubleshooting

| Langkah | Command |
|---|---|
| Apa yang diterapkan dan ditolak? | `gpresult /r`, atau `gpresult /h laporan.html` |
| Objeknya berada di OU yang benar? | `Get-ADComputer NAMA \| Select-Object DistinguishedName` |
| Security filtering / WMI filter? | Tab *Scope* di GPMC |
| Dapat menjangkau DC? | `nltest /dsgetdc:contoh.example` |
| Log | `Microsoft-Windows-GroupPolicy/Operational` |

Penyebab paling umum: pengaturan **komputer** ditautkan ke OU yang hanya berisi **pengguna**.

## Relevansi keamanan

Siapa pun yang dapat menyunting GPO dapat mengubah semua komputer di bawahnya. Perlakukan hak sunting GPO setara administrator, dan audit perubahannya (event 5136 pada domain controller).

## Referensi

- [Group Policy processing](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/group-policy/group-policy-processing)
- [Security baselines](https://learn.microsoft.com/en-us/windows/security/operating-system-security/device-management/windows-security-configuration-framework/windows-security-baselines)
