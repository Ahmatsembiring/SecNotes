---
description: "Forest, domain, OU, objek, DNS, dan replikasi."
moduleId: M24
---

# Struktur Active Directory

**Active Directory Domain Services** (AD DS) adalah basis data identitas terpusat beserta layanan autentikasinya.

```mermaid
flowchart TD
  F["Forest: contoh.example<br/>batas keamanan"] --> D1["Domain: contoh.example"]
  F --> D2["Domain anak: cabang.contoh.example"]
  D1 --> DC1["DC01"]
  D1 --> DC2["DC02"]
  DC1 <-->|"replikasi"| DC2
  D1 --> OU1["OU Pegawai"]
  D1 --> OU2["OU Komputer"]
  D1 --> OU3["OU Admin"]
  OU1 --> U["User"]
  OU2 --> K["Computer"]
  OU3 --> G["Group"]
```

| Istilah | Arti |
|---|---|
| Domain | Kumpulan objek dengan basis data dan kebijakan bersama |
| Tree | Domain dengan nama DNS bersambung |
| Forest | Kumpulan domain dengan skema bersama. **Batas keamanan sebenarnya** |
| Domain controller (DC) | Server yang menyimpan basis data (`NTDS.dit`) dan melayani autentikasi |
| OU | Wadah untuk menerapkan GPO dan mendelegasikan tugas |
| Global Catalog | Salinan sebagian semua objek forest untuk pencarian |

Domain **bukan** batas keamanan: administrator satu domain dalam forest berpotensi memengaruhi domain lain.

## OU dibanding group

- **OU**: *di mana* objek dikelola. Untuk GPO dan delegasi. Satu objek hanya berada di satu OU.
- **Group**: *apa* yang boleh diakses. Satu pengguna dapat berada di banyak group.

OU tidak dapat diberi permission ke folder.

## Pola group: AGDLP

**A**ccount → **G**lobal group (peran) → **D**omain **L**ocal group (akses sumber daya) → **P**ermission.

```text
citra → GG_Keuangan → DL_Laporan_Baca → folder \\fs01\laporan (Read)
```

Pegawai baru cukup dimasukkan ke satu group peran. ACL folder tidak pernah disentuh.

## DNS dan AD

AD tidak berfungsi tanpa DNS. Klien menemukan DC melalui catatan SRV:

```powershell
Resolve-DnsName -Type SRV _ldap._tcp.dc._msdcs.contoh.example
```

Kesalahan paling umum saat gabung domain: klien memakai DNS publik, bukan DNS milik domain.

## LDAP

LDAP adalah protokol untuk membaca dan mengubah direktori. Nama objek berbentuk *distinguished name*: `CN=Citra,OU=Pegawai,DC=contoh,DC=example`. Wajibkan **LDAP signing** dan gunakan LDAPS (636) atau StartTLS.

## Trust

Trust memungkinkan pengguna domain lain diautentikasi. Domain dalam satu forest saling percaya dua arah secara otomatis. Trust ke forest luar harus dibatasi dengan *selective authentication*. Ingat arah: domain yang **mempercayai** membuka sumber dayanya bagi pengguna domain yang **dipercayai**.

## Referensi

- [AD DS overview](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview)
- [Active Directory security groups](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/understand-security-groups)
