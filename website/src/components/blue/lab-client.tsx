"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, CircleHelp, Download, Eye, FileDown, Lightbulb, RotateCcw, Save, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { compute, isCorrect, parseFile, parseJsonl, type Files, type Row } from "@/lib/blue/engine";
import { COMMON_PROMPTS, DATA_SET_LABEL, DATA_SETS, labStatus, type DataSet, type LabDef, type LabProgress } from "@/lib/blue/schema";
import { patchLab, recordCheck, resetLab, setAnswer, setNote } from "@/lib/blue/actions";
import { useLabs } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { useQueryParam } from "@/hooks/use-query-param";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { downloadText, fileUrl } from "./download";
import { LogTable } from "./log-table";
import { StatusBadge } from "./status-badge";

const TABS = [
  { id: "brief", label: "Brief" },
  { id: "data", label: "Data" },
  { id: "langkah", label: "Langkah" },
  { id: "lembar", label: "Lembar Kerja" },
  { id: "pembahasan", label: "Pembahasan" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const fileCache = new Map<string, Promise<string>>();
function loadText(rel: string): Promise<string> {
  let p = fileCache.get(rel);
  if (!p) {
    p = fetch(fileUrl(rel)).then((r) => {
      if (!r.ok) throw new Error(`Gagal memuat ${rel} (${r.status})`);
      return r.text();
    });
    p.catch(() => fileCache.delete(rel));
    fileCache.set(rel, p);
  }
  return p;
}
const isTable = (name: string) => /\.(csv|jsonl)$/i.test(name);

interface Props {
  lab: LabDef;
  brief: React.ReactNode;
  walkthrough: React.ReactNode;
  hints: React.ReactNode[];
  solution: React.ReactNode;
  rubric: React.ReactNode;
}

export function LabClient({ lab, brief, walkthrough, hints, solution, rubric }: Props) {
  const [tabParam, setTab] = useQueryParam("tab");
  const tab: TabId = TABS.find((t) => t.id === tabParam)?.id ?? "brief";
  const labs = useLabs();
  const mounted = useMounted();
  const progress = mounted ? labs[lab.id] : undefined;
  const [set, setSet] = useState<DataSet>("utama");
  const [saved, setSaved] = useState("");

  const onKey = (e: React.KeyboardEvent) => {
    const i = TABS.findIndex((t) => t.id === tab);
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? TABS.length - 1 : -9;
    if (next === -9) return;
    e.preventDefault();
    const id = TABS[(next + TABS.length) % TABS.length]!.id;
    setTab(id);
    document.getElementById(`tab-${id}`)?.focus();
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm">
          Status: <StatusBadge status={labStatus(progress)} />
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              patchLab(lab.id, (p) => p);
              setSaved(new Date().toLocaleTimeString("id-ID"));
            }}
            data-testid="lab-save"
          >
            <Save /> Simpan
          </Button>
          <Button variant="secondary" size="sm" onClick={() => downloadText(`${lab.id}-laporan.md`, buildReport(lab, progress, set))} data-testid="lab-export">
            <FileDown /> Ekspor Markdown
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm" disabled={!progress} data-testid="lab-reset">
                <RotateCcw /> Reset
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogTitle>Hapus pekerjaan {lab.id}?</AlertDialogTitle>
              <AlertDialogDescription>Jawaban, catatan, dan status lab ini akan dihapus dari browser. Ekspor dulu bila masih diperlukan.</AlertDialogDescription>
              <AlertDialogFooter>
                <AlertDialogCancel>Batal</AlertDialogCancel>
                <AlertDialogAction destructive onClick={() => resetLab(lab.id)} data-testid="lab-reset-confirm">
                  Hapus
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
      <p className="mb-3 text-xs text-muted" aria-live="polite">
        {saved ? `Tersimpan di browser ini pukul ${saved}.` : "Jawaban tersimpan otomatis di browser ini dan tidak dikirim ke mana pun."}
      </p>

      <div role="tablist" aria-label="Bagian lab" onKeyDown={onKey} className="mb-6 flex gap-1 overflow-x-auto border-b border-border">
        {TABS.map((t) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            className={cn(
              "-mb-px shrink-0 whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
              tab === t.id ? "border-track-blue text-fg" : "border-transparent text-muted hover:text-fg",
            )}
            data-testid={`lab-tab-${t.id}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === "brief" && brief}
        {tab === "data" && <DataTab lab={lab} set={set} onSet={setSet} />}
        {tab === "langkah" && <Steps lab={lab} walkthrough={walkthrough} hints={hints} opened={progress?.hints ?? 0} />}
        {tab === "lembar" && <Worksheet key={set} lab={lab} set={set} onSet={setSet} progress={progress} />}
        {tab === "pembahasan" && <Solution lab={lab} progress={progress} solution={solution} rubric={rubric} />}
      </div>
    </div>
  );
}

function SetPicker({ set, onSet, exclude }: { set: DataSet; onSet: (s: DataSet) => void; exclude?: DataSet }) {
  return (
    <label className="inline-flex flex-wrap items-center gap-2 text-sm">
      <span className="text-muted">Set data</span>
      <select value={set} onChange={(e) => onSet(e.target.value as DataSet)} className="h-9 rounded-lg border border-border bg-surface px-2 text-sm focus-visible:outline-2 focus-visible:outline-ring" data-testid="lab-set">
        {DATA_SETS.filter((s) => s !== exclude).map((s) => (
          <option key={s} value={s}>
            {DATA_SET_LABEL[s]}
          </option>
        ))}
      </select>
    </label>
  );
}

function DataTab({ lab, set, onSet }: { lab: LabDef; set: DataSet; onSet: (s: DataSet) => void }) {
  const [name, setName] = useState(lab.files[0]!.name);
  const file = lab.files.find((f) => f.name === name)!;
  const rel = `labs/${lab.id}/data/${set}/${file.name}`;
  const [state, setState] = useState<{ rel: string; text?: string; error?: string }>({ rel: "" });
  const binary = /\.pcap$/i.test(name);
  useEffect(() => {
    if (binary) return;
    let live = true;
    loadText(rel).then(
      (text) => live && setState({ rel, text }),
      (e: Error) => live && setState({ rel, error: e.message }),
    );
    return () => {
      live = false;
    };
  }, [rel, binary]);
  const text = state.rel === rel ? state.text : undefined;
  let rows: Row[] = [];
  let rejected: number[] = [];
  if (text !== undefined && isTable(name)) {
    if (/\.jsonl$/i.test(name)) ({ rows, rejected } = parseJsonl(text));
    else rows = parseFile(name, text);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-4">
        <SetPicker set={set} onSet={onSet} />
        <a href={fileUrl(rel)} download className={buttonVariants({ size: "sm" })} data-testid="lab-download">
          <Download /> Unduh {file.name}
        </a>
      </div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pilih berkas">
        {lab.files.map((f) => (
          <button
            key={f.name}
            type="button"
            aria-pressed={f.name === name}
            onClick={() => setName(f.name)}
            className={cn("rounded-lg border px-2.5 py-1.5 font-mono text-xs", f.name === name ? "border-track-blue bg-track-blue-soft" : "border-border text-muted hover:bg-surface-2")}
            data-testid="lab-file"
          >
            {f.name}
          </button>
        ))}
      </div>
      <div>
        <h2 className="font-semibold">{file.title}</h2>
        <p className="text-sm text-muted">{file.description}</p>
      </div>
      {binary && <p className="rounded-lg border border-border bg-surface p-4 text-sm">Berkas biner. Unduh lalu buka secara offline di alat yang disebut pada tab Langkah.</p>}
      {!binary && text === undefined && !(state.rel === rel && state.error) && <p className="text-sm text-muted" role="status">Memuat berkas…</p>}
      {state.rel === rel && state.error && <p className="text-sm text-danger" role="alert">{state.error}</p>}
      {rejected.length > 0 && (
        <p className="rounded-lg border border-warning/50 bg-warning/[0.07] p-3 text-sm">
          {rejected.length} baris bukan JSON yang valid dan tidak tampil di tabel: baris {rejected.join(", ")}.
        </p>
      )}
      {text !== undefined && isTable(name) && <LogTable key={rel} rows={rows} timeFields={file.timeFields} fields={file.fields} name={file.name} />}
      {text !== undefined && !isTable(name) && <pre className="max-h-[34rem] overflow-auto whitespace-pre-wrap break-words rounded-xl border border-border bg-surface p-4 font-mono text-[12.5px]" tabIndex={0}>{text}</pre>}
      {Object.keys(file.fields).length > 0 && (
        <details className="rounded-xl border border-border p-4">
          <summary className="cursor-pointer text-sm font-semibold">Kamus field {file.name}</summary>
          <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
            {Object.entries(file.fields).map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="font-mono text-[13px] font-semibold">{k}</dt>
                <dd className="text-muted">{v}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </div>
  );
}

function Steps({ lab, walkthrough, hints, opened }: { lab: LabDef; walkthrough: React.ReactNode; hints: React.ReactNode[]; opened: number }) {
  return (
    <div className="space-y-10">
      {walkthrough}
      <section aria-labelledby="hints-h" className="rounded-xl border border-border bg-surface p-5">
        <h2 id="hints-h" className="flex items-center gap-2 text-lg font-semibold">
          <Lightbulb className="size-5 text-warning" /> Petunjuk bertingkat
        </h2>
        <p className="mt-1 text-sm text-muted">Coba dulu dengan data sendiri. Petunjuk yang dibuka: {opened} dari {hints.length}.</p>
        <div className="mt-4 space-y-4">
          {hints.slice(0, opened).map((h, i) => (
            <div key={i} data-testid="lab-hint">
              <h3 className="text-sm font-semibold">Petunjuk {i + 1}</h3>
              {h}
            </div>
          ))}
        </div>
        {opened < hints.length && (
          <Button variant="secondary" size="sm" className="mt-4" onClick={() => patchLab(lab.id, (p) => ({ ...p, hints: Math.min(3, p.hints + 1) }))} data-testid="lab-hint-open">
            <Eye /> Buka petunjuk {opened + 1}
          </Button>
        )}
      </section>
    </div>
  );
}

function Worksheet({ lab, set, onSet, progress }: { lab: LabDef; set: DataSet; onSet: (s: DataSet) => void; progress?: LabProgress }) {
  const s = progress?.sets[set];
  const [checked, setChecked] = useState<Record<string, boolean> | null>(null);
  const [error, setError] = useState("");
  const answered = lab.tasks.filter((t) => s?.answers[t.id]?.trim()).length;
  const notesDone = [...COMMON_PROMPTS, ...lab.prompts].every((p) => progress?.notes[p.id]?.trim());

  const check = async () => {
    setError("");
    try {
      const files: Files = {};
      await Promise.all(lab.files.filter((f) => isTable(f.name)).map(async (f) => (files[f.name] = parseFile(f.name, await loadText(`labs/${lab.id}/data/${set}/${f.name}`)))));
      const res = Object.fromEntries(lab.tasks.map((t) => [t.id, isCorrect(t.type, s?.answers[t.id] ?? "", compute(t.calc, files), t.tolerance)]));
      setChecked(res);
      recordCheck(lab.id, set, lab.tasks.filter((t) => res[t.id]).map((t) => t.id), lab.tasks.length);
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const right = checked ? Object.values(checked).filter(Boolean).length : 0;

  return (
    <div className="space-y-10">
      <p className="flex gap-2 rounded-lg border border-warning/50 bg-warning/[0.07] p-3 text-sm">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" /> Gunakan hanya data latihan. Jangan menempelkan log produksi, kata sandi, token, atau data pribadi.
      </p>
      <section aria-labelledby="obj-h">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="obj-h" className="text-lg font-semibold">Soal objektif</h2>
            <p className="text-sm text-muted">{answered} dari {lab.tasks.length} dijawab. Kunci dihitung dari berkas yang sama dengan unduhan Anda.</p>
          </div>
          <SetPicker set={set} onSet={onSet} exclude="contoh" />
        </div>
        <ol className="space-y-3">
          {lab.tasks.map((t, i) => {
            const value = s?.answers[t.id] ?? "";
            const mark = checked?.[t.id];
            const helpId = `${lab.id}-${t.id}-help`;
            const placeholder = t.type === "set" ? "Pisahkan dengan koma; tulis - bila tidak ada" : t.type === "order" ? "Urut, pisahkan dengan koma" : t.type === "time" ? "JJ:MM:DD" : "";
            return (
              <li key={t.id} className="rounded-xl border border-border bg-surface p-4" data-testid="lab-task" data-task={t.id}>
                <label htmlFor={`${lab.id}-${t.id}`} className="block text-sm font-medium">
                  {i + 1}. {t.label}
                </label>
                {t.help && <p id={helpId} className="mt-1 text-[13px] text-muted">{t.help}</p>}
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {t.type === "choice" ? (
                    <select id={`${lab.id}-${t.id}`} value={value} onChange={(e) => { setAnswer(lab.id, set, t.id, e.target.value); setChecked(null); }} className="h-9 rounded-lg border border-border bg-bg px-2 text-sm focus-visible:outline-2 focus-visible:outline-ring">
                      <option value="">Pilih…</option>
                      {t.options!.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <Input id={`${lab.id}-${t.id}`} value={value} onChange={(e) => { setAnswer(lab.id, set, t.id, e.target.value); setChecked(null); }} placeholder={placeholder} aria-describedby={t.help ? helpId : undefined} className="max-w-md bg-bg font-mono" autoComplete="off" />
                  )}
                  {t.unit && <span className="text-sm text-muted">{t.unit}</span>}
                  {mark === true && <span className="inline-flex items-center gap-1 text-sm text-success"><CheckCircle2 className="size-4" /> Benar</span>}
                  {mark === false && <span className="inline-flex items-center gap-1 text-sm text-danger"><XCircle className="size-4" /> {value.trim() ? "Periksa lagi" : "Belum dijawab"}</span>}
                </div>
              </li>
            );
          })}
        </ol>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button onClick={check} data-testid="lab-check">Periksa jawaban</Button>
          <p aria-live="polite" className="text-sm" data-testid="lab-score">
            {checked && (right === lab.tasks.length ? `Semua ${right} soal benar: lulus otomatis untuk ${DATA_SET_LABEL[set].toLowerCase()}.` : `${right} dari ${lab.tasks.length} benar. Buka petunjuk pada tab Langkah bila perlu.`)}
          </p>
        </div>
        {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
      </section>

      <section aria-labelledby="arg-h" className="space-y-5">
        <div>
          <h2 id="arg-h" className="text-lg font-semibold">Penalaran dan keputusan</h2>
          <p className="text-sm text-muted">Bagian ini tidak dinilai otomatis. Gunakan rubrik bersama penilai manusia.</p>
        </div>
        {[...COMMON_PROMPTS, ...lab.prompts].map((p) => {
          const value = progress?.notes[p.id] ?? "";
          const max = "maxWords" in p ? p.maxWords : undefined;
          const n = words(value);
          return (
            <div key={p.id}>
              <label htmlFor={`${lab.id}-${p.id}`} className="block text-sm font-medium">{p.label}</label>
              {p.help && <p className="mb-1.5 text-[13px] text-muted">{p.help}</p>}
              <Textarea id={`${lab.id}-${p.id}`} value={value} onChange={(e) => setNote(lab.id, p.id, e.target.value)} rows={4} data-testid={`lab-note-${p.id}`} />
              <p className={cn("mt-1 text-xs", max && n > max ? "font-medium text-danger" : "text-muted")}>{n} kata{max ? ` dari maksimal ${max}${n > max ? " — ringkas lagi" : ""}` : ""}</p>
            </div>
          );
        })}
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" disabled={!notesDone || answered < lab.tasks.length} onClick={() => patchLab(lab.id, (p) => ({ ...p, practicedAt: p.practicedAt ?? new Date().toISOString() }))} data-testid="lab-practiced">
            <CheckCircle2 /> Tandai praktik selesai
          </Button>
          <Button variant="secondary" disabled={!progress?.practicedAt} onClick={() => patchLab(lab.id, (p) => ({ ...p, reviewRequestedAt: new Date().toISOString() }))} data-testid="lab-review">
            <CircleHelp /> Siap diulas manusia
          </Button>
        </div>
        {(!notesDone || answered < lab.tasks.length) && <p className="text-xs text-muted">Praktik dapat ditandai selesai setelah semua soal dan catatan terisi.</p>}
        {progress?.reviewRequestedAt && <ReviewForm lab={lab} progress={progress} />}
      </section>
    </div>
  );
}

function ReviewForm({ lab, progress }: { lab: LabDef; progress: LabProgress }) {
  const [score, setScore] = useState(String(progress.review?.score ?? ""));
  const [who, setWho] = useState(progress.review?.reviewer ?? "");
  const n = Number(score);
  const valid = score.trim() !== "" && n >= 0 && n <= 100 && who.trim().length > 1;
  return (
    <fieldset className="rounded-xl border border-border p-4">
      <legend className="px-1 text-sm font-semibold">Hasil ulasan manusia</legend>
      <p className="mb-3 text-[13px] text-muted">Serahkan laporan Markdown dan rubrik kepada penilai. Catat skornya di sini. Situs tidak dapat memverifikasi isian ini.</p>
      <div className="flex flex-wrap items-end gap-2">
        <label className="text-sm">Skor (0–100)<Input type="number" min={0} max={100} value={score} onChange={(e) => setScore(e.target.value)} className="w-28" /></label>
        <label className="text-sm">Penilai (nama samaran atau peran)<Input value={who} onChange={(e) => setWho(e.target.value)} /></label>
        <Button size="sm" disabled={!valid} onClick={() => patchLab(lab.id, (p) => ({ ...p, review: { score: n, reviewer: who.trim().slice(0, 200), at: new Date().toISOString() } }))}>Catat ulasan</Button>
      </div>
      {progress.review && <p className="mt-2 text-sm">{progress.review.score >= 80 ? "Memenuhi" : "Belum memenuhi"} ambang latihan 80. Kesalahan kritis pada rubrik tetap harus diperbaiki.</p>}
    </fieldset>
  );
}

function Solution({ lab, progress, solution, rubric }: { lab: LabDef; progress?: LabProgress; solution: React.ReactNode; rubric: React.ReactNode }) {
  const tried = Object.entries(progress?.sets ?? {}).some(([k, s]) => k !== "contoh" && !!s?.checkedAt);
  const opened = !!progress?.solutionOpenedAt;
  const reveal = () => patchLab(lab.id, (p) => ({ ...p, solutionOpenedAt: new Date().toISOString() }));
  return (
    <div className="space-y-10">
      {opened ? (
        <div data-testid="lab-solution">{solution}</div>
      ) : (
        <div className="rounded-xl border border-border bg-surface p-6 text-center" data-testid="lab-solution-locked">
          <h2 className="text-lg font-semibold">Pembahasan masih tertutup</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted">
            {tried ? "Anda sudah memeriksa jawaban. Pembahasan siap dibuka." : "Periksa jawaban Anda sekali di tab Lembar Kerja sebelum membuka pembahasan. Mencoba dulu, walau salah, membantu Anda melihat letak kekeliruannya."}
          </p>
          {tried ? (
            <Button className="mt-4" onClick={reveal} data-testid="lab-solution-open"><Eye /> Buka pembahasan</Button>
          ) : (
            <AlertDialog>
              <AlertDialogTrigger asChild><Button variant="ghost" className="mt-4" data-testid="lab-solution-force">Tetap buka tanpa mencoba</Button></AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogTitle>Buka tanpa mencoba?</AlertDialogTitle>
                <AlertDialogDescription>Jawaban soal utama dan varian akan terlihat, sehingga keduanya tidak lagi menguji pemahaman Anda.</AlertDialogDescription>
                <AlertDialogFooter>
                  <AlertDialogCancel>Kembali mencoba</AlertDialogCancel>
                  <AlertDialogAction onClick={reveal}>Buka pembahasan</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      )}
      <details className="rounded-xl border border-border p-5" open={opened}>
        <summary className="cursor-pointer font-semibold">Rubrik penilaian</summary>
        <div className="mt-4">{rubric}</div>
      </details>
    </div>
  );
}

/** Laporan Markdown berisi seluruh pekerjaan peserta. */
export function buildReport(lab: LabDef, p: LabProgress | undefined, current: DataSet): string {
  const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ") || "(belum diisi)";
  const sets = DATA_SETS.filter((s) => s !== "contoh" && (p?.sets[s] || s === current));
  const lines = [
    `# Laporan ${lab.id} — ${lab.title}`,
    "",
    "> Hasil latihan dengan data sintetis Kampus Arunika. Bukan laporan insiden nyata.",
    "",
    `- Dibuat: ${new Date().toISOString()}`,
    `- Status: ${labStatus(p)}`,
    `- Petunjuk dibuka: ${p?.hints ?? 0} dari 3`,
    `- Pembahasan dibuka: ${p?.solutionOpenedAt ? `ya, ${p.solutionOpenedAt}` : "tidak"}`,
    `- Pertanyaan: ${lab.question}`,
    "",
  ];
  for (const s of sets) {
    const d = p?.sets[s];
    lines.push(`## Soal objektif — ${DATA_SET_LABEL[s]}`, "", d?.checkedAt ? `Diperiksa ${d.checkedAt}: ${d.correct.length} dari ${lab.tasks.length} benar.` : "Belum diperiksa.", "", "| Kode | Pertanyaan | Jawaban | Satuan | Hasil |", "|---|---|---|---|---|");
    for (const t of lab.tasks) lines.push(`| ${t.id} | ${cell(t.label)} | ${cell(d?.answers[t.id] ?? "")} | ${t.unit ?? "—"} | ${d?.checkedAt ? (d.correct.includes(t.id) ? "benar" : "belum benar") : "—"} |`);
    lines.push("");
  }
  lines.push("## Penalaran dan keputusan", "");
  for (const q of [...COMMON_PROMPTS, ...lab.prompts]) lines.push(`### ${q.label}`, "", p?.notes[q.id]?.trim() || "(belum diisi)", "");
  if (p?.review) lines.push("## Ulasan manusia", "", `Skor ${p.review.score}/100 oleh ${p.review.reviewer} pada ${p.review.at} (dicatat sendiri oleh peserta).`, "");
  return lines.join("\n");
}

