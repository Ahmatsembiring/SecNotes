---
description: "Membaca berkas rekaman dengan Wireshark dan TShark serta log koneksi Zeek: display filter, tab waktu, conn.log, dan jalur tanpa instalasi."
tools: ["Wireshark", "TShark", "Zeek", "jq"]
os: ["Windows 11", "Linux", "macOS"]
versions: "Wireshark 4.6.9 (diuji); Wireshark 5.0.1 dan 4.6.11 tersedia; Zeek 9.0.2 (dokumentasi)"
verified: 2026-12-24
evidence: "Tabel koneksi, saringan yang dipakai, dan ekspor paket terpilih."
related: []
---

# Wireshark dan Zeek

> **Ringkasan:** Wireshark memperlihatkan paket satu per satu. Zeek merangkum lalu lintas menjadi log. Mulai dari ringkasan, lalu turun ke paket ketika ada pertanyaan khusus.

## 1. Masalah yang diselesaikan dan batasnya

Keduanya menjawab siapa berkomunikasi dengan siapa, kapan, dan sejauh mana koneksi terbentuk. Keduanya tidak dapat membaca isi TLS tanpa kunci, tidak mengetahui proses yang membuat koneksi, dan hanya melihat lalu lintas yang melewati titik rekam. Ketiadaan paket dapat berarti titik rekam yang salah.

> **Batasan etika:** Jangan merekam jaringan yang bukan milik Anda atau tanpa izin tertulis. Seluruh panduan ini **membuka berkas sintetis**, tidak merekam.

## 2. Sebelum memasang

