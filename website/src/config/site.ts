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
    "Platform baca pribadi untuk catatan belajar OWASP Top 10 (Web) dan OWASP Mobile Top 10, diambil langsung dari file Markdown lokal.",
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
    id: "general",
    slug: "general",
    title: "Dokumentasi Umum",
    shortTitle: "Umum",
    description: "Pengantar repositori, status pembahasan, dan panduan setup environment.",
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
};

/** Kata kunci heading → bagian pembelajaran (dipakai laporan coverage & chip modul). */
export const learningSections: { id: string; label: string; patterns: RegExp[] }[] = [
  { id: "overview", label: "Ringkasan/Definisi", patterns: [/ringkasan/i, /taksonomi/i, /posisi/i, /overview/i, /definisi/i] },
  { id: "concept", label: "Konsep & Akar Masalah", patterns: [/konsep/i, /mekanisme/i, /akar masalah/i, /root cause/i] },
  { id: "mapping", label: "Pemetaan Target/Arsitektur", patterns: [/pemetaan/i, /arsitektur/i, /peta/i] },
  { id: "method", label: "Metodologi/Deteksi", patterns: [/metodologi/i, /deteksi/i, /pengujian/i, /teknik/i] },
  { id: "cases", label: "Studi Kasus/Skenario", patterns: [/studi kasus/i, /skenario/i, /poc/i] },
  { id: "pitfalls", label: "Jebakan Umum", patterns: [/jebakan/i, /false.?positive/i] },
  { id: "mitigation", label: "Mitigasi/Remediasi", patterns: [/mitigasi/i, /remediasi/i, /pencegahan/i, /kode aman/i] },
  { id: "references", label: "Referensi", patterns: [/referensi/i, /sumber belajar/i] },
];
