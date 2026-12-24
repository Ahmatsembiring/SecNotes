import { bytes, cloneNode, escapeRe, globToRegex, limit, lines, MAX_INPUT, mkdir, mkfile, SimError, safeRegex, unlines, type DirNode, type FsNode, type Machine, type RunResult, type Service, type Shell } from "./core";

interface Word {
  text: string;
  /** Pola glob bila ada karakter wildcard yang tidak dikutip. */
  glob?: boolean;
  op?: boolean;
}
interface Ctx {
  args: string[];
  stdin: string;
  root: boolean;
  /** Output langsung ke layar (bukan pipe/file): ls menulis beberapa nama per baris. */
  tty: boolean;
  err: (m: string) => void;
}
type Cmd = (c: Ctx) => string | { out: string; code: number };

const OPS = ["&&", "||", "2>&1", "2>>", "2>", "&>", ">>", ">", "<", "|", ";", "&"];

/** Tokenizer terbatas: kutip, escape, $VAR, dan operator. Substitusi command ditolak dengan jelas. */
export function tokenize(line: string, vars: (n: string) => string): Word[] {
  const out: Word[] = [];
  let cur = "";
  let has = false;
  let glob = false;
  const push = () => {
    if (has) out.push({ text: cur, glob });
    cur = "";
    has = false;
    glob = false;
  };
  const variable = (i: number): number => {
    if (line[i + 1] === "(") throw new SimError("Simulator tidak mendukung $( ); jalankan command-nya terpisah.", 2);
    const m = line.slice(i + 1).match(/^(?:\{([A-Za-z_]\w*)\}|([A-Za-z_]\w*|\?|\$))/);
    if (!m) {
      cur += "$";
      return i;
    }
    cur += vars(m[1] ?? m[2]!);
    return i + m[0].length;
  };
  for (let i = 0; i < line.length; i++) {
    const c = line[i]!;
    if (c === "'") {
      const e = line.indexOf("'", i + 1);
      if (e < 0) throw new SimError("Tanda kutip ' belum ditutup", 2);
      cur += line.slice(i + 1, e);
      has = true;
      i = e;
    } else if (c === '"') {
      has = true;
      for (i++; line[i] !== '"'; i++) {
        if (i >= line.length) throw new SimError('Tanda kutip " belum ditutup', 2);
        if (line[i] === "\\" && /["\\$`]/.test(line[i + 1] ?? "")) cur += line[++i];
        else if (line[i] === "$") i = variable(i);
        else if (line[i] === "`") throw new SimError("Simulator tidak mendukung backtick.", 2);
        else cur += line[i];
      }
    } else if (c === "\\") {
      cur += line[++i] ?? "";
      has = true;
    } else if (c === "$") {
      has = true;
      i = variable(i);
    } else if (c === "`") throw new SimError("Simulator tidak mendukung backtick.", 2);
    else if (/\s/.test(c)) push();
    else if (c === "#" && !has) break;
    else {
      const op = OPS.find((o) => line.startsWith(o, i) && (!o.startsWith("2") || !has));
      if (op) {
        push();
        out.push({ text: op, op: true });
        i += op.length - 1;
      } else {
        if (c === "*" || c === "?") glob = true;
        cur += c;
        has = true;
      }
    }
  }
  push();
  return out;
}

/** Pisahkan opsi pendek gabungan (-la) dari argument. `withVal` = opsi yang memakai nilai. */
function opts(args: string[], withVal = "", known?: string): { f: Set<string>; v: Record<string, string>; rest: string[] } {
  const f = new Set<string>();
  const v: Record<string, string> = {};
  const rest: string[] = [];
  let end = false;
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!;
    if (end || !a.startsWith("-") || a === "-") rest.push(a);
    else if (a === "--") end = true;
    else if (a.startsWith("--")) f.add(a.slice(2));
    else
      for (let j = 1; j < a.length; j++) {
        const o = a[j]!;
        if (withVal.includes(o)) {
          v[o] = a.slice(j + 1) || (args[++i] ?? "");
          break;
        }
        if (known && !known.includes(o)) throw new SimError(`invalid option -- '${o}' (atau belum didukung simulator)`, 2);
        f.add(o);
      }
  }
  return { f, v, rest };
}

const modeStr = (n: FsNode) => (n.type === "dir" ? "d" : "-") + [6, 3, 0].map((s) => ["r", "w", "x"].map((c, i) => ((n.mode >> s) & (4 >> i) ? c : "-")).join("")).join("");
const human = (n: number) => (n < 1024 ? String(n) : n < 1048576 ? (n / 1024).toFixed(1) + "K" : (n / 1048576).toFixed(1) + "M");

export class BashShell implements Shell {
  id = "bash" as const;
  cwd = ["home", "siswa", "latihan"];
  last = 0;
  history: string[] = [];
  vars: Record<string, string> = { HOME: "/home/siswa", USER: "siswa", SHELL: "/bin/bash", PATH: "/usr/local/bin:/usr/bin:/bin", LANG: "C.UTF-8" };

  constructor(public machine: Machine) {}

  prompt() {
    const p = "/" + this.cwd.join("/");
    return `siswa@lab01:${p.replace(/^\/home\/siswa(?=\/|$)/, "~")}$ `;
  }
  commands() {
    return Object.keys(this.table).sort();
  }

  private node(p: string, root = false): FsNode {
    const parts = this.machine.resolve(this.cwd, p);
    let cur: FsNode = this.machine.root;
    for (const s of parts) {
      if (cur.type !== "dir") throw new SimError("Not a directory");
      if (!this.machine.can(cur, 1, root)) throw new SimError("Permission denied");
      const nx = cur.children.get(s);
      if (!nx) throw new SimError("No such file or directory");
      cur = nx;
    }
    return cur;
  }
  private read(p: string, root = false): string {
    const n = this.node(p, root);
    if (n.type === "dir") throw new SimError("Is a directory");
    if (!this.machine.can(n, 4, root)) throw new SimError("Permission denied");
    return n.content;
  }
  /** Baca semua file argument, atau stdin bila tidak ada. */
  private inputs(c: Ctx, name: string, files: string[]): { name: string; text: string }[] {
    if (!files.length) return [{ name: "", text: c.stdin }];
    const r: { name: string; text: string }[] = [];
    for (const f of files) {
      try {
        r.push({ name: f, text: f === "-" ? c.stdin : this.read(f, c.root) });
      } catch (e) {
        c.err(`${name}: ${f}: ${(e as Error).message}`);
      }
    }
    return r;
  }
  private expand(w: Word): string[] {
    if (!w.glob) return [/^~(?=\/|$)/.test(w.text) ? w.text.replace("~", "/home/siswa") : w.text];
    const i = w.text.lastIndexOf("/");
    const dir = i < 0 ? "" : w.text.slice(0, i + 1);
    if (/[*?]/.test(dir)) return [w.text];
    const d = this.machine.get(this.machine.resolve(this.cwd, dir || "."));
    if (d?.type !== "dir") return [w.text];
    const pat = w.text.slice(i + 1);
    const re = globToRegex(pat);
    const hit = [...d.children.keys()].filter((k) => re.test(k) && (pat.startsWith(".") || !k.startsWith("."))).sort();
    return hit.length ? hit.map((h) => dir + h) : [w.text];
  }

  run(line: string): RunResult {
    if (line.length > MAX_INPUT) return { out: `Input dibatasi ${MAX_INPUT} karakter.`, code: 2 };
    if (line.trim()) this.history.push(line.trim());
    let out = "";
    try {
      const assign = line.trim().match(/^([A-Za-z_]\w*)=(\S*|"[^"]*"|'[^']*')$/);
      if (assign) {
        this.vars[assign[1]!] = assign[2]!.replace(/^(["'])(.*)\1$/, "$2");
        this.last = 0;
        return { out: "", code: 0 };
      }
      const words = tokenize(line, (n) => (n === "?" ? String(this.last) : n === "$" ? "4242" : n === "PWD" ? "/" + this.cwd.join("/") : (this.vars[n] ?? "")));
      // pisah daftar command menurut ; && ||
      let join = ";";
      let seg: Word[] = [];
      const flush = (next: string): RunResult | undefined => {
        const skip = (join === "&&" && this.last !== 0) || (join === "||" && this.last === 0);
        if (seg.length && !skip) {
          const r = this.pipeline(seg);
          out += r.out;
          this.last = r.code;
          if (r.clear || r.unknown) return { ...r, out };
        } else if (!seg.length && (next === "&&" || next === "||")) throw new SimError(`syntax error near unexpected token \`${next}'`, 2);
        seg = [];
        join = next;
        return undefined;
      };
      for (const w of words) {
        if (w.op && w.text === "&") throw new SimError("Simulator tidak menjalankan proses latar belakang (&).", 2);
        if (w.op && [";", "&&", "||"].includes(w.text)) {
          const stop = flush(w.text);
          if (stop) return { ...stop, out: limit(stop.out) };
        } else seg.push(w);
      }
      const stop = flush(";");
      if (stop) return { ...stop, out: limit(stop.out) };
      return { out: limit(out), code: this.last };
    } catch (e) {
      this.last = e instanceof SimError ? e.code : 1;
      return { out: limit(out + "bash: " + (e as Error).message), code: this.last };
    }
  }

  private pipeline(words: Word[]): RunResult {
    const stages: Word[][] = [[]];
    for (const w of words) if (w.op && w.text === "|") stages.push([]);
    else stages.at(-1)!.push(w);
    let stdin = "";
    let screen = "";
    let code = 0;
    for (const [si, st] of stages.entries()) {
      const args: string[] = [];
      let outFile: { path: string; append: boolean } | null = null;
      let errMode: "screen" | "null" | "out" | string = "screen";
      for (let i = 0; i < st.length; i++) {
        const w = st[i]!;
        if (!w.op) {
          args.push(...this.expand(w));
          continue;
        }
        if (w.text === "2>&1") {
          errMode = "out";
          continue;
        }
        const t = st[++i];
        if (!t || t.op) throw new SimError("syntax error near unexpected token `newline'", 2);
        if (w.text === ">" || w.text === ">>") outFile = { path: t.text, append: w.text === ">>" };
        else if (w.text === "&>") {
          outFile = { path: t.text, append: false };
          errMode = "out";
        } else if (w.text === "<") stdin = this.read(t.text);
        else errMode = t.text === "/dev/null" ? "null" : t.text;
      }
      if (!args.length) throw new SimError("syntax error near unexpected token `|'", 2);
      // seperti shell asli: file tujuan dikosongkan SEBELUM command berjalan
      if (outFile && outFile.path !== "/dev/null") {
        try {
          this.machine.write(this.machine.resolve(this.cwd, outFile.path), "", { append: outFile.append });
        } catch (e) {
          throw new SimError(`${outFile.path}: ${(e as Error).message}`);
        }
      }
      let errs = "";
      const r = this.exec(args, stdin, (m) => (errs += m + "\n"), false, si === stages.length - 1 && !outFile);
      if (r.clear || r.unknown) return r;
      code = r.code || (errs ? 1 : 0);
      if (errMode === "out") {
        r.out = errs + r.out;
      } else if (errMode === "screen") screen += errs;
      else if (errMode !== "null") this.machine.write(this.machine.resolve(this.cwd, errMode), errs);
      if (outFile) {
        if (outFile.path !== "/dev/null") this.machine.write(this.machine.resolve(this.cwd, outFile.path), r.out, { append: true });
        r.out = "";
      }
      stdin = r.out;
      if (si === stages.length - 1) screen += r.out && !r.out.endsWith("\n") ? r.out + "\n" : r.out;
    }
    return { out: screen, code };
  }

  private exec(args: string[], stdin: string, err: (m: string) => void, root = false, tty = true): RunResult {
    const [name, ...rest] = args as [string, ...string[]];
    if (name === "sudo") {
      if (!rest.length) return { out: "usage: sudo command\n", code: 1 };
      if (rest[0] === "-l") return { out: "User siswa may run the following commands on lab01:\n    (ALL : ALL) ALL\n", code: 0 };
      if (rest[0]!.startsWith("-")) throw new SimError("sudo: opsi ini tidak didukung simulator");
      return this.exec(rest, stdin, err, true, tty);
    }
    if (name === "clear") return { out: "", code: 0, clear: true };
    const fn = Object.hasOwn(this.table, name) ? this.table[name] : undefined;
    if (!fn) return { out: `bash: ${name}: command not found\n`, code: 127, unknown: name };
    try {
      const r = fn({ args: rest, stdin, root, tty, err });
      return typeof r === "string" ? { out: r, code: 0 } : r;
    } catch (e) {
      if (!(e instanceof SimError)) throw e;
      err(`${name}: ${e.message}`);
      return { out: "", code: e.code };
    }
  }

  private lsLine(name: string, n: FsNode, h: boolean) {
    const size = n.type === "dir" ? 4096 : bytes(n.content);
    return `${modeStr(n)} ${n.type === "dir" ? 2 : 1} ${n.owner.padEnd(5)} ${n.group.padEnd(6)} ${(h ? human(size) : String(size)).padStart(6)} Dec 20 08:00 ${name}`;
  }
  private walk(p: string, n: FsNode, f: (p: string, n: FsNode, depth: number) => void, depth = 0) {
    f(p, n, depth);
    if (n.type === "dir") for (const k of [...n.children.keys()].sort()) this.walk(p.replace(/\/$/, "") + "/" + k, n.children.get(k)!, f, depth + 1);
  }
  private svc(name: string | undefined): Service {
    const s = name ? this.machine.service(name) : undefined;
    if (!s) throw new SimError(`Unit ${name ?? ""}.service could not be found.`, 4);
    return s;
  }

  private table: Record<string, Cmd> = {
    pwd: () => "/" + this.cwd.join("/") + "\n",
    cd: ({ args }) => {
      const p = args[0] ?? "~";
      try {
        const n = this.node(p);
        if (n.type !== "dir") throw new SimError("Not a directory");
        if (!this.machine.can(n, 1)) throw new SimError("Permission denied");
      } catch (e) {
        throw new SimError(`${p}: ${(e as Error).message}`);
      }
      this.cwd = this.machine.resolve(this.cwd, p);
      return "";
    },
    ls: (c) => {
      const { f, rest } = opts(c.args, "", "laAh1StrRd");
      const targets = rest.length ? rest : ["."];
      const files: [string, FsNode][] = [];
      const dirs: [string, DirNode][] = [];
      for (const t of targets) {
        try {
          const n = this.node(t, c.root);
          if (n.type === "dir" && !f.has("d")) dirs.push([t, n]);
          else files.push([t, n]);
        } catch (e) {
          c.err(`ls: cannot access '${t}': ${(e as Error).message}`);
        }
      }
      const show = (l: [string, FsNode][]) => {
        const s = [...l].sort((a, b) => (f.has("S") ? size(b[1]) - size(a[1]) : a[0].localeCompare(b[0])));
        if (f.has("r")) s.reverse();
        return f.has("l") ? s.map(([k, n]) => this.lsLine(k, n, f.has("h"))) : f.has("1") || !c.tty ? s.map(([k]) => k) : s.length ? [s.map(([k]) => k).join("  ")] : [];
      };
      const size = (n: FsNode) => (n.type === "dir" ? 4096 : bytes(n.content));
      const out: string[] = show(files);
      for (const [t, d] of dirs) {
        if (!this.machine.can(d, 4, c.root)) {
          c.err(`ls: cannot open directory '${t}': Permission denied`);
          continue;
        }
        const l = [...d.children].filter(([k]) => f.has("a") || f.has("A") || !k.startsWith("."));
        if (dirs.length + files.length > 1) out.push(...(out.length ? [""] : []), `${t}:`);
        if (f.has("l")) out.push(`total ${l.length * 4}`);
        if (f.has("a")) out.push(...(f.has("l") ? [this.lsLine(".", d, f.has("h")), this.lsLine("..", d, f.has("h"))] : [".  .."]));
        out.push(...show(l));
      }
      return unlines(out);
    },
    cat: (c) => {
      const { f, rest } = opts(c.args, "", "n");
      const t = this.inputs(c, "cat", rest).map((x) => x.text).join("");
      return f.has("n") ? unlines(lines(t).map((l, i) => `${String(i + 1).padStart(6)}\t${l}`)) : t;
    },
    head: (c) => this.headTail(c, "head"),
    tail: (c) => this.headTail(c, "tail"),
    wc: (c) => {
      const { f, rest } = opts(c.args, "", "lwc");
      const all = !f.size;
      const rows = this.inputs(c, "wc", rest).map((x) => ({ n: x.name, v: [(x.text.match(/\n/g) ?? []).length, x.text.split(/\s+/).filter(Boolean).length, bytes(x.text)] }));
      if (rows.length > 1) rows.push({ n: "total", v: [0, 1, 2].map((i) => rows.reduce((s, r) => s + r.v[i]!, 0)) });
      return unlines(rows.map((r) => [...r.v.filter((_, i) => all || f.has("lwc"[i]!)).map(String), r.n].filter(Boolean).join(" ")));
    },
    grep: (c) => {
      const { f, v, rest } = opts(c.args, "em", "ivncErRolFwhHq");
      const pat = v.e ?? rest.shift();
      if (pat === undefined) throw new SimError("Usage: grep [OPTION]... PATTERNS [FILE]...", 2);
      let src = f.has("F") ? escapeRe(pat) : pat;
      if (!f.has("E") && !f.has("F")) src = src.replace(/\\([|+?(){}])|([|+?(){}])/g, (_, a?: string, b?: string) => a ?? "\\" + b);
      if (f.has("w")) src = `\\b(?:${src})\\b`;
      const re = safeRegex(src, "g" + (f.has("i") ? "i" : ""));
      const rec = f.has("r") || f.has("R");
      let files = rest;
      if (rec) {
        files = [];
        for (const r of rest.length ? rest : ["."]) this.walk(r, this.node(r, c.root), (p, n) => n.type === "file" && files.push(p));
      }
      const src2 = this.inputs(c, "grep", files);
      const label = (rec || src2.length > 1 || f.has("H")) && !f.has("h");
      const out: string[] = [];
      let total = 0;
      for (const x of src2) {
        let n = 0;
        const max = v.m ? Number(v.m) : Infinity;
        lines(x.text).forEach((l, i) => {
          re.lastIndex = 0;
          if (n >= max || re.test(l) === f.has("v")) return;
          n++;
          if (f.has("c") || f.has("l")) return;
          const pre = (label ? x.name + ":" : "") + (f.has("n") ? `${i + 1}:` : "");
          if (f.has("o") && !f.has("v")) out.push(...[...l.matchAll(re)].filter((m) => m[0]).map((m) => pre + m[0]));
          else out.push(pre + l);
        });
        total += n;
        if (f.has("c")) out.push((label ? x.name + ":" : "") + n);
        if (f.has("l") && n) out.push(x.name);
      }
      return { out: f.has("q") ? "" : unlines(out), code: total ? 0 : 1 };
    },
    sort: (c) => {
      const { f, v, rest } = opts(c.args, "kt", "rnuh");
      const m = v.k?.match(/^(\d+)(?:,\d+)?([nr]*)/);
      const k = m ? Number(m[1]) : 0;
      const num = f.has("n") || f.has("h") || !!m?.[2]?.includes("n");
      const key = (l: string) => (k ? ((v.t ? l.split(v.t) : l.trim().split(/\s+/))[k - 1] ?? "") : l);
      const val = (s: string) => {
        const h = s.trim().match(/^(-?[\d.]+)([KMG]?)/);
        return h ? Number(h[1]) * (f.has("h") ? ({ K: 1024, M: 1048576, G: 1073741824 }[h[2]!] ?? 1) : 1) : 0;
      };
      const cmp = (a: string, b: string) => (num ? val(key(a)) - val(key(b)) : key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0) || (a < b ? -1 : a > b ? 1 : 0);
      let l = this.inputs(c, "sort", rest).flatMap((x) => lines(x.text)).sort(cmp);
      if (f.has("r") || m?.[2]?.includes("r")) l.reverse();
      if (f.has("u")) l = l.filter((x, i) => i === 0 || x !== l[i - 1]);
      return unlines(l);
    },
    uniq: (c) => {
      const { f, rest } = opts(c.args, "", "cdu");
      const g: [string, number][] = [];
      for (const l of this.inputs(c, "uniq", rest).flatMap((x) => lines(x.text))) if (g.at(-1)?.[0] === l) g.at(-1)![1]++;
      else g.push([l, 1]);
      return unlines(g.filter(([, n]) => (f.has("d") ? n > 1 : f.has("u") ? n === 1 : true)).map(([l, n]) => (f.has("c") ? `${String(n).padStart(7)} ${l}` : l)));
    },
    cut: (c) => {
      const { v, rest } = opts(c.args, "dfc", "");
      const spec = v.f ?? v.c;
      if (!spec) throw new SimError("you must specify a list of bytes, characters, or fields");
      const want = (i: number) =>
        spec.split(",").some((r) => {
          const [a, b] = r.split("-");
          return r.includes("-") ? i >= Number(a || 1) && i <= Number(b || Infinity) : i === Number(a);
        });
      const d = v.d ?? "\t";
      return unlines(this.inputs(c, "cut", rest).flatMap((x) => lines(x.text)).map((l) => (v.c ? [...l].filter((_, i) => want(i + 1)).join("") : l.includes(d) ? l.split(d).filter((_, i) => want(i + 1)).join(d) : l)));
    },
    tr: (c) => {
      const { f, rest } = opts(c.args, "", "ds");
      const set = (s: string) => {
        const e = s.replace(/\[:upper:\]/g, "A-Z").replace(/\[:lower:\]/g, "a-z").replace(/\[:digit:\]/g, "0-9").replace(/\\n/g, "\n").replace(/\\t/g, "\t").replace(/\\r/g, "\r");
        return [...e.replace(/([A-Za-z0-9])-([A-Za-z0-9])/g, (_, a: string, b: string) => {
          let r = "";
          for (let i = a.charCodeAt(0); i <= b.charCodeAt(0); i++) r += String.fromCharCode(i);
          return r;
        })];
      };
      const a = set(rest[0] ?? "");
      if (f.has("d")) return [...c.stdin].filter((x) => !a.includes(x)).join("");
      const b = set(rest[1] ?? "");
      if (!b.length && !f.has("s")) throw new SimError("missing operand");
      let s = b.length ? [...c.stdin].map((x) => (a.includes(x) ? (b[Math.min(a.indexOf(x), b.length - 1)] ?? x) : x)) : [...c.stdin];
      if (f.has("s")) s = s.filter((x, i) => i === 0 || x !== s[i - 1] || !(b.length ? b : a).includes(x));
      return s.join("");
    },
    sed: (c) => {
      const { f, rest } = opts(c.args, "", "nEi");
      if (f.has("i")) throw new SimError("-i tidak didukung simulator; alihkan output ke file baru dengan >");
      const sc = rest.shift() ?? "";
      const l = this.inputs(c, "sed", rest).flatMap((x) => lines(x.text));
      let m = sc.match(/^(\d+)(?:,(\d+|\$))?([pd])$/);
      if (m) {
        const inR = (i: number) => i >= Number(m![1]) && i <= (m![2] === "$" ? Infinity : Number(m![2] ?? m![1]));
        return unlines(m[3] === "d" ? l.filter((_, i) => !inR(i + 1)) : f.has("n") ? l.filter((_, i) => inR(i + 1)) : l.flatMap((x, i) => (inR(i + 1) ? [x, x] : [x])));
      }
      m = sc.match(/^s([/|#])((?:(?!\1).)*)\1((?:(?!\1).)*)\1([gi]*)$/);
      if (!m) throw new SimError("hanya s/lama/baru/[g] dan N,Mp / N,Md yang didukung simulator");
      const re = safeRegex(f.has("E") ? m[2]! : m[2]!.replace(/\\([|+?(){}])|([|+?(){}])/g, (_, a?: string, b?: string) => a ?? "\\" + b), m[4]!);
      const to = m[3]!;
      return unlines(l.map((x) => x.replace(re, (hit) => to.replace(/\\?&/g, (q) => (q === "&" ? hit : "&")))));
    },
    awk: (c) => this.awk(c),
    echo: ({ args }) => (args[0] === "-n" ? args.slice(1).join(" ") : args.join(" ") + "\n"),
    mkdir: (c) => {
      const { f, rest } = opts(c.args, "", "pv");
      if (!rest.length) throw new SimError("missing operand");
      for (const p of rest) {
        const parts = this.machine.resolve(this.cwd, p);
        for (let i = f.has("p") ? 1 : parts.length; i <= parts.length; i++) {
          const cur = this.machine.get(parts.slice(0, i));
          if (cur && f.has("p") && cur.type === "dir") continue;
          if (cur) throw new SimError(`cannot create directory '${p}': File exists`);
          try {
            this.machine.put(parts.slice(0, i), mkdir(c.root ? "root" : "siswa"), c.root);
          } catch (e) {
            throw new SimError(`cannot create directory '${p}': ${(e as Error).message}`);
          }
        }
      }
      return "";
    },
    touch: (c) => {
      for (const p of c.args) {
        const parts = this.machine.resolve(this.cwd, p);
        if (!this.machine.get(parts))
          try {
            this.machine.put(parts, mkfile("", c.root ? "root" : "siswa"), c.root);
          } catch (e) {
            throw new SimError(`cannot touch '${p}': ${(e as Error).message}`);
          }
      }
      return "";
    },
    cp: (c) => this.copyMove(c, false),
    mv: (c) => this.copyMove(c, true),
    rm: (c) => {
      const { f, rest } = opts(c.args, "", "rRfiv");
      if (!rest.length) throw new SimError("missing operand");
      const out: string[] = [];
      for (const p of rest) {
        const parts = this.machine.resolve(this.cwd, p);
        const n = this.machine.get(parts);
        if (!parts.length) throw new SimError("it is dangerous to operate recursively on '/'");
        if (!n) {
          if (!f.has("f")) c.err(`rm: cannot remove '${p}': No such file or directory`);
        } else if (n.type === "dir" && !f.has("r") && !f.has("R")) c.err(`rm: cannot remove '${p}': Is a directory`);
        else
          try {
            this.machine.remove(parts, c.root);
            if (f.has("v")) out.push(`removed '${p}'`);
          } catch (e) {
            c.err(`rm: cannot remove '${p}': ${(e as Error).message}`);
          }
      }
      return unlines(out);
    },
    rmdir: (c) => {
      for (const p of c.args) {
        const n = this.node(p, c.root);
        if (n.type !== "dir") throw new SimError(`failed to remove '${p}': Not a directory`);
        if (n.children.size) throw new SimError(`failed to remove '${p}': Directory not empty`);
        this.machine.remove(this.machine.resolve(this.cwd, p), c.root);
      }
      return "";
    },
    chmod: (c) => {
      const [m, ...files] = c.args;
      if (!m || !files.length) throw new SimError("missing operand");
      for (const p of files) {
        const n = this.node(p, c.root);
        if (n.owner !== "siswa" && !c.root) throw new SimError(`changing permissions of '${p}': Operation not permitted`);
        if (/^[0-7]{3,4}$/.test(m)) n.mode = parseInt(m, 8);
        else
          for (const part of m.split(",")) {
            const x = part.match(/^([ugoa]*)([+=-])([rwx]*)$/);
            if (!x) throw new SimError(`invalid mode: '${m}'`);
            const bits = [...x[3]!].reduce((s, ch) => s | { r: 4, w: 2, x: 1 }[ch]!, 0);
            const who = !x[1] || x[1].includes("a") ? "ugo" : x[1];
            for (const w of who) {
              const sh = { u: 6, g: 3, o: 0 }[w]!;
              n.mode = x[2] === "+" ? n.mode | (bits << sh) : x[2] === "-" ? n.mode & ~(bits << sh) : (n.mode & ~(7 << sh)) | (bits << sh);
            }
          }
      }
      return "";
    },
    chown: (c) => {
      const [who, ...files] = c.args.filter((a) => a !== "-R");
      if (!who || !files.length) throw new SimError("missing operand");
      if (!c.root) throw new SimError(`changing ownership of '${files[0]}': Operation not permitted`);
      const [u, g] = who.split(":");
      for (const p of files) {
        const set = (n: FsNode) => {
          if (u) n.owner = u;
          if (g) n.group = g;
        };
        if (c.args.includes("-R")) this.walk(p, this.node(p, true), (_, n) => set(n));
        else set(this.node(p, true));
      }
      return "";
    },
    stat: (c) => unlines(c.args.flatMap((p) => {
      const n = this.node(p, c.root);
      return [`  File: ${p}`, `  Size: ${n.type === "dir" ? 4096 : bytes(n.content)}\t${n.type === "dir" ? "directory" : "regular file"}`, `Access: (0${(n.mode & 0o7777).toString(8)}/${modeStr(n)})  Uid: (${n.owner})   Gid: (${n.group})`];
    })),
    file: (c) => unlines(c.args.map((p) => {
      const n = this.node(p, c.root);
      return `${p}: ${n.type === "dir" ? "directory" : !n.content ? "empty" : /^#!.*bash/.test(n.content) ? "Bourne-Again shell script, ASCII text executable" : /^\s*[[{]/.test(n.content) && p.endsWith(".json") ? "JSON text data" : p.endsWith(".csv") ? "CSV text" : "ASCII text"}`;
    })),
    find: (c) => {
      const a = [...c.args];
      const start = a[0] && !a[0].startsWith("-") ? a.shift()! : ".";
      const tests: ((p: string, n: FsNode, d: number) => boolean)[] = [];
      while (a.length) {
        const o = a.shift()!;
        const v = a.shift();
        if (v === undefined) throw new SimError(`missing argument to '${o}'`);
        if (o === "-name" || o === "-iname") {
          const re = globToRegex(v, o === "-iname");
          tests.push((p) => re.test(p.split("/").at(-1)!));
        } else if (o === "-type") tests.push((_, n) => (v === "d" ? n.type === "dir" : n.type === "file"));
        else if (o === "-maxdepth") tests.push((_, __, d) => d <= Number(v));
        else if (o === "-perm") tests.push((_, n) => (v.startsWith("-") ? (n.mode & parseInt(v.slice(1), 8)) === parseInt(v.slice(1), 8) : n.mode === parseInt(v, 8)));
        else if (o === "-user") tests.push((_, n) => n.owner === v);
        else throw new SimError(`'${o}' tidak didukung simulator (tersedia: -name -iname -type -maxdepth -perm -user)`);
      }
      const out: string[] = [];
      this.walk(start, this.node(start, c.root), (p, n, d) => tests.every((t) => t(p, n, d)) && out.push(p));
      return unlines(out);
    },
    tree: (c) => {
      const root = c.args.find((x) => !x.startsWith("-")) ?? ".";
      const out = [root];
      const go = (d: DirNode, pre: string) => {
        const k = [...d.children.keys()].filter((x) => c.args.includes("-a") || !x.startsWith(".")).sort();
        k.forEach((x, i) => {
          const last = i === k.length - 1;
          out.push(pre + (last ? "└── " : "├── ") + x);
          const n = d.children.get(x)!;
          if (n.type === "dir") go(n, pre + (last ? "    " : "│   "));
        });
      };
      const n = this.node(root, c.root);
      if (n.type === "dir") go(n, "");
      return unlines(out);
    },
    diff: (c) => {
      const [a, b] = c.args.filter((x) => !x.startsWith("-"));
      if (!a || !b) throw new SimError("missing operand", 2);
      const x = lines(this.read(a, c.root));
      const y = lines(this.read(b, c.root));
      const out: string[] = [];
      for (let i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) out.push(`${i + 1}c${i + 1}`, ...(x[i] !== undefined ? ["< " + x[i]] : []), "---", ...(y[i] !== undefined ? ["> " + y[i]] : []));
      return { out: unlines(out), code: out.length ? 1 : 0 };
    },
    du: (c) => {
      const p = c.args.find((x) => !x.startsWith("-")) ?? ".";
      let s = 0;
      this.walk(p, this.node(p, c.root), () => (s += 4));
      return `${s}K\t${p}\n`;
    },
    whoami: (c) => (c.root ? "root\n" : "siswa\n"),
    id: (c) => (c.root ? "uid=0(root) gid=0(root) groups=0(root)\n" : "uid=1001(siswa) gid=1001(siswa) groups=1001(siswa),27(sudo),2000(proyek)\n"),
    groups: () => "siswa sudo proyek\n",
    hostname: () => "lab01\n",
    uname: ({ args }) => (args.includes("-a") ? "Linux lab01 6.12.0-sim #1 SMP x86_64 GNU/Linux\n" : args.includes("-r") ? "6.12.0-sim\n" : "Linux\n"),
    date: () => "Sun Dec 20 09:00:00 WIB 2026\n",
    uptime: () => " 09:00:00 up 12 days,  3:10,  1 user,  load average: 0.42, 0.38, 0.31\n",
    nproc: () => "4\n",
    free: () => "               total        used        free      shared  buff/cache   available\nMem:           7.8Gi       2.1Gi       410Mi        18Mi       5.3Gi       5.4Gi\nSwap:          2.0Gi          0B       2.0Gi\n",
    df: () => "Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda2        40G   14G   24G  37% /\n",
    env: () => unlines(Object.entries(this.vars).map(([k, v]) => `${k}=${v}`)),
    history: () => unlines(this.history.map((h, i) => `${String(i + 1).padStart(5)}  ${h}`)),
    true: () => "",
    false: () => ({ out: "", code: 1 }),
    help: () => `Command yang tersedia di simulator ini:\n${this.commands().join("  ")}\nsudo command   jalankan sebagai root virtual\nOperator: |  >  >>  <  2>  2>&1  &&  ||  ;\n`,
    man: ({ args }) => `Buka Ensiklopedia Command untuk dokumentasi ${args[0] ?? "command"}: tautannya ada di bawah terminal.\n`,
    ps: () => unlines(["    PID    PPID USER     %CPU  RSS(M) CMD", ...this.machine.procs.map((p) => `${String(p.pid).padStart(7)} ${String(p.ppid).padStart(7)} ${p.user.padEnd(8)} ${p.cpu.toFixed(1).padStart(4)} ${String(p.memMb).padStart(7)} ${p.cmd}`)]),
    kill: (c) => {
      const pid = Number(c.args.at(-1));
      const p = this.machine.procs.find((x) => x.pid === pid);
      if (!p) throw new SimError(`(${c.args.at(-1) ?? ""}) - No such process`);
      if (p.user !== "siswa" && !c.root) throw new SimError(`(${pid}) - Operation not permitted`);
      if (pid === 1) throw new SimError("PID 1 tidak dapat dihentikan");
      const s = this.machine.services.find((x) => x.pid === pid);
      if (s) this.machine.stopService(s);
      this.machine.procs = this.machine.procs.filter((x) => x.pid !== pid);
      return "";
    },
    systemctl: (c) => {
      const [act, name] = c.args.filter((x) => !x.startsWith("--"));
      if (act === "list-units" || !act) return unlines(["UNIT                 ACTIVE   SUB      DESCRIPTION", ...this.machine.services.map((s) => `${(s.name + ".service").padEnd(20)} ${(s.state === "running" ? "active" : s.state === "failed" ? "failed" : "inactive").padEnd(8)} ${(s.state === "running" ? "running" : s.state === "failed" ? "failed" : "dead").padEnd(8)} ${s.title}`)]);
      if (act === "daemon-reload") return "";
      const s = this.svc(name);
      const word = s.state === "running" ? "active" : s.state === "failed" ? "failed" : "inactive";
      if (act === "is-active") return { out: word + "\n", code: s.state === "running" ? 0 : 3 };
      if (act === "is-enabled") return { out: (s.enabled ? "enabled" : "disabled") + "\n", code: s.enabled ? 0 : 1 };
      if (act === "status")
        return { out: unlines([`${s.state === "failed" ? "×" : s.state === "running" ? "●" : "○"} ${s.name}.service - ${s.title}`, `     Loaded: loaded (/etc/systemd/system/${s.name}.service; ${s.enabled ? "enabled" : "disabled"})`, `     Active: ${word} (${s.state === "running" ? "running" : s.state === "failed" ? "Result: exit-code" : "dead"})`, ...(s.state === "running" ? [`   Main PID: ${s.pid} (${s.name})`] : []), "", ...s.log.slice(-3)]), code: s.state === "running" ? 0 : 3 };
      if (!["start", "stop", "restart", "reload", "enable", "disable"].includes(act)) throw new SimError(`'${act}' tidak didukung simulator`);
      if (!c.root) throw new SimError("Interactive authentication required. (gunakan sudo)");
      if (act === "enable" || act === "disable") s.enabled = act === "enable";
      if (act === "stop" || act === "restart") this.machine.stopService(s);
      if (act === "start" || act === "restart" || (act === "enable" && c.args.includes("--now")))
        if (this.machine.startService(s)) throw new SimError(`Job for ${s.name}.service failed because the control process exited with error code.\nSee "systemctl status ${s.name}.service" and "journalctl -u ${s.name}" for details.`);
      return "";
    },
    journalctl: (c) => {
      const { v } = opts(c.args.filter((x) => !x.startsWith("--")), "unpS", "xeqb");
      const src = v.u ? [this.svc(v.u)] : this.machine.services;
      const l = src.flatMap((s) => s.log.map((x) => `Dec 20 08:59:00 lab01 ${s.name}[${s.pid}]: ${x}`));
      return unlines(v.n ? l.slice(-Number(v.n)) : l);
    },
    ss: (c) => unlines(["State   Local Address:Port", ...this.machine.services.filter((s) => s.state === "running" && s.port).map((s) => `LISTEN  ${`${s.bind ?? "0.0.0.0"}:${s.port}`.padEnd(22)}${c.root ? ` users:(("${s.name}",pid=${s.pid}))` : ""}`.trimEnd())]),
    ip: ({ args }) => (args.some((a) => a.startsWith("r")) ? "default via 192.0.2.1 dev eth0\n192.0.2.0/24 dev eth0 proto kernel scope link src 192.0.2.10\n" : "lo               UNKNOWN        127.0.0.1/8\neth0             UP             192.0.2.10/24\n"),
    ping: ({ args }) => {
      const h = args.filter((a) => !/^(-c|\d+)$/.test(a)).at(-1);
      if (!h) throw new SimError("usage error: Destination address required", 2);
      if (!["localhost", "127.0.0.1", "192.0.2.10", "lab01"].includes(h)) throw new SimError(`${h}: simulator tidak memiliki jaringan; hanya localhost yang tersedia`, 2);
      return `64 bytes from ${h}: icmp_seq=1 ttl=64 time=0.03 ms\n--- ${h} ping statistics ---\n1 packets transmitted, 1 received, 0% packet loss\n`;
    },
    curl: ({ args }) => {
      const u = args.find((a) => /^(https?:\/\/)?[\w.]+/.test(a) && !a.startsWith("-"))?.replace(/^https?:\/\//, "") ?? "";
      const m = u.match(/^([\w.]+)(?::(\d+))?(\/.*)?$/);
      const port = Number(m?.[2] ?? 80);
      if (!m || !["localhost", "127.0.0.1", "192.0.2.10", "lab01"].includes(m[1]!)) throw new SimError("(6) Simulator tidak memiliki jaringan; hanya localhost yang tersedia", 6);
      const local = ["localhost", "127.0.0.1"].includes(m[1]!);
      const s = this.machine.services.find((x) => x.state === "running" && x.port === port && (local || (x.bind ?? "0.0.0.0") !== "127.0.0.1"));
      if (!s) throw new SimError(`(7) Failed to connect to ${m[1]} port ${port} after 0 ms: Couldn't connect to server`, 7);
      const code = m[3] && m[3] !== "/" ? "404 Not Found" : "200 OK";
      return args.some((a) => /^-\w*I/.test(a)) ? `HTTP/1.1 ${code}\nServer: ${s.name}\nContent-Type: text/html\n` : `<h1>${code === "200 OK" ? `Halo dari ${s.name}` : code}</h1>\n`;
    },
  };

  private headTail(c: Ctx, which: "head" | "tail"): string {
    const a = c.args.map((x) => (/^-\d+$/.test(x) ? `-n${x.slice(1)}` : x));
    const { f, v, rest } = opts(a, "n", "fFq");
    if (f.has("f") || f.has("F")) throw new SimError("-f tidak didukung simulator karena log tidak bertambah");
    const n = Number(v.n ?? 10);
    if (!Number.isFinite(n)) throw new SimError(`invalid number of lines: '${v.n}'`);
    const src = this.inputs(c, which, rest);
    return src
      .map((x, i) => {
        const l = lines(x.text);
        const part = which === "head" ? l.slice(0, n) : v.n?.startsWith("+") ? l.slice(n - 1) : n === 0 ? [] : l.slice(-Math.abs(n));
        return (src.length > 1 ? `${i ? "\n" : ""}==> ${x.name} <==\n` : "") + unlines(part);
      })
      .join("");
  }

  private copyMove(c: Ctx, move: boolean): string {
    const { f, rest } = opts(c.args, "", "rRaifnpv");
    const dst = rest.pop();
    if (!dst || !rest.length) throw new SimError("missing file operand");
    const dp = this.machine.resolve(this.cwd, dst);
    const dn = this.machine.get(dp);
    if (rest.length > 1 && dn?.type !== "dir") throw new SimError(`target '${dst}': No such file or directory`);
    for (const s of rest) {
      const sp = this.machine.resolve(this.cwd, s);
      const n = this.machine.get(sp);
      if (!n) throw new SimError(`cannot stat '${s}': No such file or directory`);
      if (!this.machine.can(n, 4, c.root)) throw new SimError(`cannot open '${s}' for reading: Permission denied`);
      if (n.type === "dir" && !move && !f.has("r") && !f.has("R") && !f.has("a")) throw new SimError(`-r not specified; omitting directory '${s}'`);
      const to = dn?.type === "dir" ? [...dp, sp.at(-1)!] : dp;
      if (sp.length <= to.length && sp.every((x, i) => x === to[i])) throw new SimError(`cannot ${move ? "move" : "copy"} '${s}' to itself or its own subdirectory`);
      if (f.has("n") && this.machine.get(to)) continue;
      const copy = cloneNode(n);
      if (!move && !f.has("a") && !f.has("p")) copy.owner = copy.group = c.root ? "root" : "siswa";
      if (move) {
        const parent = this.machine.get(sp.slice(0, -1));
        if (parent && !this.machine.can(parent, 2, c.root)) throw new SimError(`cannot move '${s}': Permission denied`);
      }
      this.machine.put(to, copy, c.root);
      if (move) this.machine.remove(sp, c.root);
    }
    return "";
  }

  /** Subset awk: [kondisi] {print ...}, penjumlahan kolom, dan END {print var}. */
  private awk(c: Ctx): string {
    const { v, rest } = opts(c.args, "F", "");
    const prog = (rest.shift() ?? "").trim();
    const bad = () => new SimError("program awk ini belum didukung simulator. Contoh yang didukung: '{print $1}', '$9 == 401 {print $1, $7}', 'NR>1 {t+=$5} END {print t}'", 2);
    const m = prog.match(/^([^{}]*?)\s*(?:\{([^{}]*)\})?\s*(?:END\s*\{\s*print\s+([^{}]+?)\s*\})?$/);
    if (!m || !prog) throw bad();
    const rows = this.inputs(c, "awk", rest).flatMap((x) => lines(x.text));
    const sums: Record<string, number> = {};
    const out: string[] = [];
    const value = (e: string, l: string, f: string[], nr: number): string => {
      const t = e.trim();
      if (/^"[^"]*"$/.test(t)) return t.slice(1, -1);
      if (t === "$0") return l;
      if (t === "$NF") return f.at(-1) ?? "";
      if (t === "NR") return String(nr);
      if (t === "NF") return String(f.length);
      if (/^\$\d+$/.test(t)) return f[Number(t.slice(1)) - 1] ?? "";
      if (/^-?\d+(\.\d+)?$/.test(t)) return t;
      if (/^[A-Za-z_]\w*$/.test(t)) return sums[t] === undefined ? "" : String(sums[t]);
      const d = t.match(/^(\w+)\s*\/\s*(\w+)$/);
      if (d) return String(Number((Number(value(d[1]!, l, f, nr)) / Number(value(d[2]!, l, f, nr))).toPrecision(6)));
      throw bad();
    };
    const print = (list: string, l: string, f: string[], nr: number) => (list.trim() ? list.split(",").map((e) => value(e, l, f, nr)).join(" ") : l);
    const cond = (s: string, l: string, f: string[], nr: number): boolean => {
      if (!s.trim()) return true;
      if (s.includes("&&")) return s.split("&&").every((x) => cond(x, l, f, nr));
      const r = s.trim().match(/^\/(.+)\/$/);
      if (r) return safeRegex(r[1]!).test(l);
      const x = s.trim().match(/^(\S+?)\s*(==|!=|>=|<=|>|<|~)\s*(.+)$/);
      if (!x) throw bad();
      const a = value(x[1]!, l, f, nr);
      if (x[2] === "~") return safeRegex(x[3]!.trim().replace(/^\/|\/$/g, "")).test(a);
      const b = value(x[3]!, l, f, nr);
      const isNum = a !== "" && b !== "" && !Number.isNaN(Number(a)) && !Number.isNaN(Number(b)) && !x[3]!.trim().startsWith('"');
      const [p, q] = isNum ? [Number(a), Number(b)] : [a, b];
      return { "==": p === q, "!=": p !== q, ">=": p >= q, "<=": p <= q, ">": p > q, "<": p < q }[x[2]!]!;
    };
    rows.forEach((l, i) => {
      const f = v.F ? l.split(v.F === "\\t" ? "\t" : v.F) : l.trim().split(/\s+/);
      if (!cond(m[1]!, l, f, i + 1)) return;
      if (m[2] === undefined) {
        if (m[1]) out.push(l);
        return;
      }
      for (const st of m[2].split(";").map((s) => s.trim()).filter(Boolean)) {
        const add = st.match(/^(\w+)\s*\+=\s*(.+)$/);
        const inc = st.match(/^(\w+)\+\+$/);
        if (add) sums[add[1]!] = (sums[add[1]!] ?? 0) + (Number(value(add[2]!, l, f, i + 1)) || 0);
        else if (inc) sums[inc[1]!] = (sums[inc[1]!] ?? 0) + 1;
        else if (/^print\b/.test(st)) out.push(print(st.slice(5), l, f, i + 1));
        else throw bad();
      }
    });
    if (m[3]) out.push(print(m[3], "", [], rows.length));
    return unlines(out);
  }
}
