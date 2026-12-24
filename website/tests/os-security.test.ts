import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getContentIndex } from "@/lib/content";
import { getGlossary } from "@/lib/content/reference";
import { extractQuizSources, parseQuizSource } from "@/lib/quiz/parse";
import { getCases, getCheatSheets, getCommands, getComparison, getDataset, getInterview, getOsLabs, getOsPaths, getTroubleshooting, OS_GLOSSARY_DOC, OS_ROOT } from "@/lib/os/data";
import { createShell, CHALLENGES, OUTPUT_QUESTIONS, PRACTICE } from "@/lib/os/sim/scenario";
import type { ShellId } from "@/lib/os/sim/core";

/** Test jalur OS Security: cakupan isi, kejujuran label, dan keamanan simulator. */
const idx = getContentIndex();
const os = idx.docs.filter((d) => d.track === "os");
const data = getDataset();
const commands = getCommands();

describe("cakupan materi", () => {
  it("memiliki semua modul beserta artikel, lab, dan ujinya", () => {
    const paths = getOsPaths();
    expect(paths.map((p) => p.modules.length)).toEqual([11, 7, 6, 3, 1]);
    const mods = paths.flatMap((p) => p.modules);
    const codes = new Set(mods.map((m) => m.code.match(/\d+/)![0]));
    expect(codes.size).toBe(25);
    for (const m of mods) {
      expect(m.articles.length, m.code).toBeGreaterThan(0);
      expect(m.lab, m.code).toBeDefined();
      expect(m.quiz?.quizIds.length, m.code).toBe(8);
    }
  });

  it("tidak memiliki masalah konten", () => {
    expect(idx.issues.filter((i) => i.docId?.startsWith(OS_ROOT) && i.level !== "info")).toEqual([]);
  });

  it("mendokumentasikan setiap command secara lengkap", () => {
    expect(commands.filter((c) => c.os === "linux")).toHaveLength(108);
    expect(commands.filter((c) => c.os === "cmd")).toHaveLength(36);
    expect(commands.filter((c) => c.os === "powershell")).toHaveLength(21);
    for (const c of commands) {
      const d = idx.byId.get(c.id)!;
      expect(c.synopsis && c.category && c.description && c.privilege, c.id).toBeTruthy();
      expect(d.quizIds, c.id).toHaveLength(1);
      expect(d.body, c.id).not.toContain("(belum direkam)");
      expect(Array.isArray(d.frontmatter.spec) && (d.frontmatter.spec as unknown[]).length, c.id).toBeGreaterThan(0);
    }
  });

  it("setiap lab memuat semua bagian wajib dan status pengujian", () => {
    const labs = getOsLabs();
    expect(labs).toHaveLength(25);
    for (const l of labs) {
      const body = idx.byId.get(l.id)!.body;
      for (const h of ["Informasi lab", "Tujuan", "Langkah", "Interpretasi", "Troubleshooting", "Pembersihan", "Pertanyaan evaluasi", "Rubrik penilaian"]) expect(body, `${l.labId} ${h}`).toContain(`## ${h}`);
      expect(body).toContain("<summary>Pembahasan</summary>");
      expect(body).not.toContain("(belum direkam)");
      expect(body, l.labId).toContain(l.verified === "tested" ? "**Diuji**" : "**Belum diuji langsung.**");
    }
  });

  it("menyembunyikan solusi studi kasus dan memberi label simulasi", () => {
    const cases = getCases();
    expect(cases).toHaveLength(10);
    for (const c of cases) {
      const body = idx.byId.get(c.id)!.body;
      expect(body.match(/<details>/g), c.id).toHaveLength(4);
      expect(body.slice(0, body.indexOf("<details>")), c.id).not.toMatch(/Akar permasalahan|\*\*Solusi/);
      expect(body).toContain("simulasi");
    }
  });

  it("tabel perbandingan, gejala, cheat sheet, glosarium, dan wawancara terbaca", () => {
    const cmp = getComparison().flatMap((g) => g.rows);
    expect(cmp).toHaveLength(59);
    for (const r of cmp) expect(r, r[0]!.text).toHaveLength(5);
    expect(cmp.flat().filter((c) => c.href).length).toBeGreaterThan(100);
    const tr = getTroubleshooting().flatMap((g) => g.rows);
    expect(tr).toHaveLength(30);
    for (const r of tr) expect(r[3]!.href, r[0]!.text).toBeTruthy();
    for (const s of getCheatSheets()) for (const g of s.groups) for (const r of g.rows) expect(r, r[0]!.text).toHaveLength(2);
    expect(getGlossary(OS_GLOSSARY_DOC)).toHaveLength(59);
    for (const t of getGlossary(OS_GLOSSARY_DOC)) expect(t.links.length, t.term).toBe(1);
    const iv = getInterview();
    expect(iv).toHaveLength(22);
    for (const q of iv) expect(q.answer && q.level && q.link, q.question).toBeTruthy();
  });
});

