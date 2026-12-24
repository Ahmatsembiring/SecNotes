---
description: "108 command Linux dengan sintaks, parameter, contoh, risiko, latihan, dan pembahasan."
---

# Ensiklopedia Command Linux

108 command, dikelompokkan menurut kategori.

## Dasar & file

| Command | Fungsi |
|---|---|
| [`find`](find.md) | Mencari file berdasarkan nama, ukuran, waktu, pemilik, atau permission. |
| [`uname`](uname.md) | Menampilkan informasi kernel dan arsitektur. |

## Jaringan

| Command | Fungsi |
|---|---|
| [`curl`](curl.md) | Mengirim permintaan HTTP(S) dan protokol lain dari command line. |
| [`dig`](dig.md) | Menanyakan DNS secara rinci. |
| [`host`](host.md) | Menampilkan jawaban DNS dalam kalimat ringkas. |
| [`hostname`](hostname.md) | Menampilkan atau mengubah sementara nama host. |
| [`hostnamectl`](hostnamectl.md) | Menampilkan dan mengatur identitas sistem secara permanen. |
| [`ip`](ip.md) | Menampilkan dan mengatur antarmuka, alamat, rute, dan tabel tetangga. |
| [`nslookup`](nslookup.md) | Alat query DNS sederhana yang tersedia di Linux dan Windows. |
| [`ping`](ping.md) | Menguji keterjangkauan dan waktu tempuh ke sebuah host dengan ICMP. |
| [`resolvectl`](resolvectl.md) | Memeriksa dan mengendalikan systemd-resolved. |
| [`ss`](ss.md) | Menampilkan soket: port yang mendengarkan dan koneksi aktif. |
| [`tracepath`](tracepath.md) | Menelusuri jalur dan menemukan MTU tanpa hak khusus. |
| [`traceroute`](traceroute.md) | Menampilkan router yang dilewati paket menuju tujuan. |
| [`wget`](wget.md) | Mengunduh file melalui HTTP(S) dengan dukungan melanjutkan unduhan. |

## Layanan & log

| Command | Fungsi |
|---|---|
| [`crontab`](crontab.md) | Mengelola jadwal tugas berkala milik pengguna. |
| [`journalctl`](journalctl.md) | Membaca log terstruktur dari systemd journal. |
| [`service`](service.md) | Pembungkus lama untuk mengelola layanan yang tetap kompatibel di berbagai sistem init. |
| [`systemctl`](systemctl.md) | Mengendalikan dan memeriksa layanan serta keadaan systemd. |
| [`systemd-analyze`](systemd-analyze.md) | Menganalisis waktu boot, memvalidasi unit dan jadwal, serta menilai keamanan layanan. |

## Manajemen paket

| Command | Fungsi |
|---|---|
| [`apt-cache`](apt-cache.md) | Menanyakan metadata paket dari indeks APT lokal. |
| [`apt`](apt.md) | Mengelola paket pada Debian, Ubuntu, dan Kali: memasang, memperbarui, mencari, dan menghapus. |
| [`dnf`](dnf.md) | Pengelola paket pada Fedora, RHEL, dan turunannya. |
| [`dpkg`](dpkg.md) | Pengelola paket tingkat rendah untuk file .deb. |
| [`flatpak`](flatpak.md) | Mengelola aplikasi desktop dalam sandbox yang tidak bergantung distribusi. |
| [`pacman`](pacman.md) | Pengelola paket Arch Linux. |
| [`rpm`](rpm.md) | Pengelola paket tingkat rendah untuk file .rpm. |
| [`snap`](snap.md) | Mengelola aplikasi berformat Snap yang dikurung dan diperbarui otomatis. |

## Navigasi & file

