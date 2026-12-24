---
description: "ASLR, DEP, sandbox, dan apa yang sebenarnya diisolasi container."
moduleId: OS25
---

# Isolasi proses dan perlindungan memori

## Isolasi proses

Setiap proses memiliki ruang alamat virtual sendiri. Kernel dan MMU memastikan sebuah proses tidak dapat membaca memori proses lain tanpa izin khusus (`ptrace` di Linux, handle dengan hak tertentu di Windows).

## Perlindungan memori

| Mekanisme | Yang dicegah | Memeriksa |
|---|---|---|
| **DEP / NX** | Data dijalankan sebagai kode | Windows: `Get-CimInstance Win32_OperatingSystem \| Select DataExecutionPrevention_SupportPolicy` |
| **ASLR** | Penyerang menebak alamat memori | Linux: `cat /proc/sys/kernel/randomize_va_space` → `2` |
| **Stack canary** | Penimpaan alamat kembali | Hasil opsi compiler |
| **CFG / CET** | Alur program dibelokkan | `Get-ProcessMitigation -System` |

Mekanisme ini **mempersulit** eksploitasi, tidak memperbaiki bug. Pembaruan tetap diperlukan. ASLR juga hanya efektif bila program dikompilasi *position-independent*.

## Sandbox

Sandbox membatasi program sebelum ia berbuat salah: browser, Flatpak, Windows Sandbox, dan unit systemd dengan `ProtectSystem=`, `SystemCallFilter=`, `PrivateTmp=`. Pertanyaan yang tepat: *bila program ini disusupi sepenuhnya, apa yang masih dapat dijangkaunya?*

## Container bukan VM

| | VM | Container |
|---|---|---|
| Kernel | Sendiri | **Berbagi dengan host** |
| Isolasi | Hypervisor | Namespace, cgroup, capabilities, seccomp, MAC |
| Mulai | Puluhan detik | Kurang dari sedetik |
| Dampak celah kernel | Terbatas pada VM | Berpotensi ke host |

| Namespace | Yang dipisahkan |
|---|---|
| PID | Daftar proses |
| Mount | Pandangan filesystem |
| Network | Antarmuka, rute, port |
| User | Pemetaan UID |

Pengaturan container yang aman: jalankan sebagai pengguna non-root, `--cap-drop=ALL`, filesystem read-only, batas memori, tanpa `--privileged`, dan tanpa memasang `/var/run/docker.sock`. Dua yang terakhir praktis memberi kendali atas host.

> [!NOTE]
> Laboratorium jalur ini memakai satu container `--privileged` agar systemd dapat berjalan. Itu keputusan sadar untuk lingkungan latihan lokal, bukan contoh untuk produksi.

## Referensi

- [Docker Engine security](https://docs.docker.com/engine/security/)
- [namespaces(7)](https://man7.org/linux/man-pages/man7/namespaces.7.html)
- [Exploit protection reference](https://learn.microsoft.com/en-us/defender-endpoint/exploit-protection-reference)
