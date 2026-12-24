/**
 * Konfigurasi utama website. Semua yang bersifat "keputusan editorial"
 * (jalur belajar, folder mana masuk jalur mana, label callout) ada di
 * sini — file Markdown asli tidak perlu diubah.
 */
import type { CalloutType, TrackId } from "@/types/content";

export const siteConfig = {
  name: "SecNotes",
  fullName: "SecNotes — Personal Cybersecurity Knowledge Base",
  description:
    "Platform baca pribadi untuk catatan belajar keamanan aplikasi Web, Android, API, dan sistem operasi (Linux & Windows) beserta pusat referensi HTTP, diambil langsung dari file Markdown lokal.",
  /** Kata per menit untuk estimasi waktu baca materi teknis berbahasa Indonesia. */
  wordsPerMinute: 200,
} as const;

export interface TrackConfig {
  id: TrackId;
  /** Segmen URL halaman learning path, mis. /web-security */
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  /** Nama standar yang dirujuk jalur ini, ditulis apa adanya dari sumber. */
  standard?: string;
  /** Folder sumber (relatif root konten) yang otomatis masuk jalur ini. */
  folders: string[];
  /** Kedalaman folder yang dihitung sebagai satu modul (default 2 = sub-folder tingkat pertama). */
  moduleDepth?: number;
  /** true = bukan learning path berurutan, melainkan pusat referensi. */
  reference?: boolean;
}

export const tracks: TrackConfig[] = [
  {
    id: "web",
    slug: "web-security",
    title: "Web Application Security",
    shortTitle: "Web Security",
    description:
      "Sepuluh kelas OWASP Top 10 untuk aplikasi web: definisi, arsitektur yang perlu dipetakan, teknik deteksi, jebakan umum, studi kasus, dan remediasi.",
    standard: "OWASP Top 10 (2021)",
    folders: ["owasp-top10"],
  },
  {
    id: "android",
    slug: "android-security",
    title: "Android & Mobile Application Security",
    shortTitle: "Android Security",
    description:
      "OWASP Mobile Top 10 untuk Android/iOS: konsep dan akar masalah, kode rentan, metodologi pengujian berbasis MASTG, serta mitigasi beserta contoh kode aman.",
    standard: "OWASP Mobile Top 10 (2024)",
    folders: ["owasp-mobile-top10"],
  },
  {
    id: "api",
    slug: "api-security",
    title: "API Security",
    shortTitle: "API Security",
    description:
      "Dari cara kerja API, anatomi HTTP request/response, autentikasi & otorisasi, hingga OWASP API Security Top 10 — dengan desain aman, mitigasi, studi kasus fiktif, dan kuis per modul.",
    standard: "OWASP API Security Top 10 (2023)",
    folders: ["api-security"],
  },
  {
    id: "http",
    slug: "http-reference",
    title: "HTTP Reference Center",
    shortTitle: "HTTP Reference",
    description:
      "Pusat referensi bersama untuk semua jalur: method, status code, request/response header, security header, CORS, caching, media type, dan glosarium — lengkap dengan kamus interaktif.",
    standard: "RFC 9110 · RFC 9111 · IANA Registry",
    folders: ["http-reference"],
    reference: true,
  },
  {
    id: "os",
    slug: "operating-system-security",
    title: "Operating System Security & Command Line Mastery",
    shortTitle: "OS Security",
    description:
      "Linux dan Windows dari nol sampai administrasi server: cara kerja sistem operasi, command line, membaca output, troubleshooting berbasis bukti, dan hardening defensif — lengkap dengan ensiklopedia command, simulator terminal, laboratorium, studi kasus, dan uji pemahaman.",
    standard: "man-pages · GNU · systemd · Microsoft Learn",
    folders: ["operating-system-security"],
    moduleDepth: 3,
  },
  {
    id: "blue",
    slug: "blue-team",
    title: "Blue Team Academy",
    shortTitle: "Blue Team",
    description:
      "Operasi pertahanan dari nol: membaca log, menilai mutu data, triase tiket, rekayasa deteksi, respons insiden, forensik dasar, pemulihan, cloud, hingga merancang SOC — dengan praktik lokal memakai data sintetis Kampus Arunika.",
    standard: "NIST CSF 2.0 · SP 800-61 Rev. 3 · NICE",
    folders: ["blue-team"],
  },
  {
    id: "general",
    slug: "general",
    title: "Dokumentasi Umum",
    shortTitle: "Umum",
    description: "Pengantar repositori, status pembahasan, catatan progres implementasi, dan panduan setup environment.",
    folders: [],
  },
];

