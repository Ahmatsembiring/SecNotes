---
description: "Mencatat konfigurasi awal"
labId: LAB-13
moduleRef: M13
labOs: "Linux dengan systemd"
labLevel: advanced
minutes: 45
verified: tested
---

# LAB-13 — Mengeraskan SSH tanpa mengunci diri

**Diuji** pada 2026-12-24 di container Ubuntu 24.04. Output di bawah adalah rekaman; PID, waktu, dan ukuran Anda akan berbeda.

## Informasi lab

| | |
|---|---|
| ID | LAB-13 |
| Sistem operasi | Linux dengan systemd |
| Tingkat | advanced |
| Perkiraan waktu | 45 menit |
| Alat | OpenSSH |
| Dataset | Server latihan sendiri |
| Prasyarat | LAB-05; login dengan kunci sudah berhasil; konsol cadangan tersedia |

## Tujuan

- Mencatat konfigurasi awal.
- Menerapkan perubahan yang divalidasi.
- Membuktikan hasil dari sesi baru.
- Mengembalikan konfigurasi.

## Langkah

### 1. Catat keadaan awal

```console
$ sudo sshd -T | grep -E '^(permitrootlogin|passwordauthentication|maxauthtries|x11forwarding) ' | tee ssh-sebelum.txt
maxauthtries 6
permitrootlogin without-password
passwordauthentication yes
x11forwarding yes
```

`sshd -T` menampilkan nilai efektif gabungan semua file.

### 2. Tulis dan validasi

```console
$ printf 'PermitRootLogin no\nPasswordAuthentication no\nMaxAuthTries 3\nX11Forwarding no\n' | sudo tee /etc/ssh/sshd_config.d/10-latihan.conf >/dev/null; sudo sshd -t && echo "konfigurasi sah"
konfigurasi sah
```

Jangan reload bila `sshd -t` menampilkan kesalahan.

### 3. Terapkan dan bandingkan

```console
$ sudo systemctl reload ssh; sudo sshd -T | grep -E '^(permitrootlogin|passwordauthentication|maxauthtries|x11forwarding) ' | diff ssh-sebelum.txt -
1,4c1,4
< maxauthtries 6
< permitrootlogin without-password
< passwordauthentication yes
< x11forwarding yes
---
> maxauthtries 3
> permitrootlogin no
> passwordauthentication no
> x11forwarding no
```

`<` nilai lama, `>` nilai baru.

### 4. Uji dari sesi baru

```console
$ ssh -o BatchMode=yes budi@172.30.0.10 'echo "kunci diterima: $(id -un)"'; ssh -o BatchMode=yes citra@172.30.0.10 true
kunci diterima: budi
citra@172.30.0.10: Permission denied (publickey).
```

Yang berhak masih bisa masuk; metode password tidak lagi ditawarkan.

### 5. Kembalikan

```console
$ sudo rm /etc/ssh/sshd_config.d/10-latihan.conf; sudo sshd -t && sudo systemctl reload ssh; sudo sshd -T | grep -E '^(permitrootlogin|passwordauthentication|maxauthtries|x11forwarding) ' | diff ssh-sebelum.txt - && echo "kembali seperti semula"
kembali seperti semula
```

Rollback juga harus diuji.

## Interpretasi

Perhatikan pesan penolakan: hanya `(publickey)`, tanpa `password`. Itu bukti dari sisi klien bahwa pengaturan berlaku, bukan sekadar tertulis di file.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| Nilai tidak berubah | File lain dibaca lebih dulu; nilai pertama menang. Cari dengan `sudo grep -ri passwordauth /etc/ssh/`. |
| Terkunci | Gunakan konsol, hapus file `10-latihan.conf`, lalu reload. |

## Pembersihan

Sudah dilakukan pada langkah terakhir. Hapus `ssh-sebelum.txt`.

## Pertanyaan evaluasi

1. Mengapa sesi lama harus tetap terbuka saat menguji?
2. Mengapa file diberi awalan `10-`?

<details><summary>Pembahasan</summary>

1. `reload` tidak memutus sesi yang ada, sehingga menjadi jalan untuk membatalkan perubahan.
2. Nilai pertama yang dibaca menang; awalan kecil mendahului file seperti `50-cloud-init.conf`.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Validasi | `sshd -t` sebelum reload | 3 |
| Bukti | Diuji dari sesi baru, positif dan negatif | 4 |
| Rollback | Konfigurasi kembali sama | 3 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
