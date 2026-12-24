/**
 * Inti simulator terminal. SEMUA berjalan di memori browser: filesystem virtual,
 * parser terbatas, dan daftar command yang diizinkan. Tidak ada eval, tidak ada
 * proses sistem, tidak ada akses jaringan maupun filesystem host.
 */
export type ShellId = "bash" | "cmd" | "powershell";

export interface DirNode {
  type: "dir";
  children: Map<string, FsNode>;
  mode: number;
  owner: string;
  group: string;
}
export interface FileNode {
  type: "file";
  content: string;
  mode: number;
  owner: string;
  group: string;
}
export type FsNode = DirNode | FileNode;

export class SimError extends Error {
  constructor(
    message: string,
    public code = 1,
  ) {
    super(message);
  }
}

export const MAX_INPUT = 500;
export const MAX_FILE = 100_000;
export const MAX_NODES = 400;
export const MAX_LINES = 300;

export interface Service {
  name: string;
  title: string;
  state: "running" | "stopped" | "failed";
  enabled: boolean;
  user: string;
  pid: number;
  port?: number;
  bind?: string;
  /** Alasan gagal; layanan tidak dapat dimulai selama fungsi ini mengembalikan pesan. */
  blocked?: (m: Machine) => string | null;
  log: string[];
}
export interface Proc {
  pid: number;
  ppid: number;
  user: string;
  cpu: number;
  memMb: number;
  cmd: string;
  name: string;
}

/** Keadaan mesin virtual yang dipakai bersama oleh semua shell. */
export class Machine {
  root: DirNode;
  user = "siswa";
  groups = ["siswa", "proyek", "sudo"];
  services: Service[] = [];
  procs: Proc[] = [];
  /** Waktu tetap supaya output dapat diprediksi. */
  readonly now = "2026-12-20 09:00";

  constructor(public windows: boolean) {
    this.root = mkdir(windows ? "siswa" : "root");
  }

  count(): number {
    let n = 0;
    const walk = (d: DirNode) => d.children.forEach((c) => (n++, c.type === "dir" && walk(c)));
    walk(this.root);
    return n;
  }

  private key(d: DirNode, name: string): string | undefined {
    if (!this.windows) return d.children.has(name) ? name : undefined;
    const low = name.toLowerCase();
    for (const k of d.children.keys()) if (k.toLowerCase() === low) return k;
    return undefined;
  }

