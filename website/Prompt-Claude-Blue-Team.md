# Instruksi Claude Code untuk membangun akademi Blue Team

Kerjakan instruksi ini sebagai pengembang website, instruktur operasi keamanan, analis SOC, dan penulis dokumentasi teknis. Tulis dalam bahasa Indonesia yang alami. Buka istilah teknis Inggris saat pertama dipakai, lalu gunakan konsisten. Pembacaku mahasiswa Informatika yang sudah mengenal web, API dan Android, tetapi baru memulai operasi pertahanan. Jangan mengasumsikan ia sudah memahami jaringan, log atau SIEM.

## 1. Hasil yang harus kamu bangun

Tambahkan jalur **Blue Team** ke website dokumentasi yang ada. Buat materi asli dari riset, halaman pembelajaran, panduan alat, laboratorium, dataset sintetis yang benar-benar dapat dibuka, solusi, rubrik, simulasi pekerjaan, dan templat portofolio. Simpan materi sebagai Markdown yang bisa diedit di VS Code. Laksanakan pekerjaan di repositori sampai implementasi dan pemeriksaan selesai. Jangan berhenti pada rancangan, daftar isi, atau satu artikel contoh.

Pada akhir jalur, peserta harus bisa menerima tiket, memeriksa mutu data, merekonstruksi kejadian lintas sumber, membandingkan hipotesis, menentukan prioritas, menjelaskan ketidakpastian, merancang deteksi, menyusun rekomendasi pemulihan dan mempertanggungjawabkannya kepada tim teknis serta manajemen. Perlakukan level ahli sebagai target kompetensi yang dibuktikan melalui proyek dan ulasan manusia. Jangan menjanjikan keahlian atau sertifikasi hanya dari jumlah artikel yang dibaca.

## 2. Pahami proyek sebelum mengubahnya

1. Baca instruksi proyek, README, struktur konten, pola routing, indeks pencarian, pembaca Markdown, penyimpanan progres, komponen interaktif, serta perintah build dan test yang tersedia. Catat perubahan pengguna yang sudah ada. Jangan menimpanya.
2. Cari jalur Web Security, Android Security, API Security dan HTTP Reference. Tautkan hanya halaman yang memang tersedia. Jangan membangun ulang website atau menunggu jalur lain selesai.
3. Gunakan desain, framework, package manager dan konvensi yang sudah dipakai. Jika baru ada catatan Markdown, buat pembaca dokumentasi statis minimal yang berfungsi secara lokal. Pertahankan file sumber lama.
4. Gunakan satu direktori konten Blue Team, misalnya `blue-team/`. Sediakan beranda, roadmap, modul, panduan alat, laboratorium, studi kasus, kamus, templat dan proyek akhir. Pisahkan solusi, file kerja, instruksi proyek dan laporan QA dari indeks artikel. Jangan menerbitkan prompt ini sebagai artikel.
5. Gunakan ID stabil untuk modul dan lab. Ikuti skema metadata yang sudah ada. Catat prasyarat, level, estimasi waktu baca dan praktik secara terpisah, alat, sistem operasi, versi, sumber, tanggal verifikasi, bukti yang dikumpulkan dan kriteria lulus.
6. Website dan latihan inti harus bisa dipakai secara lokal. Jangan mengirim data ke pihak ketiga, melakukan deployment, memasang agen pada perangkat pengguna, mengubah kebijakan keamanan, atau menjalankan tindakan penanganan insiden pada sistem nyata.

## 3. Riset dan mutu sumber

Buka dokumentasi resmi sebelum menulis langkah penggunaan alat. Cari versi yang berlaku dan catat versi yang benar-benar dijadikan acuan. Gunakan titik awal berikut lalu temukan halaman spesifik yang mendukung setiap pembahasan.