describe("uji pemahaman", () => {
  const docs = os.filter((d) => d.relPath.includes("/assessments/uji-"));
  const all = docs.flatMap((d) => extractQuizSources(d.body).map((s) => ({ doc: d.id, q: parseQuizSource(typeof s === "string" ? s : (s as { source: string }).source) })));

  it("200 soal valid dengan referensi, rekomendasi, dan lima tingkat per modul", () => {
    expect(docs).toHaveLength(25);
    expect(all).toHaveLength(200);
    for (const { doc, q } of all) {
      expect(q.ok, doc).toBe(true);
      if (!q.ok) continue;
      expect(q.question.ref && q.question.review, q.question.id).toBeTruthy();
    }
    for (const d of docs) {
      const lv = new Set(all.filter((x) => x.doc === d.id).map((x) => (x.q.ok ? x.q.question.level : "")));
      expect([...lv].filter((l) => l === "beginner" || l === "expert"), d.id).toHaveLength(2);
    }
  });

  it("posisi jawaban benar tersebar", () => {
    const pos = [0, 0, 0];
    for (const { q } of all) if (q.ok && "options" in q.question) pos[q.question.options.findIndex((o) => o.correct)]!++;
    const n = pos.reduce((a, b) => a + b, 0);
    for (const p of pos) expect(p / n).toBeGreaterThan(0.2);
  });
});

describe("privasi dan batas cakupan", () => {
  it("tidak memuat identitas komputer penyusun", () => {
    const names = [process.env.COMPUTERNAME, process.env.USERNAME].filter((x): x is string => !!x && x.length > 1);
    for (const d of os) {
      for (const n of names) expect(new RegExp(`(?:Users[\\\\/]|\\\\|@|Host Name:\\s*)${n}\\b`, "i").test(d.source), `${d.id} memuat ${n.length} huruf nama asli`).toBe(false);
      expect(d.source, d.id).not.toMatch(/\b192\.168\.(?!0\.0\b)\d+\.\d+\b/);
    }
  });
});