/**
 * Penempatan file di root repo (bukan di dalam folder jalur). File root
 * yang tidak terdaftar di sini otomatis masuk jalur "general".
 * Bisa juga di-override per file lewat frontmatter `track:` / `group:`.
 */
export const rootFileAssignments: Record<string, { track: TrackId; group: DocGroup }> = {
  "README.md": { track: "general", group: "intro" },
  "ROADMAP-SENIOR-MOBILE-PENTEST.md": { track: "android", group: "roadmap" },
  "FITUR-API-WAJIB-DIUJI-MOBILE-BANKING.md": { track: "android", group: "supporting" },
  "celah-kritis-dan-sinyal-arsitektur.md": { track: "web", group: "supporting" },
  "peta-fitur-wajib-diuji.md": { track: "web", group: "supporting" },
  "IMPLEMENTATION-PROGRESS.md": { track: "general", group: "supporting" },
  "OS-SECURITY-PROGRESS.md": { track: "general", group: "supporting" },
};

/**
 * Label & deskripsi modul untuk jalur bertingkat (sub-folder = modul).
 * Bila sub-folder memiliki INDEX.md, judul INDEX.md dipakai sebagai label
 * dan nilai di sini hanya melengkapi deskripsi. Sub-folder yang tidak
 * terdaftar tetap tampil dengan label dari nama folder.
 */
