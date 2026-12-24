import { BashShell } from "./bash";
import { CmdShell } from "./cmd";
import { lines, Machine, mkdir, mkfile, type FileNode, type Service, type Shell, type ShellId } from "./core";
import { PowerShellShell } from "./powershell";

/** Isi dataset latihan: path relatif → teks (dibaca server dari laboratories/dataset). */
export type Dataset = Record<string, string>;

function base(windows: boolean, data: Dataset): Machine {
  const m = new Machine(windows);
  const owner = "siswa";
  const ensure = (parts: string[], who = owner) => {
    for (let i = 1; i <= parts.length; i++) if (!m.get(parts.slice(0, i))) m.put(parts.slice(0, i), mkdir(who), true);
  };
  const home = windows ? ["LatihanOS"] : ["home", "siswa", "latihan"];
  if (windows) ensure(["Users", "siswa"]);
  else {
    for (const d of [["etc"], ["var", "log"], ["srv"], ["usr", "bin"]]) ensure(d, "root");
    m.put(["tmp"], mkdir("root", 0o777), true);
    m.put(["home"], mkdir("root"), true);
    m.put(["etc", "hostname"], mkfile("lab01\n", "root"), true);
    m.put(["etc", "os-release"], mkfile('NAME="Ubuntu"\nVERSION_ID="24.04"\nPRETTY_NAME="Ubuntu 24.04 LTS (simulasi)"\n', "root"), true);
    m.put(["etc", "passwd"], mkfile("root:x:0:0:root:/root:/bin/bash\nsiswa:x:1001:1001::/home/siswa:/bin/bash\nbudi:x:1002:1002::/home/budi:/bin/bash\n", "root"), true);
    m.put(["etc", "shadow"], mkfile("siswa:$y$CONTOH-SINTETIS:20000:0:99999:7:::\n", "root", 0o640, "shadow"), true);
  }
  ensure(home);
  for (const [p, content] of Object.entries(data)) {
    const parts = [...home, ...p.split("/")];
    ensure(parts.slice(0, -1));
    m.put(parts, mkfile(content), true);
  }
  m.procs = windows
    ? [
        { pid: 4, ppid: 0, user: "SYSTEM", cpu: 12.5, memMb: 1, cmd: "", name: "System" },
        { pid: 700, ppid: 600, user: "SYSTEM", cpu: 4.1, memMb: 12, cmd: "C:\\Windows\\System32\\services.exe", name: "services" },
        { pid: 3120, ppid: 3000, user: "siswa", cpu: 33.2, memMb: 140, cmd: "C:\\Windows\\explorer.exe", name: "explorer" },
        { pid: 5544, ppid: 3120, user: "siswa", cpu: 820.4, memMb: 610, cmd: "C:\\LatihanOS\\hitung.exe", name: "hitung" },
      ]
    : [
        { pid: 1, ppid: 0, user: "root", cpu: 0, memMb: 12, cmd: "/sbin/init", name: "init" },
        { pid: 910, ppid: 1, user: "siswa", cpu: 0, memMb: 5, cmd: "-bash", name: "bash" },
        { pid: 1450, ppid: 910, user: "siswa", cpu: 98.7, memMb: 3, cmd: "sh ./hitung-terus.sh", name: "sh" },
      ];
  const svc = (name: string, title: string, pid: number, extra: Partial<Service> = {}): Service => ({ name, title, pid, state: "stopped", enabled: true, user: windows ? "LocalSystem" : "root", log: [], ...extra });
  m.services = windows
    ? [svc("Spooler", "Print Spooler", 2210), svc("EventLog", "Windows Event Log", 1180, { user: "LocalService" }), svc("SitusLatihan", "Situs Latihan", 4410, { port: 8080 })]
    : [svc("ssh", "OpenBSD Secure Shell server", 620, { port: 22 }), svc("nginx", "A high performance web server", 740, { port: 80 }), svc("aplikasi", "Aplikasi Latihan", 1210, { port: 8000, bind: "127.0.0.1", user: "app" })];
  m.services.forEach((s) => m.startService(s));
  return m;
}

export function createShell(id: ShellId, data: Dataset, setup?: (m: Machine) => void): Shell {
  const m = base(id !== "bash", data);
  setup?.(m);
  return id === "bash" ? new BashShell(m) : id === "cmd" ? new CmdShell(m) : new PowerShellShell(m);
}