| Command | Fungsi |
|---|---|
| [`basename`](basename.md) | Mengambil komponen terakhir dari sebuah path, dan bila diminta membuang akhirannya. |
| [`cd`](cd.md) | Memindahkan direktori kerja shell ke lokasi lain. |
| [`cp`](cp.md) | Menyalin file dan direktori. |
| [`dirname`](dirname.md) | Mengambil bagian direktori dari sebuah path. |
| [`file`](file.md) | Menentukan jenis file berdasarkan isinya, bukan ekstensinya. |
| [`ln`](ln.md) | Membuat hard link atau symbolic link ke file. |
| [`ls`](ls.md) | Menampilkan isi direktori beserta metadata file seperti permission, pemilik, ukuran, dan waktu. |
| [`mkdir`](mkdir.md) | Membuat satu atau beberapa direktori baru. |
| [`mv`](mv.md) | Memindahkan atau mengganti nama file dan direktori. |
| [`pwd`](pwd.md) | Menampilkan path absolut direktori kerja saat ini. |
| [`readlink`](readlink.md) | Menampilkan teks target yang disimpan di dalam symbolic link. |
| [`realpath`](realpath.md) | Mengubah path menjadi path absolut kanonis tanpa symbolic link, `.`, atau `..`. |
| [`rm`](rm.md) | Menghapus file atau pohon direktori secara permanen. |
| [`rmdir`](rmdir.md) | Menghapus direktori yang benar-benar kosong. |
| [`stat`](stat.md) | Menampilkan metadata lengkap sebuah file atau filesystem. |
| [`touch`](touch.md) | Memperbarui waktu akses dan modifikasi file, atau membuat file kosong bila belum ada. |
| [`tree`](tree.md) | Menampilkan struktur direktori secara rekursif dalam bentuk pohon. |

## Pengolahan teks

| Command | Fungsi |
|---|---|
| [`awk`](awk.md) | Bahasa pemrosesan data berbasis kolom untuk menyaring, menghitung, dan membuat laporan. |
| [`cat`](cat.md) | Menampilkan atau menggabungkan isi file ke standard output. |
| [`cmp`](cmp.md) | Membandingkan dua file byte demi byte. |
| [`cut`](cut.md) | Mengambil kolom tertentu dari setiap baris berdasarkan pemisah atau posisi. |
| [`diff`](diff.md) | Menampilkan perbedaan antara dua file atau direktori. |
| [`grep`](grep.md) | Menyaring baris yang cocok dengan pola teks atau regular expression. |
| [`head`](head.md) | Menampilkan bagian awal file atau aliran data. |
| [`join`](join.md) | Menggabungkan dua file berdasarkan kolom kunci yang sama. |
| [`jq`](jq.md) | Menyaring dan mengubah data JSON. |
| [`less`](less.md) | Membaca file atau output panjang per halaman, dengan pencarian dan navigasi. |
| [`more`](more.md) | Penampil halaman sederhana yang tersedia hampir di semua sistem. |
| [`paste`](paste.md) | Menggabungkan baris dari beberapa file secara berdampingan. |
| [`sed`](sed.md) | Mengubah teks secara otomatis baris demi baris dengan skrip singkat. |
| [`sort`](sort.md) | Mengurutkan baris teks menurut abjad, angka, ukuran, atau kolom tertentu. |
| [`tail`](tail.md) | Menampilkan bagian akhir file dan mengikuti pertumbuhannya secara langsung. |
| [`tee`](tee.md) | Meneruskan input ke layar sekaligus menyimpannya ke file. |
| [`tr`](tr.md) | Mengganti, menghapus, atau merapatkan karakter dari standard input. |
| [`uniq`](uniq.md) | Menggabungkan atau menghitung baris berurutan yang sama. |
| [`wc`](wc.md) | Menghitung baris, kata, karakter, dan byte. |
| [`xargs`](xargs.md) | Mengubah standard input menjadi argument untuk command lain. |

## Proses & resource