| Sumber awal | Gunakan untuk |
|---|---|
| [NIST CSF](https://www.nist.gov/cyberframework) | Memetakan tata kelola, identifikasi, perlindungan, deteksi, respons, dan pemulihan |
| [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final) | Menghubungkan penanganan insiden dengan manajemen risiko |
| [NICE Framework](https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center) | Menentukan tugas, pengetahuan dan keterampilan yang dapat dinilai |
| [Microsoft Sysmon](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon) dan Microsoft Learn | Telemetri Windows, audit, identitas, Defender dan Kusto |
| [Wireshark User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/) dan [Zeek](https://docs.zeek.org/en/current/) | Membaca rekaman jaringan latihan dan log hasil pemrosesan |
| [Wazuh](https://documentation.wazuh.com/current/quickstart.html) | Arsitektur, prasyarat, versi dan panduan SIEM |
| [Sigma](https://sigmahq.io/docs/) | Format aturan, pemetaan field, pengujian dan pemeliharaan deteksi |
| [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/) | Logging aplikasi, perlindungan data, otorisasi dan penanganan kesalahan |

Lengkapi dengan dokumentasi resmi Linux, Android Developers, penyedia cloud, vendor alat terkait, serta laporan pascainsiden publik dari organisasi yang mengalaminya. Gunakan MITRE ATT&CK sebatas pemetaan perilaku teramati, kebutuhan telemetri dan cakupan pertahanan. Jangan menyalin prosedur serangan.

Untuk setiap artikel, tautkan sumber langsung di dekat klaim penting dan tambahkan daftar bacaan singkat beranotasi. Catat penerbit, judul, versi atau tanggal, URL dan tanggal akses aktual. Bedakan standar, perilaku produk, rekomendasi penulis dan asumsi latihan. Jangan menyebut pernah bekerja di SOC atau mengalami insiden yang tidak bisa dibuktikan. Gunakan tiga label yang jelas untuk kasus publik bersumber, simulasi sintetis dan hasil praktik yang benar-benar dijalankan.

Jika sumber, sistem operasi atau alat tidak tersedia, teruskan bagian independen. Tandai klaim yang belum diperiksa dan jelaskan batasannya. Jangan mengarang rujukan, layar aplikasi, keluaran terminal, lisensi gratis atau hasil pengujian.

## 4. Kurikulum berjenjang

Bangun 6 tingkat dan 24 modul inti di bawah. Setiap baris adalah satu unit kompetensi dengan minimal satu praktik lengkap. Pecah modul yang padat menjadi beberapa artikel. Sediakan tes penempatan singkat, rekomendasi materi pengantar bagi yang belum siap dan jalur percepatan berbasis bukti.

| ID | Fokus dan pertanyaan utama | Hasil praktik yang dapat diperiksa |
|---|---|---|
| **A1** | Peran Blue Team, SOC, CSIRT, pemilik layanan, aset, CIA, risiko dan dampak bisnis. Siapa yang mengambil keputusan? | Peta aset, pemilik, ketergantungan dan prioritas layanan kampus fiktif |
| **A2** | Alur DNS, IP, port, TCP, TLS dan HTTP. Data apa yang terlihat di tiap lapisan? | Diagram perjalanan permintaan serta tabel fakta yang terlihat dan yang tidak tersedia |
| **A3** | Windows dan Linux, pengguna, grup, proses, layanan, izin, berkas dan waktu | Inventaris dua host latihan dan catatan perbedaan konfigurasi |
| **A4** | Event, log, alert, incident, baseline, zona waktu, duplikasi dan field kosong | Lembar triase pertama dari dataset BT-001 di bagian 8 |
| **B1** | Windows Event Viewer, kanal log, penyedia event, PowerShell dan Sysmon | Timeline proses fiktif beserta sumber, ID bukti dan keterbatasan audit |
| **B2** | Linux journal, syslog, log layanan dan rotasi | Rekonstruksi gangguan layanan dari ekspor log dengan satu periode data hilang |
| **B3** | Wireshark, Zeek, DNS dan metadata TLS | Hubungkan metadata koneksi dengan log aplikasi pada rekaman latihan offline |
| **B4** | Observabilitas web, API dan Android, request ID, error, data sensitif dan privasi | Korelasi satu transaksi lintas client, gateway dan backend serta versi log yang sudah disamarkan |
| **C1** | Pengumpulan log, parser, normalisasi, waktu ingest, retensi dan mutu data | Kamus data, parser sederhana, metrik kelengkapan dan daftar baris yang ditolak |
| **C2** | SIEM, pencarian, agregasi, baseline dan dashboard | Dashboard lokal berisi volume, keterlambatan, distribusi status dan sumber yang berhenti mengirim |
| **C3** | Antrean tiket, severity, priority, confidence, SLA, eskalasi dan pergantian shift | Urutkan lima tiket berdasarkan bukti dan dampak, lalu tulis catatan serah terima |
| **C4** | Keamanan email, identitas, MFA, direktori, hak akses dan perubahan administratif | Telaah header email sintetis serta audit akun fiktif, lalu buat rekomendasi untuk pemilik akun |
| **D1** | Detection engineering, hipotesis, sumber data, aturan, uji regresi dan perubahan versi | Satu spesifikasi deteksi, contoh positif dan negatif, hasil evaluasi serta rencana pengembalian versi |
| **D2** | Kualitas deteksi, false positive, false negative, precision, recall dan F1 | Hitung confusion matrix dari label latihan, jelaskan kompromi dan dampak bagi analis |
| **D3** | Threat hunting defensif pada log historis sintetis dan intelijen ancaman | Catatan hipotesis, bukti pendukung dan penyangkal, masa berlaku indikator dan keputusan dengan tingkat keyakinan |
| **D4** | EDR, NDR, IDS, integritas berkas dan triase artefak | Bandingkan dua laporan sensor dan catatan perubahan yang disetujui tanpa menjalankan file mencurigakan |
| **E1** | Incident response, klasifikasi, cakupan, komunikasi dan otoritas | Simulasi rapat insiden dengan keputusan bertahap, pemilik tindakan dan pembaruan untuk manajemen |
| **E2** | Forensik digital dasar, integritas, asal bukti, rantai penguasaan dan timeline | Manifest bukti sintetis, checksum salinan latihan, formulir penyerahan dan catatan keterbatasan |
| **E3** | Pemulihan, backup, RTO, RPO, validasi layanan dan pemantauan setelah pemulihan | Pulihkan salinan data dummy ke folder baru, bandingkan isi dan catat hasil terhadap target latihan |
| **E4** | Hardening, inventaris perangkat lunak, patch, pengecualian risiko dan perubahan | Prioritaskan perbaikan berdasarkan inventaris dan advisori yang sudah disediakan, sertakan pemilik, tenggat dan rollback |
| **F1** | Cloud, IAM, audit trail, tanggung jawab bersama dan biaya observabilitas | Tinjau ekspor peristiwa cloud fiktif dan susun usulan hak minimum beserta dampak operasional |
| **F2** | Container, Kubernetes, CI/CD, dependensi, SBOM dan pengelolaan rahasia | Peta sumber log dan penilaian kontrol atas contoh manifest dan catatan deployment yang sudah disanitasi |
| **F3** | Otomasi SOC dengan Python, pengayaan lokal, pembuatan tiket dan persetujuan manusia | Pipeline offline yang membaca JSONL, memvalidasi skema, menghapus duplikasi dan membuat draf tiket tanpa mengirimnya |
| **F4** | Arsitektur SOC, tata kelola, privasi, biaya, KPI, pengelolaan kapasitas dan perbaikan berkelanjutan | Rancangan SOC untuk kampus, estimasi kapasitas dari asumsi terbuka dan presentasi keputusan kepada manajemen |

Sesudah inti, buat empat jalur pendalaman dengan proyek tersendiri untuk analis SOC, detection engineer, incident responder/DFIR, dan cloud security analyst. Tunjukkan modul prasyarat, hasil kerja yang membedakan tiap peran dan kriteria penilaian senior. Hubungkan konsep jaringan, web, API dan Android ke halaman lama yang sesuai agar materi tidak berulang.

## 5. Format artikel dan pengalaman belajar

Buka artikel dengan persoalan kerja yang konkret, misalnya “Pukul 09.00, dashboard sepi. Apakah layanan sehat atau log berhenti masuk?” Beri pembaca kesempatan menjawab sebelum membuka pembahasan.

- Tulis tujuan yang dapat diuji, perkiraan durasi dan prasyarat dengan tautan pengulangan.
- Jelaskan analogi, definisi dan batas analogi. Lanjutkan dengan mekanisme internal dari sumber data sampai keputusan.
- Tunjukkan satu contoh yang dikerjakan lengkap. Jelaskan setiap field penting, satuan, zona waktu dan alasan di balik keputusan. Bedakan fakta, dugaan dan hal yang belum diketahui.
- Sertakan diagram jika alur, urutan waktu atau tanggung jawab lebih jelas secara visual. Sediakan deskripsi teks yang setara.
- Berikan tugas terpandu lalu variasi mandiri dengan data berbeda. Jangan menampilkan jawaban sebelum peserta mencoba.
- Tampilkan kesalahan pemula yang masuk akal, penjelasan mengapa keliru, cara memperbaiki dan kondisi yang memerlukan eskalasi.
- Akhiri dengan pertanyaan wawancara, tugas menjelaskan kembali dalam 90 detik, kunci beralasan, ringkasan keputusan dan langkah belajar selanjutnya.

Gunakan organisasi fiktif “Kampus Arunika” secara konsisten. Layanannya meliputi portal mahasiswa, API akademik, aplikasi Android, email, direktori pengguna dan penyimpanan cloud. Buat daftar aset serta kalender perubahan sehingga peserta dapat membedakan perubahan terjadwal dari insiden. Hindari semua data pribadi nyata.

## 6. Buku panduan alat yang bisa diikuti pemula

Sediakan mode **ringan** untuk Windows 11 dengan RAM 16 GB dan WSL2 opsional. Prioritaskan berkas lokal, browser, PowerShell, Python dengan pustaka standar, SQLite dan aplikasi desktop satu per satu. Jangan mensyaratkan akun cloud, layanan berbayar, mesin virtual ganda atau server SIEM untuk lulus jalur inti. Bedakan lingkungan Windows, Linux penuh dan WSL2. Periksa dukungan setiap fitur sesuai versi.

Sediakan mode **pendalaman** untuk instalasi yang lebih berat di lab terisolasi. Cantumkan kebutuhan sumber daya dari dokumentasi vendor dan estimasi ruang data secara terpisah. Jika perangkat kurang memadai, berikan ekspor data setara, uraikan fungsi yang bisa dipraktikkan dan fungsi yang tetap memerlukan produk asli. Jangan mengklaim analisis CSV membuktikan seseorang mengoperasikan SIEM.

Buat panduan penggunaan terpisah untuk alat berikut. Untuk setiap baris, tuntaskan satu alur dari membuka masukan sampai menyimpan hasil.

| Alat atau kelompok alat | Praktik minimum |
|---|---|
| Windows Event Viewer dan Get-WinEvent | Buka berkas latihan yang didukung, pilih waktu dan sumber, baca detail, ekspor tabel dan bandingkan hasil GUI dengan terminal |
| Sysmon dan Process Explorer | Jelaskan asal telemetri, relasi proses dan perbedaan riwayat dengan tampilan saat ini. Sediakan data contoh tanpa mewajibkan pemasangan agen |
| journalctl, grep dan jq | Pilih periode, cari catatan layanan, baca JSON dan hitung kejadian unik. Sediakan varian log teks biasa |
| Wireshark dan Zeek | Buka rekaman dummy offline milik lab, terapkan display filter untuk memahami protokol, jelaskan kolom dan bandingkan dengan log koneksi yang disediakan |
| SQLite dan Python | Impor CSV, validasi tipe, gabungkan dua tabel, laporkan data kosong dan ekspor hasil yang bisa direproduksi |
| Wazuh | Jelaskan alur agent, pemrosesan, pengindeksan dan dashboard sesuai versi. Dokumentasikan cara membaca alert latihan dan membandingkan dengan sumber aslinya |
| Sigma dan satu backend yang benar-benar didukung | Dokumentasikan log source, field mapping, validasi sintaks dan verifikasi perilaku aturan pada fixture berlabel. Pisahkan keberhasilan konversi dari keberhasilan deteksi |
| Microsoft Sentinel dengan Kusto serta Splunk dengan SPL | Sebagai pendalaman, perlihatkan satu pertanyaan analitis yang sama pada data dummy, beserta perbedaan skema. Nyatakan kebutuhan akun dan biaya. Berikan padanan SQLite untuk jalur lokal |
| Perangkat analisis forensik seperti Autopsy | Gunakan hanya citra latihan inert yang sah. Sediakan alternatif berupa manifest dan salinan folder dummy untuk mempelajari kronologi serta integritas |
| Git, Markdown dan templat tiket | Simpan revisi aturan, tinjau perubahan dan buat dokumentasi serah terima lokal tanpa menerbitkan data |

Setiap panduan alat harus memuat hal berikut.

1. Masalah yang diselesaikan, kapan alat cocok, keterbatasan, dan contoh keputusan yang tetap memerlukan manusia.
2. OS, versi, lisensi, sumber unduhan resmi, persyaratan perangkat, hak minimum, ruang penyimpanan, serta cara mengecek versi.
3. Langkah pemasangan pada lab pribadi bila dibutuhkan, opsi tanpa instalasi, cara memastikan alat siap, dan cara membersihkan salinan lab tanpa menyentuh data asli.
4. Tur antarmuka dari layar pertama. Cantumkan nama menu dan tombol yang diverifikasi untuk versi tersebut. Untuk CLI, jelaskan shell, direktori kerja, arti tiap opsi, masukan dan keluaran. Gunakan perintah lengkap yang bisa disalin.
5. Contoh kerja terperinci. Setiap langkah menyebutkan tindakan, tujuan, hasil yang semestinya muncul, cara menafsirkan hasil serta langkah jika tampilannya berbeda atau kosong.
6. Contoh output beranotasi, minimal tiga masalah umum beserta solusi dan cara mengekspor bukti. Tandai contoh buatan dengan jelas. Tangkapan layar harus berasal dari lab sendiri, sudah disamarkan dan memiliki teks alternatif. Jika alat tidak dapat dibuka, gunakan diagram berlabel ilustrasi.
7. Satu latihan mandiri, contoh hasil kerja yang baik dan daftar pemeriksaan. Cantumkan bagian yang benar-benar telah dijalankan dan yang baru diverifikasi dari dokumentasi.

## 7. Standar paket laboratorium

Buat minimal satu paket fungsional per modul dengan struktur yang konsisten. Sesuaikan nama dengan arsitektur proyek.

- `brief.md` memuat peran, pertanyaan bisnis, batas kewenangan, waktu dan daftar file.
- `data/` memuat data sintetis yang dapat diunduh dari website. Sertakan kamus field, format waktu, satuan, sumber dan catatan privasi.
- `worksheet.md` memuat lembar pengamatan, ID bukti, waktu, asumsi, hipotesis alternatif, tingkat keyakinan dan keputusan.
- `walkthrough.md` memuat demonstrasi langkah demi langkah menggunakan contoh yang berbeda dari soal mandiri.
- `hints.md` memberi tiga tingkat petunjuk yang dapat dibuka satu per satu.
- `solution.md` memuat jawaban, cara menghitung, referensi baris atau ID, alasan dan kemungkinan jawaban lain yang sah.
- `rubric.md` memuat penilaian, kesalahan kritis, materi pengulangan dan varian untuk mencoba kembali.
- `checks/` memuat pemeriksaan otomatis untuk bagian objektif, misalnya jumlah record, rentang waktu, ID unik, hasil agregasi dan validitas JSON. Nilai argumentasi dengan rubrik manusia.

Gunakan data offline buatan sendiri atau sumber yang hak distribusinya jelas. Jangan sekadar mengganti ekstensi teks menjadi EVTX, PCAP atau citra disk. Jika format biner autentik tidak dapat disediakan, tampilkan jalur CSV atau JSON yang berfungsi dan tandai latihan alat asli yang belum teruji. Jangan membuat aktivitas serangan, pemindaian target, percobaan kredensial, pengelakan pemantauan, atau eksekusi malware. Untuk simulasi insiden gunakan ekspor inert dan keputusan di atas kertas. Jangan memproses rahasia atau lalu lintas pengguna nyata.

## 8. Lab pertama yang wajib langsung berfungsi — BT-001

Bangun pengalaman belajar pertama sebelum memperbanyak halaman. Peserta membuka tiket “Mahasiswa melaporkan portal tidak dapat dibuka pada 09.00 WIB. Apakah semua layanan terdampak?” Sediakan tombol unduh CSV, tabel berfilter, tampilan UTC/WIB, lembar jawaban dan pembahasan tersembunyi. Tidak perlu instalasi.

Simpan persis data fiktif berikut sebagai `events.csv`. Setiap baris mewakili satu pengiriman log. Duplikat pengiriman memakai event_id sama. Nilai status kosong berarti tidak tercatat. Semua waktu sumber dalam UTC.

```csv
event_id,timestamp_utc,service,status,request_id,duration_ms
E01,2026-05-12T01:59:50Z,portal,200,R01,110
E02,2026-05-12T02:00:03Z,portal,503,R02,890
E03,2026-05-12T02:00:05Z,api,200,R03,95
E02,2026-05-12T02:00:03Z,portal,503,R02,890
E04,2026-05-12T02:00:31Z,portal,503,R04,910
E05,2026-05-12T02:01:10Z,api,,R05,105
E06,2026-05-12T02:02:00Z,portal,200,R06,140
E07,2026-05-12T02:02:14Z,api,200,R07,100
```

Tugas peserta mencakup menghitung baris dan kejadian unik, mengonversi waktu, mengurutkan bukti, menemukan data yang belum lengkap, menghitung proporsi 503 pada sampel portal, menyebutkan fakta yang belum diketahui dan membuat catatan eskalasi maksimal 100 kata. Minta peserta membedakan gangguan layanan dari dugaan insiden keamanan.

Tampilkan satu cara dengan tabel di website dan satu dengan Python atau PowerShell yang membaca salinan CSV lokal. Jelaskan mengapa deduplikasi harus dilakukan sebelum menghitung proporsi. Sediakan versi soal kedua dengan isi berbeda agar nilai tidak bergantung pada hafalan.

**Kunci internal untuk memvalidasi implementasi.** Ada 8 baris data dan 7 kejadian unik. E02 terkirim dua kali. E05 memiliki status yang tidak diketahui. Dua dari empat kejadian portal yang unik berstatus 503, yaitu E02 pukul 09.00.03 dan E04 pukul 09.00.31 WIB. Pada 09.02.00 WIB, E06 memperlihatkan satu respons 200 dari portal. Persentase 50% hanya berlaku untuk sampel portal ini. Satu respons berhasil belum membuktikan pemulihan menyeluruh. Data ini belum cukup untuk memastikan penyebab, durasi pasti gangguan, serangan, atau kondisi seluruh API. Minta metrik kesehatan, data permintaan lebih lengkap dan catatan perubahan dari pemilik layanan. Jangan jadikan nilai kunci ini sebagai angka statis pada dashboard. Hitung dari berkas yang diunduh peserta.

## 9. Pengalaman kerja, dokumentasi dan portofolio

Susun sedikitnya tiga ulasan insiden publik dari sumber primer yang bisa dibaca. Uraikan konteks, garis waktu, keputusan, dampak, pemulihan, perbaikan dan informasi yang tidak diungkap. Pisahkan fakta yang dilaporkan organisasi dari analisis instruktur. Jika sumber primer tidak ditemukan, jangan mengubah skenario buatan menjadi kasus nyata.

Sediakan empat proyek besar. Gunakan dataset baru yang belum muncul dalam demonstrasi.

1. **Shift pertama SOC** — Lima tiket, satu laporan pengguna dan kalender perubahan. Peserta memprioritaskan antrean, menyusun bukti dan menyerahkan kasus yang belum selesai.
2. **Deteksi yang terlalu sering berbunyi** — Peserta membaca aturan pada log berlabel, mengevaluasi kekeliruan, memperbaiki aturan lokal dan menguji pada data terpisah. Laporkan dampak terhadap waktu analis.
3. **Gangguan lintas web, API dan Android** — Berikan log dengan perbedaan zona waktu, duplikasi dan satu sumber yang terlambat. Peserta membangun timeline, mengajukan dua hipotesis dan menyusun rekomendasi pemulihan yang memerlukan persetujuan pemilik layanan.
4. **Pimpin operasi pertahanan kampus** — Peserta merancang prioritas kontrol dengan keterbatasan anggaran, merencanakan retensi dan privasi, memimpin simulasi insiden, lalu mempertahankan keputusan di hadapan penilai.

Buat dokumen Markdown yang dapat diunduh dalam versi kosong dan satu versi terisi dengan data fiktif. Sertakan tiket triase, kronologi CSV, daftar bukti, catatan pergantian shift, formulir eskalasi, laporan insiden teknis, ringkasan eksekutif satu halaman, spesifikasi aturan deteksi, playbook respons, rencana pemulihan, tinjauan pascainsiden dan README portofolio. Contoh terisi harus merujuk ID bukti yang benar-benar ada. Tambahkan panduan menyamarkan identitas sebelum membagikan portofolio.

Untuk setiap proyek, gunakan rubrik 100 poin dengan rincian 25 akurasi bukti, 20 analisis dan alternatif, 20 keputusan serta batas kewenangan, 15 reproduksibilitas, 10 komunikasi dan 10 privasi. Ambang latihan awal 80. Bukti fiktif yang disajikan sebagai fakta, data pribadi yang terekspos atau tindakan di luar kewenangan wajib diperbaiki sebelum lulus. Bedakan “dibaca”, “praktik selesai”, “lulus otomatis” dan “menunggu ulasan”. Sediakan tiga pertanyaan lisan dari sudut pandang atasan untuk setiap proyek.

## 10. Integrasi website

- Beri tiga pintu masuk pada halaman Blue Team, yaitu “Mulai dari nol”, “Lanjutkan praktik” dan “Cari panduan alat”. Tampilkan estimasi waktu yang jujur serta prasyarat sebelum peserta memilih.
- Tampilkan peta enam tingkat, filter level, OS, waktu, alat, mode ringan, kebutuhan instalasi dan status pengerjaan. Sediakan tampilan daftar untuk layar kecil.
- Buat halaman lab dengan tab Brief, Data, Langkah, Lembar Kerja dan Pembahasan. Pertahankan jawaban saat berpindah tab. Sediakan tombol simpan, unduh, ekspor hasil ke Markdown, dan reset dengan konfirmasi.
- Gunakan penyimpanan lokal yang sudah tersedia. Jaga progres jalur lama, dukung ekspor dan impor tervalidasi. Ingatkan peserta agar tidak menempel data produksi. Jangan mengirim log atau jawaban ke layanan luar.
- Buat penampil log lokal dengan filter waktu, pencarian, pengurutan, zona waktu dan tampilan detail tiap baris. Tampilkan isi log sebagai teks aman. Jangan mengeksekusi teks log, kode atau perintah dari konten. Sediakan alternatif tabel untuk setiap grafik.
- Buat indeks panduan alat, kumpulan templat, glosarium, kuis beralasan dan daftar kompetensi portofolio. Gunakan pencarian website yang sudah ada. Sembunyikan solusi dari cuplikan pencarian, rekomendasi dan status awal halaman latihan.
- Pastikan tombol dapat dipakai dengan keyboard, fokus tampak, label terbaca pembaca layar, tabel lebar tidak merusak tampilan ponsel dan status tetap jelas tanpa mengandalkan warna. Tidak perlu terminal, pemindai jaringan atau koneksi ke sistem eksternal.

## 11. Cara bekerja dan kriteria selesai

Mulai dengan inventaris proyek dan matriks capaian. Selanjutnya buat satu alur lengkap A4 dan BT-001, dari halaman masuk sampai ekspor laporan dan pemeriksaan jawaban. Perbaiki hambatan pada alur tersebut. Setelah itu lengkapi A1–A3, lalu lanjutkan B sampai F, spesialisasi, studi kasus dan proyek akhir. Jangan berhenti setelah prototipe.

Simpan catatan kerja di luar indeks dokumentasi publik. Gunakan `BLUE-TEAM-PROGRESS.md` untuk mencatat ID, berkas, sumber, status materi, status uji praktik, dependensi, masalah yang belum selesai serta pekerjaan berikut. Gunakan `BLUE-TEAM-SOURCES.md` untuk daftar sumber, dan `BLUE-TEAM-QA.md` untuk hasil pemeriksaan dengan lingkungan dan versi. Perbarui setiap selesai satu kelompok modul. Jika sesi terputus, baca catatan dan periksa berkas aktual sebelum melanjutkan dari unit pertama yang belum memenuhi rubrik.

Sebelum menyatakan selesai, lakukan pemeriksaan berikut.

1. Cocokkan 24 ID modul dengan artikel, latihan, data, petunjuk, solusi, rubrik dan tautan yang benar-benar ada. Verifikasi empat proyek, empat jalur pendalaman, tiga studi kasus publik dan pasangan templat kosong serta terisi. Laporkan jumlah aktual per kategori.
2. Jalankan pemeriksaan dataset dari salinan bersih. Hitung ulang hasil dari berkas yang sama dengan unduhan peserta. Pastikan contoh kode, waktu, hasil agregasi dan ID bukti konsisten. Pisahkan pemeriksaan file dari uji penggunaan alat sebenarnya.
3. Jalankan lint, pemeriksaan tipe, test dan build sesuai proyek. Uji penemuan artikel, tautan, pencarian, perubahan zona waktu, unduhan, ekspor jawaban, impor data, persistensi sesudah refresh, dan tampilan desktop serta ponsel. Pastikan jalur lama masih berfungsi.
4. Bedakan LULUS, GAGAL, BELUM DIUJI dan TERBLOKIR disertai penyebab. Jangan menandai panduan Windows lulus hanya karena contoh CSV berhasil di Linux. Jangan menyatakan materi lengkap berdasarkan jumlah judul.
5. Beri laporan akhir berisi cara menjalankan website, tautan lokal ke lab pertama, daftar pekerjaan yang benar-benar selesai, hasil pemeriksaan, keterbatasan dan bagian yang memerlukan penilaian manusia. Perbaiki masalah dalam cakupan yang bisa ditangani tanpa merusak pekerjaan lama.

Mulai sekarang dengan membaca proyek. Lanjutkan implementasi secara bertahap sampai seluruh cakupan yang dapat dikerjakan selesai. Pertahankan kedalaman materi, kejujuran bukti dan pengalaman belajar dari awal sampai akhir.
