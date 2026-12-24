import { bytes, cloneNode, globToRegex, limit, lines, MAX_INPUT, mkdir, mkfile, SimError, safeRegex, escapeRe, unlines, type DirNode, type FileNode, type FsNode, type Machine, type RunResult, type Shell } from "./core";

interface Ctx {
  args: string[];
  raw: string;
  flags: Set<string>;
  stdin: string;
}

/** Pisahkan teks menurut operator di luar tanda kutip ganda. */
function split(line: string, ops: string[]): { op: string; text: string }[] {
  const out: { op: string; text: string }[] = [{ op: "", text: "" }];
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i]!;
    if (c === "^" && !q && line[i + 1]) {
      out.at(-1)!.text += line[++i];
      continue;
    }
    if (c === '"') q = !q;
    const op = q ? undefined : ops.find((o) => line.startsWith(o, i));
    if (op) {
      out.push({ op, text: "" });
      i += op.length - 1;
    } else out.at(-1)!.text += c;
  }
  return out;
}
const words = (s: string) => (s.match(/(?:"[^"]*"|[^\s"])+/g) ?? []).map((w) => w.replace(/"/g, ""));

/** Simulator Command Prompt: hanya command pada `table` yang dikenal. */
export class CmdShell implements Shell {
  id = "cmd" as const;
  cwd = ["LatihanOS"];
  last = 0;
  history: string[] = [];
  vars: Record<string, string> = { USERNAME: "siswa", COMPUTERNAME: "PC-LATIHAN", USERPROFILE: "C:\\Users\\siswa", SystemRoot: "C:\\Windows", OS: "Windows_NT" };

  constructor(public machine: Machine) {
    for (const [a, b] of [["md", "mkdir"], ["rd", "rmdir"], ["erase", "del"], ["rename", "ren"], ["chdir", "cd"]] as const) this.table[a] = this.table[b]!;
  }
  prompt() {
    return this.machine.show(this.cwd) + ">";
  }
  commands() {
    return Object.keys(this.table).sort();
  }
  private getVar(n: string): string | undefined {
    if (n.toUpperCase() === "ERRORLEVEL") return String(this.last);
    if (n.toUpperCase() === "CD") return this.machine.show(this.cwd);
    const k = Object.keys(this.vars).find((x) => x.toLowerCase() === n.toLowerCase());
    return k && this.vars[k];
  }

  run(line: string): RunResult {
    if (line.length > MAX_INPUT) return { out: `Input dibatasi ${MAX_INPUT} karakter.`, code: 1 };
    if (line.trim()) this.history.push(line.trim());
    // seperti cmd.exe: %VAR% diganti satu kali saat baris dibaca
    const src = line.replace(/%(\w+)%/g, (m, n: string) => this.getVar(n) ?? m);
    let out = "";
    for (const { op, text } of split(src, ["&&", "||", "&"])) {
      if ((op === "&&" && this.last !== 0) || (op === "||" && this.last === 0) || !text.trim()) continue;
      const r = this.pipeline(text);
      out += r.out;
      this.last = r.code;
      if (r.clear || r.unknown) return { ...r, out: limit(out) };
    }
    return { out: limit(out), code: this.last };
  }

  private pipeline(text: string): RunResult {
    let stdin = "";
    let res: RunResult = { out: "", code: 0 };
    for (const { text: t } of split(text, ["|"])) {
      const red = split(t, ["2>nul", "2>NUL", ">>", ">"]);
      const cmd = red[0]!.text.trim();
      const quiet = red.some((r) => r.op.toLowerCase() === "2>nul");
      const file = red.filter((r) => r.op === ">" || r.op === ">>").at(-1);
      res = this.exec(cmd, stdin, quiet);
      if (res.clear || res.unknown) return res;
      if (file) {
        const p = words(file.text)[0];
        if (!p) return { out: "The syntax of the command is incorrect.\n", code: 1 };
        try {
          if (p.toLowerCase() !== "nul") this.machine.write(this.machine.resolve(this.cwd, p), res.out, { append: file.op === ">>" });
          res = { out: "", code: res.code };
        } catch (e) {
          return { out: (e as Error).message + "\n", code: 1 };
        }
      }
      stdin = res.out;
    }
    return res;
  }

  private exec(cmd: string, stdin: string, quiet: boolean): RunResult {
    const m = cmd.match(/^@?([A-Za-z]+(?:\.exe)?)([\s\S]*)$/);
    if (!m) return { out: `'${cmd.split(/\s/)[0]}' is not recognized as an internal or external command,\noperable program or batch file.\n`, code: 1 };
    const name = m[1]!.toLowerCase().replace(/\.exe$/, "");
    const fn = Object.hasOwn(this.table, name) ? this.table[name] : undefined;
    if (!fn) return { out: `'${m[1]}' is not recognized as an internal or external command,\noperable program or batch file.\n`, code: 1, unknown: name };
    if (name === "cls") return { out: "", code: 0, clear: true };
    const raw = m[2]!;
    // "dir/a" dan "cd.." sah di cmd.exe
    const w = words(raw.replace(/(\S)\/(?=[a-z?]\b)/gi, "$1 /"));
    const flags = new Set(w.filter((x) => x.startsWith("/")).map((x) => x.toLowerCase()));
    if (flags.has("/?")) return { out: `Buka Ensiklopedia Command untuk parameter ${name}: tautannya ada di bawah terminal.\n`, code: 0 };
    try {
      const r = fn({ args: w.filter((x) => !x.startsWith("/")), raw, flags, stdin });
      return typeof r === "string" ? { out: r, code: 0 } : r;
    } catch (e) {
      if (!(e instanceof SimError)) throw e;
      return { out: quiet ? "" : e.message + "\n", code: e.code };
    }
  }

  private node(p: string): FsNode {
    const n = this.machine.get(this.machine.resolve(this.cwd, p));
    if (!n) throw new SimError(p.includes("\\") ? "The system cannot find the path specified." : "The system cannot find the file specified.");
    return n;
  }
  /** File yang cocok dengan path atau pola wildcard. */
  private match(p: string, rec = false): { path: string[]; node: FileNode }[] {
    const parts = this.machine.resolve(this.cwd, p);
    const pat = parts.at(-1) ?? "";
    const dir = this.machine.get(parts.slice(0, -1));
    if (dir?.type !== "dir") throw new SimError("The system cannot find the path specified.");
    const re = globToRegex(pat === "*.*" ? "*" : pat, true);
    const out: { path: string[]; node: FileNode }[] = [];
    const go = (d: DirNode, base: string[]) => {
      for (const [k, n] of [...d.children].sort((a, b) => a[0].localeCompare(b[0]))) {
        if (n.type === "file" && re.test(k)) out.push({ path: [...base, k], node: n });
        if (n.type === "dir" && rec) go(n, [...base, k]);
      }
    };
    go(dir, parts.slice(0, -1));
    return out;
  }
  private rel(p: string[]) {
    return this.cwd.every((x, i) => x.toLowerCase() === p[i]?.toLowerCase()) ? p.slice(this.cwd.length).join("\\") : this.machine.show(p);
  }
  private service(n?: string) {
    const s = n ? this.machine.service(n) : undefined;
    if (!s) throw new SimError("[SC] EnumQueryServicesStatus:OpenService FAILED 1060:\n\nThe specified service does not exist as an installed service.", 1060);
    return s;
  }

  private table: Record<string, (c: Ctx) => string | { out: string; code: number }> = {
    cls: () => "",
    ver: () => "\nMicrosoft Windows [Version 10.0.26100.0] (simulasi)\n",
    help: () => `Command yang tersedia di simulator ini:\n${this.commands().join("  ")}\nOperator: |  >  >>  2>nul  &  &&  ||\n`,
    cd: ({ args }) => {
      if (!args.length) return this.machine.show(this.cwd) + "\n";
      const p = this.machine.resolve(this.cwd, args.join(" "));
      if (this.machine.get(p)?.type !== "dir") throw new SimError("The system cannot find the path specified.");
      this.cwd = this.machine.canonical(p);
      return "";
    },
    dir: ({ args, flags }) => {
      const p = args[0] ?? ".";
      const bare = flags.has("/b");
      const out: string[] = [];
      let files = 0;
      let size = 0;
      let dirs = 0;
      const row = (k: string, n: FsNode) => `12/20/2026  08:00 AM    ${n.type === "dir" ? "<DIR>         " : bytes(n.content).toLocaleString("en-US").padStart(14)} ${k}`;
      const list = (d: DirNode, path: string[], re?: RegExp) => {
        const l = [...d.children].filter(([k, n]) => (!re || re.test(k)) && (!flags.has("/ad") || n.type === "dir") && (!flags.has("/a-d") || n.type === "file")).sort((a, b) => a[0].localeCompare(b[0]));
        if (!bare && l.length) out.push(` Directory of ${this.machine.show(path)}`, "");
        for (const [k, n] of l) {
          if (n.type === "dir") dirs++;
          else {
            files++;
            size += bytes(n.content);
          }
          out.push(bare ? (flags.has("/s") ? this.machine.show([...path, k]) : k) : row(k, n));
        }
        if (!bare && l.length) out.push("");
        if (flags.has("/s")) for (const [k, n] of d.children) if (n.type === "dir") list(n, [...path, k], re);
      };
      const parts = this.machine.resolve(this.cwd, p);
      const n = this.machine.get(parts);
      if (n?.type === "dir") list(n, this.machine.canonical(parts));
      else {
        const parent = this.machine.get(parts.slice(0, -1));
        if (parent?.type !== "dir") throw new SimError("File Not Found");
        list(parent, this.machine.canonical(parts.slice(0, -1)), globToRegex(parts.at(-1) ?? "", true));
      }
      if (!files && !dirs) throw new SimError("File Not Found");
      if (!bare) out.push(`${String(files).padStart(16)} File(s) ${size.toLocaleString("en-US").padStart(14)} bytes`);
      return unlines(bare ? out : [" Volume in drive C is Latihan", "", ...out]);
    },
    tree: ({ args, flags }) => {
      const p = this.machine.resolve(this.cwd, args[0] ?? ".");
      const n = this.machine.get(p);
      if (n?.type !== "dir") throw new SimError("Invalid path");
      const out = [this.machine.show(p).toUpperCase()];
      const go = (d: DirNode, pre: string) => {
        const f = [...d.children].filter(([, x]) => x.type === "file");
        const g = [...d.children].filter(([, x]) => x.type === "dir").sort();
        if (flags.has("/f")) for (const [k] of f) out.push(pre + (g.length ? "|   " : "    ") + k);
        g.forEach(([k, x], i) => {
          const last = i === g.length - 1;
          out.push(pre + (last ? "\\---" : "+---") + k);
          go(x as DirNode, pre + (last ? "    " : "|   "));
        });
      };
      go(n, "");
      return unlines(out);
    },
    type: ({ args }) => {
      if (!args.length) throw new SimError("The syntax of the command is incorrect.");
      return args.map((p) => (/[*?]/.test(p) ? this.match(p).map((m) => m.node.content).join("") : ((n) => (n.type === "dir" ? (() => { throw new SimError("Access is denied."); })() : n.content))(this.node(p)))).join("");
    },
    more: ({ args, stdin }) => (args.length ? this.table.type!({ args, raw: "", flags: new Set(), stdin: "" }) : stdin),
    echo: ({ raw }) => (/^\s*$/.test(raw) ? "ECHO is on.\n" : raw.replace(/^[ .:]/, "").replace(/\s+$/, "") + "\n"),
    set: ({ raw }) => {
      const m = raw.trim().replace(/^"(.*)"$/, "$1").match(/^([^=]+)=(.*)$/);
      if (raw.trim().startsWith("/")) throw new SimError("set /a dan /p tidak didukung simulator.");
      if (m) {
        if (m[2]) this.vars[m[1]!] = m[2];
        else delete this.vars[m[1]!];
        return "";
      }
      const l = Object.entries(this.vars).filter(([k]) => k.toLowerCase().startsWith(raw.trim().toLowerCase()));
      if (!l.length) throw new SimError(`Environment variable ${raw.trim()} not defined`);
      return unlines(l.map(([k, v]) => `${k}=${v}`));
    },
    mkdir: ({ args }) => {
      if (!args.length) throw new SimError("The syntax of the command is incorrect.");
      for (const p of args) {
        const parts = this.machine.resolve(this.cwd, p);
        if (this.machine.get(parts)) throw new SimError(`A subdirectory or file ${p} already exists.`);
        for (let i = 1; i <= parts.length; i++) if (!this.machine.get(parts.slice(0, i))) this.machine.put(parts.slice(0, i), mkdir());
      }
      return "";
    },
    rmdir: ({ args, flags }) => {
      for (const p of args) {
        const n = this.node(p);
        if (n.type !== "dir") throw new SimError("The directory name is invalid.");
        if (n.children.size && !flags.has("/s")) throw new SimError("The directory is not empty.");
        const parts = this.machine.resolve(this.cwd, p);
        if (!parts.length || parts.every((x, i) => x.toLowerCase() === this.cwd[i]?.toLowerCase())) throw new SimError("The process cannot access the file because it is being used by another process.");
        this.machine.remove(parts);
      }
      return "";
    },
    del: ({ args }) => {
      if (!args.length) throw new SimError("The syntax of the command is incorrect.");
      for (const p of args) {
        const m = this.match(p);
        if (!m.length) throw new SimError(`Could Not Find ${this.machine.show(this.machine.resolve(this.cwd, p))}`, 0);
        m.forEach((x) => this.machine.remove(x.path));
      }
      return "";
    },
    copy: ({ args }) => {
      const [s, d = "."] = args;
      if (!s) throw new SimError("The syntax of the command is incorrect.");
      const m = this.match(s);
      if (!m.length) throw new SimError("The system cannot find the file specified.");
      const dp = this.machine.resolve(this.cwd, d);
      const isDir = this.machine.get(dp)?.type === "dir";
      for (const x of m) this.machine.put(isDir ? [...dp, x.path.at(-1)!] : dp, mkfile(x.node.content));
      return `        ${m.length} file(s) copied.\n`;
    },
    move: ({ args }) => {
      const [s, d] = args;
      if (!s || !d) throw new SimError("The syntax of the command is incorrect.");
      const sp = this.machine.resolve(this.cwd, s);
      const n = this.node(s);
      const dp = this.machine.resolve(this.cwd, d);
      const to = this.machine.get(dp)?.type === "dir" ? [...dp, sp.at(-1)!] : dp;
      if (sp.length <= to.length && sp.every((x, i) => x.toLowerCase() === to[i]!.toLowerCase())) throw new SimError("The process cannot access the file because it is being used by another process.");
      this.machine.put(to, cloneNode(n));
      this.machine.remove(sp);
      return `        1 ${n.type === "dir" ? "dir" : "file"}(s) moved.\n`;
    },
    ren: ({ args }) => {
      const [s, d] = args;
      if (!s || !d || /[\\/:]/.test(d)) throw new SimError("The syntax of the command is incorrect.");
      const sp = this.machine.resolve(this.cwd, s);
      const n = this.node(s);
      if (this.machine.get([...sp.slice(0, -1), d])) throw new SimError("A duplicate file name exists, or the file\ncannot be found.");
      this.machine.remove(sp);
      this.machine.put([...sp.slice(0, -1), d], n);
      return "";
    },
    find: (c) => {
      const m = c.raw.match(/"([^"]*)"/);
      if (!m) throw new SimError("FIND: Parameter format not correct", 2);
      const files = words(c.raw.replace(m[0], "")).filter((x) => !x.startsWith("/"));
      const ci = c.flags.has("/i");
      const hit = (l: string) => (ci ? l.toLowerCase().includes(m[1]!.toLowerCase()) : l.includes(m[1]!)) !== c.flags.has("/v");
      const src = files.length ? files.flatMap((f) => { const r = this.match(f); if (!r.length) throw new SimError(`File not found - ${f.toUpperCase()}`); return r.map((x) => ({ n: this.rel(x.path).toUpperCase(), t: x.node.content })); }) : [{ n: "", t: c.stdin }];
      let total = 0;
      const out = src.flatMap(({ n, t }) => {
        const l = lines(t).map((x, i) => [x, i + 1] as const).filter(([x]) => hit(x));
        total += l.length;
        if (c.flags.has("/c")) return [n ? `\n---------- ${n}: ${l.length}` : String(l.length)];
        return [...(n ? [`\n---------- ${n}`] : []), ...l.map(([x, i]) => (c.flags.has("/n") ? `[${i}]${x}` : x))];
      });
      return { out: unlines(out), code: total ? 0 : 1 };
    },
    findstr: (c) => {
      const lit = c.raw.match(/\/c:"([^"]*)"/i);
      const rest = words(lit ? c.raw.replace(lit[0], "") : c.raw).filter((x) => !x.startsWith("/"));
      const pat = lit ? lit[1]! : rest.shift();
      if (!pat) throw new SimError("FINDSTR: Bad command line", 2);
      const src = lit && !c.flags.has("/r") ? escapeRe(pat) : pat.split(" ").map((p) => p.replace(/[+?(){}|]/g, "\\$&")).join("|");
      const re = safeRegex(src, c.flags.has("/i") ? "i" : "");
      const files = rest.length ? rest.flatMap((f) => { const r = this.match(f, c.flags.has("/s")); if (!r.length) throw new SimError(`FINDSTR: Cannot open ${f}`); return r.map((x) => ({ n: this.rel(x.path), t: x.node.content })); }) : [{ n: "", t: c.stdin }];
      const label = rest.some((r) => /[*?]/.test(r)) || rest.length > 1 || c.flags.has("/s");
      const out = files.flatMap(({ n, t }) => lines(t).flatMap((l, i) => (re.test(l) !== c.flags.has("/v") ? [(label ? n + ":" : "") + (c.flags.has("/n") ? `${i + 1}:` : "") + l] : [])));
      return { out: unlines(out), code: out.length ? 0 : 1 };
    },
    sort: ({ args, stdin, flags }) => {
      const l = lines(args[0] ? (this.node(args[0]) as FileNode).content ?? "" : stdin).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
      return unlines(flags.has("/r") ? l.reverse() : l);
    },
    where: ({ args }) => {
      const ext = ["findstr", "find", "sort", "tasklist", "taskkill", "ipconfig", "netstat", "ping", "sc", "whoami", "hostname", "systeminfo", "where", "tree", "more"];
      const n = (args[0] ?? "").toLowerCase().replace(/\.exe$/, "");
      if (!ext.includes(n)) throw new SimError("INFO: Could not find files for the given pattern(s).");
      return `C:\\Windows\\System32\\${n}.exe\n`;
    },
    whoami: ({ flags }) => (flags.has("/groups") ? "GROUP INFORMATION\n-----------------\nBUILTIN\\Users                S-1-5-32-545\nPC-LATIHAN\\ProyekLatihan     S-1-5-21-1111111111-2222222222-3333333333-1005\n" : "pc-latihan\\siswa\n"),
    hostname: () => "PC-LATIHAN\n",
    systeminfo: () => "Host Name:                 PC-LATIHAN\nOS Name:                   Microsoft Windows 11 Pro (simulasi)\nOS Version:                10.0.26100 N/A Build 26100\nTotal Physical Memory:     16,384 MB\nAvailable Physical Memory: 9,210 MB\n",
    ipconfig: ({ flags }) => `\nWindows IP Configuration\n\nEthernet adapter Ethernet:\n\n   IPv4 Address. . . . . . . . . . . : 192.0.2.20\n   Subnet Mask . . . . . . . . . . . : 255.255.255.0\n   Default Gateway . . . . . . . . . : 192.0.2.1\n${flags.has("/all") ? "   DNS Servers . . . . . . . . . . . : 192.0.2.53\n" : ""}`,
    ping: ({ args }) => {
      const h = args.find((a) => !/^(-n|-t|\d+)$/.test(a)) ?? "";
      if (!["localhost", "127.0.0.1", "192.0.2.20", "pc-latihan"].includes(h.toLowerCase())) throw new SimError(`Simulator tidak memiliki jaringan; hanya localhost yang tersedia.`);
      return `\nPinging ${h} with 32 bytes of data:\nReply from ${h}: bytes=32 time<1ms TTL=128\n`;
    },
    netstat: ({ args }) => unlines(["", "Active Connections", "", `  Proto  Local Address          Foreign Address        State${args.some((a) => a.includes("o")) ? "           PID" : ""}`, ...this.machine.services.filter((s) => s.state === "running" && s.port).map((s) => `  TCP    ${`${s.bind ?? "0.0.0.0"}:${s.port}`.padEnd(22)} 0.0.0.0:0              LISTENING${args.some((a) => a.includes("o")) ? `       ${s.pid}` : ""}`)]),
    tasklist: () => unlines(["", "Image Name                     PID Session Name        Mem Usage", "========================= ======== ================ ============", ...this.machine.procs.map((p) => `${(p.name + ".exe").padEnd(25)} ${String(p.pid).padStart(8)} ${(p.user === "siswa" ? "Console" : "Services").padEnd(16)} ${(p.memMb * 1024).toLocaleString("en-US").padStart(10)} K`)]),
    taskkill: ({ raw }) => {
      const pid = Number(raw.match(/\/pid\s+(\d+)/i)?.[1]);
      if (!pid) throw new SimError("Di simulator gunakan: taskkill /pid PID");
      const p = this.machine.procs.find((x) => x.pid === pid);
      if (!p) throw new SimError(`ERROR: The process "${pid}" not found.`, 128);
      if (p.user !== "siswa") throw new SimError(`ERROR: The process with PID ${pid} could not be terminated.\nReason: Access is denied.`);
      this.machine.procs = this.machine.procs.filter((x) => x.pid !== pid);
      return `SUCCESS: Sent termination signal to the process with PID ${pid}.\n`;
    },
    sc: ({ args }) => {
      const s = this.service(args[1]);
      const st = () => (s.state === "running" ? "4  RUNNING" : "1  STOPPED");
      if (args[0] === "query") return `\nSERVICE_NAME: ${s.name}\n        TYPE               : 10  WIN32_OWN_PROCESS\n        STATE              : ${st()}\n        WIN32_EXIT_CODE    : ${s.state === "failed" ? "1069  (0x42d)" : "0  (0x0)"}\n`;
      if (args[0] === "qc") return `\nSERVICE_NAME: ${s.name}\n        START_TYPE         : ${s.enabled ? "2   AUTO_START" : "3   DEMAND_START"}\n        SERVICE_START_NAME : ${s.user}\n`;
      if (args[0] === "stop") {
        this.machine.stopService(s);
        return `\nSERVICE_NAME: ${s.name}\n        STATE              : 3  STOP_PENDING\n`;
      }
      if (args[0] === "start") {
        const why = this.machine.startService(s);
        if (why) throw new SimError(`[SC] StartService FAILED 1069:\n\n${why}`, 1069);
        return `\nSERVICE_NAME: ${s.name}\n        STATE              : 2  START_PENDING\n`;
      }
      throw new SimError("Di simulator tersedia: sc query|qc|start|stop NAMA");
    },
  };

}