| Command | Fungsi |
|---|---|
| [`bg`](bg.md) | Melanjutkan pekerjaan yang dijeda di latar belakang. |
| [`fg`](fg.md) | Membawa pekerjaan latar belakang ke latar depan. |
| [`free`](free.md) | Menampilkan pemakaian memori fisik dan swap. |
| [`htop`](htop.md) | Pemantau proses interaktif dengan tampilan berwarna, pohon proses, dan pencarian. |
| [`iostat`](iostat.md) | Menampilkan statistik CPU dan I/O setiap perangkat blok. |
| [`jobs`](jobs.md) | Menampilkan pekerjaan yang dikelola shell saat ini. |
| [`kill`](kill.md) | Mengirim sinyal ke proses, paling sering untuk memintanya berhenti. |
| [`nice`](nice.md) | Menjalankan command dengan prioritas CPU yang disesuaikan. |
| [`ps`](ps.md) | Menampilkan potret proses yang sedang berjalan. |
| [`pstree`](pstree.md) | Menampilkan hubungan induk dan anak proses sebagai pohon. |
| [`renice`](renice.md) | Mengubah prioritas proses yang sudah berjalan. |
| [`top`](top.md) | Memantau proses dan pemakaian resource secara langsung. |
| [`uptime`](uptime.md) | Menampilkan lama sistem menyala dan load average. |
| [`vmstat`](vmstat.md) | Menampilkan statistik memori, swap, I/O, dan CPU per interval. |

## Server & keamanan

| Command | Fungsi |
|---|---|
| [`firewall-cmd`](firewall-cmd.md) | Mengendalikan firewalld pada Fedora dan RHEL. |
| [`nft`](nft.md) | Mengelola aturan nftables, firewall bawaan kernel Linux modern. |
| [`scp`](scp.md) | Menyalin file antar-host melalui SSH. |
| [`sftp`](sftp.md) | Memindahkan file secara interaktif melalui SSH. |
| [`sha256sum`](sha256sum.md) | Menghitung dan memeriksa checksum SHA-256. |
| [`ssh-keygen`](ssh-keygen.md) | Membuat, memeriksa, dan mengelola kunci SSH. |
| [`ssh`](ssh.md) | Membuka sesi jarak jauh terenkripsi atau menjalankan command di server lain. |
| [`ufw`](ufw.md) | Antarmuka firewall sederhana untuk Ubuntu dan Debian. |

## Storage

| Command | Fungsi |
|---|---|
| [`blkid`](blkid.md) | Menampilkan jenis filesystem, label, dan UUID perangkat blok. |
| [`findmnt`](findmnt.md) | Mencari dan menampilkan filesystem yang terpasang. |
| [`lsblk`](lsblk.md) | Menampilkan disk, partisi, dan volume sebagai pohon. |
| [`mount`](mount.md) | Memasang filesystem pada sebuah direktori. |
| [`umount`](umount.md) | Melepas filesystem yang terpasang. |

## Storage & disk

| Command | Fungsi |
|---|---|
| [`df`](df.md) | Menampilkan kapasitas, pemakaian, dan sisa ruang setiap filesystem yang ter-mount. |
| [`du`](du.md) | Menghitung ruang disk yang dipakai file dan direktori. |

## User & permission

| Command | Fungsi |
|---|---|
| [`chgrp`](chgrp.md) | Mengubah group pemilik file. |
| [`chmod`](chmod.md) | Mengubah permission file atau direktori. |
| [`chown`](chown.md) | Mengubah pemilik dan group sebuah file. |
| [`getent`](getent.md) | Mengambil entri dari basis data sistem seperti akun, group, dan host. |
| [`getfacl`](getfacl.md) | Menampilkan Access Control List sebuah file atau direktori. |
| [`groups`](groups.md) | Menampilkan nama group yang diikuti pengguna. |
| [`id`](id.md) | Menampilkan UID, GID, dan seluruh keanggotaan group pengguna. |
| [`last`](last.md) | Menampilkan riwayat login, logout, dan reboot. |
| [`setfacl`](setfacl.md) | Menetapkan Access Control List untuk izin per pengguna dan per group. |
| [`sudo`](sudo.md) | Menjalankan command sebagai pengguna lain, biasanya root, sesuai kebijakan yang tercatat. |
| [`umask`](umask.md) | Menentukan permission yang dicabut dari file dan direktori baru. |
| [`w`](w.md) | Menampilkan pengguna yang login beserta apa yang sedang mereka jalankan. |
| [`who`](who.md) | Menampilkan sesi login yang sedang aktif. |
| [`whoami`](whoami.md) | Menampilkan nama pengguna efektif yang sedang dipakai shell. |
