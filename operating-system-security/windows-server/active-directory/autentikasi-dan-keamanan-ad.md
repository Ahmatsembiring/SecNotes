---
description: "Alur tiket, delegasi, siklus hidup akun, dan pemantauan."
moduleId: M24
---

# Kerberos, NTLM, dan pengamanan identitas

## Kerberos

```mermaid
sequenceDiagram
  participant K as Klien
  participant DC as DC (KDC)
  participant S as File server
  K->>DC: AS-REQ (bukti dengan kunci turunan password)
  DC-->>K: TGT
  K->>DC: TGS-REQ (TGT + nama layanan / SPN)
  DC-->>K: Tiket layanan
  K->>S: Tiket layanan
  S-->>K: Akses sesuai group di dalam tiket
```

1. Password tidak dikirim lewat jaringan. Klien membuktikan mengetahuinya.
2. **TGT** membuktikan identitas, umumnya berlaku 10 jam.
3. **Tiket layanan** hanya berlaku untuk satu layanan, dikenali dari **SPN**.
4. File server memeriksa tiket tanpa bertanya ke DC, lalu mencocokkan group dengan ACL (**otorisasi**).

Kerberos menolak selisih jam lebih dari 5 menit. Tampilkan tiket Anda dengan `klist`.

## NTLM

NTLM memakai tantangan-jawaban tanpa tiket dan tanpa autentikasi server yang kuat. Dipakai saat Kerberos tidak mungkin, misalnya mengakses server dengan alamat IP. Microsoft menyatakan NTLM *deprecated*; NTLMv1 sudah dihapus dari Windows 11 24H2 dan Windows Server 2025. Langkah defensifnya: audit pemakaian NTLM, perbaiki aplikasi, lalu batasi bertahap.

## Akun istimewa

| Prinsip | Penerapan |
|---|---|
| Pisahkan akun | Akun harian dan akun admin berbeda |
| Bertingkat | Admin domain hanya login ke DC dan komputer admin khusus, tidak ke PC pengguna |
| Hak minimum | Domain Admins hampir kosong; delegasikan tugas tertentu lewat OU |
| Password lokal unik | Windows LAPS |
| Akun layanan | gMSA: password acak yang diganti otomatis |
| Akun sensitif | Anggota *Protected Users*, MFA |

Alasan pemisahan tingkat: kredensial yang dipakai di sebuah komputer terpapar pada siapa pun yang menguasai komputer itu.

## Delegasi

*Delegation of Control Wizard* memberi helpdesk hak **reset password** pada OU Pegawai saja, tanpa menjadikannya administrator. Catat setiap delegasi dan tinjau berkala.

## Siklus hidup identitas

| Kejadian | Tindakan |
|---|---|
| Masuk | Akun dibuat dari data HR, group peran |
| Pindah | **Cabut** group lama, baru tambahkan yang baru |
| Keluar | Nonaktifkan hari itu juga, pindahkan ke OU nonaktif, alihkan data, hapus setelah masa simpan |
| Berkala | Tinjau akun tidak aktif: `Search-ADAccount -AccountInactive -TimeSpan 90 -UsersOnly` |

## Yang harus dipantau di DC

| Event | Arti |
|---|---|
| 4768, 4769, 4771 | TGT diminta, tiket layanan diminta, pra-autentikasi gagal |
| 4776 | Validasi NTLM |
| 4728, 4732, 4756 | Anggota group istimewa bertambah |
| 4724 | Password direset oleh orang lain |
| 5136 | Objek direktori diubah |

Kirim log semua DC ke tempat terpusat, karena autentikasi seorang pengguna dapat tersebar di beberapa DC.

## Coba jelaskan kembali

Gambarkan di kertas tiga pihak dalam Kerberos dan jelaskan mengapa file server tidak perlu menghubungi DC ketika Citra membuka folder.

## Referensi

- [Kerberos authentication overview](https://learn.microsoft.com/en-us/windows-server/security/kerberos/kerberos-authentication-overview)
- [NTLM overview](https://learn.microsoft.com/en-us/windows-server/security/kerberos/ntlm-overview)
- [Best practices for securing AD](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/best-practices-for-securing-active-directory)
- [Windows LAPS](https://learn.microsoft.com/en-us/windows-server/identity/laps/laps-overview)