export const moduleLabels: Record<string, { title: string; description?: string }> = {
  "api-security/01-fundamentals": {
    title: "Modul 01 — API Fundamentals",
    description: "API, client–server, DNS, IP, port, TLS, komponen infrastruktur, siklus request–response, state, dan serialization.",
  },
  "api-security/02-api-architecture": {
    title: "Modul 02 — API Architecture",
    description: "REST, GraphQL, SOAP, gRPC, WebSocket, Webhook, SSE, monolith vs microservices, jenis API, dan versioning.",
  },
  "api-security/03-http-request": {
    title: "Modul 03 — HTTP Request",
    description: "Anatomi request baris demi baris, method dan sifatnya, parameter, body, serta content negotiation.",
  },
  "api-security/04-http-response": {
    title: "Modul 04 — HTTP Response",
    description: "Anatomi response, status code, redirect, caching, pagination, dan standard error response (RFC 9457).",
  },
  "api-security/05-authentication": {
    title: "Modul 05 — Authentication",
    description: "Identifikasi, autentikasi, sesi, cookie, API key, Basic, Bearer, JWT, OAuth 2.0, OpenID Connect, siklus token, dan MFA.",
  },
  "api-security/06-authorization": {
    title: "Modul 06 — Authorization",
    description: "RBAC, ABAC, least privilege, dan otorisasi sisi server di tingkat object, property, dan function.",
  },
  "api-security/07-owasp-api-security": {
    title: "Modul 07 — OWASP API Security Top 10 (2023)",
    description: "Sepuluh kategori risiko API edisi 2023, masing-masing dengan akar masalah, studi kasus fiktif, desain aman, dan mitigasi.",
  },
  "api-security/08-secure-api-design": {
    title: "Modul 08 — Secure API Design",
    description: "Prinsip desain API yang aman sejak awal dan cara membaca dokumentasi API (OpenAPI) secara profesional.",
  },
  "api-security/09-web-android-integration": {
    title: "Modul 09 — Web, Android & API Integration",
    description: "Cross-Platform Security Concepts: browser, Android native, WebView, dan backend API — serta peta keterkaitan dengan materi Web & Android.",
  },
  "api-security/10-error-handling": {
    title: "Modul 10 — Error Handling",
    description: "Merancang error yang konsisten, aman, dan dapat ditangani client web maupun Android.",
  },
  "api-security/11-logging-monitoring": {
    title: "Modul 11 — Logging & Monitoring",
    description: "Apa yang dicatat, apa yang tidak boleh dicatat, korelasi request, dan sinyal pemantauan defensif.",
  },
  "api-security/12-case-studies": {
    title: "Modul 12 — Case Studies",
    description: "Studi kasus konseptual fiktif: meninjau desain API dari arsitektur hingga mitigasi.",
  },
  "api-security/13-learning-evaluation": {
    title: "Modul 13 — Learning Evaluation",
    description: "Kuis interaktif per modul dengan pembahasan; progres tersimpan di browser.",
  },
  "http-reference/http-messages": { title: "Pesan HTTP", description: "Anatomi request & response serta galeri contoh pesan statis untuk HTTP Message Explorer." },
  "http-reference/http-methods": { title: "HTTP Methods", description: "GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS beserta sifat safe, idempotent, dan cacheable." },
  "http-reference/status-codes": { title: "Status Codes", description: "Ensiklopedia status code berdasarkan IANA registry dan RFC 9110." },
  "http-reference/request-headers": { title: "Request Headers", description: "Header yang dikirim client: identitas host, negosiasi konten, cookie, origin, range, dan Fetch Metadata." },
  "http-reference/response-headers": { title: "Response Headers", description: "Header yang dikirim server: lokasi, cookie, retry, method yang diizinkan, tanggal, dan identitas server." },
  "http-reference/content-types": { title: "Content Types & Representation", description: "Media type, Content-Type, Content-Length, dan Content-Encoding." },
  "http-reference/caching-headers": { title: "Caching Headers", description: "Freshness, validation, dan cache key: Cache-Control, Expires, ETag, Last-Modified, conditional request, Vary." },
  "http-reference/authentication-headers": { title: "Authentication Headers", description: "Kerangka challenge–response HTTP: Authorization dan WWW-Authenticate." },
  "http-reference/security-headers": { title: "Security Headers", description: "CSP, HSTS, nosniff, framing, referrer, permissions, dan cross-origin isolation." },
  "http-reference/cors-headers": { title: "CORS Headers", description: "Same-Origin Policy, CORS, preflight, dan perbedaan browser, Android native, serta WebView." },
  "http-reference/glossary": { title: "Glosarium", description: "Istilah teknis API & HTTP beserta definisi, fungsi, dan cara kerjanya." },
  "blue-team/01-fondasi": { title: "Tingkat A — Fondasi", description: "Aset dan risiko, perjalanan permintaan, Windows dan Linux, serta arti sebuah log." },
  "blue-team/02-telemetri": { title: "Tingkat B — Telemetri", description: "Windows event, Sysmon, journal Linux, jaringan, dan observabilitas web, API, serta Android." },
  "blue-team/03-operasi-soc": { title: "Tingkat C — Operasi SOC", description: "Mutu log, SIEM, antrean tiket, email, identitas, dan hak akses." },
  "blue-team/04-deteksi": { title: "Tingkat D — Deteksi", description: "Rekayasa deteksi, precision dan recall, threat hunting, serta sensor endpoint dan jaringan." },
  "blue-team/05-respons": { title: "Tingkat E — Respons & Pemulihan", description: "Keputusan insiden, bukti digital, pemulihan, hardening, dan patch." },
  "blue-team/06-lanjutan": { title: "Tingkat F — Cloud, Otomasi & Tata Kelola", description: "IAM cloud, container, otomasi yang aman, dan rancangan SOC." },
  "blue-team/07-panduan-alat": { title: "Panduan Alat", description: "Sepuluh panduan dengan status pengujian terpisah untuk setiap bagian." },
  "blue-team/08-studi-kasus": { title: "Studi Kasus Publik", description: "Tiga insiden dari laporan organisasi yang mengalaminya." },
  "blue-team/09-pendalaman": { title: "Jalur Pendalaman", description: "Analis SOC, detection engineer, incident responder, dan cloud security analyst." },
  "blue-team/10-proyek-akhir": { title: "Proyek Akhir", description: "Empat proyek yang menggabungkan beberapa modul dan memerlukan penilai." },
  "blue-team/11-kamus": { title: "Kamus", description: "Istilah operasi pertahanan beserta contoh dan materi terkait." },
  "blue-team/12-evaluasi": { title: "Evaluasi", description: "Tes penempatan dan kuis beralasan untuk enam tingkat." },
};

