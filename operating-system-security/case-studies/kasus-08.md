---
description: "Sebagian komputer tidak dapat membuka `intranet.contoh.example`, tetapi internet tetap normal."
caseId: K-08
caseOs: "Linux & Windows"
caseRole: "System administrator"
caseLevel: intermediate
---

# Kasus 08 — Gangguan DNS

| Sistem | Peran Anda | Tingkat |
|---|---|---|
| Linux & Windows | System administrator | Intermediate |

> [!NOTE]
> Kasus fiktif. Output disusun mengikuti format alat yang sebenarnya (**simulasi**) dan bukan rekaman sistem nyata.

## Permasalahan

Sebagian komputer tidak dapat membuka `intranet.contoh.example`, tetapi internet tetap normal.

## Informasi awal

- Server DNS internal `10.0.0.53` dan `10.0.0.54`.
- Alamat intranet dipindahkan ke server baru kemarin sore.
- Membuka lewat alamat IP baru berhasil.

## Tugas Anda

Tulis jawaban di **Catatan pribadi** pada halaman ini sebelum membuka bagian berikutnya.

1. Apa yang sudah dibuktikan oleh berhasilnya akses lewat IP?
2. Mengapa hanya sebagian komputer yang terdampak?
3. Bagaimana membandingkan jawaban kedua server?

## Penyelidikan

<details><summary>Langkah 1: hipotesis dan data yang diperlukan</summary>

| Hipotesis | Pemeriksaan | Tanda yang mendukung |
|---|---|---|
| Cache klien masih menyimpan alamat lama | `ipconfig /displaydns`, `resolvectl query` | Alamat lama |
| Dua server DNS memberi jawaban berbeda | `dig @server` | Jawaban tidak sama |
| Klien memakai DNS publik | `ipconfig /all`, `resolvectl status` | Alamat DNS luar |

</details>

<details><summary>Langkah 2: hasil pemeriksaan (simulasi)</summary>

```console
$ dig +noall +answer @10.0.0.53 intranet.contoh.example
intranet.contoh.example. 3600 IN A 10.0.2.20
$ dig +noall +answer @10.0.0.54 intranet.contoh.example
intranet.contoh.example. 3600 IN A 10.0.1.15
$ dig +short @10.0.0.53 contoh.example SOA
ns1.contoh.example. admin.contoh.example. 2026122402 3600 900 604800 300
$ dig +short @10.0.0.54 contoh.example SOA
ns1.contoh.example. admin.contoh.example. 2026122301 3600 900 604800 300
```

Berhenti sejenak: apa kesimpulan Anda, dan hipotesis mana yang gugur?

</details>

## Pembahasan

<details><summary>Langkah 3: interpretasi dan akar permasalahan</summary>

**Interpretasi.** Nomor seri SOA berbeda: server kedua tertinggal. Klien yang kebetulan bertanya ke `.54` mendapat alamat lama.

**Akar permasalahan.** Transfer zona ke server sekunder gagal, sehingga perubahan hanya ada di server utama.

</details>

<details><summary>Langkah 4: solusi, validasi, dan dokumentasi</summary>

**Solusi**

1. Perbaiki transfer zona: periksa izin transfer, TCP port 53, dan log server sekunder.
2. Kosongkan cache klien setelah kedua server sama: `ipconfig /flushdns` atau `resolvectl flush-caches`.
3. Turunkan TTL sebelum pemindahan berikutnya.

**Validasi.** Nomor seri SOA sama pada kedua server dan uji dari beberapa klien.

**Dokumentasi hasil.** Pantau selisih nomor seri antar-server DNS, dan masukkan penurunan TTL ke rencana perubahan.

</details>

## Nilai diri Anda

- [ ] Saya menulis hipotesis sebelum melihat data.
- [ ] Setiap hipotesis punya cara untuk dibantah.
- [ ] Saya membedakan gejala, pemicu, dan akar permasalahan.
- [ ] Validasi saya dilakukan dari sisi pengguna.

## Materi terkait

- [Troubleshooting koneksi berlapis](../linux/networking/troubleshooting-koneksi.md)
- [Konsep jaringan dari sudut pandang host](../linux/networking/konsep-jaringan.md)
