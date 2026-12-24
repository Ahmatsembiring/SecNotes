import { bytes, cloneNode, globToRegex, limit, lines, MAX_INPUT, mkdir, mkfile, SimError, safeRegex, unlines, type DirNode, type FsNode, type Machine, type RunResult, type Shell } from "./core";

type Prim = string | number | boolean | null;
/** Object sederhana: nama tipe, kolom tampilan bawaan, dan property. */
interface Obj {
  type: string;
  cols: string[];
  p: Record<string, Prim>;
  /** Path virtual bila object berasal dari filesystem. */
  path?: string[];
  raw?: Obj[];
  /** Property berisi daftar (hasil ConvertFrom-Json), dibuka dengan (…).nama */
  lists?: Record<string, Item[]>;
}
type Item = Prim | Obj;
interface Ctx {
  pos: string[];
  named: Record<string, string>;
  sw: Set<string>;
  input: Item[];
  piped: boolean;
  block?: string;
}
interface Spec {
  /** Parameter yang menerima nilai. */
  val?: string[];
  sw?: string[];
  run: (c: Ctx) => Item[];
}

const isObj = (i: Item): i is Obj => typeof i === "object" && i !== null;
const text = (v: Item): string => (isObj(v) ? (v.p.Name != null ? String(v.p.Name) : "@{" + Object.entries(v.p).map(([k, x]) => `${k}=${x}`).join("; ") + "}") : v === null ? "" : typeof v === "boolean" ? (v ? "True" : "False") : String(v));
const prop = (i: Item, name: string): Prim => {
  if (!isObj(i)) return name.toLowerCase() === "length" && typeof i === "string" ? i.length : null;
  const k = Object.keys(i.p).find((x) => x.toLowerCase() === name.toLowerCase());
  return k === undefined ? null : i.p[k]!;
};
const obj = (p: Record<string, Prim>, type = "System.Management.Automation.PSCustomObject", cols = Object.keys(p)): Obj => ({ type, cols, p });

const ALIAS: Record<string, string> = { ls: "get-childitem", dir: "get-childitem", gci: "get-childitem", cd: "set-location", sl: "set-location", pwd: "get-location", gl: "get-location", cat: "get-content", gc: "get-content", type: "get-content", cp: "copy-item", copy: "copy-item", mv: "move-item", move: "move-item", rm: "remove-item", del: "remove-item", echo: "write-output", ps: "get-process", gps: "get-process", kill: "stop-process", gsv: "get-service", where: "where-object", "?": "where-object", select: "select-object", sort: "sort-object", group: "group-object", measure: "measure-object", gm: "get-member", ft: "format-table", fl: "format-list", sls: "select-string", ipcsv: "import-csv", gcm: "get-command", man: "get-help", help: "get-help", cls: "clear-host", clear: "clear-host", mkdir: "mkdir", h: "get-history", history: "get-history" };

function splitTop(s: string, sep: string): string[] {
  const out = [""];
  let q = "";
  let depth = 0;
  for (const c of s) {
    if (q) {
      if (c === q) q = "";
    } else if (c === "'" || c === '"') q = c;
    else if ("{(".includes(c)) depth++;
    else if ("})".includes(c)) depth--;
    if (!q && depth === 0 && c === sep) out.push("");
    else out[out.length - 1] += c;
  }
  if (q || depth) throw new SimError("Kutip atau kurung belum ditutup.");
  return out;
}