export type DocGroup = "intro" | "roadmap" | "module" | "supporting";

export const groupLabels: Record<DocGroup, string> = {
  intro: "Pengantar",
  roadmap: "Roadmap",
  module: "Modul",
  supporting: "Dokumentasi Pendukung",
};

export const groupOrder: DocGroup[] = ["intro", "roadmap", "module", "supporting"];

/** Nama file yang dianggap halaman indeks sebuah folder. */
export const indexFileNames = ["INDEX.md", "index.md", "README.md"];

/**
 * Folder/file yang TIDAK pernah dibaca sebagai konten. Folder diawali
 * titik (.git, .vscode, …) dan node_modules selalu dikecualikan.
 */
export const contentExclusions = ["website", "reports", "node_modules"];

/**
 * Sub-folder (relatif root konten) yang berisi berkas kerja, bukan artikel:
 * paket lab (termasuk solusi) dan templat Blue Team punya halaman sendiri.
 */
export const contentExcludedPaths = ["blue-team/labs", "blue-team/templat"];

/**
 * Callout hanya dibuat dari penanda yang memang ada di sumber:
 *  1. GFM alert:  > [!NOTE] / [!TIP] / [!IMPORTANT] / [!WARNING] / [!CAUTION]
 *  2. Blockquote yang paragraf pertamanya diawali label tebal, mis.
 *     > **Catatan kejujuran**: …
 * Kunci di bawah dicocokkan (case-insensitive) dengan awal label tebal.
 */
export const calloutLabelMap: Record<string, CalloutType> = {
  "catatan kejujuran": "important",
  catatan: "note",
  note: "note",
  info: "info",
  informasi: "info",
  penting: "important",
  important: "important",
  peringatan: "warning",
  warning: "warning",
  hati: "caution",
  caution: "caution",
  tip: "tip",
  definisi: "definition",
  definition: "definition",
  referensi: "reference",
  reference: "reference",
  analogi: "tip",
  "tujuan pembelajaran": "info",
  prasyarat: "note",
  "poin kunci": "important",
  "batas cakupan": "warning",
  "kasus publik": "reference",
  "simulasi sintetis": "info",
  "hasil praktik": "tip",
};