| Hal | Wireshark | Zeek |
|---|---|---|
| OS | Windows, macOS, Linux | Linux, macOS, FreeBSD; tersedia image Docker resmi |
| Lisensi | GPL-2.0-or-later | BSD |
| Unduhan | [wireshark.org/download](https://www.wireshark.org/download.html) | [docs.zeek.org](https://docs.zeek.org/en/master/install.html) |
| Hak | Membuka berkas: pengguna biasa. Merekam: hak khusus | Membaca berkas: pengguna biasa |
| Penyimpanan | Beberapa ratus MB; rekaman dapat sangat besar | Tergantung lalu lintas |
| Cek versi | `tshark -v` | `zeek --version` |

Di Windows, installer menawarkan **Npcap** untuk merekam. Untuk membaca berkas, Npcap **tidak diperlukan**. Tersedia juga versi PortableApps tanpa pemasangan.

**Jalur tanpa instalasi:** [BT-B3](/blue-team/lab/bt-b3) menyediakan `conn.jsonl` dan `dns.jsonl` yang sudah berbentuk ringkasan. Log itu ditulis penyusun lab dengan nama field Zeek; bukan keluaran Zeek asli.

**Pembersihan:** copot lewat Settings → Apps. Hapus berkas rekaman latihan.

## 3. Pemeriksaan kesiapan

Unduh `rekaman.pcap` set contoh dari BT-B3.

```bash
capinfos -c -u -a rekaman.pcap
```

```text
Number of packets:   33
Capture duration:    42,124000 seconds
Earliest packet time: 2026-05-08 08:00:05,000000
```

Tanda koma desimal mengikuti pengaturan bahasa komputer penguji. Waktu ditampilkan dalam zona **komputer**, di sini WIB. Berkasnya sendiri menyimpan epoch UTC.

## 4. Tur antarmuka

1. **File → Open**, pilih `rekaman.pcap`.
2. Panel atas: daftar paket. Tengah: rincian per lapisan. Bawah: byte.
3. **View → Time Display Format → UTC Date and Time of Day** agar waktu tidak ambigu.
4. Kotak saringan di atas daftar: hijau berarti sintaks sah, merah berarti tidak. Hijau belum berarti saringannya menjawab pertanyaan Anda.
5. **Statistics → Conversations** untuk ringkasan pasangan alamat.
6. Klik kanan paket TCP → **Follow → TCP Stream** untuk satu koneksi.

**Capture filter** (sebelum merekam, sintaks `port 53`) berbeda dari **display filter** (setelahnya, sintaks `dns`).

## 5. Langkah: menemukan titik gagal

**5.1 Ringkas pasangan alamat.** GUI: Statistics → Conversations → IPv4. Padanan TShark:

```bash
tshark -r rekaman.pcap -q -z conv,ip
```

Salah satu baris hasil (diringkas): `10.20.13.6 ↔ 203.0.113.20: 0 paket kembali, 2 paket pergi, durasi 1 detik`. Klien mengirim dua kali tanpa jawaban.

**5.2 Lihat permintaan koneksi.**

```bash
tshark -r rekaman.pcap -Y "tcp.flags.syn == 1 && tcp.flags.ack == 0" \
  -T fields -e frame.time_epoch -e ip.src -e ip.dst -e tcp.dstport
```

```text
1778202005.020000000  10.20.13.5  203.0.113.20  443
1778202026.020000000  10.20.13.6  203.0.113.20  443
1778202027.020000000  10.20.13.6  203.0.113.20  443
1778202047.020000000  10.20.13.7  203.0.113.20  443
```

`-r` membaca berkas, `-Y` display filter, `-T fields -e` memilih kolom. 10.20.13.6 mengulang SYN satu detik kemudian: percobaan ulang TCP.

**5.3 Periksa DNS dan TLS.**

| Pertanyaan | Display filter |
|---|---|
| Nama tidak ditemukan | `dns.flags.rcode == 3` |
| Awal TLS dan nama server | `tls.handshake.type == 1` |
| Peringatan TLS | `tls.alert_message` |
| Koneksi ditolak | `tcp.flags.reset == 1` |
| Satu klien | `ip.addr == 10.20.13.7` |

`dns.flags.rcode == 3` menemukan paket nomor 19 untuk `portall.arunika.example`: salah ketik, bukan gangguan DNS.

**5.4 Bandingkan dengan log gaya Zeek.**

```bash
jq -r '[(.ts | floor | todate), ."id.orig_h", ."id.resp_h", ."id.resp_p", .conn_state, .server_name // "-"] | @tsv' conn.jsonl
```

```text
2026-05-08T01:00:05Z  10.20.13.5  203.0.113.20  443  SF  portal.arunika.example
2026-05-08T01:00:26Z  10.20.13.6  203.0.113.20  443  S0  -
2026-05-08T01:00:47Z  10.20.13.7  203.0.113.20  443  SF  portal.arunika.example
```

| `conn_state` | Arti |
|---|---|
| SF | Terbentuk dan ditutup normal |
| S0 | Permintaan terlihat, tidak ada jawaban |
| REJ | Ditolak |
| RSTO, RSTR | Diputus oleh pemulai, atau oleh penjawab |

Kunci bertitik seperti `id.orig_h` harus ditulis dengan tanda petik di jq.

> **Penting:** `SF` hanya menyatakan TCP selesai normal. Aplikasi di dalamnya masih dapat mengembalikan 503.

## 6. Menjalankan Zeek (opsional)

Dari dokumentasi, dengan Docker:

```bash
docker pull zeek/zeek:lts
docker run --rm -v "$PWD:/data" -w /data zeek/zeek:lts zeek -C -r rekaman.pcap LogAscii::use_json=T
```

`-r` membaca berkas; `-C` mengabaikan checksum salah, yang lazim pada rekaman mesin virtual. Hasilnya `conn.log`, `dns.log`, dan `ssl.log`. `uid` yang sama menghubungkan ketiganya.

## 7. Masalah umum dan ekspor

| Gejala | Penyebab | Perbaikan |
|---|---|---|
| `"htpp" is not a valid protocol or protocol field.` | Salah ketik | Perhatikan warna kotak saringan |
| Saringan sah tetapi kosong | Tidak ada yang cocok, atau titik rekam salah | Hapus saringan, periksa Statistics → Protocol Hierarchy |
| `ip.addr != x` masih menampilkan x | Paket memiliki dua alamat; arti `!=` berubah antar versi | Tulis `!(ip.addr == x)` |
| Banyak "checksum incorrect" | Checksum dihitung kartu jaringan setelah perekaman | Biasanya bukan gangguan nyata |

**Ekspor:** File → Export Specified Packets → Displayed, atau:

```bash
tshark -r rekaman.pcap -Y "ip.addr == 10.20.13.6" -w kasus-13-6.pcapng
```

Simpan berkas asli, catat hash keduanya, dan tulis saringan yang dipakai.

## 8. Latihan mandiri

Untuk 10.20.14.60, tulis pertanyaan DNS yang diajukan, jawabannya, dan alasan mengapa tidak ada koneksi TCP.

<details><summary>Contoh jawaban

Klien menanyakan `portall.arunika.example` pukul 08.00.40 WIB dan menerima NXDOMAIN (rcode 3). Tanpa alamat, klien tidak dapat memulai TCP. Tindakan: periksa asal tautan yang salah ketik. Tidak ada bukti gangguan pada portal dari klien ini.

</details>

- [ ] Setiap klaim menyebut nomor paket atau uid.
- [ ] Saringan ditulis lengkap.
- [ ] Kesimpulan tentang isi TLS tidak dibuat.

## Status pengujian

| Bagian | Status | Keterangan |
|---|---|---|
| TShark, capinfos, dan display filter | LULUS | Versi 4.6.9 pada Windows 11, data BT-B3 |
| Langkah GUI Wireshark | BELUM DIUJI | Diperiksa dari panduan pengguna; perintah TShark padanannya diuji |
| Zeek | BELUM DIUJI | Docker tidak berjalan pada komputer penguji |

> **Referensi:** Diakses 24 Desember 2026: [Wireshark User's Guide](https://www.wireshark.org/docs/wsug_html_chunked/), [Building display filters](https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html), [Zeek conn.log](https://docs.zeek.org/en/master/logs/conn.html). Modul terkait: [B3](../02-telemetri/b3-jaringan-wireshark-dan-zeek.md).
