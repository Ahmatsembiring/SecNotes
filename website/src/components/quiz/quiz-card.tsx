"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, CircleHelp, RotateCcw, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useQuizAnswers } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { clearQuizAnswers, saveQuizAnswer } from "@/lib/storage/actions";
import {
  isInputCorrect,
  QUIZ_TYPE_LABEL,
  seededShuffle,
  type ChoiceQuestion,
  type ExplainQuestion,
  type InputQuestion,
  type MatchingQuestion,
  type QuizQuestion,
  type TrueFalseQuestion,
} from "@/lib/quiz/schema";
import { InlineText, RichText, StaticCode } from "./rich-text";

const LETTERS = "ABCDEF";

function ResultBanner({ correct }: { correct: boolean }) {
  return (
    <p
      className={cn("flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium", correct ? "bg-success/10 text-success" : "bg-danger/10 text-danger")}
      role="status"
      data-testid="quiz-result"
    >
      {correct ? <CheckCircle2 className="size-4" /> : <XCircle className="size-4" />}
      {correct ? "Jawaban benar" : "Jawaban belum tepat — pelajari pembahasannya di bawah."}
    </p>
  );
}

function Shell({ q, index, children, answered, onRetry }: { q: QuizQuestion; index?: number; children: React.ReactNode; answered: boolean; onRetry: () => void }) {
  return (
    <section
      className="not-prose my-6 rounded-xl border border-border bg-surface p-4 text-[15px] leading-relaxed sm:p-5"
      data-testid="quiz-card"
      data-quiz-id={q.id}
      aria-label={`Soal ${q.id}`}
    >
      <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-xs font-medium text-muted">
          <CircleHelp className="size-3.5" />
          {index !== undefined ? `Soal ${index} · ` : ""}
          {QUIZ_TYPE_LABEL[q.type]}
          {q.level && <span className="rounded border border-border px-1.5 py-px text-[10.5px] capitalize">{q.level}</span>}
        </span>
        {answered && (
          <Button variant="ghost" size="sm" onClick={onRetry} data-testid="quiz-retry">
            <RotateCcw /> Coba lagi
          </Button>
        )}
      </header>
      {children}
      {answered && (q.ref || q.review) && (
        <dl className="mt-3 space-y-1.5 border-t border-border pt-3 text-[13px] text-muted" data-testid="quiz-followup">
          {q.ref && (
            <div>
              <dt className="inline font-semibold text-fg">Referensi materi: </dt>
              <dd className="inline">
                <InlineText text={q.ref} />
              </dd>
            </div>
          )}
          {q.review && (
            <div>
              <dt className="inline font-semibold text-fg">Rekomendasi pengulangan: </dt>
              <dd className="inline">
                <InlineText text={q.review} />
              </dd>
            </div>
          )}
        </dl>
      )}
    </section>
  );
}