/** Kata kunci heading → bagian pembelajaran (dipakai laporan coverage & chip modul). */
export const learningSections: { id: string; label: string; patterns: RegExp[] }[] = [
  { id: "overview", label: "Ringkasan/Definisi", patterns: [/ringkasan/i, /taksonomi/i, /posisi/i, /overview/i, /definisi/i] },
  { id: "concept", label: "Konsep & Akar Masalah", patterns: [/konsep/i, /mekanisme/i, /akar masalah/i, /root cause/i] },
  { id: "mapping", label: "Pemetaan Target/Arsitektur", patterns: [/pemetaan/i, /arsitektur/i, /peta/i] },
  { id: "method", label: "Metodologi/Deteksi", patterns: [/metodologi/i, /deteksi/i, /pengujian/i, /teknik/i] },
  { id: "cases", label: "Studi Kasus/Skenario", patterns: [/studi kasus/i, /skenario/i, /poc/i] },
  { id: "pitfalls", label: "Jebakan Umum", patterns: [/jebakan/i, /false.?positive/i, /kesalahan pemahaman/i, /miskonsepsi/i] },
  { id: "mitigation", label: "Mitigasi/Remediasi", patterns: [/mitigasi/i, /remediasi/i, /pencegahan/i, /kode aman/i] },
  { id: "evaluation", label: "Evaluasi", patterns: [/pertanyaan evaluasi/i, /^kuis/i, /evaluasi diri/i] },
  { id: "references", label: "Referensi", patterns: [/referensi/i, /sumber belajar/i] },
];

