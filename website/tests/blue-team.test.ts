import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getContentIndex } from "@/lib/content";
import { getGlossary } from "@/lib/content/reference";
import { extractQuizSources, parseQuizSource } from "@/lib/quiz/parse";
import { checkBlueTeam } from "@/lib/blue/check";
import { getDownloads, getLab, getLabs, getTemplates, labSearchSections, readLabDoc } from "@/lib/blue/data";
import { compute, isCorrect, parseCsv, parseFile, parseJsonl, parseNumber, type Files } from "@/lib/blue/engine";
import { BLUE_GLOSSARY_DOC, LEVELS, MODULE_IDS, PLACEMENT_DOC, TOOLS_INDEX } from "@/lib/blue/levels";
import { DATA_SETS, labProgressSchema, labStatus, type DataSet } from "@/lib/blue/schema";

/** Test jalur Blue Team: isi sesuai spesifikasi, kunci lab benar, dan solusi tidak bocor ke pencarian. */
const idx = getContentIndex();
const blue = idx.docs.filter((d) => d.track === "blue");
const { labs } = getLabs();

function filesOf(id: string, set: DataSet): Files {
  const lab = getLab(id)!;
  return Object.fromEntries(
    lab.files.filter((f) => /\.(csv|jsonl)$/.test(f.name)).map((f) => [f.name, parseFile(f.name, fs.readFileSync(path.join(idx.root, lab.dir, "data", set, f.name), "utf8"))]),
  );
}

describe("cakupan jalur Blue Team", () => {
  it("tidak ada masalah pada paket praktik, pemetaan modul, dan tautannya", () => {
    expect(checkBlueTeam().issues).toEqual([]);
  });

  it("memiliki 24 modul inti, 24 lab, 4 proyek, dan 4 pendalaman", () => {
    expect(MODULE_IDS).toHaveLength(24);
    expect(labs.filter((l) => l.kind === "lab").map((l) => l.module).sort()).toEqual([...MODULE_IDS].sort());
    expect(labs.filter((l) => l.id.startsWith("PRO-"))).toHaveLength(4);
    expect(labs.filter((l) => l.id.startsWith("SP-"))).toHaveLength(4);
  });

  it("memiliki 10 panduan alat, minimal 3 studi kasus, 4 proyek, 4 pendalaman, dan 12 templat", () => {
    const inFolder = (f: string) => blue.filter((d) => d.relPath.startsWith(`blue-team/${f}/`) && !d.relPath.endsWith("/INDEX.md"));
    expect(inFolder("07-panduan-alat")).toHaveLength(10);
    expect(inFolder("08-studi-kasus").length).toBeGreaterThanOrEqual(3);
    expect(inFolder("09-pendalaman")).toHaveLength(4);
    expect(inFolder("10-proyek-akhir")).toHaveLength(4);
    expect(getTemplates()).toHaveLength(12);
    for (const id of [TOOLS_INDEX, PLACEMENT_DOC, BLUE_GLOSSARY_DOC]) expect(idx.byId.has(id), id).toBe(true);
  });

  it("setiap modul memiliki frontmatter bukti dan tautan ke lab-nya", () => {
    for (const m of MODULE_IDS) {
      const doc = blue.find((d) => d.frontmatter.moduleId === m)!;
      const lab = labs.find((l) => l.kind === "lab" && l.module === m)!;
      for (const k of ["competency", "evidence", "passCriteria", "versions", "verified"]) expect(doc.frontmatter[k as keyof typeof doc.frontmatter], `${m}.${k}`).toBeTruthy();
      expect(doc.body, m).toContain(lab.href);
    }
  });

  it("setiap panduan alat menyatakan status pengujiannya", () => {
    for (const d of blue.filter((x) => x.relPath.startsWith("blue-team/07-panduan-alat/") && x.id !== TOOLS_INDEX)) {
      expect(d.body, d.id).toContain("## Status pengujian");
      expect(d.body, d.id).toMatch(/LULUS|BELUM DIUJI/);
    }
  });

  it("kuis: tes penempatan dan satu set per tingkat, semuanya sah", () => {
    const quizzes = blue.filter((d) => (d.quizIds?.length ?? 0) > 0);
    expect(quizzes).toHaveLength(1 + LEVELS.length);
    for (const d of quizzes) for (const src of extractQuizSources(d.body)) {
      const r = parseQuizSource(src);
      expect(r.ok, `${d.relPath}: ${r.ok ? "" : r.error}`).toBe(true);
    }
  });

  it("kamus memiliki ringkasan untuk setiap istilah", () => {
    const terms = getGlossary(BLUE_GLOSSARY_DOC);
    expect(terms.length).toBeGreaterThanOrEqual(80);
    expect(terms.filter((t) => !t.summary.trim()).map((t) => t.term)).toEqual([]);
  });
});