function ChoiceQuiz({ q }: { q: ChoiceQuestion }) {
  const answers = useQuizAnswers();
  const mounted = useMounted();
  const saved = mounted ? answers[q.id] : undefined;
  const [selected, setSelected] = useState<number | null>(null);
  const chosen = typeof saved?.answer === "number" ? saved.answer : null;
  const answered = chosen !== null;
  const correctIndex = q.options.findIndex((o) => o.correct);

  const check = () => {
    if (selected === null) return;
    saveQuizAnswer(q.id, selected, selected === correctIndex);
  };

  return (
    <Shell
      q={q}
      answered={answered}
      onRetry={() => {
        setSelected(null);
        clearQuizAnswers([q.id]);
      }}
    >
      {q.scenario && (
        <div className="mb-3 rounded-lg border-l-[3px] border-track-api/60 bg-track-api-soft px-3 py-2 text-[14px]">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-track-api">Skenario</p>
          <RichText text={q.scenario} />
        </div>
      )}
      {q.code && (
        <div className="mb-3">
          <StaticCode code={q.code} label={q.type === "http" ? "Pesan HTTP statis" : q.type === "output" ? "Output terminal (statis)" : (q.lang ?? "Contoh")} />
        </div>
      )}
      <RichText text={q.question} className="mb-3 font-medium" />
      <fieldset disabled={answered} className="space-y-2">
        <legend className="sr-only">Pilihan jawaban</legend>
        {q.options.map((o, i) => {
          const isChosen = answered ? chosen === i : selected === i;
          const state = answered ? (o.correct ? "correct" : chosen === i ? "wrong" : "idle") : "idle";
          return (
            <div key={i}>
              <label
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 transition-colors",
                  state === "correct" && "border-success/60 bg-success/[0.07]",
                  state === "wrong" && "border-danger/60 bg-danger/[0.06]",
                  state === "idle" && (isChosen ? "border-primary bg-primary/[0.06]" : "border-border hover:bg-surface-2"),
                  answered && "cursor-default",
                )}
              >
                <input
                  type="radio"
                  name={`quiz-${q.id}`}
                  className="mt-1 accent-[var(--primary)]"
                  checked={isChosen}
                  onChange={() => setSelected(i)}
                  data-testid="quiz-option"
                />
                <span className="min-w-0 flex-1">
                  <span className="mr-1.5 font-mono text-xs font-semibold text-muted">{LETTERS[i]}.</span>
                  <InlineText text={o.text} />
                </span>
                {state === "correct" && <CheckCircle2 className="mt-1 size-4 shrink-0 text-success" aria-label="Jawaban benar" />}
                {state === "wrong" && <XCircle className="mt-1 size-4 shrink-0 text-danger" aria-label="Pilihan Anda" />}
              </label>
              {answered && (
                <p className={cn("ml-9 mt-1 text-[13.5px]", o.correct ? "text-fg" : "text-muted")}>
                  <span className="font-semibold">{o.correct ? "Mengapa benar: " : "Mengapa kurang tepat: "}</span>
                  <InlineText text={o.why} />
                </p>
              )}
            </div>
          );
        })}
      </fieldset>
      {!answered ? (
        <Button className="mt-4" size="sm" onClick={check} disabled={selected === null} data-testid="quiz-check">
          Periksa jawaban
        </Button>
      ) : (
        <div className="mt-4 space-y-3">
          <ResultBanner correct={!!saved?.correct} />
          {q.explanation && (
            <div className="rounded-lg bg-bg-2 px-3 py-2.5 text-[14px]">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">Pembahasan</p>
              <RichText text={q.explanation} />
            </div>
          )}
        </div>
      )}
    </Shell>
  );
}

function TrueFalseQuiz({ q }: { q: TrueFalseQuestion }) {
  const answers = useQuizAnswers();
  const mounted = useMounted();
  const saved = mounted ? answers[q.id] : undefined;
  const chosen = typeof saved?.answer === "boolean" ? saved.answer : null;
  const answered = chosen !== null;

  return (
    <Shell q={q} answered={answered} onRetry={() => clearQuizAnswers([q.id])}>
      {q.code && (
        <div className="mb-3">
          <StaticCode code={q.code} label={q.lang ?? "Contoh"} />
        </div>
      )}
      <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">Pernyataan</p>
      <RichText text={q.statement} className="mb-3 font-medium" />
      <div className="flex flex-wrap gap-2">
        {[true, false].map((v) => {
          const state = answered ? (v === q.answer ? "correct" : chosen === v ? "wrong" : "idle") : "idle";
          return (
            <Button
              key={String(v)}
              variant="outline"
              size="sm"
              disabled={answered}
              onClick={() => saveQuizAnswer(q.id, v, v === q.answer)}
              className={cn(
                "min-w-24 disabled:opacity-100",
                state === "correct" && "border-success/60 bg-success/[0.08] text-success",
                state === "wrong" && "border-danger/60 bg-danger/[0.07] text-danger",
              )}
              data-testid={v ? "quiz-true" : "quiz-false"}
            >
              {v ? "Benar" : "Salah"}
            </Button>
          );
        })}
      </div>
      {answered && (
        <div className="mt-4 space-y-3">
          <ResultBanner correct={!!saved?.correct} />
          <div className="rounded-lg bg-bg-2 px-3 py-2.5 text-[14px]">
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">Pembahasan — jawaban: {q.answer ? "Benar" : "Salah"}</p>
            <RichText text={q.explanation} />
          </div>
        </div>
      )}
    </Shell>
  );
}