  /** Pecah path menjadi segmen absolut; `..` tidak pernah keluar dari akar virtual. */
  resolve(cwd: string[], p: string): string[] {
    let s = p;
    let base = cwd;
    if (this.windows) {
      s = s.replace(/\//g, "\\");
      const drive = s.match(/^([A-Za-z]):/);
      if (drive) {
        if (drive[1]!.toUpperCase() !== "C") throw new SimError("The system cannot find the drive specified.");
        s = s.slice(2);
        if (s.startsWith("\\")) base = [];
      } else if (s.startsWith("\\")) base = [];
    } else {
      if (s === "~" || s.startsWith("~/")) s = "/home/siswa" + s.slice(1);
      if (s.startsWith("/")) base = [];
    }
    const out = [...base];
    for (const seg of s.split(this.windows ? "\\" : "/")) {
      if (!seg || seg === ".") continue;
      if (seg === "..") out.pop();
      else out.push(seg);
    }
    return out;
  }

  get(parts: string[]): FsNode | undefined {
    let n: FsNode = this.root;
    for (const p of parts) {
      if (n.type !== "dir") return undefined;
      const k = this.key(n, p);
      if (k === undefined) return undefined;
      n = n.children.get(k)!;
    }
    return n;
  }

  /** Nama asli (huruf besar/kecil) untuk path Windows. */
  canonical(parts: string[]): string[] {
    let n: FsNode = this.root;
    return parts.map((p) => {
      const k = n.type === "dir" ? this.key(n, p) : undefined;
      if (k !== undefined && n.type === "dir") n = n.children.get(k)!;
      return k ?? p;
    });
  }

  show(parts: string[]): string {
    return this.windows ? "C:\\" + parts.join("\\") : "/" + parts.join("/");
  }

  can(n: FsNode, bit: 4 | 2 | 1, root = false): boolean {
    if (root || this.windows) return true;
    const shift = n.owner === this.user ? 6 : this.groups.includes(n.group) ? 3 : 0;
    return ((n.mode >> shift) & bit) !== 0;
  }

  put(parts: string[], node: FsNode, root = false) {
    const name = parts.at(-1);
    if (!name) throw new SimError("Invalid argument");
    if (this.count() >= MAX_NODES) throw new SimError("Batas jumlah file simulator tercapai");
    const parent = this.get(parts.slice(0, -1));
    if (!parent) throw new SimError(this.windows ? "The system cannot find the path specified." : "No such file or directory");
    if (parent.type !== "dir") throw new SimError("Not a directory");
    if (!this.can(parent, 2, root)) throw new SimError("Permission denied");
    parent.children.set(this.key(parent, name) ?? name, node);
  }

  remove(parts: string[], root = false) {
    const parent = this.get(parts.slice(0, -1));
    const k = parent?.type === "dir" ? this.key(parent, parts.at(-1) ?? "") : undefined;
    if (parent?.type !== "dir" || k === undefined) throw new SimError("No such file or directory");
    if (!this.can(parent, 2, root)) throw new SimError("Permission denied");
    parent.children.delete(k);
  }

  write(parts: string[], content: string, opts: { append?: boolean; root?: boolean } = {}) {
    if (content.length > MAX_FILE) throw new SimError("Batas ukuran file simulator tercapai");
    const old = this.get(parts);
    if (old?.type === "dir") throw new SimError(this.windows ? "Access is denied." : "Is a directory");
    if (old) {
      if (!this.can(old, 2, opts.root)) throw new SimError("Permission denied");
      const next = opts.append ? old.content + content : content;
      if (next.length > MAX_FILE) throw new SimError("Batas ukuran file simulator tercapai");
      old.content = next;
    } else this.put(parts, mkfile(content, opts.root ? "root" : this.user), opts.root);
  }

  service(name: string): Service | undefined {
    const n = name.replace(/\.service$/, "").toLowerCase();
    return this.services.find((s) => s.name.toLowerCase() === n);
  }

  startService(s: Service): string | null {
    const why = s.blocked?.(this) ?? null;
    if (why) {
      s.state = "failed";
      s.log.push(why, `${s.name}.service: Failed with result 'exit-code'.`);
      return why;
    }
    if (s.state !== "running") {
      s.state = "running";
      s.log.push(`Started ${s.name}.service - ${s.title}.`);
      this.procs.push({ pid: s.pid, ppid: this.windows ? 700 : 1, user: s.user, cpu: 0.1, memMb: 24, cmd: `/usr/sbin/${s.name}`, name: s.name });
    }
    return null;
  }

  stopService(s: Service) {
    if (s.state === "running") s.log.push(`Stopped ${s.name}.service - ${s.title}.`);
    s.state = "stopped";
    this.procs = this.procs.filter((p) => p.pid !== s.pid);
  }
}

export function mkdir(owner = "siswa", mode = 0o755, group = owner): DirNode {
  return { type: "dir", children: new Map(), mode, owner, group };
}
export function mkfile(content: string, owner = "siswa", mode = 0o644, group = owner): FileNode {
  return { type: "file", content, mode, owner, group };
}
export function cloneNode(n: FsNode): FsNode {
  if (n.type === "file") return { ...n };
  return { ...n, children: new Map([...n.children].map(([k, v]) => [k, cloneNode(v)])) };
}

export const lines = (s: string): string[] => (s === "" ? [] : s.replace(/\n$/, "").split("\n"));
export const unlines = (l: string[]): string => (l.length ? l.join("\n") + "\n" : "");
export const bytes = (s: string) => new TextEncoder().encode(s).length;

/** Regex dari pengguna: dibatasi panjangnya dan menolak pengulangan bertingkat (mencegah tab macet). */
export function safeRegex(src: string, flags = ""): RegExp {
  if (src.length > 120) throw new SimError("Pola terlalu panjang untuk simulator", 2);
  if (/\([^)]*[+*}][^)]*\)\s*[+*{]/.test(src) || /\\\d/.test(src)) throw new SimError("Pola ini terlalu berat untuk simulator", 2);
  const posix = src.replace(/\[:(digit|alpha|alnum|space|upper|lower):\]/g, (_, c: string) => ({ digit: "0-9", alpha: "A-Za-z", alnum: "A-Za-z0-9", space: "\\s", upper: "A-Z", lower: "a-z" })[c] ?? "");
  try {
    return new RegExp(posix, flags);
  } catch {
    throw new SimError("Pola regex tidak sah", 2);
  }
}

export function globToRegex(g: string, ci = false): RegExp {
  const re = g.replace(/[.+^${}()|\\]/g, "\\$&").replace(/\*+/g, ".*").replace(/\?/g, ".");
  return safeRegex(`^${re}$`, ci ? "i" : "");
}

export const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export interface RunResult {
  out: string;
  code: number;
  clear?: boolean;
  /** Nama command yang tidak ada di allowlist; UI menautkannya ke ensiklopedia. */
  unknown?: string;
}

export interface Shell {
  id: ShellId;
  machine: Machine;
  prompt(): string;
  run(line: string): RunResult;
  commands(): string[];
  history: string[];
}

export function limit(s: string): string {
  const l = s.replace(/\n$/, "").split("\n");
  return l.length > MAX_LINES ? l.slice(0, MAX_LINES).join("\n") + `\n… (${l.length - MAX_LINES} baris tidak ditampilkan simulator)` : l.join("\n");
}
