---
command: "flatpak"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Manajemen paket"
description: "Mengelola aplikasi desktop dalam sandbox yang tidak bergantung distribusi."
synopsis: "flatpak {remote-add|install|run|list|update|uninstall|info|override} [OPSI] [APLIKASI]"
params: ["remote-add NAMA URL", "install REMOTE APP", "info --show-permissions APP", "override --nofilesystem=home APP", "update", "uninstall --unused", "--user"]
privilege: "Pengguna biasa dengan `--user`; pemasangan sistem memakai otorisasi administrator"
verified: tested
equivalents:
  cmd: "winget"
  powershell: "Get-AppxPackage"
spec:
  - { label: "Flatpak Documentation", url: "https://docs.flatpak.org/en/latest/" }
---

# flatpak — Mengelola aplikasi desktop dalam sandbox yang tidak bergantung distribusi

Mengelola aplikasi desktop dalam sandbox yang tidak bergantung distribusi.

| Identitas | Keterangan |
|---|---|
| Nama command | `flatpak` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Manajemen paket |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memasang aplikasi grafis versi terbaru tanpa bergantung pada paket distribusi.

## Cara kerja internal

Aplikasi memakai *runtime* bersama (misalnya GNOME atau KDE) yang disimpan dalam repository OSTree sehingga file yang sama tidak digandakan. Saat dijalankan, `bubblewrap` membuat namespace terpisah; akses file dan perangkat ditentukan izin aplikasi atau *portal*.

## Sintaks

```text
flatpak {remote-add|install|run|list|update|uninstall|info|override} [OPSI] [APLIKASI]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `remote-add NAMA URL` | Tambah repository, mis. Flathub. |
| `install REMOTE APP` | Pasang. |
| `info --show-permissions APP` | Lihat izin. |
| `override --nofilesystem=home APP` | Persempit izin. |
| `update` | Perbarui semua. |
| `uninstall --unused` | Buang runtime tak terpakai. |
| `--user` | Hanya untuk pengguna ini, tanpa root. |

**Argument:** ID aplikasi, mis. `org.gnome.TextEditor`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container Fedora pada 2026-12-24.

### Penggunaan dasar

```console
$ flatpak --version; flatpak remotes; flatpak list | wc -l
Flatpak 1.18.6

0
```

Pada pemasangan baru mungkin belum ada aplikasi maupun remote.

## Membaca output

Tabel `Name`, `Application ID`, `Version`, `Branch`, `Installation`. Kosong berarti belum ada yang terpasang.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; bukan nol bila gagal.
- **Hak akses:** Pengguna biasa dengan `--user`; pemasangan sistem memakai otorisasi administrator.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menganggap semua Flatpak terkurung ketat | Banyak yang meminta `filesystem=home`. Periksa izinnya. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Aplikasi tidak melihat file | Sandbox membatasi; buka lewat dialog file (portal) atau sesuaikan `override`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Runtime ganda memakai ruang disk.
- **Relevansi keamanan:** Tinjau izin sebelum memasang. `filesystem=host` dan akses `session-bus` penuh hampir meniadakan sandbox.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `winget` |
| Windows (PowerShell) | `Get-AppxPackage` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Batasi sebuah aplikasi agar tidak dapat membaca home Anda.

<details><summary>Buka pembahasan latihan</summary>

`flatpak override --user --nofilesystem=home ID.APLIKASI`, lalu verifikasi dengan `flatpak override --user --show ID.APLIKASI`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-flatpak
type: single
level: fundamental
question: "Perbedaan utama Flatpak dan `apt`?"
options:
  - text: "Flatpak mengganti kernel"
    why: "Tidak menyentuh kernel."
  - text: "Flatpak membawa runtime sendiri dan mengurung aplikasi"
    correct: true
    why: "Karena itu satu paket berjalan di berbagai distribusi."
  - text: "Flatpak hanya untuk server"
    why: "Fokusnya aplikasi desktop."
  - text: "`apt` tidak memeriksa tanda tangan"
    why: "APT memeriksa tanda tangan repository."
ref: "Halaman flatpak: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman flatpak, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Flatpak Documentation](https://docs.flatpak.org/en/latest/)
- Materi terkait: [modul](../../linux/package-management/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