/** Halaman alat interaktif (dipakai dashboard, halaman jalur, dan navigasi). */
export const interactiveTools: { href: string; title: string; description: string; track: TrackId; icon: "status" | "headers" | "explorer" | "glossary" | "quiz" | "lab" | "logs" | "template" | "competency" | "command" | "compare" | "terminal" | "cheat" | "trouble" | "case" | "interview" }[] = [
  {
    href: "/http-reference/status-codes",
    title: "HTTP Status Code Dictionary",
    description: "Cari status code berdasarkan angka atau nama: definisi, analogi, contoh response, perbandingan, dan referensi resmi.",
    track: "http",
    icon: "status",
  },
  {
    href: "/http-reference/headers",
    title: "Header Dictionary",
    description: "Kamus request, response, security, authentication, caching, dan CORS header dengan relevansi browser & Android.",
    track: "http",
    icon: "headers",
  },
  {
    href: "/http-reference/explorer",
    title: "HTTP Message Explorer",
    description: "Klik bagian pesan HTTP statis (method, URL, status, header, body, content type) untuk melihat penjelasannya.",
    track: "http",
    icon: "explorer",
  },
  {
    href: "/http-reference/glossary",
    title: "Glosarium",
    description: "Istilah teknis API & HTTP — klik untuk membuka definisi, fungsi, dan cara kerjanya.",
    track: "http",
    icon: "glossary",
  },
  {
    href: "/api-security/quiz",
    title: "Interactive Learning Quiz",
    description: "Kuis per modul: pilihan ganda, benar/salah, mencocokkan konsep, interpretasi HTTP, dan studi kasus desain.",
    track: "api",
    icon: "quiz",
  },
  { href: "/operating-system-security/command", title: "Ensiklopedia Command", description: "165 command Linux, CMD, dan PowerShell. Cari menurut nama, parameter, fungsi, atau kategori, lalu simpan yang penting.", track: "os", icon: "command" },
  { href: "/operating-system-security/perbandingan", title: "Perbandingan Command", description: "Padanan Linux, CMD, dan PowerShell menurut kebutuhan, lengkap dengan perbedaan mekanismenya.", track: "os", icon: "compare" },
  { href: "/operating-system-security/terminal", title: "Simulator Terminal", description: "Bash, Command Prompt, dan PowerShell virtual dengan latihan command, membaca output, dan tantangan troubleshooting.", track: "os", icon: "terminal" },
  { href: "/operating-system-security/cheat-sheet", title: "Cheat Sheet Command", description: "Command harian tiga shell dalam satu halaman yang dapat dicetak.", track: "os", icon: "cheat" },
  { href: "/operating-system-security/lab", title: "Laboratorium Praktik OS", description: "25 lab bertahap. Saring menurut sistem, tingkat, dan status pengujian.", track: "os", icon: "lab" },
  { href: "/operating-system-security/troubleshooting", title: "Pusat Troubleshooting", description: "Cari pesan kesalahan, lalu lihat lapis dan pemeriksaan pertamanya.", track: "os", icon: "trouble" },
  { href: "/operating-system-security/studi-kasus", title: "Pusat Studi Kasus", description: "Sepuluh kasus kerja dengan solusi yang dibuka bertahap.", track: "os", icon: "case" },
  { href: "/operating-system-security/uji", title: "Uji Pemahaman OS", description: "Soal per modul dan per command, dari beginner sampai expert.", track: "os", icon: "quiz" },
  { href: "/operating-system-security/glosarium", title: "Glosarium OS Security", description: "Istilah sistem operasi dan keamanannya, dengan contoh dan tautan materi.", track: "os", icon: "glossary" },
  { href: "/operating-system-security/wawancara", title: "Persiapan Wawancara", description: "Pertanyaan menurut bidang dan tingkat, dengan kerangka jawaban yang disembunyikan.", track: "os", icon: "interview" },
  {
    href: "/blue-team/lab",
    title: "Peta Praktik Blue Team",
    description: "Lab per modul, proyek akhir, dan pendalaman peran. Saring menurut tingkat, OS, waktu, alat, dan status pengerjaan.",
    track: "blue",
    icon: "lab",
  },
  {
    href: "/blue-team/penampil-log",
    title: "Penampil Log Lokal",
    description: "Buka CSV atau JSONL di browser: cari, saring waktu, ubah UTC/WIB, buang duplikat, dan lihat detail baris. Berkas tidak diunggah.",
    track: "blue",
    icon: "logs",
  },
  {
    href: "/blue-team/templat",
    title: "Templat Kerja & Portofolio",
    description: "Tiket triase, kronologi, serah terima, laporan insiden, playbook, dan lainnya dalam versi kosong dan contoh terisi.",
    track: "blue",
    icon: "template",
  },
  {
    href: "/blue-team/kompetensi",
    title: "Kompetensi & Status Belajar",
    description: "Bedakan modul yang baru dibaca, praktik selesai, lulus otomatis, dan menunggu ulasan manusia.",
    track: "blue",
    icon: "competency",
  },
  {
    href: "/blue-team/kuis",
    title: "Kuis Blue Team",
    description: "Tes penempatan dan kuis beralasan untuk enam tingkat.",
    track: "blue",
    icon: "quiz",
  },
  {
    href: "/blue-team/kamus",
    title: "Kamus Blue Team",
    description: "Istilah operasi pertahanan: definisi, contoh, istilah terkait, dan materi lengkapnya.",
    track: "blue",
    icon: "glossary",
  },
];

/** Halaman jalur per sistem operasi (app/operating-system-security/jalur/[nama]). */
export const osPathRoutes = ["linux", "linux-server", "windows", "windows-server"].map((p) => `/operating-system-security/jalur/${p}`);

/**
 * Rute halaman situs (bukan dokumen) yang boleh ditautkan langsung dari Markdown,
 * mis. `[Status Code Dictionary](/http-reference/status-codes?code=403)`.
 * Tautan seperti ini tidak dianggap tautan dokumen yang rusak.
 */
export const sitePageRoutes: string[] = [...osPathRoutes, "/", "/search", "/bookmarks", "/progress", "/notes", ...tracks.map((t) => "/" + t.slug), ...interactiveTools.map((t) => t.href)];

export function isSitePageLink(url: string): boolean {
  if (!url.startsWith("/") || url.startsWith("//")) return false;
  const pathOnly = url.split(/[?#]/)[0]!.replace(/\/+$/, "") || "/";
  // halaman paket praktik Blue Team; keberadaan ID-nya divalidasi di lib/blue/data.ts
  if (/^\/blue-team\/lab\/(bt|pro|sp)-[a-z0-9]+$/.test(pathOnly)) return true;
  return sitePageRoutes.includes(pathOnly);
}
