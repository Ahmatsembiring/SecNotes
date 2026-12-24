---
command: "df"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Storage & disk"
description: "Menampilkan kapasitas, pemakaian, dan sisa ruang setiap filesystem yang ter-mount."
synopsis: "df [OPSI]... [FILE]..."
params: ["-h", "--human-readable", "-T", "--print-type", "-i", "--inodes", "-t", "--type=TIPE", "-x", "--exclude-type=TIPE", "--output=DAFTAR"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "dir ; fsutil volume diskfree C:"
  powershell: "Get-Volume ; Get-PSDrive"
spec:
  - { label: "df(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/df.1.html" }
  - { label: "GNU Coreutils: df", url: "https://www.gnu.org/software/coreutils/manual/html_node/df-invocation.html" }
---

# df — Menampilkan kapasitas, pemakaian, dan sisa ruang setiap filesystem yang ter-mount

Menampilkan kapasitas, pemakaian, dan sisa ruang setiap filesystem yang ter-mount.

| Identitas | Keterangan |
|---|---|
| Nama command | `df` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Storage & disk |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

`df` (*disk free*) adalah pemeriksaan pertama untuk disk penuh dan metrik pokok pemantauan server.

## Cara kerja internal

`df` membaca daftar mount lalu memanggil `statfs` pada setiap filesystem, sehingga hasilnya instan. Filesystem ext4 menyisihkan blok cadangan untuk root (bawaan 5%), sehingga `Used + Avail` sering lebih kecil dari `Size`.

## Sintaks

```text
df [OPSI]... [FILE]...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-h`, `--human-readable` | Ukuran K, M, G (basis 1024). |
| `-T`, `--print-type` | Tampilkan tipe filesystem. |
| `-i`, `--inodes` | Tampilkan pemakaian inode, bukan blok. |
| `-t`, `--type=TIPE` | Hanya tipe tertentu, mis. `-t ext4`. |
| `-x`, `--exclude-type=TIPE` | Kecualikan tipe, mis. `-x tmpfs`. |
| `--output=DAFTAR` | Pilih kolom, mis. `--output=target,pcent`. |

**Argument:** file atau direktori opsional; `df` menampilkan filesystem tempat path itu berada.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ df -hT /
Filesystem     Type     Size  Used Avail Use% Mounted on
overlay        overlay 1007G   15G  942G   2% /
```

Satu baris untuk filesystem root. Di container tipenya `overlay`; di server biasanya `ext4` atau `xfs`.

```console
$ df -h /tmp /dev/shm
Filesystem      Size  Used Avail Use% Mounted on
tmpfs           3.9G     0  3.9G   0% /tmp
shm              64M     0   64M   0% /dev/shm
```

Keduanya `tmpfs`, yaitu filesystem di memori.

### Penggunaan lanjutan yang aman

```console
$ df -i /
Filesystem       Inodes  IUsed    IFree IUse% Mounted on
overlay        67108864 265689 66843175    1% /
```

Inode bisa habis lebih dulu daripada ruang bila ada jutaan file kecil.

```console
$ df --output=pcent,target / /tmp | tail -n +2
  2% /
  0% /tmp
```

Bentuk mudah diolah skrip pemantauan.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Filesystem` | Perangkat atau nama sumber |
| `Type` | Tipe filesystem (dengan `-T`) |
| `Size`, `Used`, `Avail` | Kapasitas, terpakai, dan tersedia bagi pengguna biasa |
| `Use%` | Persentase terpakai; ambang peringatan umum 80–90% |
| `Mounted on` | Mount point |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila ada kegagalan.
- **Hak akses:** Pengguna biasa. Tidak memerlukan hak khusus.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Hanya melihat `df -h` saat muncul `No space left on device` | Periksa juga `df -i`; inode yang habis memberi pesan yang sama. |
| Panik melihat `/snap/...` atau `squashfs` 100% | Filesystem read-only memang selalu penuh. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Avail` 0 padahal `Used` < `Size` | Blok cadangan root pada ext4; pengguna biasa tidak dapat memakainya. |
| `df` menggantung | Mount jaringan (NFS/SMB) tidak merespons. Coba `df -l` untuk filesystem lokal saja. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Disk penuh dapat menghentikan pencatatan log dan database. Pisahkan `/var/log` ke volume tersendiri agar banjir log tidak menjatuhkan seluruh sistem.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `dir`, `fsutil volume diskfree C:` |
| Windows (PowerShell) | `Get-Volume`, `Get-PSDrive` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan hanya mount point dan persentase pemakaian, tanpa tmpfs, diurutkan dari yang paling penuh.

<details><summary>Buka pembahasan latihan</summary>

`df -x tmpfs --output=pcent,target | tail -n +2 | sort -rn`. `tail` membuang judul kolom; `sort -rn` mengurutkan angka menurun.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-df
type: single
level: fundamental
question: "Aplikasi gagal menulis dengan `No space left on device`, `df -h` menunjukkan 40% terpakai. Pemeriksaan berikutnya?"
options:
  - text: "`ls -l /`"
    why: "Tidak menunjukkan pemakaian filesystem."
  - text: "`reboot`"
    why: "Tidak menambah inode dan menghilangkan bukti."
  - text: "`df -i`"
    correct: true
    why: "Inode bisa habis walaupun blok masih tersedia."
  - text: "`free -h`"
    why: "Itu memori, bukan disk."
ref: "Halaman df: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman df, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [df(1) — Linux manual page](https://man7.org/linux/man-pages/man1/df.1.html)
- [GNU Coreutils: df](https://www.gnu.org/software/coreutils/manual/html_node/df-invocation.html)
- Materi terkait: [modul](../../linux/essential-commands/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
