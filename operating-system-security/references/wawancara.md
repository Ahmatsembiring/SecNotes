---
description: "Pertanyaan wawancara administrator sistem, SOC analyst, dan security engineer beserta kerangka jawabannya."
---

# Persiapan Wawancara

Jawab dengan suara lebih dulu, baru buka kerangkanya. Pewawancara menilai cara berpikir: gejala, hipotesis, bukti, tindakan, validasi.

> [!IMPORTANT]
> Jangan mengarang pengalaman. Lab dan studi kasus di jalur ini boleh Anda ceritakan sebagai **latihan**, dengan jujur menyebutnya demikian.

## Linux

### Apa beda proses dan thread?

*Tingkat: fundamental*

<details><summary>Kerangka jawaban</summary>

Proses memiliki ruang alamat sendiri; thread berbagi memori di dalam satu proses. Yang dijadwalkan kernel adalah thread.

Pelajari: [Siklus hidup proses dan sinyal](../linux/processes/siklus-hidup-proses.md)

</details>

### Apa beda hard link dan symbolic link?

*Tingkat: fundamental*

<details><summary>Kerangka jawaban</summary>

Hard link adalah nama lain untuk inode yang sama dan tidak melintasi filesystem. Symbolic link menyimpan path dan dapat rusak bila target hilang.

Pelajari: [Inode, tautan, dan jenis filesystem](../linux/filesystem/inode-dan-tautan.md)

</details>

### Server lambat. Apa lima menit pertama Anda?

*Tingkat: intermediate*

<details><summary>Kerangka jawaban</summary>

Tanyakan cakupan dan waktu mulai, lalu `uptime`, `vmstat 1 5`, `free -h`, `df -h`, `journalctl -p err -S -1h`. Dari `wa`, `us`, dan `available` saya tentukan sumber daya mana yang jenuh sebelum mengubah apa pun.

Pelajari: [Membaca CPU, memori, dan disk](../linux/processes/membaca-resource.md)

</details>

### `df` penuh tetapi `du` kecil. Mengapa?

*Tingkat: intermediate*

<details><summary>Kerangka jawaban</summary>

File terhapus yang masih dibuka proses, atau data tertutup mount lain. Buktikan dengan `lsof +L1`.

Pelajari: [Kapasitas disk dan backup](../linux/storage/kapasitas-dan-backup.md)

</details>

### Jelaskan permission `2770`.

*Tingkat: intermediate*

<details><summary>Kerangka jawaban</summary>

SGID ditambah rwx untuk pemilik dan group. File baru mewarisi group direktori, dan orang lain tidak memiliki akses.

Pelajari: [Permission, ACL, dan bit khusus](../linux/permissions/model-permission.md)

</details>

### Bagaimana menulis skrip Bash yang aman?

*Tingkat: advanced*

<details><summary>Kerangka jawaban</summary>

`set -euo pipefail`, kutip semua variabel, validasi input, `mktemp` dan `trap` untuk pembersihan, `flock` bila terjadwal, uji dengan ShellCheck, dan exit status yang bermakna.

Pelajari: [Penanganan kesalahan dan skrip yang aman](../linux/bash-scripting/skrip-aman.md)

</details>

## Linux Server

### Beda 502, 503, dan 504?

*Tingkat: fundamental*

<details><summary>Kerangka jawaban</summary>

502: backend menolak atau menjawab tidak sah. 503: layanan sementara tidak tersedia. 504: backend tidak menjawab tepat waktu.

Pelajari: [Perjalanan sebuah permintaan](../linux-server/web-server/perjalanan-permintaan.md)

</details>

### Bagaimana mengamankan SSH?

*Tingkat: intermediate*

<details><summary>Kerangka jawaban</summary>

Kunci, tanpa login password dan root, batasi pengguna dan sumber, perbarui, pantau log. Perubahan divalidasi `sshd -t` dan diuji dari sesi baru.

Pelajari: [Mengamankan server SSH](../linux-server/ssh/mengamankan-ssh.md)

</details>

### Bagaimana Anda tahu backup berfungsi?

*Tingkat: intermediate*

<details><summary>Kerangka jawaban</summary>

Dengan memulihkannya secara berkala ke lingkungan terpisah dan membandingkan isi, serta mengukur waktunya terhadap RTO.

Pelajari: [Backup dan restore database](../linux-server/database/backup-dan-restore.md)

</details>

### SELinux menolak akses. Apa yang Anda lakukan?

*Tingkat: advanced*

<details><summary>Kerangka jawaban</summary>

Membaca AVC, menentukan apakah aksesnya sah, lalu memperbaiki konteks atau boolean. Tidak mematikannya.

Pelajari: [SELinux, AppArmor, dan pengerasan server](../linux-server/firewall/mac-dan-pengerasan.md)

</details>

## Windows

### Apa itu Registry?

*Tingkat: fundamental*

<details><summary>Kerangka jawaban</summary>

Basis data konfigurasi hierarkis. HKLM untuk komputer, HKCU untuk pengguna. Saya mengekspor kunci sebelum mengubahnya.

Pelajari: [Arsitektur Windows](../windows/fundamentals/arsitektur-windows.md)

</details>

