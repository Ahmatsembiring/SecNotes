"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Circle, Lightbulb, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Shell, ShellId } from "@/lib/os/sim/core";
import { CHALLENGES, createShell, OUTPUT_QUESTIONS, PRACTICE, type Challenge, type Dataset, type OutputQuestion, type Task } from "@/lib/os/sim/scenario";
import { completeSimTask } from "@/lib/storage/actions";
import { useSimProgress } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { useQueryParam } from "@/hooks/use-query-param";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InlineText } from "@/components/quiz/rich-text";
import { LEVEL_LABEL, Pills } from "./shared";
import { Terminal } from "./terminal";

type Mode = "bebas" | "latihan" | "output" | "tantangan";
const SHELLS: { value: ShellId; label: string }[] = [
  { value: "bash", label: "Linux Bash" },
  { value: "cmd", label: "Windows CMD" },
  { value: "powershell", label: "PowerShell" },
];
const MODES: { value: Mode; label: string; note: string }[] = [
  { value: "bebas", label: "Terminal bebas", note: "Jelajahi folder latihan tanpa tugas. Ulangi mengembalikan semua file." },
  { value: "latihan", label: "Latihan command", note: "Kerjakan tugas singkat. Keberhasilan diperiksa dari hasilnya, jadi cara Anda boleh berbeda." },
  { value: "output", label: "Membaca output", note: "Baca keluaran dan pilih kesimpulan yang didukung datanya." },
  { value: "tantangan", label: "Tantangan troubleshooting", note: "Mesin virtual sudah bermasalah. Temukan penyebabnya, perbaiki, lalu buktikan." },
];

/** `docs`: peta "shell/nama" → halaman ensiklopedia. */
export function TerminalClient({ dataset, docs }: { dataset: Dataset; docs: Record<string, string> }) {
  const [shellParam, setShellParam] = useQueryParam("shell");
  const [modeParam, setModeParam] = useQueryParam("mode");
  const shell: ShellId = SHELLS.some((s) => s.value === shellParam) ? (shellParam as ShellId) : "bash";
  const mode: Mode = MODES.some((m) => m.value === modeParam) ? (modeParam as Mode) : "bebas";
  const done = useSimProgress();
  const mounted = useMounted();
  const total = PRACTICE.length + CHALLENGES.length + OUTPUT_QUESTIONS.length;
  const items = [...PRACTICE, ...CHALLENGES, ...OUTPUT_QUESTIONS];
  const count = mounted ? items.filter((t) => done[t.id]).length : 0;
  const isDone = (id: string) => mounted && !!done[id];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3">
        <Pills label="Mode" value={mode} onChange={(m) => setModeParam(m === "bebas" ? null : m)} options={MODES} />
        <Pills label="Shell" value={shell} onChange={(s) => setShellParam(s === "bash" ? null : s)} options={SHELLS} />
      </div>
      <p className="text-sm text-muted">
        {MODES.find((m) => m.value === mode)!.note} <span className="tabular-nums" data-testid="sim-total">{count}/{total} latihan simulator selesai.</span>
      </p>
      {mode === "bebas" && <Free key={shell} shell={shell} dataset={dataset} docs={docs} />}
      {mode === "latihan" && <Tasks key={"l" + shell} tasks={PRACTICE.filter((t) => t.shell === shell)} dataset={dataset} docs={docs} isDone={isDone} />}
      {mode === "tantangan" && <Tasks key={"t" + shell} tasks={CHALLENGES.filter((t) => t.shell === shell)} dataset={dataset} docs={docs} isDone={isDone} />}
      {mode === "output" && <div className="space-y-4" key={"o" + shell}>{OUTPUT_QUESTIONS.filter((q) => q.shell === shell).map((q) => <OutputCard key={q.id} q={q} docs={docs} done={isDone(q.id)} />)}</div>}
    </div>
  );
}

const docFor = (docs: Record<string, string>, shell: ShellId) => (name: string) => docs[`${shell === "bash" ? "linux" : shell}/${name}`] ?? (shell === "powershell" ? docs[`cmd/${name}`] : undefined);

function Free({ shell, dataset, docs }: { shell: ShellId; dataset: Dataset; docs: Record<string, string> }) {
  const [s, setS] = useState<{ n: number; sh: Shell }>(() => ({ n: 0, sh: createShell(shell, dataset) }));
  return <Terminal key={s.n} shell={s.sh} docHref={docFor(docs, shell)} onReset={() => setS({ n: s.n + 1, sh: createShell(shell, dataset) })} />;
}

function Tasks({ tasks, dataset, docs, isDone }: { tasks: (Task | Challenge)[]; dataset: Dataset; docs: Record<string, string>; isDone: (id: string) => boolean }) {
  const [id, setId] = useState(tasks[0]!.id);
  const task = tasks.find((t) => t.id === id) ?? tasks[0]!;
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <ol className="h-fit divide-y divide-border rounded-xl border border-border bg-surface" aria-label="Daftar tugas">
        {tasks.map((t) => (
          <li key={t.id}>
            <button type="button" aria-current={t.id === task.id} onClick={() => setId(t.id)} className={cn("flex w-full items-start gap-2 px-3 py-2.5 text-left text-sm", t.id === task.id ? "bg-surface-2 font-medium" : "text-muted hover:text-fg")} data-testid="sim-task">
              {isDone(t.id) ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-label="Selesai" /> : <Circle className="mt-0.5 size-4 shrink-0" aria-hidden />}
              {t.title}
            </button>
          </li>
        ))}
      </ol>
      <TaskRunner key={task.id} task={task} dataset={dataset} docs={docs} />
    </div>
  );
}

