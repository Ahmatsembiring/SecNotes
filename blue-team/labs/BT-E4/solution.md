# BT-E4 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Item mana yang build-nya masih di bawah build aman? | P101, P103, P105, P106, P107 | P201, P202, P203, P204 |
| t2 | Item rentan mana yang terpapar internet dan kelemahannya sudah dieksploitasi? | P101, P105 | P201, P204 |
| t3 | Item rentan mana yang memiliki CVSS tertinggi? | P103 | P202 |
| t4 | Pengecualian mana yang sudah berakhir pada tanggal tinjauan? | EX-101 | EX-201, EX-202 |
| t5 | Item rentan mana yang belum memiliki pemilik? | P106 | P203 |
| t6 | Berapa persen inventaris yang rentan menurut advisori? | 71,43 | 80 |

## Alasan di balik angka set utama

Rentan: P101, P103, P105, P106, P107 (71,43% dari item yang produknya memiliki advisori). P102 memakai build 4188, tepat sama dengan build aman, jadi tidak rentan. PenerimaLog tidak memiliki advisori; itu berarti "tidak ada informasi", bukan "aman".

## Dua perbaikan malam ini

| Urutan | Item | Alasan |
|---|---|---|
| 1 | P101 GerbangWeb | Terpapar, sudah dieksploitasi, EPSS 0,62, kekritisan 5 |
| 2 | P105 KelolaKonten | Terpapar, sudah dieksploitasi, EPSS 0,35 |
| 3 | P103 MesinAPI | CVSS 9,8 dan kekritisan 5, tetapi internal dan EPSS 0,03 |
| 4 | P106 | Sudah dieksploitasi, internal, pengecualian berakhir, tanpa pemilik |
| 5 | P107 | Dampak kecil; tunggu setelah ujian |

CVSS tertinggi (P103) berada di urutan ketiga. [FIRST](https://www.first.org/cvss/v4-0/) membedakan skor dasar dari skor yang memperhitungkan ancaman dan lingkungan. Mengurutkan dengan skor dasar saja mengabaikan dua hal terakhir.

## Pengecualian

- EX-101 (P106) berakhir 10 hari lalu dan itemnya tidak memiliki pemilik. Tetapkan pemilik dulu, lalu putuskan perbaikan atau penghentian layanan.
- EX-102 (P107) masih berlaku tetapi tanpa kontrol pengganti. Minta minimal satu, misalnya pemisahan jaringan laboratorium selama ujian.

## Contoh satu baris rencana

> P101, Unit TI Infrastruktur, malam ini 22.00–23.00 WIB. Uji: login portal, unggah berkas, sertifikat, dan rasio 5xx selama 30 menit. Rollback: pasang kembali paket sebelumnya bila 5xx melewati 2% selama 5 menit. Pemutus rollback: pemilik portal.

Ambang 2% adalah asumsi latihan.

## Set varian

P202 memiliki CVSS 9,1, tetapi P201 (gerbang VPN, sudah dieksploitasi, EPSS 0,71) didahulukan. Pengecualian P201 juga berakhir. SRV-API-03 sudah tepat pada build aman.

## Jawaban lain yang tetap sah

Mendahulukan P103 daripada P105 dapat dipertahankan bila Anda menilai data akademik jauh lebih penting daripada situs berita dan akses internal tidak dibatasi. Nyatakan asumsi itu.