### NTFS Modify dan share Read. Apa hak efektifnya?

*Tingkat: intermediate*

<details><summary>Kerangka jawaban</summary>

Lewat jaringan Read karena yang paling ketat berlaku; secara lokal Modify.

Pelajari: [Identitas, token, dan ACL](../windows/permissions/identitas-dan-acl.md)

</details>

### Mengapa pipeline PowerShell berbeda dari Bash?

*Tingkat: intermediate*

<details><summary>Kerangka jawaban</summary>

Yang mengalir adalah object dengan property bertipe, sehingga tidak perlu memotong teks menurut posisi kolom.

Pelajari: [PowerShell dan pipeline object](../windows/powershell/pipeline-object.md)

</details>

### Event ID apa yang Anda periksa untuk login mencurigakan?

*Tingkat: intermediate*

<details><summary>Kerangka jawaban</summary>

4625 dan 4624 beserta Logon Type, asal, dan Sub Status; lalu 4672 dan 4688 dengan Logon ID yang sama.

Pelajari: [Membaca Windows Event Log](../windows/event-logs/membaca-event-log.md)

</details>

### Apakah UAC batas keamanan?

*Tingkat: advanced*

<details><summary>Kerangka jawaban</summary>

Microsoft tidak menggolongkannya sebagai batas penuh. Ia mengurangi pemakaian hak administrator tanpa sengaja; akun harian tetap harus Standard.

Pelajari: [UAC, Defender, Firewall, BitLocker, dan auditing](../windows/permissions/perlindungan-windows.md)

</details>

## Windows Server dan identitas

### Jelaskan Kerberos dalam satu menit.

*Tingkat: intermediate*

<details><summary>Kerangka jawaban</summary>

Klien membuktikan identitas ke DC dan menerima TGT, menukarnya dengan tiket layanan, lalu menunjukkan tiket itu ke server. Password tidak dikirim, dan server tidak perlu bertanya ke DC.

Pelajari: [Kerberos, NTLM, dan pengamanan identitas](../windows-server/active-directory/autentikasi-dan-keamanan-ad.md)

</details>

### OU atau group untuk memberi akses folder?

*Tingkat: intermediate*

<details><summary>Kerangka jawaban</summary>

Group. OU untuk GPO dan delegasi. Saya memakai pola AGDLP.

Pelajari: [Struktur Active Directory](../windows-server/active-directory/struktur-ad.md)

</details>

### Bagaimana melindungi akun administrator domain?

*Tingkat: advanced*

<details><summary>Kerangka jawaban</summary>

Akun terpisah per tingkat, komputer admin khusus, jumlah anggota minimum, MFA, Protected Users, gMSA untuk layanan, Windows LAPS untuk akun lokal, dan audit perubahan group.

Pelajari: [Kerberos, NTLM, dan pengamanan identitas](../windows-server/active-directory/autentikasi-dan-keamanan-ad.md)

</details>

## Keamanan dan cara kerja

### Container atau VM untuk beban kerja tidak tepercaya?

*Tingkat: intermediate*

<details><summary>Kerangka jawaban</summary>

VM memberi isolasi lebih kuat karena kernelnya terpisah. Bila harus container: non-root, tanpa privileged, capability minimum, seccomp.

Pelajari: [Isolasi proses dan perlindungan memori](../security/isolasi-dan-memori.md)

</details>

### Bagaimana memprioritaskan ratusan kerentanan?

*Tingkat: advanced*

<details><summary>Kerangka jawaban</summary>

Gabungkan eksploitasi nyata (KEV), keterjangkauan, nilai aset, dan CVSS. Tetapkan pemilik, tenggat, dan verifikasi.

Pelajari: [Pengerasan, patch, integritas, dan respons insiden](../security/pengerasan-dan-operasi.md)

</details>

### Host diduga disusupi. Langkah pertama?

*Tingkat: advanced*

<details><summary>Kerangka jawaban</summary>

Ikuti prosedur: catat, isolasi jaringan tanpa mematikan, kumpulkan data yang mudah hilang, tentukan cakupan, dan eskalasi.

Pelajari: [Pengerasan, patch, integritas, dan respons insiden](../security/pengerasan-dan-operasi.md)

</details>

### Ceritakan kesalahan yang pernah Anda buat.

*Tingkat: intermediate*

<details><summary>Kerangka jawaban</summary>

Gunakan pengalaman **nyata**, termasuk dari lab: situasi, tindakan, hasil, dan apa yang Anda ubah sesudahnya. Bila belum punya pengalaman kerja, katakan demikian dan ceritakan kasus lab. Jangan mengarang.

Pelajari: [Metode troubleshooting](../linux-server/troubleshooting/metode-troubleshooting.md)

</details>

## Pertanyaan yang layak Anda ajukan

- Bagaimana perubahan ke produksi ditinjau dan dibatalkan?
- Kapan terakhir kali pemulihan backup diuji?
- Bagaimana insiden terakhir dibahas, dan apa yang berubah sesudahnya?
- Seperti apa tiga bulan pertama untuk posisi ini?

Jawabannya menunjukkan kematangan tim, sekaligus menunjukkan bahwa Anda memikirkan operasional.