function MatchingQuiz({ q }: { q: MatchingQuestion }) {
  const answers = useQuizAnswers();
  const mounted = useMounted();
  const saved = mounted ? answers[q.id] : undefined;
  const savedAnswer = Array.isArray(saved?.answer) ? saved.answer : null;
  const answered = savedAnswer !== null;
  const rights = useMemo(() => seededShuffle(q.pairs.map((p) => p.right), q.id), [q]);
  const [picks, setPicks] = useState<string[]>(() => q.pairs.map(() => ""));
  const current = answered ? savedAnswer : picks;
  const complete = picks.every(Boolean);

  const check = () => {
    const ok = q.pairs.every((p, i) => picks[i] === p.right);
    saveQuizAnswer(q.id, picks, ok);
  };

  return (
    <Shell
      q={q}
      answered={answered}
      onRetry={() => {
        setPicks(q.pairs.map(() => ""));
        clearQuizAnswers([q.id]);
      }}
    >
      <RichText text={q.question} className="mb-3 font-medium" />
      <div role="list" className="space-y-2">
        {q.pairs.map((p, i) => {
          const value = current[i] ?? "";
          const ok = answered && value === p.right;
          return (
            <div
              role="listitem"
              key={i}
              className={cn(
                "grid gap-2 rounded-lg border p-2.5 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:items-center",
                answered ? (ok ? "border-success/60 bg-success/[0.06]" : "border-danger/60 bg-danger/[0.05]") : "border-border",
              )}
            >
              <span className="text-[14px] font-medium">
                <InlineText text={p.left} />
              </span>
              <div className="min-w-0">
                <select
                  value={value}
                  disabled={answered}
                  onChange={(e) => setPicks((prev) => prev.map((x, j) => (j === i ? e.target.value : x)))}
                  className="h-9 w-full min-w-0 rounded-md border border-border bg-bg px-2 text-[13.5px] outline-none focus:border-primary disabled:opacity-100"
                  aria-label={`Pasangan untuk ${p.left}`}
                  data-testid="quiz-match-select"
                >
                  <option value="">— pilih pasangan —</option>
                  {rights.map((r) => (
                    <option key={r} value={r}>
                      {r.replace(/`/g, "")}
                    </option>
                  ))}
                </select>
                {answered && !ok && (
                  <p className="mt-1 text-[12.5px] text-muted">
                    Seharusnya: <InlineText text={p.right} />
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {!answered ? (
        <Button className="mt-4" size="sm" onClick={check} disabled={!complete} data-testid="quiz-check">
          Periksa jawaban
        </Button>
      ) : (
        <div className="mt-4 space-y-3">
          <ResultBanner correct={!!saved?.correct} />
          <div className="rounded-lg bg-bg-2 px-3 py-2.5 text-[14px]">
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">Pembahasan</p>
            <RichText text={q.explanation} />
          </div>
        </div>
      )}
    </Shell>
  );
}

/** Soal praktik: isian singkat yang dibandingkan dengan daftar jawaban yang diterima. */
function InputQuiz({ q }: { q: InputQuestion }) {
  const answers = useQuizAnswers();
  const mounted = useMounted();
  const saved = mounted ? answers[q.id] : undefined;
  const chosen = typeof saved?.answer === "string" ? saved.answer : null;
  const answered = chosen !== null;
  const [value, setValue] = useState("");
  const [showHint, setShowHint] = useState(false);

  return (
    <Shell
      q={q}
      answered={answered}
      onRetry={() => {
        setValue("");
        clearQuizAnswers([q.id]);
      }}
    >
      {q.scenario && <RichText text={q.scenario} className="mb-3 text-[14px] text-muted" />}
      {q.code && (
        <div className="mb-3">
          <StaticCode code={q.code} label={q.lang ?? "Data"} />
        </div>
      )}
      <RichText text={q.question} className="mb-3 font-medium" />
      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!answered && value.trim()) saveQuizAnswer(q.id, value.trim().slice(0, 300), isInputCorrect(q.accept, value));
        }}
      >
        <input
          value={answered ? chosen : value}
          onChange={(e) => setValue(e.target.value)}
          disabled={answered}
          maxLength={300}
          autoComplete="off"
          spellCheck={false}
          aria-label="Jawaban Anda"
          placeholder="Tulis jawaban singkat"
          className="h-9 min-w-0 flex-1 rounded-md border border-border bg-bg px-3 font-mono text-[13.5px] outline-none focus:border-primary disabled:opacity-100"
          data-testid="quiz-input"
        />
        {!answered && (
          <Button size="sm" type="submit" disabled={!value.trim()} data-testid="quiz-check">
            Periksa jawaban
          </Button>
        )}
        {!answered && q.hint && !showHint && (
          <Button size="sm" type="button" variant="ghost" onClick={() => setShowHint(true)}>
            Petunjuk
          </Button>
        )}
      </form>
      {!answered && showHint && q.hint && (
        <p className="mt-2 text-[13.5px] text-muted">
          <InlineText text={q.hint} />
        </p>
      )}
      {answered && (
        <div className="mt-4 space-y-3">
          <ResultBanner correct={!!saved?.correct} />
          <div className="rounded-lg bg-bg-2 px-3 py-2.5 text-[14px]">
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">
              Pembahasan — jawaban: <span className="font-mono normal-case tracking-normal text-fg">{q.accept[0]}</span>
            </p>
            <RichText text={q.explanation} />
          </div>
        </div>
      )}
    </Shell>
  );
}

const EXPLAIN_MIN = 40;

/** Menjelaskan kembali: contoh jawaban baru dibuka setelah peserta menulis, lalu dinilai sendiri memakai rubrik. */
function ExplainQuiz({ q }: { q: ExplainQuestion }) {
  const answers = useQuizAnswers();
  const mounted = useMounted();
  const saved = mounted ? answers[q.id] : undefined;
  const chosen = typeof saved?.answer === "string" ? saved.answer : null;
  const answered = chosen !== null;
  const [value, setValue] = useState("");
  const [reveal, setReveal] = useState(false);
  const ready = value.trim().length >= EXPLAIN_MIN;
  const save = (correct: boolean) => saveQuizAnswer(q.id, value.trim().slice(0, 4000), correct);

  return (
    <Shell
      q={q}
      answered={answered}
      onRetry={() => {
        setValue("");
        setReveal(false);
        clearQuizAnswers([q.id]);
      }}
    >
      <RichText text={q.question} className="mb-3 font-medium" />
      <textarea
        value={answered ? chosen : value}
        onChange={(e) => setValue(e.target.value)}
        disabled={answered || reveal}
        rows={4}
        maxLength={4000}
        aria-label="Penjelasan Anda"
        placeholder="Jelaskan dengan bahasa Anda sendiri…"
        className="w-full rounded-md border border-border bg-bg px-3 py-2 text-[14px] outline-none focus:border-primary disabled:opacity-100"
        data-testid="quiz-explain"
      />
      {!answered && !reveal && (
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <Button size="sm" onClick={() => setReveal(true)} disabled={!ready} data-testid="quiz-check">
            Bandingkan dengan contoh jawaban
          </Button>
          {!ready && <span className="text-[12.5px] text-muted">Tulis minimal {EXPLAIN_MIN} karakter dulu.</span>}
        </div>
      )}
      {(reveal || answered) && (
        <div className="mt-4 space-y-3">
          <div className="rounded-lg bg-bg-2 px-3 py-2.5 text-[14px]">
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">Contoh jawaban</p>
            <RichText text={q.model} />
            <p className="mb-1 mt-3 text-[11px] font-semibold uppercase tracking-wider text-muted">Rubrik — jawaban Anda memuat:</p>
            <ul className="list-disc space-y-1 pl-5">
              {q.rubric.map((r) => (
                <li key={r}>
                  <InlineText text={r} />
                </li>
              ))}
            </ul>
          </div>
          {!answered ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13.5px] text-muted">Nilai sendiri dengan jujur:</span>
              <Button size="sm" variant="outline" onClick={() => save(true)} data-testid="quiz-self-ok">
                Semua poin rubrik terpenuhi
              </Button>
              <Button size="sm" variant="outline" onClick={() => save(false)} data-testid="quiz-self-retry">
                Belum lengkap
              </Button>
            </div>
          ) : (
            <p className={cn("rounded-lg px-3 py-2 text-sm font-medium", saved?.correct ? "bg-success/10 text-success" : "bg-warning/12 text-warning")} role="status" data-testid="quiz-result">
              Penilaian mandiri: {saved?.correct ? "rubrik terpenuhi" : "belum lengkap — ulangi setelah membaca materinya"}
            </p>
          )}
        </div>
      )}
    </Shell>
  );
}

/** Satu soal kuis interaktif. Jawaban tersimpan di LocalStorage (bertahan setelah refresh). */
export function QuizCard({ question }: { question: QuizQuestion }) {
  if (question.type === "truefalse") return <TrueFalseQuiz q={question} />;
  if (question.type === "matching") return <MatchingQuiz q={question} />;
  if (question.type === "input") return <InputQuiz q={question} />;
  if (question.type === "explain") return <ExplainQuiz q={question} />;
  return <ChoiceQuiz q={question} />;
}
