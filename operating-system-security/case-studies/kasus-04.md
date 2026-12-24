---
description: "Setelah deploy, unggahan gambar gagal dengan HTTP 500. Seorang rekan mengusulkan `chmod -R 777 /srv/app`."
caseId: K-04
caseOs: "Linux Server"
caseRole: "System administrator"
caseLevel: intermediate
---

# Kasus 04 — Permission folder aplikasi tidak sesuai

| Sistem | Peran Anda | Tingkat |
|---|---|---|
| Linux Server | System administrator | Intermediate |

> [!NOTE]
> Kasus fiktif. Output disusun mengikuti format alat yang sebenarnya (**simulasi**) dan bukan rekaman sistem nyata.

## Permasalahan

Setelah deploy, unggahan gambar gagal dengan HTTP 500. Seorang rekan mengusulkan `chmod -R 777 /srv/app`.

## Informasi awal

- Aplikasi berjalan sebagai pengguna `app`.
- Deploy dilakukan pengguna `deploy` dengan `rsync`.
- Membaca halaman tetap normal.

## Tugas Anda

Tulis jawaban di **Catatan pribadi** pada halaman ini sebelum membuka bagian berikutnya.

1. Jelaskan keberatan Anda terhadap usulan 777.
2. Folder mana yang benar-benar perlu ditulis aplikasi?
3. Bagaimana mencegah masalah terulang pada deploy berikutnya?

## Penyelidikan

<details><summary>Langkah 1: hipotesis dan data yang diperlukan</summary>

| Hipotesis | Pemeriksaan | Tanda yang mendukung |
|---|---|---|
| Pemilik folder berubah saat deploy | `ls -ld`, `namei -l` | Pemilik `deploy` |
| Disk penuh | `df -h` | 100% |
| MAC menolak | `ausearch -m AVC` | Catatan penolakan |

</details>

<details><summary>Langkah 2: hasil pemeriksaan (simulasi)</summary>

```console
$ namei -l /srv/app/unggahan
f: /srv/app/unggahan
drwxr-xr-x root   root   /
drwxr-xr-x root   root   srv
drwxr-x--- deploy app    app
drwxr-xr-x deploy deploy unggahan
$ sudo -u app touch /srv/app/unggahan/uji
touch: cannot touch '/srv/app/unggahan/uji': Permission denied
```

Berhenti sejenak: apa kesimpulan Anda, dan hipotesis mana yang gugur?

</details>

## Pembahasan

<details><summary>Langkah 3: interpretasi dan akar permasalahan</summary>

**Interpretasi.** `namei` menampilkan seluruh jalur. Aplikasi dapat masuk ke `app` lewat group, tetapi `unggahan` dimiliki `deploy:deploy` tanpa hak tulis untuk `app`. `rsync -a` membawa kepemilikan dan mode dari sumber.

**Akar permasalahan.** Folder data ikut dikelola proses deploy, sehingga kepemilikannya tertimpa.

</details>

<details><summary>Langkah 4: solusi, validasi, dan dokumentasi</summary>

**Solusi**

1. `sudo chown app:app /srv/app/unggahan && sudo chmod 750 /srv/app/unggahan`
2. Pindahkan data ke luar kode, misalnya `/var/lib/app/unggahan`, dan kecualikan dari `rsync`.
3. Pastikan isi folder unggahan tidak pernah dieksekusi oleh server web.

**Validasi.** Uji positif `sudo -u app touch`, uji negatif `sudo -u app touch /srv/app/kode`, lalu unggah gambar dari browser.

**Dokumentasi hasil.** Tulis tabel siapa boleh apa pada setiap folder dan simpan bersama skrip deploy.

</details>

## Nilai diri Anda

- [ ] Saya menulis hipotesis sebelum melihat data.
- [ ] Setiap hipotesis punya cara untuk dibantah.
- [ ] Saya membedakan gejala, pemicu, dan akar permasalahan.
- [ ] Validasi saya dilakukan dari sisi pengguna.

## Materi terkait

- [Permission, ACL, dan bit khusus](../linux/permissions/model-permission.md)
- [Batas keamanan dan kontrol akses](../security/batas-dan-kontrol-akses.md)
