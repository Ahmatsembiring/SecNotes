"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ClipboardPaste, FileText, Info, MousePointerClick, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GlossaryTerm, HeaderEntry, MessageExample, MethodEntry } from "@/lib/reference-shared";
import { KIND_LABEL, STATUS_CLASS_LABEL } from "@/lib/reference-shared";
import { analyzeBody, analyzeTarget, getHeader, parseHttpMessage, parseMediaType, type ParsedHttpMessage } from "@/lib/http-message";
import { Textarea } from "@/components/ui/input";
import { InlineText } from "@/components/quiz/rich-text";
import { ChipGroup } from "./chips";

export interface ExplorerStatus {
  code: number;
  name: string;
  description: string;
  href?: string;
}

export interface ExplorerProps {
  messages: MessageExample[];
  statuses: ExplorerStatus[];
  headers: HeaderEntry[];
  methods: MethodEntry[];
  glossary: GlossaryTerm[];
  links: { bola?: string; glossary?: string; methods?: string };
}

type Part = "request-line" | "status-line" | "method" | "target" | "version" | "status" | "reason" | "separator" | "body" | `header-${number}`;

const MAX_INPUT = 20_000;

export function HttpExplorer(props: ExplorerProps) {
  const { messages } = props;
  const [mode, setMode] = useState<"contoh" | "tempel">("contoh");
  const [exampleId, setExampleId] = useState(messages[0]?.id ?? "");
  const [custom, setCustom] = useState(messages[0]?.message ?? "");
  const [part, setPart] = useState<Part>("method");

  const example = messages.find((m) => m.id === exampleId) ?? messages[0];
  const text = mode === "contoh" ? (example?.message ?? "") : custom.slice(0, MAX_INPUT);
  const msg = useMemo(() => parseHttpMessage(text), [text]);
  const activePart = partExists(msg, part) ? part : msg.kind === "response" ? "status" : msg.kind === "request" ? "method" : "body";

  const pick = (id: string) => {
    const m = messages.find((x) => x.id === id);
    setExampleId(id);
    if (m) setPart(/^HTTP\//.test(m.message) ? "status" : "method");
  };

  return (
    <div className="space-y-5">
      <ChipGroup
        label="Sumber pesan"
        value={mode}
        onChange={(v) => {
          if (v === "tempel" && mode === "contoh" && example) setCustom(example.message);
          setMode(v);
        }}
        testId="explorer-mode"
        options={[
          { id: "contoh", label: "Galeri contoh" },
          { id: "tempel", label: "Tempel pesan sendiri" },
        ]}
      />

      {mode === "contoh" ? (
        <div className="space-y-2">
          <label htmlFor="explorer-example" className="text-xs font-semibold uppercase tracking-wider text-muted">
            Pilih contoh ({messages.length})
          </label>
          <select
            id="explorer-example"
            value={example?.id}
            onChange={(e) => pick(e.target.value)}
            data-testid="explorer-example"
            className="block h-9 w-full max-w-xl rounded-lg border border-border bg-surface px-2 text-sm text-fg focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
          >
            {(["request", "response"] as const).map((k) => (
              <optgroup key={k} label={k === "request" ? "Request" : "Response"}>
                {messages
                  .filter((m) => m.kind === k)
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
          {example?.context && (
            <p className="max-w-3xl text-[13.5px] leading-relaxed text-muted">
              <InlineText text={example.context} />{" "}
              <Link href={example.href} className="text-link hover:underline">
                Lihat di galeri
              </Link>
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <label htmlFor="explorer-custom" className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
            <ClipboardPaste className="size-3.5" /> Pesan HTTP/1.1 (teks)
          </label>
          <Textarea
            id="explorer-custom"
            value={custom}
            onChange={(e) => setCustom(e.target.value.slice(0, MAX_INPUT))}
            spellCheck={false}
            data-testid="explorer-custom"
            className="min-h-44 font-mono text-[13px]"
          />
          <p className="text-xs text-muted">
            Teks hanya diurai di browser Anda — tidak ada yang dikirim ke jaringan. Jangan menempelkan token, cookie, atau kredensial asli; gunakan data fiktif.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-3">
          <p className="flex items-center gap-2 text-sm text-muted">
            <MousePointerClick className="size-4" /> Klik bagian pesan untuk melihat penjelasannya.
          </p>
          <MessageView msg={msg} active={activePart} onPick={setPart} />
          {msg.notes.length > 0 && (
            <div className="rounded-xl border border-warning/40 bg-warning/[0.07] p-3.5 text-[13px]" data-testid="explorer-notes">
              <p className="mb-1.5 flex items-center gap-2 font-semibold">
                <TriangleAlert className="size-4 text-warning" /> Catatan berdasarkan spesifikasi
              </p>
              <ul className="list-disc space-y-1 pl-5 text-muted">
                {msg.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted">Catatan ini menyangkut kesesuaian format, bukan indikator kerentanan.</p>
            </div>
          )}
        </div>
        <Explanation {...props} msg={msg} part={activePart} />
      </div>
    </div>
  );
}

function partExists(msg: ParsedHttpMessage, p: Part): boolean {
  if (p.startsWith("header-")) return Number(p.slice(7)) < msg.headers.length;
  if (p === "method" || p === "target" || p === "request-line") return msg.kind === "request";
  if (p === "status" || p === "reason" || p === "status-line") return msg.kind === "response" && (p !== "reason" || !!msg.reason);
  if (p === "version") return msg.kind !== "unknown";
  if (p === "separator") return msg.hasSeparator;
  return true;
}

function Token({ id, active, onPick, children, className, label }: { id: Part; active: Part; onPick: (p: Part) => void; children: React.ReactNode; className?: string; label: string }) {
  return (
    <button
      type="button"
      onClick={() => onPick(id)}
      aria-pressed={active === id}
      aria-label={label}
      data-testid="explorer-part"
      data-part={id}
      className={cn(
        "rounded px-0.5 text-left outline-offset-1 transition-colors",
        active === id ? "bg-track-http/20 ring-1 ring-track-http" : "hover:bg-track-http-soft",
        className,
      )}
    >
      {children}
    </button>
  );
}

function MessageView({ msg, active, onPick }: { msg: ParsedHttpMessage; active: Part; onPick: (p: Part) => void }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-[var(--code-bg)] p-4 font-mono text-[13px] leading-7" data-testid="explorer-message">
      <div className="whitespace-pre">
        {msg.kind === "request" ? (
          <>
            <Token id="method" active={active} onPick={onPick} label={`Method ${msg.method}`} className="font-semibold text-track-api">
              {msg.method}
            </Token>{" "}
            <Token id="target" active={active} onPick={onPick} label="Request target (URL)">
              {msg.target}
            </Token>{" "}
            <Token id="version" active={active} onPick={onPick} label="Versi HTTP" className="text-muted">
              {msg.version}
            </Token>
          </>
        ) : msg.kind === "response" ? (
          <>
            <Token id="version" active={active} onPick={onPick} label="Versi HTTP" className="text-muted">
              {msg.version}
            </Token>{" "}
            <Token id="status" active={active} onPick={onPick} label={`Status code ${msg.status}`} className="font-semibold text-track-http">
              {msg.status}
            </Token>
            {msg.reason && (
              <>
                {" "}
                <Token id="reason" active={active} onPick={onPick} label="Reason phrase">
                  {msg.reason}
                </Token>
              </>
            )}
          </>
        ) : (
          <span className="text-danger">{msg.startLine || "(baris pertama kosong)"}</span>
        )}
      </div>
      {msg.headers.map((h) => (
        <div key={h.index} className="whitespace-pre">
          <Token id={`header-${h.index}`} active={active} onPick={onPick} label={`Header ${h.name}`}>
            <span className="text-link">{h.name}</span>: {h.value}
          </Token>
        </div>
      ))}
      {msg.hasSeparator && (
        <div>
          <Token id="separator" active={active} onPick={onPick} label="Baris kosong pemisah header dan body" className="block w-full text-[11px] text-muted">
            ⏎ baris kosong (CRLF) — akhir bagian header
          </Token>
        </div>
      )}
      {msg.body && (
        <Token id="body" active={active} onPick={onPick} label="Body (content)" className="block w-full whitespace-pre">
          {msg.body}
        </Token>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Panel penjelasan
// ---------------------------------------------------------------------------
const PART_TERM: Partial<Record<string, string[]>> = {
  "request-line": ["request line"],
  "status-line": ["status line"],
  method: ["http method", "method"],
  target: ["request target", "url"],
  version: ["http version", "versi http"],
  status: ["status code"],
  reason: ["reason phrase"],
  header: ["header field", "header"],
  body: ["body", "content"],
};

function findTerm(glossary: GlossaryTerm[], keys: string[] | undefined) {
  if (!keys) return undefined;
  for (const k of keys) {
    const t = glossary.find((g) => g.term.toLowerCase() === k || g.term.toLowerCase().startsWith(k + " (") || g.aliases.some((a) => a.toLowerCase() === k));
    if (t) return t;
  }
  return undefined;
}

function TermFields({ term }: { term: GlossaryTerm }) {
  const shown = term.fields.filter((f) => /^(definisi|fungsi|cara kerja)$/i.test(f.label));
  return (
    <dl className="space-y-2.5">
      {shown.map((f) => (
        <div key={f.label}>
          <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{f.label}</dt>
          <dd className="mt-0.5 text-[14px] leading-relaxed">
            <InlineText text={f.text} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Specific({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-bg-2 p-3.5 text-[13.5px] leading-relaxed">
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-track-http">{title}</p>
      {children}
    </div>
  );
}

function Explanation({ msg, part, statuses, headers, methods, glossary, links }: ExplorerProps & { msg: ParsedHttpMessage; part: Part }) {
  const isHeader = part.startsWith("header-");
  const header = isHeader ? msg.headers[Number(part.slice(7))] : undefined;
  const termKey = isHeader ? "header" : part;
  const term = findTerm(glossary, PART_TERM[termKey]);
  const title =
    part === "method"
      ? `Method: ${msg.method}`
      : part === "target"
        ? "Request target (URL)"
        : part === "version"
          ? `Versi protokol: ${msg.version}`
          : part === "status"
            ? `Status code: ${msg.status}`
            : part === "reason"
              ? "Reason phrase"
              : part === "separator"
                ? "Baris kosong (pemisah)"
                : part === "body"
                  ? "Body (content)"
                  : header
                    ? `Header: ${header.name}`
                    : "Bagian pesan";

  return (
    <aside className="min-w-0 space-y-4 rounded-2xl border border-border bg-surface p-5 lg:sticky lg:top-[calc(var(--header-h)+1rem)] lg:self-start" aria-live="polite" data-testid="explorer-explain" data-part={part}>
      <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
        <Info className="size-5 text-track-http" /> <span className="min-w-0 break-words">{title}</span>
      </h2>
      {term && <TermFields term={term} />}
      {part === "separator" && (
        <p className="text-[14px] leading-relaxed">
          Satu baris kosong (CRLF) menandai akhir bagian header. Semua byte setelahnya adalah body, yang panjangnya ditentukan oleh <code>Content-Length</code> atau{" "}
          <code>Transfer-Encoding: chunked</code> (RFC 9112 §6). Pada HTTP/2 dan HTTP/3 pemisahan ini dilakukan dengan frame, bukan baris kosong, tetapi semantiknya sama.
        </p>
      )}
      <PartSpecific msg={msg} part={part} statuses={statuses} headers={headers} methods={methods} links={links} />
      {term && (
        <Link href={term.href} className="inline-flex items-center gap-1 text-sm text-track-http hover:underline">
          Istilah “{term.term}” di glosarium <ArrowRight className="size-3.5" />
        </Link>
      )}
    </aside>
  );
}

function PartSpecific({
  msg,
  part,
  statuses,
  headers,
  methods,
  links,
}: {
  msg: ParsedHttpMessage;
  part: Part;
  statuses: ExplorerStatus[];
  headers: HeaderEntry[];
  methods: MethodEntry[];
  links: ExplorerProps["links"];
}) {
  if (part === "method" && msg.method) {
    const m = methods.find((x) => x.method === msg.method);
    if (!m)
      return (
        <Specific title="Method ini">
          <p>Method {msg.method} tidak termasuk method standar RFC 9110 yang dibahas di sini. Server yang tidak mengenalinya semestinya menjawab 501 Not Implemented.</p>
        </Specific>
      );
    return (
      <Specific title={`Karakteristik ${m.method}`}>
        <dl className="space-y-1.5">
          {m.fields.map((f) => (
            <div key={f.label}>
              <dt className="inline font-semibold">{f.label}: </dt>
              <dd className="inline">
                <InlineText text={f.text} />
              </dd>
            </div>
          ))}
        </dl>
        <Link href={m.href} className="mt-2 inline-flex items-center gap-1 text-link hover:underline">
          Baca bagian {m.method} <ArrowRight className="size-3.5" />
        </Link>
      </Specific>
    );
  }

  if (part === "target" && msg.target) {
    const u = analyzeTarget(msg.target);
    return (
      <Specific title={`Anatomi target (${u.form})`}>
        {u.host && (
          <p>
            Skema <code>{u.scheme}</code>, host <code>{u.host}</code>.
          </p>
        )}
        {u.path && (
          <p>
            Path: <code className="break-all">{u.path}</code>
          </p>
        )}
        {u.segments.length > 0 && (
          <ul className="my-1.5 flex flex-wrap gap-1.5">
            {u.segments.map((s, i) => (
              <li key={i} className={cn("rounded border px-1.5 py-0.5 font-mono text-xs", s.likelyParam ? "border-track-api/50 bg-track-api-soft" : "border-border")}>
                {s.value}
              </li>
            ))}
          </ul>
        )}
        {u.segments.some((s) => s.likelyParam) && (
          <p className="text-muted">
            Segmen berwarna oranye tampak seperti <strong>path parameter</strong> (ID resource). Nilai ini dikendalikan client, sehingga server wajib memeriksa bahwa pemanggil berhak atas objek
            tersebut{links.bola ? " — " : "."}
            {links.bola && (
              <Link href={links.bola} className="text-link hover:underline">
                lihat API1:2023 BOLA
              </Link>
            )}
          </p>
        )}
        {u.query.length > 0 && (
          <>
            <p className="mt-2 font-semibold">Query parameter</p>
            <ul className="list-disc pl-5">
              {u.query.map((q, i) => (
                <li key={i}>
                  <code>{q.key}</code> = <code className="break-all">{q.value || "(kosong)"}</code>
                </li>
              ))}
            </ul>
            <p className="mt-1 text-muted">Query string ikut tercatat di log server, riwayat browser, dan header Referer — jangan menaruh token atau data sensitif di sini.</p>
          </>
        )}
      </Specific>
    );
  }

  if (part === "version" && msg.version) {
    return (
      <Specific title="Versi ini">
        <p>
          {msg.version === "HTTP/1.1"
            ? "HTTP/1.1 (RFC 9112) mengirim pesan sebagai teks per baris. Format teks inilah yang ditampilkan di explorer."
            : msg.version === "HTTP/1.0"
              ? "HTTP/1.0 adalah versi lama; tidak mewajibkan header Host dan koneksi persisten bukan default."
              : `${msg.version} memakai framing biner (HTTP/2: RFC 9113, HTTP/3: RFC 9114). Alat seperti DevTools menampilkannya dalam bentuk teks agar mudah dibaca, tetapi di jaringan tidak ada request line berbentuk teks.`}{" "}
          Semantik method, status code, dan header sama di semua versi (RFC 9110).
        </p>
      </Specific>
    );
  }

  if ((part === "status" || part === "reason") && msg.status !== undefined) {
    const s = statuses.find((x) => x.code === msg.status);
    const cls = `${String(msg.status)[0]}xx`;
    return (
      <Specific title={`Status ${msg.status} · kelas ${cls} ${STATUS_CLASS_LABEL[cls] ?? ""}`}>
        {part === "reason" && (
          <p className="mb-1.5">
            Reason phrase hanya teks penjelas untuk manusia. Client <strong>tidak boleh</strong> mengambil keputusan berdasarkan teks ini (RFC 9112 §4) — yang menentukan adalah angka status
            code. HTTP/2 dan HTTP/3 bahkan tidak mengirim reason phrase.
          </p>
        )}
        {s ? (
          <>
            <p>
              <strong>{s.name}.</strong> <InlineText text={s.description} />
            </p>
            {s.href && (
              <Link href={s.href} className="mt-1.5 inline-flex items-center gap-1 text-link hover:underline">
                Buka entri {s.code} <ArrowRight className="size-3.5" />
              </Link>
            )}
          </>
        ) : (
          <p>Kode ini tidak ada di kamus. Client yang tidak mengenali sebuah kode harus memperlakukannya seperti kode x00 di kelasnya (RFC 9110 §15).</p>
        )}
        <p className="mt-2 text-xs text-muted">Status code merangkum hasil menurut server; ia tidak cukup untuk menyimpulkan ada-tidaknya kerentanan.</p>
      </Specific>
    );
  }

  if (part === "body") {
    const ct = getHeader(msg, "content-type")?.value;
    const b = analyzeBody(msg.body, ct);
    return (
      <Specific title={`Isi body: ${b.format}`}>
        <p>{b.detail}</p>
        <p className="mt-1.5 text-muted">
          Penerima menafsirkan body berdasarkan <code>Content-Type</code>
          {ct ? (
            <>
              {" "}
              (<code>{ct}</code>)
            </>
          ) : (
            " (tidak ada di pesan ini)"
          )}
          . Server tetap harus memvalidasi isi body terhadap skema yang diharapkan, bukan mempercayai bentuknya.
        </p>
      </Specific>
    );
  }

  if (part.startsWith("header-")) {
    const h = msg.headers[Number(part.slice(7))];
    if (!h) return null;
    const entry = headers.find((x) => x.name.toLowerCase() === h.name.toLowerCase());
    return (
      <>
        {entry ? (
          <Specific title={`${entry.name} · ${entry.kinds.map((k) => KIND_LABEL[k]).join(", ")}`}>
            <p>
              <InlineText text={entry.description} />
            </p>
            <Link href={entry.href} className="mt-1.5 inline-flex items-center gap-1 text-link hover:underline">
              Buka entri {entry.name} <ArrowRight className="size-3.5" />
            </Link>
          </Specific>
        ) : (
          <Specific title="Header di luar kamus">
            <p>
              {/^x-/i.test(h.name)
                ? "Awalan X- adalah konvensi lama untuk header non-standar; RFC 6648 (BCP 178) menyarankan tidak lagi memakai awalan ini untuk parameter baru. Maknanya ditentukan oleh aplikasi yang memakainya."
                : "Header ini belum dibahas di kamus. Maknanya bisa standar (cek IANA HTTP Field Name Registry) atau khusus aplikasi."}
            </p>
          </Specific>
        )}
        <ValueBreakdown name={h.name} value={h.value} />
      </>
    );
  }
  return null;
}

/** Penguraian nilai untuk beberapa header yang sintaksnya terstruktur. */
function ValueBreakdown({ name, value }: { name: string; value: string }) {
  const n = name.toLowerCase();
  let rows: string[] = [];
  if (n === "content-type") {
    const mt = parseMediaType(value);
    rows = [`Media type: ${mt.type}`, ...mt.params.map((p) => `Parameter ${p.key} = ${p.value}`)];
  } else if (n === "cache-control") {
    rows = value.split(",").map((d) => `Directive: ${d.trim()}`);
  } else if (n === "accept" || n === "accept-language" || n === "accept-encoding") {
    rows = value.split(",").map((v) => {
      const [main, ...params] = v.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return `${main} — preferensi q=${q ? q.trim().slice(2) : "1 (default)"}`;
    });
  } else if (n === "authorization") {
    const [scheme] = value.split(/\s+/);
    rows = [`Skema: ${scheme}`, "Kredensial: (tidak ditampilkan — perlakukan sebagai rahasia; jangan dicatat di log)"];
  } else if (n === "cookie") {
    rows = value.split(";").map((c) => `Cookie: ${c.split("=")[0]?.trim()} (nilai disembunyikan)`);
  } else if (n === "set-cookie") {
    const [pair, ...attrs] = value.split(";");
    rows = [`Nama cookie: ${pair?.split("=")[0]?.trim()}`, ...attrs.map((a) => `Atribut: ${a.trim()}`)];
  } else if (n === "www-authenticate") {
    rows = [`Skema yang diminta: ${value.split(/\s+/)[0]}`];
  } else if (n === "vary" || n === "allow" || n === "access-control-allow-methods" || n === "access-control-allow-headers") {
    rows = value.split(",").map((v) => `Item: ${v.trim()}`);
  }
  if (!rows.length) return null;
  return (
    <div className="rounded-lg border border-dashed border-border p-3 text-[13px]" data-testid="explorer-value">
      <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
        <FileText className="size-3.5" /> Uraian nilai
      </p>
      <ul className="list-disc space-y-0.5 pl-5 font-mono text-[12.5px]">
        {rows.map((r, i) => (
          <li key={i} className="break-words">
            {r}
          </li>
        ))}
      </ul>
    </div>
  );
}
