/** Enam tingkat dan 24 modul inti. ID stabil — dipakai frontmatter `moduleId`, lab, dan progres. */
export const LEVELS = [
  { id: "A", folder: "blue-team/01-fondasi", title: "Tingkat A — Fondasi", outcome: "Mengenali aset, alur jaringan, sistem operasi, dan arti sebuah catatan log.", modules: ["A1", "A2", "A3", "A4"] },
  { id: "B", folder: "blue-team/02-telemetri", title: "Tingkat B — Telemetri", outcome: "Membaca bukti dari Windows, Linux, jaringan, web, API, dan Android.", modules: ["B1", "B2", "B3", "B4"] },
  { id: "C", folder: "blue-team/03-operasi-soc", title: "Tingkat C — Operasi SOC", outcome: "Mengelola mutu log, SIEM, antrean tiket, email, dan identitas.", modules: ["C1", "C2", "C3", "C4"] },
  { id: "D", folder: "blue-team/04-deteksi", title: "Tingkat D — Deteksi", outcome: "Merancang, mengukur, dan memelihara deteksi serta memburu bukti.", modules: ["D1", "D2", "D3", "D4"] },
  { id: "E", folder: "blue-team/05-respons", title: "Tingkat E — Respons & Pemulihan", outcome: "Menangani insiden, menjaga bukti, memulihkan layanan, dan memperkuat sistem.", modules: ["E1", "E2", "E3", "E4"] },
  { id: "F", folder: "blue-team/06-lanjutan", title: "Tingkat F — Cloud, Otomasi & Tata Kelola", outcome: "Meninjau cloud dan container, mengotomasi dengan aman, dan merancang SOC.", modules: ["F1", "F2", "F3", "F4"] },
] as const;

export const MODULE_IDS: string[] = LEVELS.flatMap((l) => [...l.modules]);
export const TOOLS_INDEX = "blue-team/07-panduan-alat/INDEX.md";
export const PLACEMENT_DOC = "blue-team/12-evaluasi/tes-penempatan.md";
export const BLUE_GLOSSARY_DOC = "blue-team/11-kamus/INDEX.md";