export interface TaskState {
  shell: Shell;
  /** Command terakhir yang diketik dan output-nya. */
  last: string;
  out: string;
}
export interface Task {
  id: string;
  shell: ShellId;
  title: string;
  goal: string;
  hint: string;
  solution: string[];
  explain: string;
  /** Nama command terkait di ensiklopedia (shell/slug). */
  refs: string[];
  check: (s: TaskState) => boolean;
}
export interface Challenge extends Task {
  level: "fundamental" | "intermediate" | "advanced";
  setup: (m: Machine) => void;
}

const L = (m: Machine, p: string) => m.get(["home", "siswa", "latihan", ...p.split("/")]);
const W = (m: Machine, p: string) => m.get(["LatihanOS", ...p.split("/")]);
const outLines = (s: TaskState) => lines(s.out).map((l) => l.trim()).filter(Boolean);
/** Output hanya berisi angka tertentu (boleh diikuti nama file). */
const only = (s: TaskState, re: RegExp) => outLines(s).length === 1 && re.test(outLines(s)[0]!);

export const PRACTICE: Task[] = [
  { id: "b-hidden", shell: "bash", title: "Temukan file tersembunyi", goal: "Tampilkan isi folder proyek termasuk file yang diawali titik.", hint: "Opsi -a atau -A pada ls.", solution: ["ls -A proyek"], explain: "Nama yang diawali titik disembunyikan ls secara bawaan. Itu konvensi, bukan perlindungan.", refs: ["linux/ls"], check: (s) => /^ls\b/.test(s.last) && s.out.includes(".env.contoh") },
  { id: "b-401", shell: "bash", title: "Hitung login yang ditolak", goal: "Tampilkan jumlah permintaan berstatus 401 pada log/akses.log. Hasilnya satu angka.", hint: "Status ada di kolom ke-9. Coba awk lalu wc -l.", solution: ["awk '$9 == 401' log/akses.log | wc -l"], explain: "Menyaring kolom lebih aman daripada mencari teks 401, yang juga bisa muncul pada ukuran atau path.", refs: ["linux/awk", "linux/wc"], check: (s) => /401/.test(s.last) && only(s, /^4( log\/akses\.log)?$/) },
  { id: "b-topip", shell: "bash", title: "Urutkan alamat menurut jumlah", goal: "Tampilkan jumlah permintaan per alamat IP pada log/akses.log, terbanyak lebih dulu.", hint: "awk '{print $1}' lalu sort, uniq -c, dan sort -rn.", solution: ["awk '{print $1}' log/akses.log | sort | uniq -c | sort -rn"], explain: "uniq hanya menggabungkan baris berdekatan, jadi sort diperlukan sebelumnya.", refs: ["linux/sort", "linux/uniq"], check: (s) => { const l = outLines(s).map((x) => x.match(/^(\d+)\s+([\d.]+)$/)); const n = l.map((x) => Number(x?.[1])); return l.length > 2 && l.every(Boolean) && n.reduce((a, b) => a + b, 0) === 16 && n.every((x, i) => i === 0 || x <= n[i - 1]!); } },
  { id: "b-backup", shell: "bash", title: "Salin sebelum mengubah", goal: "Salin folder data menjadi cadangan beserta seluruh isinya.", hint: "cp membutuhkan opsi untuk direktori.", solution: ["cp -a data cadangan"], explain: "-a menyalin rekursif dan mempertahankan atribut.", refs: ["linux/cp"], check: (s) => L(s.shell.machine, "cadangan/pegawai.csv")?.type === "file" && L(s.shell.machine, "data/pegawai.csv")?.type === "file" },
  { id: "b-chmod", shell: "bash", title: "Batasi file konfigurasi", goal: "Atur proyek/src/config.ini agar pemilik membaca dan menulis, group membaca, dan orang lain tidak punya akses.", hint: "rw- r-- --- menjadi tiga angka.", solution: ["chmod 640 proyek/src/config.ini"], explain: "6 = rw, 4 = r, 0 = tanpa akses.", refs: ["linux/chmod"], check: (s) => L(s.shell.machine, "proyek/src/config.ini")?.mode === 0o640 },
  { id: "b-redirect", shell: "bash", title: "Simpan hasil ke file", goal: "Simpan semua baris ERROR dari log/aplikasi.log ke file galat.txt.", hint: "grep dan operator >.", solution: ["grep ERROR log/aplikasi.log > galat.txt"], explain: "> mengosongkan file tujuan lebih dulu; >> menambahkan.", refs: ["linux/grep"], check: (s) => { const n = L(s.shell.machine, "galat.txt"); return n?.type === "file" && lines(n.content).length === 4 && lines(n.content).every((l) => l.includes("ERROR")); } },
  { id: "b-kill", shell: "bash", title: "Hentikan proses latihan", goal: "Temukan proses milik siswa yang memakai CPU paling banyak lalu hentikan dengan sopan.", hint: "Lihat ps, lalu kill PID tanpa -9.", solution: ["ps", "kill 1450"], explain: "kill mengirim SIGTERM sehingga program sempat membersihkan diri.", refs: ["linux/ps", "linux/kill"], check: (s) => !s.shell.machine.procs.some((p) => p.pid === 1450) && s.shell.machine.procs.some((p) => p.pid === 910) && !s.shell.history.some((h) => /kill\s+-(9|KILL|SIGKILL)/.test(h)) },
  { id: "c-dir", shell: "cmd", title: "Cari log secara rekursif", goal: "Tampilkan path semua file .log dalam bentuk ringkas, termasuk subfolder.", hint: "dir dengan /s dan /b.", solution: ["dir /s /b *.log"], explain: "/b menghilangkan judul sehingga hasilnya mudah diteruskan ke command lain.", refs: ["cmd/dir"], check: (s) => /^dir\b/i.test(s.last) && outLines(s).length === 3 && outLines(s).every((l) => /^C:\\.*\.log$/i.test(l)) },
  { id: "c-count", shell: "cmd", title: "Hitung password gagal", goal: 'Hitung baris berisi "Failed password" pada log\\auth.log.', hint: "find memiliki opsi /c.", solution: ['find /c "Failed password" log\\auth.log'], explain: "Teks pencarian pada find wajib memakai tanda kutip ganda.", refs: ["cmd/find"], check: (s) => /^(find|findstr|type)\b/i.test(s.last) && /(^|: )4$/.test(outLines(s).at(-1) ?? "") },
  { id: "c-ren", shell: "cmd", title: "Ganti nama file", goal: "Ganti nama catatan.txt menjadi catatan-lama.txt.", hint: "Argument kedua ren hanya nama, tanpa path.", solution: ["ren catatan.txt catatan-lama.txt"], explain: "ren tidak dapat memindahkan ke folder lain; untuk itu gunakan move.", refs: ["cmd/ren"], check: (s) => W(s.shell.machine, "catatan-lama.txt")?.type === "file" && !W(s.shell.machine, "catatan.txt") },
  { id: "c-sc", shell: "cmd", title: "Periksa layanan", goal: "Tampilkan keadaan layanan Spooler tanpa mengubahnya.", hint: "sc query NAMA", solution: ["sc query Spooler"], explain: "sc query hanya membaca. Di PowerShell 5.1 tulis sc.exe, karena sc adalah alias Set-Content.", refs: ["cmd/sc"], check: (s) => /^sc\s+query\s+spooler$/i.test(s.last) && s.out.includes("RUNNING") },
  { id: "p-big", shell: "powershell", title: "Tiga file terbesar", goal: "Tampilkan Name dan Length dari tiga file terbesar di semua subfolder.", hint: "Get-ChildItem -Recurse -File | Sort-Object ... | Select-Object ...", solution: ["Get-ChildItem -Recurse -File | Sort-Object Length -Descending | Select-Object -First 3 Name, Length"], explain: "Pengurutan memakai property Length bertipe angka, bukan teks.", refs: ["powershell/get-childitem", "powershell/sort-object", "powershell/select-object"], check: (s) => { const l = outLines(s); return l.length === 5 && /^Name\s+Length$/.test(l[0]!) && l[2]!.startsWith("akses.log") && l[3]!.startsWith("auth.log"); } },
  { id: "p-group", shell: "powershell", title: "Pegawai per kota", goal: "Hitung jumlah pegawai per kota dari data\\pegawai.csv.", hint: "Import-Csv lalu Group-Object.", solution: ["Import-Csv data\\pegawai.csv | Group-Object kota"], explain: "Import-Csv mengubah baris menjadi object sehingga kolom dipanggil dengan nama.", refs: ["powershell/group-object"], check: (s) => /import-csv|ipcsv/i.test(s.last) && /3\s+Lampung/.test(s.out) && /2\s+Jakarta/.test(s.out) },
  { id: "p-svc", shell: "powershell", title: "Layanan yang berjalan", goal: "Tampilkan hanya layanan berstatus Running.", hint: "Where-Object Status -eq Running", solution: ["Get-Service | Where-Object Status -eq Running"], explain: "Menyaring property lebih andal daripada mencari teks Running.", refs: ["powershell/get-service", "powershell/where-object"], check: (s) => /get-service|gsv/i.test(s.last) && /where|\?/i.test(s.last) && outLines(s).slice(2).length > 0 && outLines(s).slice(2).every((l) => l.startsWith("Running")) },
  { id: "p-whatif", shell: "powershell", title: "Uji sebelum menghapus", goal: "Lihat apa yang akan dihapus bila semua file di folder arsip dihapus, tanpa menghapusnya.", hint: "Parameter -WhatIf.", solution: ["Remove-Item arsip\\*.txt -WhatIf"], explain: "-WhatIf menampilkan akibat tanpa menjalankannya.", refs: ["powershell/get-help"], check: (s) => (s.out.match(/What if:/g) ?? []).length >= 2 && W(s.shell.machine, "arsip/laporan-2026-12.txt")?.type === "file" },
];

