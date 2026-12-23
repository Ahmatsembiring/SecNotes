/**
 * Parser pesan HTTP/1.1 berbentuk teks untuk HTTP Message Explorer.
 * Hanya membaca teks statis — tidak pernah mengirim request jaringan.
 */
export interface HeaderLine {
  name: string;
  value: string;
  index: number;
}

export interface ParsedHttpMessage {
  kind: "request" | "response" | "unknown";
  startLine: string;
  method?: string;
  target?: string;
  version?: string;
  status?: number;
  reason?: string;
  headers: HeaderLine[];
  hasSeparator: boolean;
  body: string;
  /** Catatan edukatif berdasarkan aturan spesifikasi (bukan kesimpulan kerentanan). */
  notes: string[];
}

const REQUEST_LINE = /^([A-Z][A-Z-]*)\s+(\S+)\s+(HTTP\/\d(?:\.\d)?)$/;
const STATUS_LINE = /^(HTTP\/\d(?:\.\d)?)\s+(\d{3})(?:\s+(.*))?$/;
const FIELD_LINE = /^([!#$%&'*+.^_`|~0-9A-Za-z-]+):[ \t]*(.*?)[ \t]*$/;

export function parseHttpMessage(text: string): ParsedHttpMessage {
  const lines = text.replace(/\r\n/g, "\n").replace(/^\n+/, "").split("\n");
  const startLine = (lines[0] ?? "").trim();
  const msg: ParsedHttpMessage = { kind: "unknown", startLine, headers: [], hasSeparator: false, body: "", notes: [] };

  const req = startLine.match(REQUEST_LINE);
  const res = startLine.match(STATUS_LINE);
  if (req) {
    msg.kind = "request";
    msg.method = req[1];
    msg.target = req[2];
    msg.version = req[3];
  } else if (res) {
    msg.kind = "response";
    msg.version = res[1];
    msg.status = Number(res[2]);
    msg.reason = res[3]?.trim() || undefined;
  }

  let i = 1;
  for (; i < lines.length; i++) {
    const line = lines[i]!;
    if (line.trim() === "") {
      msg.hasSeparator = true;
      i++;
      break;
    }
    const f = line.match(FIELD_LINE);
    if (f) msg.headers.push({ name: f[1]!, value: f[2]!, index: msg.headers.length });
    else msg.notes.push(`Baris "${line.slice(0, 60)}" tidak berbentuk field-name: value — bukan header yang valid.`);
  }
  msg.body = lines.slice(i).join("\n").replace(/\n+$/, "");
  addNotes(msg);
  return msg;
}

export function getHeader(msg: ParsedHttpMessage, name: string): HeaderLine | undefined {
  const n = name.toLowerCase();
  return msg.headers.find((h) => h.name.toLowerCase() === n);
}

function addNotes(msg: ParsedHttpMessage) {
  const has = (n: string) => !!getHeader(msg, n);
  if (msg.kind === "unknown") {
    msg.notes.push("Baris pertama tidak dikenali sebagai request line (METHOD target HTTP/versi) maupun status line (HTTP/versi kode alasan).");
    return;
  }
  if (msg.kind === "request") {
    if (msg.version === "HTTP/1.1" && !has("host")) msg.notes.push("Request HTTP/1.1 wajib membawa header Host (RFC 9112 §3.2).");
    if (msg.body && !has("content-type")) msg.notes.push("Ada body tetapi tidak ada Content-Type: penerima harus menebak format data.");
    if ((msg.method === "GET" || msg.method === "HEAD") && msg.body)
      msg.notes.push(`Body pada ${msg.method} tidak memiliki semantik yang didefinisikan (RFC 9110 §9.3.1) dan bisa ditolak atau diabaikan perantara.`);
  }
  if (msg.kind === "response" && msg.status !== undefined) {
    const s = msg.status;
    if ((s === 204 || s === 304) && msg.body) msg.notes.push(`Response ${s} tidak boleh berisi content (RFC 9110 §15.3.5 / §15.4.5).`);
    if (s === 401 && !has("www-authenticate")) msg.notes.push("Response 401 wajib menyertakan WWW-Authenticate (RFC 9110 §15.5.2).");
    if (s === 405 && !has("allow")) msg.notes.push("Response 405 wajib menyertakan Allow berisi method yang didukung (RFC 9110 §15.5.6).");
    if (s === 201 && !has("location")) msg.notes.push("Response 201 sebaiknya menyertakan Location yang menunjuk resource baru (RFC 9110 §15.3.2).");
    if ([301, 302, 303, 307, 308].includes(s) && !has("location")) msg.notes.push(`Redirect ${s} tanpa Location tidak memberi tahu client ke mana harus pergi.`);
    if ((s === 429 || s === 503) && !has("retry-after")) msg.notes.push(`Response ${s} boleh (MAY) menyertakan Retry-After agar client tahu kapan mencoba lagi.`);
    if (msg.body && !has("content-type") && s !== 204 && s !== 304) msg.notes.push("Ada body tetapi tidak ada Content-Type.");
  }
}

// ---------------------------------------------------------------------------
// URL & body
// ---------------------------------------------------------------------------
export interface UrlAnatomy {
  form: "origin-form" | "absolute-form" | "asterisk-form" | "authority-form";
  scheme?: string;
  host?: string;
  path: string;
  segments: { value: string; likelyParam: boolean }[];
  query: { key: string; value: string }[];
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function analyzeTarget(target: string): UrlAnatomy {
  if (target === "*") return { form: "asterisk-form", path: "*", segments: [], query: [] };
  if (/^[^/]+:\d+$/.test(target) && !target.includes("/")) return { form: "authority-form", host: target, path: "", segments: [], query: [] };
  const absolute = /^[a-z][a-z0-9+.-]*:\/\//i.test(target);
  let url: URL;
  try {
    url = new URL(target, "https://contoh.invalid");
  } catch {
    return { form: "origin-form", path: target, segments: [], query: [] };
  }
  const segments = url.pathname
    .split("/")
    .filter(Boolean)
    .map((s) => {
      const value = decodeSafe(s);
      return { value, likelyParam: /^\d+$/.test(value) || UUID.test(value) || /^[{:]/.test(value) || /^[A-Z]{2,}-?\d+/.test(value) };
    });
  return {
    form: absolute ? "absolute-form" : "origin-form",
    scheme: absolute ? url.protocol.replace(":", "") : undefined,
    host: absolute ? url.host : undefined,
    path: url.pathname,
    segments,
    query: [...url.searchParams.entries()].map(([key, value]) => ({ key, value })),
  };
}

function decodeSafe(s: string) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

export interface BodyAnalysis {
  format: "kosong" | "JSON" | "form-urlencoded" | "multipart" | "XML" | "teks";
  detail: string;
}

export function analyzeBody(body: string, contentType?: string): BodyAnalysis {
  const ct = (contentType ?? "").toLowerCase();
  if (!body.trim()) return { format: "kosong", detail: "Tidak ada content. Wajar untuk GET, HEAD, 204, 304, dan banyak response redirect." };
  if (ct.includes("json") || /^[[{]/.test(body.trim())) {
    try {
      const v: unknown = JSON.parse(body);
      if (Array.isArray(v)) return { format: "JSON", detail: `JSON valid: array dengan ${v.length} elemen.` };
      if (v && typeof v === "object") {
        const keys = Object.keys(v);
        return { format: "JSON", detail: `JSON valid: object dengan ${keys.length} properti (${keys.slice(0, 8).join(", ")}${keys.length > 8 ? ", …" : ""}).` };
      }
      return { format: "JSON", detail: "JSON valid berisi nilai tunggal." };
    } catch {
      return { format: "JSON", detail: "Teks tampak seperti JSON tetapi tidak dapat diparse — parser server akan menolaknya (umumnya 400)." };
    }
  }
  if (ct.includes("x-www-form-urlencoded")) {
    const pairs = body.trim().split("&").filter(Boolean);
    return { format: "form-urlencoded", detail: `${pairs.length} pasangan nama=nilai: ${pairs.map((p) => p.split("=")[0]).join(", ")}.` };
  }
  if (ct.includes("multipart/")) {
    const boundary = ct.match(/boundary=([^;]+)/)?.[1];
    const parts = boundary ? body.split("--" + boundary).length - 2 : 0;
    return { format: "multipart", detail: boundary ? `Dipisah boundary "${boundary}" — sekitar ${Math.max(parts, 0)} bagian.` : "Multipart tanpa parameter boundary yang terbaca." };
  }
  if (ct.includes("xml") || body.trim().startsWith("<")) return { format: "XML", detail: "Dokumen XML/markup. Parser XML di server harus dikonfigurasi aman (mis. menonaktifkan entitas eksternal)." };
  return { format: "teks", detail: `${body.length} karakter teks.` };
}

export function parseMediaType(value: string): { type: string; params: { key: string; value: string }[] } {
  const [type, ...rest] = value.split(";");
  return {
    type: (type ?? "").trim().toLowerCase(),
    params: rest
      .map((p) => p.split("="))
      .filter((kv) => kv.length === 2)
      .map(([k, v]) => ({ key: k!.trim().toLowerCase(), value: v!.trim().replace(/^"|"$/g, "") })),
  };
}
