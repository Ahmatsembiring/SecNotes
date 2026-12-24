---
description: "Tiga lapis protokol dan dua arah pembuktian identitas."
moduleId: M13
---

# Cara kerja SSH

```mermaid
sequenceDiagram
  participant K as Klien
  participant S as Server
  K->>S: TCP port 22, versi dan daftar algoritma
  S-->>K: Kunci publik pertukaran + tanda tangan host key
  Note over K: Cocokkan host key dengan known_hosts
  Note over K,S: Kunci sesi sama-sama dihitung, kanal terenkripsi
  K->>S: Kunci publik pengguna + tanda tangan
  S-->>K: Cocok dengan authorized_keys, diterima
  K->>S: Buka sesi: shell, command, atau SFTP
```

Ada **dua** pembuktian terpisah:

| Siapa membuktikan | Dengan | Disimpan di |
|---|---|---|
| Server kepada Anda | Host key (`/etc/ssh/ssh_host_*`) | `~/.ssh/known_hosts` di klien |
| Anda kepada server | Kunci pribadi | `~/.ssh/authorized_keys` di server |

Kunci privat menandatangani data sesi. Ia tidak pernah dikirim, sehingga server yang jahat pun tidak memperolehnya. Password berbeda: dikirim ke server melalui kanal terenkripsi, sehingga server palsu dapat membacanya.

## Verifikasi host key pertama kali

Peringatan pertama kali terhubung adalah satu-satunya kesempatan mendeteksi server palsu. Bandingkan fingerprint dengan yang diperoleh lewat jalur lain, misalnya konsol VM:

```bash
ssh-keygen -l -f /etc/ssh/ssh_host_ed25519_key.pub
```

## Menyiapkan kunci

```bash
ssh-keygen -t ed25519 -C "siswa@laptop"      # isi passphrase
ssh-copy-id -i ~/.ssh/id_ed25519.pub budi@172.30.0.10
ssh budi@172.30.0.10
```

Permission harus ketat, atau sshd menolak: `~/.ssh` 700, `authorized_keys` 600, dan home tidak boleh dapat ditulis group/other.

Konfigurasi klien mengurangi salah ketik:

```text
Host lab
    HostName 172.30.0.10
    User budi
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes
```

## Memindahkan file

[`scp`](../../command-reference/linux/scp.md) untuk salinan cepat, [`sftp`](../../command-reference/linux/sftp.md) untuk menjelajah dan akses tanpa shell, `rsync -av --dry-run` untuk sinkronisasi besar.

## Referensi

- [RFC 4251: SSH Architecture](https://www.rfc-editor.org/rfc/rfc4251)
- [OpenSSH manual pages](https://www.openssh.org/manual.html)
