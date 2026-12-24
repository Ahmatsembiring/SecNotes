---
command: "groups"
os: linux
shells: ["bash", "zsh", "sh"]
category: "User & permission"
description: "Menampilkan nama group yang diikuti pengguna."
synopsis: "groups [PENGGUNA]..."
params: []
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "net user %USERNAME%"
  powershell: "Get-LocalGroupMember ; whoami /groups"
spec:
  - { label: "groups(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/groups.1.html" }
  - { label: "GNU Coreutils: groups", url: "https://www.gnu.org/software/coreutils/manual/html_node/groups-invocation.html" }
---

# groups — Menampilkan nama group yang diikuti pengguna

Menampilkan nama group yang diikuti pengguna.

| Identitas | Keterangan |
|---|---|
| Nama command | `groups` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | User & permission |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Bentuk ringkas dari `id -nG`.

## Cara kerja internal

Tanpa argument membaca group proses saat ini; dengan nama pengguna membaca basis data akun, sama seperti `id`.

## Sintaks

```text
groups [PENGGUNA]...
```

## Parameter

Command ini tidak memerlukan parameter untuk pemakaian sehari-hari.

**Argument:** satu atau beberapa nama pengguna, opsional.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ groups
siswa sudo proyek
```

Group sesi saat ini.

```console
$ groups budi citra
budi : budi proyek
citra : citra
```

Dengan argument, setiap baris diawali nama pengguna.

## Membaca output

Daftar nama group; yang pertama adalah group utama.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila pengguna tidak ada.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengandalkan urutan untuk menentukan hak | Kernel memeriksa semua group; urutan hanya menandai group utama. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Group baru tidak muncul | Login ulang; bandingkan dengan `groups namapengguna`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Cara cepat meninjau hak akses akun saat serah terima pekerjaan atau audit berkala.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `net user %USERNAME%` |
| Windows (PowerShell) | `Get-LocalGroupMember`, `whoami /groups` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan semua anggota group `proyek`.

<details><summary>Buka pembahasan latihan</summary>

`getent group proyek` → kolom keempat memuat `siswa,budi`. Pengguna yang memakai group itu sebagai group utama tidak tercantum di sana; periksa juga kolom GID pada `getent passwd`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-groups
type: single
level: fundamental
question: "`groups` setara dengan command mana?"
options:
  - text: "`id -nG`"
    correct: true
    why: "Keduanya mencetak nama semua group."
  - text: "`id -g`"
    why: "Hanya GID utama dalam angka."
  - text: "`cat /etc/group`"
    why: "Menampilkan semua group sistem."
  - text: "`who`"
    why: "Menampilkan sesi login."
ref: "Halaman groups: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman groups, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [groups(1) — Linux manual page](https://man7.org/linux/man-pages/man1/groups.1.html)
- [GNU Coreutils: groups](https://www.gnu.org/software/coreutils/manual/html_node/groups-invocation.html)
- Materi terkait: [modul](../../linux/permissions/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
