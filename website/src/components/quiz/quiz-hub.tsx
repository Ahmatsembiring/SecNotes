"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, ListChecks, RotateCcw, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuizAnswers } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { clearQuizAnswers } from "@/lib/storage/actions";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { quizStats } from "./quiz-summary";

export interface QuizHubItem {
  id: string;
  title: string;
  href: string;
  description?: string;
  quizIds: string[];
}

/** Daftar seluruh kuis beserta progres yang tersimpan di LocalStorage. */
export function QuizHub({ items }: { items: QuizHubItem[] }) {
  const answers = useQuizAnswers();
  const mounted = useMounted();
  const all = items.flatMap((i) => i.quizIds);
  const total = quizStats(all, mounted ? answers : {});

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-track-api/40 bg-track-api-soft p-5" data-testid="quiz-hub-total">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-2 font-semibold">
            <Trophy className="size-5 text-track-api" /> Progres seluruh kuis
          </p>
          <p className="text-sm tabular-nums text-muted" data-testid="quiz-hub-score">
            {total.answered}/{total.total} dijawab · {total.correct} benar
          </p>
        </div>
        <Progress value={total.total ? (total.answered / total.total) * 100 : 0} className="mt-3 h-2" barClassName="bg-track-api" label="Soal terjawab" />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted">
          <span>Jawaban tersimpan di browser ini (LocalStorage) dan ikut dalam fitur ekspor/impor data di halaman Progres.</span>
          {total.answered > 0 && (
            <Button variant="ghost" size="sm" onClick={() => clearQuizAnswers(all)}>
              <RotateCcw /> Reset semua kuis
            </Button>
          )}
        </div>
      </section>

      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2" data-testid="quiz-hub-list">
        {items.map((item) => {
          const s = quizStats(item.quizIds, mounted ? answers : {});
          const done = s.total > 0 && s.answered === s.total;
          return (
            <li key={item.id}>
              <Link
                href={item.href}
                className="group flex h-full flex-col rounded-xl border border-border bg-surface p-4 transition-colors hover:border-track-api/50"
                data-testid="quiz-hub-item"
              >
                <div className="mb-1 flex items-start justify-between gap-3">
                  <h2 className="font-semibold leading-snug">{item.title}</h2>
                  {done ? <CheckCircle2 className="size-5 shrink-0 text-success" /> : <ListChecks className="size-5 shrink-0 text-track-api" />}
                </div>
                {item.description && <p className="mb-3 line-clamp-2 text-[13px] text-muted">{item.description}</p>}
                <div className="mt-auto">
                  <Progress value={s.total ? (s.answered / s.total) * 100 : 0} barClassName={cn(done ? "bg-success" : "bg-track-api")} label={`Progres ${item.title}`} />
                  <p className="mt-2 flex items-center justify-between text-xs text-muted">
                    <span className="tabular-nums">
                      {s.answered}/{s.total} dijawab · {s.correct} benar
                    </span>
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