export const CHALLENGES: Challenge[] = [
  {
    id: "x-web", shell: "bash", level: "fundamental", title: "Situs tidak merespons", goal: "Pengguna melapor http://localhost tidak dapat dibuka. Temukan penyebabnya, pulihkan, dan pastikan tetap hidup setelah reboot.",
    hint: "Bandingkan curl, systemctl status nginx, dan is-enabled.", solution: ["curl http://localhost/", "systemctl status nginx", "sudo systemctl enable --now nginx", "curl http://localhost/"],
    explain: "Layanan berhenti dan juga disabled. start saja memulihkan sekarang, tetapi situs akan mati lagi setelah reboot.", refs: ["linux/systemctl", "linux/curl"],
    setup: (m) => { const s = m.service("nginx")!; m.stopService(s); s.enabled = false; },
    check: ({ shell }) => { const s = shell.machine.service("nginx")!; return s.state === "running" && s.enabled; },
  },
  {
    id: "x-perm", shell: "bash", level: "intermediate", title: "Aplikasi gagal membaca konfigurasi", goal: "Layanan aplikasi gagal dimulai. Pulihkan dengan hak akses minimum: jangan memberi akses kepada semua orang.",
    hint: "Baca journalctl -u aplikasi, lalu periksa pemilik file dengan ls -l.", solution: ["journalctl -u aplikasi", "ls -l /srv/aplikasi", "sudo chown root:app /srv/aplikasi/app.conf", "sudo chmod 640 /srv/aplikasi/app.conf", "sudo systemctl start aplikasi"],
    explain: "Layanan berjalan sebagai pengguna app. Group app cukup diberi hak baca; chmod 777 atau 644 membuka rahasia ke semua akun.", refs: ["linux/journalctl", "linux/chown", "linux/chmod"],
    setup: (m) => {
      m.put(["srv", "aplikasi"], mkdir("root"), true);
      m.put(["srv", "aplikasi", "app.conf"], mkfile("port = 8000\nkunci = CONTOH-SINTETIS\n", "root", 0o600), true);
      const s = m.service("aplikasi")!;
      m.stopService(s);
      s.blocked = (x) => {
        const f = x.get(["srv", "aplikasi", "app.conf"]) as FileNode | undefined;
        if (!f) return "FileNotFoundError: /srv/aplikasi/app.conf";
        const ok = f.owner === "app" ? f.mode & 0o400 : f.group === "app" ? f.mode & 0o040 : f.mode & 0o004;
        return ok ? null : "PermissionError: [Errno 13] Permission denied: '/srv/aplikasi/app.conf' (user=app)";
      };
      m.startService(s);
    },
    check: ({ shell }) => { const f = shell.machine.get(["srv", "aplikasi", "app.conf"]); return shell.machine.service("aplikasi")!.state === "running" && !!f && (f.mode & 0o007) === 0; },
  },
  {
    id: "x-port", shell: "bash", level: "advanced", title: "Port direbut layanan lain", goal: "nginx gagal dimulai. Cari layanan yang memakai port 80, hentikan dan cegah ia mulai saat boot, lalu jalankan nginx.",
    hint: "journalctl menyebut penyebabnya; sudo ss menunjukkan pemilik port.", solution: ["journalctl -u nginx", "sudo ss -tlnp", "sudo systemctl stop apache2", "sudo systemctl disable apache2", "sudo systemctl start nginx"],
    explain: "Dua layanan tidak dapat mendengarkan di alamat dan port yang sama. Tanpa disable, masalah kembali setelah reboot.", refs: ["linux/ss", "linux/systemctl", "linux/journalctl"],
    setup: (m) => {
      const n = m.service("nginx")!;
      m.stopService(n);
      m.services.push({ name: "apache2", title: "The Apache HTTP Server", state: "stopped", enabled: true, user: "root", pid: 1660, port: 80, log: [] });
      m.startService(m.service("apache2")!);
      n.blocked = (x) => (x.services.some((s) => s !== n && s.state === "running" && s.port === 80) ? "nginx: [emerg] bind() to 0.0.0.0:80 failed (98: Address already in use)" : null);
      m.startService(n);
    },
    check: ({ shell }) => { const m = shell.machine; const a = m.service("apache2")!; return m.service("nginx")!.state === "running" && a.state !== "running" && !a.enabled; },
  },
  {
    id: "x-winsvc", shell: "powershell", level: "intermediate", title: "Layanan cetak berhenti", goal: "Pengguna tidak dapat mencetak. Pulihkan layanan Spooler dan buat mulai otomatis.",
    hint: "Get-Service Spooler | Format-List Name, Status, StartType", solution: ["Get-Service Spooler | Format-List Name, Status, StartType", "Set-Service Spooler -StartupType Automatic", "Start-Service Spooler", "Get-Service Spooler"],
    explain: "StartType Manual membuat layanan tidak dimulai saat boot. Periksa juga event System untuk mengetahui siapa yang menghentikannya.", refs: ["powershell/get-service", "powershell/get-winevent"],
    setup: (m) => { const s = m.service("Spooler")!; m.stopService(s); s.enabled = false; },
    check: ({ shell }) => { const s = shell.machine.service("Spooler")!; return s.state === "running" && s.enabled; },
  },
  {
    id: "x-wincpu", shell: "cmd", level: "fundamental", title: "Komputer terasa lambat", goal: "Temukan proses milik pengguna yang memakai memori paling besar lalu minta berhenti lewat PID-nya. Jangan menyentuh proses sistem.",
    hint: "tasklist, lalu taskkill /pid PID.", solution: ["tasklist", "taskkill /pid 5544"], explain: "Tanpa /f, taskkill hanya meminta program menutup diri sehingga pekerjaan masih dapat disimpan.", refs: ["cmd/tasklist", "cmd/taskkill"],
    setup: () => {},
    check: ({ shell }) => { const p = shell.machine.procs; return !p.some((x) => x.pid === 5544) && p.some((x) => x.pid === 3120) && !shell.history.some((h) => /taskkill.*\/f/i.test(h)); },
  },
];