describe("kunci BT-001 dihitung tangan dari events.csv", () => {
  // E01..E07 dibaca satu per satu; E02 terkirim dua kali; status E05 kosong.
  const expected: Record<string, string> = { t1: "8", t2: "7", t3: "E02", t4: "E05", t5: "09.00.03", t6: "E01, E02, E04, E06", t7: "50%", t8: "2" };
  const lab = getLab("bt-001")!;
  const files = filesOf("bt-001", "utama");
  it.each(lab.tasks.map((t) => [t.id, t] as const))("%s", (id, t) => {
    expect(isCorrect(t.type, expected[id]!, compute(t.calc, files), t.tolerance)).toBe(true);
  });
  it("menolak jawaban yang menghitung kiriman ganda", () => {
    const t = lab.tasks.find((x) => x.id === "t2")!;
    expect(isCorrect(t.type, "8", compute(t.calc, files), t.tolerance)).toBe(false);
  });
});

describe("kunci semua lab sama dengan nilai acuan periksa.py", () => {
  it.each(labs.map((l) => [l.id, l] as const))("%s", (id, lab) => {
    const ref = JSON.parse(fs.readFileSync(path.join(idx.root, lab.dir, "checks", "checks.json"), "utf8")) as { expected: Record<DataSet, Record<string, unknown>> };
    for (const set of DATA_SETS) {
      const files = filesOf(id, set);
      for (const t of lab.tasks) {
        const want = ref.expected[set][t.id];
        const text = Array.isArray(want) ? want.join(", ") || "-" : String(want);
        expect(isCorrect(t.type, text, compute(t.calc, files), t.tolerance), `${id} ${set} ${t.id}`).toBe(true);
      }
    }
  });
  it("jawaban utama dan varian tidak identik pada satu lab pun", () => {
    for (const lab of labs) {
      const a = lab.tasks.map((t) => JSON.stringify(compute(t.calc, filesOf(lab.id, "utama"))));
      const b = lab.tasks.map((t) => JSON.stringify(compute(t.calc, filesOf(lab.id, "varian"))));
      expect(a, lab.id).not.toEqual(b);
    }
  });
});

describe("mesin lab", () => {
  it("membaca CSV dengan BOM, tanda kutip, koma, dan baris baru di dalam sel", () => {
    expect(parseCsv('\uFEFFa,b\r\n1,"x, ""y""\nz"\r\n')).toEqual([{ a: "1", b: 'x, "y"\nz' }]);
  });
  it("melaporkan baris JSONL yang rusak tanpa menghentikan baris lain", () => {
    const r = parseJsonl('{"a":1}\n{rusak\n{"a":2}\n');
    expect(r.rows.map((x) => x.a)).toEqual(["1", "2"]);
    expect(r.rejected).toEqual([2]);
  });
  it("menerima koma atau titik desimal dan tanda persen", () => {
    expect([parseNumber("50,5"), parseNumber("50.5"), parseNumber("50%")]).toEqual([50.5, 50.5, 50]);
    expect(parseNumber("banyak")).toBeNaN();
  });
  it("membedakan himpunan dan urutan", () => {
    expect(isCorrect("set", "b, a", ["A", "B"])).toBe(true);
    expect(isCorrect("order", "b, a", ["A", "B"])).toBe(false);
    expect(isCorrect("set", "tidak ada", [])).toBe(true);
    expect(isCorrect("set", "", [])).toBe(false);
  });
});