function TaskRunner({ task, dataset, docs }: { task: Task | Challenge; dataset: Dataset; docs: Record<string, string> }) {
  const make = () => createShell(task.shell, dataset, "setup" in task ? task.setup : undefined);
  const [s, setS] = useState<{ n: number; sh: Shell }>(() => ({ n: 0, sh: make() }));
  const [ok, setOk] = useState(false);
  const [tries, setTries] = useState(0);
  const [help, setHelp] = useState<"" | "hint" | "solution">("");
  const onRun = (last: string, out: string) => {
    setTries((n) => n + 1);
    if (task.check({ shell: s.sh, last, out })) {
      setOk(true);
      completeSimTask(task.id);
    }
  };
  return (
    <div className="min-w-0 space-y-4">
      <div className="rounded-xl border border-border bg-surface p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-semibold">{task.title}</h2>
          {"level" in task && <Badge>{LEVEL_LABEL[task.level]}</Badge>}
        </div>
        <p className="mt-1 text-[15px] leading-relaxed">{task.goal}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => setHelp(help === "hint" ? "" : "hint")}><Lightbulb /> Petunjuk</Button>
          <Button variant="ghost" size="sm" disabled={!ok && tries < 2} onClick={() => setHelp(help === "solution" ? "" : "solution")} data-testid="sim-solution">
            {ok || tries >= 2 ? "Contoh penyelesaian" : "Penyelesaian terbuka setelah 2 percobaan"}
          </Button>
        </div>
        {help === "hint" && <p className="mt-3 text-sm text-muted">{task.hint}</p>}
        {help === "solution" && <pre className="mt-3 overflow-x-auto rounded-lg bg-surface-2 p-3 font-mono text-[13px]">{task.solution.join("\n")}</pre>}
        {ok && (
          <div role="status" className="mt-3 rounded-lg bg-success/12 p-3 text-sm" data-testid="sim-success">
            <p className="flex items-center gap-2 font-medium text-success"><CheckCircle2 className="size-4" /> Tugas selesai</p>
            <p className="mt-1">{task.explain}</p>
            <DocLinks refs={task.refs} docs={docs} />
          </div>
        )}
      </div>
      <Terminal
        key={s.n}
        shell={s.sh}
        docHref={docFor(docs, task.shell)}
        onRun={onRun}
        onReset={() => {
          setS({ n: s.n + 1, sh: make() });
          setOk(false);
        }}
      />
    </div>
  );
}

function DocLinks({ refs, docs }: { refs: string[]; docs: Record<string, string> }) {
  return (
    <p className="mt-2 text-[13px]">
      Pelajari:{" "}
      {refs.filter((r) => docs[r]).map((r, i) => (
        <span key={r}>{i > 0 && ", "}<Link href={docs[r]!} className="font-mono text-link hover:underline">{r.split("/")[1]}</Link></span>
      ))}
    </p>
  );
}

function OutputCard({ q, docs, done }: { q: OutputQuestion; docs: Record<string, string>; done: boolean }) {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <section className="rounded-xl border border-border bg-surface p-5" data-testid="sim-output">
      <h2 className="flex items-start gap-2 font-medium">{done && <CheckCircle2 className="mt-1 size-4 shrink-0 text-success" aria-label="Selesai" />}{q.question}</h2>
      <pre className="my-3 overflow-x-auto rounded-lg bg-[#0d1117] p-3 font-mono text-[13px] leading-relaxed text-[#e6edf3]">{q.code}</pre>
      <ul className="space-y-2">
        {q.options.map((o, i) => (
          <li key={o.text}>
            <button
              type="button"
              aria-pressed={pick === i}
              onClick={() => {
                setPick(i);
                if (o.correct) completeSimTask(q.id);
              }}
              className={cn("w-full rounded-lg border px-3 py-2 text-left text-sm transition-colors", pick === i ? (o.correct ? "border-success bg-success/12" : "border-warning bg-warning/12") : "border-border hover:bg-surface-2")}
            >
              <span className="flex items-start gap-2">
                {pick === i && (o.correct ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" /> : <XCircle className="mt-0.5 size-4 shrink-0 text-warning" />)}
                <InlineText text={o.text} />
              </span>
              {pick !== null && (pick === i || (o.correct && q.options[pick]!.correct)) && <span className="mt-1 block text-[13px] text-muted"><InlineText text={o.why} /></span>}
            </button>
          </li>
        ))}
      </ul>
      {pick !== null && !q.options[pick]!.correct && <p className="mt-2 text-[13px] text-muted">Belum tepat. Baca lagi keluarannya, lalu pilih yang lain.</p>}
      {pick !== null && q.options[pick]!.correct && <DocLinks refs={q.refs} docs={docs} />}
    </section>
  );
}