describe("simulator terminal", () => {
  const sh = (id: ShellId) => createShell(id, data);
  const out = (id: ShellId, ...c: string[]) => {
    const s = sh(id);
    return c.map((x) => s.run(x)).at(-1)!;
  };

  it("setiap latihan belum lulus di awal dan lulus dengan penyelesaiannya", () => {
    for (const t of [...PRACTICE, ...CHALLENGES]) {
      const s = createShell(t.shell, data, "setup" in t ? (t as (typeof CHALLENGES)[number]).setup : undefined);
      expect(t.check({ shell: s, last: "", out: "" }), t.id).toBe(false);
      let o = "";
      for (const c of t.solution) o = s.run(c).out;
      expect(t.check({ shell: s, last: t.solution.at(-1)!, out: o }), t.id).toBe(true);
      for (const r of t.refs) expect(commands.some((c) => c.id.endsWith(`/command-reference/${r}.md`)), `${t.id} ${r}`).toBe(true);
    }
    for (const q of OUTPUT_QUESTIONS) {
      expect(q.options.filter((x) => x.correct), q.id).toHaveLength(1);
      for (const r of q.refs) expect(commands.some((c) => c.id.endsWith(`/command-reference/${r}.md`)), `${q.id} ${r}`).toBe(true);
    }
  });

  it("tantangan tidak lulus dengan jalan pintas yang tidak aman", () => {
    const perm = CHALLENGES.find((c) => c.id === "x-perm")!;
    const s = createShell("bash", data, perm.setup);
    s.run("sudo chmod 777 /srv/aplikasi/app.conf");
    s.run("sudo systemctl start aplikasi");
    expect(s.machine.service("aplikasi")!.state).toBe("running");
    expect(perm.check({ shell: s, last: "", out: "" })).toBe(false);
    const web = CHALLENGES.find((c) => c.id === "x-web")!;
    const w = createShell("bash", data, web.setup);
    w.run("sudo systemctl start nginx");
    expect(web.check({ shell: w, last: "", out: "" })).toBe(false);
  });

  it("hasilnya cocok dengan rekaman lab pada dataset yang sama", () => {
    expect(out("bash", "awk -F, 'NR>1 {t+=$5} END {print t}' data/pegawai.csv").out).toBe("66200000");
    expect(out("bash", "awk '{print $9}' log/akses.log | sort | uniq -c | sort -rn").out.split("\n").map((l) => l.trim())).toEqual(["6 200", "4 401", "3 503", "1 404", "1 304", "1 302"]);
    expect(out("cmd", 'find /c "Failed password" log\\auth.log').out).toContain(": 4");
    expect(out("powershell", "Import-Csv data\\pegawai.csv | Measure-Object gaji -Average").out).toContain("8275000");
    expect(out("powershell", "(Get-Content data\\server.json -Raw | ConvertFrom-Json).server | Where-Object disk_persen -gt 90 | Select-Object nama").out).toContain("web-02");
  });

  it("menolak command di luar allowlist, substitusi, dan nama bawaan JavaScript", () => {
    for (const c of ["python3 -c 1", "node", "bash -c ls", "eval ls", "constructor", "__proto__", "hasOwnProperty", "nc localhost"]) expect(out("bash", c).code, c).toBe(127);
    for (const c of ["$(id)", "`id`", 'echo "$(id)"', "sleep 1 &"]) expect(out("bash", c).code, c).not.toBe(0);
    for (const c of ["powershell ls", "format c:", "reg query HKLM", "constructor", "toString"]) expect(out("cmd", c).unknown, c).toBeTruthy();
    for (const c of ["Invoke-Expression 'ls'", "iex ls", "Start-Process calc", "constructor", "Invoke-WebRequest http://localhost"]) expect(out("powershell", c).unknown, c).toBeTruthy();
    for (const c of ["[System.IO.File]::ReadAllText('C:\\x')", "$x = 1", "& ls", ". .\\a.ps1"]) expect(out("powershell", c).code, c).toBe(1);
  });

  it("tetap di dalam filesystem virtual dan menegakkan permission", () => {
    expect(out("bash", "cat ../../../../../../etc/hostname").out).toBe("lab01");
    expect(out("bash", "cat /etc/shadow").out).toContain("Permission denied");
    expect(out("bash", "rm -rf /etc", "ls /etc").out).toContain("passwd");
    expect(out("bash", "rm -rf /").code).not.toBe(0);
    expect(out("bash", "curl http://example.com").out).toContain("tidak memiliki jaringan");
    expect(out("cmd", "type D:\\rahasia.txt").code).not.toBe(0);
    expect(out("powershell", "Get-Content C:\\Windows\\System32\\drivers\\etc\\hosts").code).toBe(1);
  });

  it("membatasi input, ukuran, dan regex berat; tidak pernah melempar exception", () => {
    expect(out("bash", "a".repeat(600)).out).toContain("dibatasi");
    const t = performance.now();
    expect(out("bash", "grep -E '(a+)+$' catatan.txt").code).toBe(2);
    expect(performance.now() - t).toBeLessThan(500);
    const bits = ["ls", "|", ">", "&&", "'", '"', "$", "{", "}", "(", ")", "\\", "*", "cat", "-n", ";", "log", "%A%", "Where-Object", "dir", "/s", "..", "awk", "sed", "find", "#", "~", "é"];
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const id of ["bash", "cmd", "powershell"] as const) {
      const s = sh(id);
      for (let i = 0; i < 1500; i++) {
        const line = Array.from({ length: 1 + Math.floor(rnd() * 7) }, () => bits[Math.floor(rnd() * bits.length)]).join(rnd() > 0.3 ? " " : "");
        expect(() => s.run(line), `${id}: ${line}`).not.toThrow();
      }
    }
  });

  it("kode simulator tidak memakai eval, proses, jaringan, atau filesystem host", () => {
    const dir = path.resolve(__dirname, "../src/lib/os/sim");
    for (const f of fs.readdirSync(dir)) {
      const src = fs.readFileSync(path.join(dir, f), "utf8");
      expect(src, f).not.toMatch(/\beval\(|new Function|child_process|from "node:|require\(|\bfetch\(|XMLHttpRequest|WebSocket|import\(|localStorage|document\./);
    }
    for (const f of ["terminal.tsx", "terminal-client.tsx"]) expect(fs.readFileSync(path.resolve(__dirname, "../src/components/os", f), "utf8")).not.toContain("dangerouslySetInnerHTML");
  });
});