describe("keamanan dan kejujuran data", () => {
  it("solusi, petunjuk, dan rubrik tidak masuk pencarian", () => {
    const text = labSearchSections(idx.root).map((s) => s.text).join("\n");
    for (const lab of labs) {
      const line = readLabDoc(lab, "solution.md").split("\n").find((l) => l.length > 60 && !l.startsWith(">") && !l.startsWith("#"));
      if (line) expect(text.includes(line.slice(0, 60)), lab.id).toBe(false);
    }
    expect(idx.docs.some((d) => d.relPath.startsWith("blue-team/labs/") || d.relPath.startsWith("blue-team/templat/"))).toBe(false);
  });
  it("unduhan hanya memuat paket lab dan templat", () => {
    const keys = [...getDownloads().keys()];
    expect(keys.length).toBeGreaterThan(200);
    expect(keys.filter((k) => !/^(labs|templat)\//.test(k) || k.includes(".."))).toEqual([]);
  });
  it("setiap ID bukti pada templat terisi ada di data lab yang dirujuk", () => {
    const source: Record<string, string[]> = {
      "tiket-triase": ["BT-001"], kronologi: ["PRO-3"], "daftar-bukti": ["BT-E2"], "catatan-shift": ["BT-C3"], "formulir-eskalasi": ["BT-C3"], "laporan-insiden-teknis": ["PRO-3"],
      "ringkasan-eksekutif": ["PRO-3"], "spesifikasi-deteksi": ["BT-D1"], "playbook-respons": ["BT-E1"], "rencana-pemulihan": ["BT-E3"], "tinjauan-pascainsiden": ["BT-E1"], "readme-portofolio": ["BT-D1"],
    };
    for (const t of getTemplates()) {
      const data = source[t.slug]!.map((id) => {
        const dir = path.join(idx.root, getLab(id)!.dir, "data", "contoh");
        return fs.readdirSync(dir).filter((f) => /\.(csv|jsonl|txt|yml)$/.test(f)).map((f) => fs.readFileSync(path.join(dir, f), "utf8")).join("\n");
      }).join("\n");
      const ids = t.filled.match(/\b(?:E2\d|EV-\d{3}|CoC-\d{3}|GW\d{4}|r3-\d{3}|T-2\d\d|B-2\d\d|F3\d\d|I3\d\d|U3\d\d|K30\d\d|CHG-\d{3,4})\b/g) ?? [];
      for (const id of new Set(ids)) expect(data.includes(id), `${t.slug}: ${id}`).toBe(true);
    }
  });
  it("data lab hanya memakai alamat dan domain dokumentasi", () => {
    const bad: string[] = [];
    for (const [key, { abs }] of getDownloads()) {
      if (!/\/data\/.*\.(csv|jsonl|log|txt|eml)$/.test(key)) continue;
      const text = fs.readFileSync(abs, "utf8");
      for (const ip of text.match(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g) ?? []) if (!/^(10\.|127\.|192\.0\.2\.|198\.51\.100\.|203\.0\.113\.)/.test(ip)) bad.push(`${key}: ${ip}`);
      for (const mail of text.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? []) if (!mail.endsWith(".example")) bad.push(`${key}: ${mail}`);
    }
    expect(bad).toEqual([]);
  });
});

describe("status praktik", () => {
  it("tidak menyatakan lulus tanpa ulasan manusia", () => {
    const at = "2026-01-05T02:00:00.000Z";
    const p = labProgressSchema.parse({ startedAt: at, updatedAt: at });
    expect(labStatus(undefined)).toBe("belum");
    expect(labStatus(p)).toBe("dikerjakan");
    expect(labStatus({ ...p, practicedAt: at })).toBe("praktik selesai");
    expect(labStatus({ ...p, reviewRequestedAt: at })).toBe("menunggu ulasan");
    expect(labStatus({ ...p, reviewRequestedAt: at, review: { score: 80, reviewer: "Mentor", at } })).toBe("sudah diulas");
  });
});