export interface OutputQuestion {
  id: string;
  shell: ShellId;
  question: string;
  code: string;
  options: { text: string; correct?: boolean; why: string }[];
  refs: string[];
}

export const OUTPUT_QUESTIONS: OutputQuestion[] = [
  { id: "o-ls", shell: "bash", question: "Siapa yang dapat mengubah isi file ini?", code: "-rw-r----- 1 app proyek 412 Dec 20 08:00 app.conf", refs: ["linux/ls", "linux/chmod"], options: [{ text: "Hanya pemilik, app (dan root)", correct: true, why: "Hanya kelompok hak pertama yang memuat w." }, { text: "Semua anggota group proyek", why: "Group hanya memiliki r." }, { text: "Semua pengguna", why: "Kelompok ketiga --- berarti tanpa akses." }] },
  { id: "o-ss", shell: "bash", question: "Layanan mana yang tidak dapat dijangkau dari komputer lain?", code: "State   Local Address:Port\nLISTEN  0.0.0.0:22\nLISTEN  0.0.0.0:80\nLISTEN  127.0.0.1:8000", refs: ["linux/ss"], options: [{ text: "Port 80", why: "0.0.0.0 berarti semua antarmuka IPv4." }, { text: "Port 8000", correct: true, why: "127.0.0.1 hanya menerima koneksi dari host itu sendiri." }, { text: "Port 22", why: "Mendengarkan di semua antarmuka." }] },
  { id: "o-free", shell: "bash", question: "Berapa memori yang masih dapat dipakai program baru?", code: "               total        used        free      shared  buff/cache   available\nMem:           7.8Gi       2.1Gi       410Mi        18Mi       5.3Gi       5.4Gi", refs: ["linux/free"], options: [{ text: "410 MiB", why: "Itu memori yang benar-benar kosong; cache juga dapat dilepas." }, { text: "5,3 GiB", why: "Itu ukuran buffer dan cache." }, { text: "Sekitar 5,4 GiB", correct: true, why: "Kolom available adalah perkiraan kernel." }] },
  { id: "o-sys", shell: "bash", question: "Apa langkah berikutnya yang paling tepat?", code: "× aplikasi.service - Aplikasi Latihan\n     Loaded: loaded (/etc/systemd/system/aplikasi.service; enabled)\n     Active: failed (Result: exit-code)", refs: ["linux/systemctl", "linux/journalctl"], options: [{ text: "journalctl -u aplikasi -n 50", correct: true, why: "Cari alasan kegagalan sebelum mencoba memulai ulang." }, { text: "Reboot server", why: "Mengganggu layanan lain dan tidak menjelaskan penyebab." }, { text: "systemctl enable aplikasi", why: "Sudah enabled." }] },
  { id: "o-netstat", shell: "cmd", question: "Bagaimana mengetahui program pemilik port 8080?", code: "  Proto  Local Address          Foreign Address        State           PID\n  TCP    0.0.0.0:8080           0.0.0.0:0              LISTENING       4410", refs: ["cmd/netstat", "cmd/tasklist"], options: [{ text: "Cari PID 4410 di tasklist", correct: true, why: "Kolom terakhir adalah PID." }, { text: "ping 8080", why: "ping tidak mengenal port." }, { text: "Port itu pasti milik System", why: "Harus dibuktikan dari PID." }] },
  { id: "o-robo", shell: "cmd", question: "ERRORLEVEL robocopy bernilai 1. Artinya?", code: "C:\\LatihanOS>robocopy data cadangan /e\n...\nC:\\LatihanOS>echo %ERRORLEVEL%\n1", refs: ["cmd/robocopy"], options: [{ text: "Penyalinan gagal", why: "Kegagalan dimulai dari 8." }, { text: "Ada file yang berhasil disalin", correct: true, why: "0 sampai 7 adalah sukses pada robocopy." }, { text: "Satu file rusak", why: "Angka itu kode, bukan jumlah file." }] },
  { id: "o-gm", shell: "powershell", question: "Property mana yang dipakai untuk menyaring file di atas 1 KB?", code: "   TypeName: System.IO.FileInfo\n\nLength           Property   int Length\nName             Property   string Name\nExtension        Property   string Extension", refs: ["powershell/get-member", "powershell/where-object"], options: [{ text: "Name", why: "Berisi teks nama." }, { text: "Length", correct: true, why: "Get-ChildItem -File | Where-Object Length -gt 1KB" }, { text: "TypeName", why: "Itu tipe object, bukan property." }] },
  { id: "o-evt", shell: "powershell", question: "Apa penyebab layanan gagal menurut event ini?", code: "Id      : 7038\nProvider: Service Control Manager\nMessage : The SvcSinkron service was unable to log on as CONTOH\\svc-sinkron with the currently configured password", refs: ["powershell/get-winevent"], options: [{ text: "Program tidak ditemukan", why: "Pesannya akan menyebut file yang tidak ada." }, { text: "Port sudah dipakai", why: "Tidak ada petunjuk tentang port." }, { text: "Kredensial akun layanan ditolak", correct: true, why: "Layanan tidak dapat login dengan password yang tersimpan." }] },
];