/** Simulator PowerShell: cmdlet terdaftar, pipeline object sederhana, tanpa evaluasi skrip. */
export class PowerShellShell implements Shell {
  id = "powershell" as const;
  cwd = ["LatihanOS"];
  history: string[] = [];
  constructor(public machine: Machine) {}
  prompt() {
    return `PS ${this.machine.show(this.cwd)}> `;
  }
  commands() {
    return Object.keys(this.table).map((k) => k.replace(/(^|-)([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase())).sort();
  }

  run(line: string): RunResult {
    if (line.length > MAX_INPUT) return { out: `Input dibatasi ${MAX_INPUT} karakter.`, code: 1 };
    if (line.trim()) this.history.push(line.trim());
    let out = "";
    try {
      for (const st of splitTop(line, ";").map((s) => s.trim()).filter(Boolean)) {
        if (st.startsWith("#")) continue;
        const stages = splitTop(st, "|").map((s) => s.trim());
        if (stages.some((s) => !s)) throw new SimError("An empty pipe element is not allowed.");
        let items: Item[] = [];
        for (const [i, s] of stages.entries()) {
          const r = this.exec(s, items, i > 0);
          if (r === "clear") return { out: "", code: 0, clear: true };
          if ("unknown" in r) return { out: limit(out + `${r.unknown} : The term '${r.unknown}' is not recognized as the name of a cmdlet, function, script file, or operable program.`), code: 1, unknown: r.unknown };
          items = r.items;
        }
        out += this.format(items);
      }
      return { out: limit(out), code: 0 };
    } catch (e) {
      if (!(e instanceof SimError)) throw e;
      return { out: limit(out + e.message), code: 1 };
    }
  }

  private exec(s: string, input: Item[], piped: boolean): { items: Item[] } | { unknown: string } | "clear" {
    const lit = s.match(/^(?:"([^"]*)"|'([^']*)')$/);
    if (lit) return { items: [lit[1] ?? lit[2] ?? ""] };
    const paren = s.match(/^\((.+)\)\.(\w+)$/);
    if (paren) {
      let items: Item[] = [];
      for (const [i, st] of splitTop(paren[1]!, "|").entries()) {
        const r = this.exec(st.trim(), items, i > 0);
        if (r === "clear" || "unknown" in r) return r;
        items = r.items;
      }
      return { items: paren[2]!.toLowerCase() === "count" ? [items.length] : items.flatMap((x) => (isObj(x) && x.lists?.[paren[2]!]) || [prop(x, paren[2]!)]) };
    }
    if (/\$\(|^\$|^&|^\.\s|\[[\w.]+\]::|=/.test(s.replace(/'[^']*'|"[^"]*"|\{[^}]*\}/g, ""))) throw new SimError("Simulator tidak menjalankan variabel, ekspresi .NET, atau skrip. Gunakan cmdlet dan pipeline; ketik Get-Command untuk daftarnya.");
    const w = (s.match(/\{[^}]*\}|(?:'[^']*'|"[^"]*"|[^\s'"{}])+/g) ?? []) as string[];
    const name0 = w.shift()!;
    const name = ALIAS[name0.toLowerCase()] ?? name0.toLowerCase();
    if (name === "clear-host") return "clear";
    const spec = Object.hasOwn(this.table, name) ? this.table[name] : undefined;
    if (!spec) return { unknown: name0 };
    const c: Ctx = { pos: [], named: {}, sw: new Set(), input, piped };
    const all = [...(spec.val ?? []), ...(spec.sw ?? [])];
    const un = (x: string) => x.replace(/'([^']*)'|"([^"]*)"/g, (_, a?: string, b?: string) => a ?? b ?? "");
    // gabungkan daftar "a, b" menjadi satu argument
    const a: string[] = [];
    for (const x of w) if (a.length && (a.at(-1)!.endsWith(",") || x.startsWith(","))) a[a.length - 1] += x;
    else a.push(x);
    for (let i = 0; i < a.length; i++) {
      const x = a[i]!;
      if (x.startsWith("{")) c.block = x.slice(1, -1).trim();
      else if (/^-[A-Za-z]/.test(x) && !/^-(eq|ne|gt|ge|lt|le|like|notlike|match|notmatch)$/i.test(x)) {
        const k = x.slice(1).toLowerCase();
        const hits = all.filter((p) => p.toLowerCase() === k);
        const hit = hits.length ? hits : all.filter((p) => p.toLowerCase().startsWith(k));
        if (hit.length !== 1) throw new SimError(`${name0} : A parameter cannot be found that matches parameter name '${x.slice(1)}' (atau belum didukung simulator).`);
        if (spec.sw?.includes(hit[0]!)) c.sw.add(hit[0]!);
        else {
          const v = a[++i];
          if (v === undefined) throw new SimError(`${name0} : Missing an argument for parameter '${hit[0]}'.`);
          if (v.startsWith("{")) c.block = v.slice(1, -1).trim();
          c.named[hit[0]!] = un(v);
        }
      } else c.pos.push(un(x));
    }
    return { items: spec.run(c) };
  }

  /** Kondisi terbatas: `Prop -op nilai` atau `$_.Prop -op nilai`, digabung -and / -or. */
  private cond(src: string): (i: Item) => boolean {
    const ors = src.split(/\s+-or\s+/i).map((o) =>
      o.split(/\s+-and\s+/i).map((t) => {
        const m = t.trim().replace(/^\((.*)\)$/, "$1").match(/^(\[int\])?\s*(?:\$_\.)?([\w]+|\$_)\s+-(eq|ne|gt|ge|lt|le|like|notlike|match|notmatch)\s+(.+)$/i);
        if (!m) throw new SimError("Where-Object : simulator mendukung bentuk { $_.Properti -eq nilai }, digabung dengan -and atau -or.");
        const raw = m[4]!.trim();
        const quoted = /^(['"]).*\1$/.test(raw);
        const rhs = quoted ? raw.slice(1, -1) : raw;
        const unit = rhs.match(/^([\d.]+)(kb|mb|gb)?$/i);
        const num = unit && !quoted ? Number(unit[1]) * ({ kb: 1024, mb: 1048576, gb: 1073741824 }[unit[2]?.toLowerCase() ?? ""] ?? 1) : null;
        const op = m[3]!.toLowerCase();
        return (i: Item) => {
          let l: Prim = m[2] === "$_" ? (isObj(i) ? text(i) : i) : prop(i, m[2]!);
          if (l === null) return op === "ne" || op.startsWith("not");
          if (m[1]) l = Number(l);
          if (op === "like" || op === "notlike") return globToRegex(rhs, true).test(String(l)) === (op === "like");
          if (op === "match" || op === "notmatch") return safeRegex(rhs, "i").test(String(l)) === (op === "match");
          // seperti PowerShell: tipe operand kiri yang menentukan
          const [a, b]: [string | number, string | number] = typeof l === "number" ? [l, num ?? Number(rhs)] : [String(l).toLowerCase(), rhs.replace(/^\$(true|false)$/i, "$1").toLowerCase()];
          return { eq: a === b, ne: a !== b, gt: a > b, ge: a >= b, lt: a < b, le: a <= b }[op]!;
        };
      }),
    );
    return (i) => ors.some((ands) => ands.every((f) => f(i)));
  }

  private format(items: Item[]): string {
    if (!items.length) return "";
    if (items.some((i) => !isObj(i))) return unlines(items.map(text));
    const o = items as Obj[];
    const kind = o[0]!.type;
    if (kind === "Format.List") return "\n" + (o[0]!.raw ?? []).map((x) => { const w = Math.max(...x.cols.map((c) => c.length)); return unlines(x.cols.map((c) => `${c.padEnd(w)} : ${text(prop(x, c))}`)); }).join("\n") + "\n";
    const src = kind === "Format.Table" ? (o[0]!.raw ?? []) : o;
    if (!src.length) return "";
    const cols = src[0]!.cols;
    if (kind !== "Format.Table" && cols.length > 4) return this.format([{ type: "Format.List", cols: [], p: {}, raw: src }]);
    const num = (c: string) => src.every((x) => typeof prop(x, c) === "number");
    const width = cols.map((c) => Math.max(c.length, ...src.map((x) => text(prop(x, c)).length)));
    const row = (v: string[]) => v.map((x, i) => (num(cols[i]!) ? x.padStart(width[i]!) : x.padEnd(width[i]!))).join(" ").trimEnd();
    return "\n" + unlines([row(cols), row(cols.map((c) => "-".repeat(c.length))), ...src.map((x) => row(cols.map((c) => text(prop(x, c)))))]) + "\n";
  }

  private fsObj(name: string, n: FsNode, path: string[]): Obj {
    return { type: n.type === "dir" ? "System.IO.DirectoryInfo" : "System.IO.FileInfo", cols: ["Mode", "LastWriteTime", "Length", "Name"], path, p: { Mode: n.type === "dir" ? "d-----" : "-a----", LastWriteTime: "12/20/2026 08:00", Length: n.type === "dir" ? null : bytes(n.content), Name: name, Extension: n.type === "file" && name.includes(".") ? name.slice(name.lastIndexOf(".")) : "", FullName: this.machine.show(path) } };
  }
  private at(p: string): { parts: string[]; node: FsNode } {
    const parts = this.machine.resolve(this.cwd, p);
    const node = this.machine.get(parts);
    if (!node) throw new SimError(`Cannot find path '${this.machine.show(parts)}' because it does not exist.`);
    return { parts: this.machine.canonical(parts), node };
  }
  /** Target file dari parameter (dengan wildcard) atau dari pipeline. */
  private targets(c: Ctx): { parts: string[]; node: FsNode }[] {
    const p = c.named.Path ?? c.pos[0];
    if (!p) {
      if (!c.piped) throw new SimError("Parameter -Path diperlukan.");
      return c.input.map((i) => (isObj(i) && i.path ? { parts: i.path, node: this.machine.get(i.path)! } : this.at(text(i)))).filter((x) => x.node);
    }
    return p.split(",").flatMap((one) => {
      if (!/[*?]/.test(one)) return [this.at(one)];
      const parts = this.machine.resolve(this.cwd, one);
      const d = this.machine.get(parts.slice(0, -1));
      const re = globToRegex(parts.at(-1)!, true);
      return d?.type === "dir" ? [...d.children].filter(([k]) => re.test(k)).map(([k, node]) => ({ parts: [...this.machine.canonical(parts.slice(0, -1)), k], node })) : [];
    });
  }
  private read(c: Ctx): string {
    return this.targets(c).map(({ parts, node }) => {
      if (node.type === "dir") throw new SimError(`Access to the path '${this.machine.show(parts)}' is denied.`);
      return node.content;
    }).join("");
  }
  private service(c: Ctx) {
    const n = c.named.Name ?? c.pos[0] ?? (isObj(c.input[0] ?? null) ? text(c.input[0]!) : "");
    const s = this.machine.service(n);
    if (!s) throw new SimError(`Cannot find any service with service name '${n}'.`);
    return s;
  }
  private control(c: Ctx, act: "start" | "stop" | "restart"): Item[] {
    const s = this.service(c);
    if (c.sw.has("WhatIf")) return [`What if: Performing the operation "${act[0]!.toUpperCase() + act.slice(1)}-Service" on target "${s.title} (${s.name})".`];
    if (act !== "start") this.machine.stopService(s);
    if (act !== "stop" && this.machine.startService(s)) throw new SimError(`Service '${s.title} (${s.name})' cannot be started due to the following error: Cannot start service ${s.name} on computer '.'.`);
    return [];
  }
  private pick(c: Ctx, key: string) {
    return (c.named[key] ?? c.pos.join(",")).split(",").map((x) => x.trim()).filter(Boolean);
  }

  private table: Record<string, Spec> = {
    "clear-host": { run: () => [] },
    "get-location": { run: () => [this.machine.show(this.cwd)] },
    "set-location": { val: ["Path"], run: (c) => {
      const { parts, node } = this.at(c.named.Path ?? c.pos[0] ?? "C:\\LatihanOS");
      if (node.type !== "dir") throw new SimError("Path bukan direktori.");
      this.cwd = parts;
      return [];
    } },
    "get-childitem": { val: ["Path", "Filter"], sw: ["Recurse", "File", "Directory", "Force", "Name"], run: (c) => {
      const path = c.named.Path ?? c.pos[0] ?? ".";
      const out: Item[] = [];
      const re = c.named.Filter ? globToRegex(c.named.Filter, true) : null;
      const add = (k: string, n: FsNode, p: string[]) => {
        if ((c.sw.has("File") && n.type === "dir") || (c.sw.has("Directory") && n.type === "file") || (re && !re.test(k))) return;
        out.push(c.sw.has("Name") ? k : this.fsObj(k, n, p));
      };
      const go = (d: DirNode, base: string[]) => {
        const l = [...d.children].sort((a, b) => (a[1].type === b[1].type ? a[0].localeCompare(b[0]) : a[1].type === "dir" ? -1 : 1));
        for (const [k, n] of l) add(k, n, [...base, k]);
        if (c.sw.has("Recurse")) for (const [k, n] of l) if (n.type === "dir") go(n, [...base, k]);
      };
      if (/[*?]/.test(path)) for (const t of this.targets(c)) add(t.parts.at(-1)!, t.node, t.parts);
      else {
        const { parts, node } = this.at(path);
        if (node.type === "dir") go(node, parts);
        else add(parts.at(-1)!, node, parts);
      }
      return out;
    } },
    "get-item": { val: ["Path"], run: (c) => this.targets(c).map((t) => this.fsObj(t.parts.at(-1) ?? "C:\\", t.node, t.parts)) },
    "test-path": { val: ["Path"], run: (c) => [!!this.machine.get(this.machine.resolve(this.cwd, c.named.Path ?? c.pos[0] ?? ""))] },
    "get-content": { val: ["Path", "TotalCount", "Tail"], sw: ["Raw"], run: (c) => {
      const t = this.read(c);
      if (c.sw.has("Raw")) return [t.replace(/\n$/, "")];
      const l = lines(t);
      return c.named.TotalCount ? l.slice(0, Number(c.named.TotalCount)) : c.named.Tail ? l.slice(-Number(c.named.Tail)) : l;
    } },
    "select-string": { val: ["Pattern", "Path"], sw: ["CaseSensitive", "SimpleMatch"], run: (c) => {
      const pos = [...c.pos];
      const pat = c.named.Pattern ?? pos.shift();
      if (!pat) throw new SimError("Select-String : parameter -Pattern diperlukan.");
      const re = safeRegex(c.sw.has("SimpleMatch") ? pat.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") : pat, c.sw.has("CaseSensitive") ? "" : "i");
      if (!c.named.Path && !pos[0] && !c.input.some((i) => isObj(i) && i.path)) return c.input.map(text).filter((l) => re.test(l));
      return this.targets({ ...c, pos }).flatMap(({ parts, node }) => (node.type === "dir" ? [] : lines(node.content).flatMap((l, i) => (re.test(l) ? [`${parts.slice(this.cwd.length).join("\\") || parts.at(-1)}:${i + 1}:${l}`] : []))));
    } },
    "new-item": { val: ["Path", "ItemType", "Value"], sw: ["Force"], run: (c) => {
      const p = c.named.Path ?? c.pos[0];
      if (!p) throw new SimError("New-Item : parameter -Path diperlukan.");
      const parts = this.machine.resolve(this.cwd, p);
      if (this.machine.get(parts) && !c.sw.has("Force")) throw new SimError(`New-Item : The file '${this.machine.show(parts)}' already exists.`);
      const dir = c.named.ItemType?.toLowerCase() === "directory";
      if (dir) for (let i = 1; i < parts.length; i++) if (!this.machine.get(parts.slice(0, i))) this.machine.put(parts.slice(0, i), mkdir());
      if (!(dir && this.machine.get(parts))) this.machine.put(parts, dir ? mkdir() : mkfile(c.named.Value ?? ""));
      return [this.fsObj(parts.at(-1)!, this.machine.get(parts)!, parts)];
    } },
    mkdir: { run: (c) => this.table["new-item"]!.run({ ...c, named: { ItemType: "Directory" } }) },
    "remove-item": { val: ["Path"], sw: ["Recurse", "Force", "WhatIf"], run: (c) => {
      const t = this.targets(c);
      const out: Item[] = [];
      for (const { parts, node } of t) {
        if (c.sw.has("WhatIf")) {
          out.push(`What if: Performing the operation "Remove ${node.type === "dir" ? "Directory" : "File"}" on target "${this.machine.show(parts)}".`);
          continue;
        }
        if (node.type === "dir" && node.children.size && !c.sw.has("Recurse")) throw new SimError(`Remove-Item : ${this.machine.show(parts)} berisi item lain. Tambahkan -Recurse setelah memeriksa isinya.`);
        if (parts.every((x, i) => x === this.cwd[i])) throw new SimError("Remove-Item : direktori kerja sedang dipakai.");
        this.machine.remove(parts);
      }
      return out;
    } },
    "copy-item": { val: ["Path", "Destination"], sw: ["Recurse", "Force"], run: (c) => this.copy(c, false) },
    "move-item": { val: ["Path", "Destination"], sw: ["Force"], run: (c) => this.copy(c, true) },
    "set-content": { val: ["Path", "Value"], run: (c) => this.write(c, false) },
    "add-content": { val: ["Path", "Value"], run: (c) => this.write(c, true) },
    "out-file": { val: ["FilePath"], sw: ["Append"], run: (c) => {
      this.machine.write(this.machine.resolve(this.cwd, c.named.FilePath ?? c.pos[0] ?? ""), this.format(c.input), { append: c.sw.has("Append") });
      return [];
    } },
    "write-output": { run: (c) => (c.pos.length ? c.pos.flatMap((p) => p.split(",")) : c.input) },
    "import-csv": { val: ["Path", "Delimiter"], run: (c) => {
      const d = c.named.Delimiter ?? ",";
      const [h, ...rows] = lines(this.read(c));
      const cols = (h ?? "").split(d).map((x) => x.replace(/^"|"$/g, ""));
      return rows.map((r) => obj(Object.fromEntries(r.split(d).map((x, i) => [cols[i] ?? `H${i}`, x.replace(/^"|"$/g, "")]))));
    } },
    "export-csv": { val: ["Path"], sw: ["NoTypeInformation"], run: (c) => {
      const o = c.input.filter(isObj);
      const cols = o[0]?.cols ?? [];
      this.machine.write(this.machine.resolve(this.cwd, c.named.Path ?? c.pos[0] ?? ""), unlines([...(c.sw.has("NoTypeInformation") ? [] : [`#TYPE ${o[0]?.type ?? ""}`]), cols.map((x) => `"${x}"`).join(","), ...o.map((x) => cols.map((k) => `"${text(prop(x, k))}"`).join(","))]));
      return [];
    } },
    "convertto-json": { sw: ["Compress"], run: (c) => {
      const v = c.input.map((i) => (isObj(i) ? Object.fromEntries(i.cols.map((k) => [k, prop(i, k)])) : i));
      return [JSON.stringify(v.length === 1 ? v[0] : v, null, c.sw.has("Compress") ? 0 : 4)];
    } },
    "convertfrom-json": { run: (c) => {
      let v: unknown;
      try {
        v = JSON.parse(c.input.map(text).join("\n"));
      } catch {
        throw new SimError("ConvertFrom-Json : Invalid JSON primitive. Gunakan Get-Content -Raw.");
      }
      const conv = (x: unknown): Item => {
        if (!x || typeof x !== "object") return x as Prim;
        const e = Object.entries(x as Record<string, unknown>);
        const o = obj(Object.fromEntries(e.map(([k, y]) => [k, y !== null && typeof y === "object" ? (Array.isArray(y) ? `{${y.length} item}` : "@{...}") : (y as Prim)])));
        o.lists = Object.fromEntries(e.filter(([, y]) => Array.isArray(y)).map(([k, y]) => [k, (y as unknown[]).map(conv)]));
        return o;
      };
      return (Array.isArray(v) ? v : [v]).map(conv);
    } },
    "where-object": { val: ["Property", "Value", "FilterScript"], run: (c) => c.input.filter(this.cond(c.block ?? c.pos.map((p, i) => (i > 1 && /\s/.test(p) ? `'${p}'` : p)).join(" "))) },
    "select-object": { val: ["Property", "First", "Last", "Skip", "ExpandProperty"], sw: ["Unique"], run: (c) => {
      let l = c.input;
      if (c.named.Skip) l = l.slice(Number(c.named.Skip));
      if (c.named.First) l = l.slice(0, Number(c.named.First));
      if (c.named.Last) l = l.slice(-Number(c.named.Last));
      if (c.named.ExpandProperty) return l.map((i) => prop(i, c.named.ExpandProperty!));
      const cols = this.pick(c, "Property");
      if (cols.length && !cols.includes("*")) l = l.map((i) => obj(Object.fromEntries(cols.map((k) => [isObj(i) ? (Object.keys(i.p).find((x) => x.toLowerCase() === k.toLowerCase()) ?? k) : k, prop(i, k)]))));
      if (c.sw.has("Unique")) l = l.filter((x, i) => l.findIndex((y) => JSON.stringify(isObj(y) ? y.p : y) === JSON.stringify(isObj(x) ? x.p : x)) === i);
      return l;
    } },
    "sort-object": { val: ["Property"], sw: ["Descending", "Unique"], run: (c) => {
      const keys = this.pick(c, "Property");
      const cast = c.block?.match(/^\[int\]\s*\$_\.(\w+)$/i)?.[1];
      if (c.block && !cast) throw new SimError("Sort-Object : simulator hanya mendukung blok { [int]$_.Properti }.");
      const v = (i: Item, k?: string): string | number => {
        const x = cast ? Number(prop(i, cast)) : k ? prop(i, k) : isObj(i) ? text(i) : i;
        return typeof x === "number" ? x : String(x ?? "").toLowerCase();
      };
      const cmp = (a: Item, b: Item) => {
        for (const k of keys.length ? keys : [undefined]) {
          const [x, y] = [v(a, k), v(b, k)];
          if (x !== y) return x < y ? -1 : 1;
        }
        return 0;
      };
      const l = [...c.input].sort(cmp);
      if (c.sw.has("Descending")) l.reverse();
      return c.sw.has("Unique") ? l.filter((x, i) => i === 0 || cmp(x, l[i - 1]!) !== 0) : l;
    } },
    "group-object": { val: ["Property"], run: (c) => {
      const k = this.pick(c, "Property");
      const m = new Map<string, number>();
      for (const i of c.input) {
        const n = k.length ? k.map((x) => text(prop(i, x))).join(", ") : text(i);
        m.set(n, (m.get(n) ?? 0) + 1);
      }
      return [...m].map(([Name, Count]) => obj({ Count, Name }, "Microsoft.PowerShell.Commands.GroupInfo"));
    } },
    "measure-object": { val: ["Property"], sw: ["Sum", "Average", "Maximum", "Minimum", "Line"], run: (c) => {
      const k = c.named.Property ?? c.pos[0];
      if (c.sw.has("Line")) return [obj({ Lines: c.input.length })];
      const n = c.input.map((i) => Number(k ? prop(i, k) : i)).filter((x) => !Number.isNaN(x));
      const s = n.reduce((a, b) => a + b, 0);
      const p: Record<string, Prim> = { Count: k ? n.length : c.input.length };
      if (c.sw.has("Average")) p.Average = n.length ? s / n.length : null;
      if (c.sw.has("Sum")) p.Sum = s;
      if (c.sw.has("Maximum")) p.Maximum = n.length ? Math.max(...n) : null;
      if (c.sw.has("Minimum")) p.Minimum = n.length ? Math.min(...n) : null;
      return [obj(p, "Microsoft.PowerShell.Commands.GenericMeasureInfo")];
    } },
    "get-member": { val: ["MemberType"], run: (c) => {
      const f = c.input[0];
      if (f === undefined) throw new SimError("Get-Member : You must specify an object for the Get-Member cmdlet.");
      const o = isObj(f) ? f : obj({ Length: text(f).length }, typeof f === "number" ? "System.Int32" : "System.String");
      return [`   TypeName: ${o.type}`, "", ...Object.entries(o.p).map(([k, v]) => `${k.padEnd(16)} Property   ${typeof v === "number" ? "int" : typeof v === "boolean" ? "bool" : "string"} ${k}`)];
    } },
    "format-table": { val: ["Property"], sw: ["AutoSize", "Wrap"], run: (c) => [{ type: "Format.Table", cols: [], p: {}, raw: this.view(c) }] },
    "format-list": { val: ["Property"], run: (c) => [{ type: "Format.List", cols: [], p: {}, raw: this.view(c, true) }] },
    "get-process": { val: ["Name", "Id"], run: (c) => {
      const n = c.named.Name ?? c.pos[0];
      const l = this.machine.procs.filter((p) => (!n || globToRegex(n, true).test(p.name)) && (!c.named.Id || p.pid === Number(c.named.Id)));
      if (!l.length) throw new SimError(`Get-Process : Cannot find a process with the name or identifier "${n ?? c.named.Id}".`);
      return l.map((p) => ({ type: "System.Diagnostics.Process", cols: ["Id", "ProcessName", "CPU", "WorkingSet"], p: { Id: p.pid, ProcessName: p.name, Name: p.name, CPU: p.cpu, WorkingSet: p.memMb * 1048576, Path: p.cmd } }));
    } },
    "stop-process": { val: ["Id", "Name"], sw: ["WhatIf", "Force"], run: (c) => {
      const ids = c.named.Id ?? c.pos[0] ? [Number(c.named.Id ?? c.pos[0])] : c.named.Name ? this.machine.procs.filter((p) => p.name === c.named.Name).map((p) => p.pid) : c.input.map((i) => Number(prop(i, "Id")));
      return ids.flatMap((id) => {
        const p = this.machine.procs.find((x) => x.pid === id);
        if (!p) throw new SimError(`Stop-Process : Cannot find a process with the process identifier ${id}.`);
        if (c.sw.has("WhatIf")) return [`What if: Performing the operation "Stop-Process" on target "${p.name} (${id})".`];
        if (p.user !== "siswa") throw new SimError(`Stop-Process : Cannot stop process "${p.name} (${id})" because of the following error: Access is denied`);
        this.machine.procs = this.machine.procs.filter((x) => x.pid !== id);
        return [];
      });
    } },
    "get-service": { val: ["Name"], run: (c) => {
      const n = c.named.Name ?? c.pos[0];
      const l = this.machine.services.filter((s) => !n || globToRegex(n, true).test(s.name));
      if (!l.length) throw new SimError(`Get-Service : Cannot find any service with service name '${n}'.`);
      return l.map((s) => ({ type: "System.ServiceProcess.ServiceController", cols: ["Status", "Name", "DisplayName"], p: { Status: s.state === "running" ? "Running" : "Stopped", Name: s.name, DisplayName: s.title, StartType: s.enabled ? "Automatic" : "Manual" } }));
    } },
    "start-service": { val: ["Name"], sw: ["WhatIf"], run: (c) => this.control(c, "start") },
    "stop-service": { val: ["Name"], sw: ["WhatIf"], run: (c) => this.control(c, "stop") },
    "restart-service": { val: ["Name"], sw: ["WhatIf"], run: (c) => this.control(c, "restart") },
    "set-service": { val: ["Name", "StartupType"], run: (c) => {
      const t = c.named.StartupType?.toLowerCase();
      if (!["automatic", "manual", "disabled"].includes(t ?? "")) throw new SimError("Set-Service : -StartupType harus Automatic, Manual, atau Disabled.");
      this.service(c).enabled = t === "automatic";
      return [];
    } },
    "get-winevent": { val: ["LogName", "MaxEvents"], run: (c) => {
      const log = c.named.LogName ?? c.pos[0];
      if (!log) throw new SimError("Get-WinEvent : parameter -LogName diperlukan.");
      if (log.toLowerCase() === "security") throw new SimError("Get-WinEvent : Attempted to perform an unauthorized operation.");
      if (log.toLowerCase() !== "system") throw new SimError(`Get-WinEvent : There is not an event log on the localhost computer that matches "${log}".`);
      const l = this.machine.services.flatMap((s) => s.log.map((m) => ({ type: "System.Diagnostics.Eventing.Reader.EventLogRecord", cols: ["TimeCreated", "Id", "LevelDisplayName", "Message"], p: { TimeCreated: "12/20/2026 08:59", Id: /logon|log on/i.test(m) ? 7038 : /failed/i.test(m) ? 7000 : 7036, LevelDisplayName: /failed|unable/i.test(m) ? "Error" : "Information", ProviderName: "Service Control Manager", Message: m } }) as Obj)).reverse();
      return l.slice(0, Number(c.named.MaxEvents ?? 50));
    } },
    "get-nettcpconnection": { val: ["State", "LocalPort"], run: (c) => this.machine.services.filter((s) => s.state === "running" && s.port && (!c.named.LocalPort || s.port === Number(c.named.LocalPort))).map((s) => obj({ LocalAddress: s.bind ?? "0.0.0.0", LocalPort: s.port!, State: "Listen", OwningProcess: s.pid })) },
    "get-netipconfiguration": { run: () => [{ type: "NetIPConfiguration", cols: ["InterfaceAlias", "IPv4Address", "IPv4DefaultGateway", "DNSServer", "NetProfile"], p: { InterfaceAlias: "Ethernet", IPv4Address: "192.0.2.20", IPv4DefaultGateway: "192.0.2.1", DNSServer: "192.0.2.53", NetProfile: "Private" } }] },
    "get-computerinfo": { run: () => [obj({ CsName: "PC-LATIHAN", OsName: "Microsoft Windows 11 Pro (simulasi)", OsVersion: "10.0.26100", OsArchitecture: "64-bit", CsNumberOfLogicalProcessors: 8 })] },
    "get-date": { run: () => ["Sunday, December 20, 2026 9:00:00 AM"] },
    "get-history": { run: () => this.history.map((CommandLine, i) => obj({ Id: i + 1, CommandLine })) },
    whoami: { run: () => ["pc-latihan\\siswa"] },
    hostname: { run: () => ["PC-LATIHAN"] },
    "get-command": { val: ["Name", "Verb", "Noun"], run: (c) => {
      const n = c.named.Name ?? c.pos[0] ?? `${c.named.Verb ?? "*"}-${c.named.Noun ?? "*"}`;
      const re = globToRegex(n, true);
      return this.commands().filter((x) => re.test(x) || (!c.pos[0] && !c.named.Name && !c.named.Verb && !c.named.Noun)).map((Name) => obj({ CommandType: Name.includes("-") ? "Cmdlet" : "Application", Name }));
    } },
    "get-help": { val: ["Name"], run: (c) => [`Buka Ensiklopedia Command untuk dokumentasi ${c.named.Name ?? c.pos[0] ?? "cmdlet"}: tautannya ada di bawah terminal.`] },
  };

  private view(c: Ctx, all = false): Obj[] {
    const cols = this.pick(c, "Property");
    return c.input.filter(isObj).map((o) => {
      const names = !cols.length ? (all ? o.cols : o.cols) : cols.includes("*") ? Object.keys(o.p) : cols.map((k) => Object.keys(o.p).find((x) => x.toLowerCase() === k.toLowerCase()) ?? k);
      return { ...o, cols: names };
    });
  }
  private write(c: Ctx, append: boolean): Item[] {
    const pos = [...c.pos];
    const p = c.named.Path ?? pos.shift();
    if (!p) throw new SimError("Parameter -Path diperlukan.");
    const v = c.named.Value ?? pos[0];
    this.machine.write(this.machine.resolve(this.cwd, p), v !== undefined ? v + "\n" : unlines(c.input.map(text)), { append });
    return [];
  }
  private copy(c: Ctx, move: boolean): Item[] {
    const pos = [...c.pos];
    const named = { ...c.named };
    if (!named.Path && !c.piped) named.Path = pos.shift() ?? "";
    const dst = named.Destination ?? pos.shift() ?? ".";
    const dp = this.machine.resolve(this.cwd, dst);
    for (const { parts, node } of this.targets({ ...c, pos: [], named })) {
      const to = this.machine.get(dp)?.type === "dir" ? [...dp, parts.at(-1)!] : dp;
      if (parts.length <= to.length && parts.every((x, i) => x.toLowerCase() === to[i]!.toLowerCase())) throw new SimError("Cannot overwrite the item with itself.");
      const n = cloneNode(node);
      if (!move && n.type === "dir" && !c.sw.has("Recurse")) n.children.clear();
      this.machine.put(to, n);
      if (move) this.machine.remove(parts);
    }
    return [];
  }
}
