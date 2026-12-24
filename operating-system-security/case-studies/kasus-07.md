---
description: "Layanan *Penyelaras Data* gagal mulai setelah akhir pekan dengan *Error 1069*."
caseId: K-07
caseOs: "Windows Server"
caseRole: "System administrator"
caseLevel: intermediate
---

# Kasus 07 — Layanan Windows gagal berjalan

| Sistem | Peran Anda | Tingkat |
|---|---|---|
| Windows Server | System administrator | Intermediate |

> [!NOTE]
> Kasus fiktif. Output disusun mengikuti format alat yang sebenarnya (**simulasi**) dan bukan rekaman sistem nyata.

## Permasalahan

Layanan *Penyelaras Data* gagal mulai setelah akhir pekan dengan *Error 1069*.

## Informasi awal

- Layanan memakai akun domain `svc-sinkron`.
- Kebijakan mengganti password setiap 90 hari berlaku sejak bulan lalu.
- Tidak ada perubahan pada program.

## Tugas Anda

Tulis jawaban di **Catatan pribadi** pada halaman ini sebelum membuka bagian berikutnya.

1. Apa arti error 1069?
2. Event apa yang mendukung dugaan Anda?
3. Solusi jangka panjang apa yang menghilangkan penyebabnya?

## Penyelidikan

<details><summary>Langkah 1: hipotesis dan data yang diperlukan</summary>

| Hipotesis | Pemeriksaan | Tanda yang mendukung |
|---|---|---|
| Password akun layanan kedaluwarsa atau berubah | Event 7038 | Pesan kegagalan logon |
| Hak *Log on as a service* hilang | `gpresult /h` | GPO menimpa daftar hak |
| Akun terkunci | Event 4740 di DC | Terkunci berulang |

</details>

<details><summary>Langkah 2: hasil pemeriksaan (simulasi)</summary>

```powershell
PS> Get-WinEvent -FilterHashtable @{LogName='System'; Id=7000,7038} -MaxEvents 2 | Format-List Id, Message
Id      : 7000
Message : The Penyelaras Data service failed to start due to the following error:
          The service did not start due to a logon failure.
Id      : 7038
Message : The SvcSinkron service was unable to log on as CONTOH\svc-sinkron with the currently
          configured password due to the following error: The user name or password is incorrect.
```

Berhenti sejenak: apa kesimpulan Anda, dan hipotesis mana yang gugur?

</details>

## Pembahasan

<details><summary>Langkah 3: interpretasi dan akar permasalahan</summary>

**Interpretasi.** 7038 menyebut kredensial yang ditolak. Ini bukan masalah program maupun dependency.

**Akar permasalahan.** Password akun diganti, tetapi yang tersimpan di konfigurasi layanan tidak ikut diperbarui.

</details>

<details><summary>Langkah 4: solusi, validasi, dan dokumentasi</summary>

**Solusi**

1. Perbarui password pada tab *Log On* layanan itu, lalu mulai layanan.
2. Pindahkan ke **gMSA**, yang password-nya acak dan diganti otomatis.
3. Jangan mengatasinya dengan *password never expires* pada akun berhak tinggi.

**Validasi.** Layanan `Running`, event 7036 tercatat, dan data hasil sinkronisasi terbaru muncul.

**Dokumentasi hasil.** Daftar semua layanan yang memakai akun domain: `Get-CimInstance Win32_Service | Select-Object Name, StartName`.

</details>

## Nilai diri Anda

- [ ] Saya menulis hipotesis sebelum melihat data.
- [ ] Setiap hipotesis punya cara untuk dibantah.
- [ ] Saya membedakan gejala, pemicu, dan akar permasalahan.
- [ ] Validasi saya dilakukan dari sisi pengguna.

## Materi terkait

- [Memantau proses dan layanan Windows](../windows/processes/proses-dan-layanan.md)
- [Membaca Windows Event Log](../windows/event-logs/membaca-event-log.md)
