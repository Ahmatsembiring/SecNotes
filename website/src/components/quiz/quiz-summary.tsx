"use client";

import { ListChecks, RotateCcw, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useQuizAnswers } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { clearQuizAnswers } from "@/lib/storage/actions";
import type { QuizAnswers } from "@/lib/quiz/schema";

export function quizStats(ids: string[], answers: QuizAnswers) {
  let answered = 0;
  let correct = 0;
  for (const id of ids) {
    const a = answers[id];
    if (!a) continue;
    answered++;
    if (a.correct) correct++;
  }
  return { total: ids.length, answered, correct, percent: ids.length ? Math.round((correct / ids.length) * 100) : 0 };
}

/** Ringkasan skor kuis di sebuah dokumen (dihitung dari jawaban tersimpan). */
export function QuizSummary({ ids }: { ids: string[] }) {
  const answers = useQuizAnswers();
  const mounted = useMounted();
  const s = quizStats(ids, mounted ? answers : {});
  const finished = s.answered === s.total && s.total > 0;
  return (
    <section className="no-print rounded-xl border border-track-api/40 bg-track-api-soft p-4" aria-label="Ringkasan kuis" data-testid="quiz-summary">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-semibold">
          {finished ? <Trophy className="size-4 text-track-api" /> : <ListChecks className="size-4 text-track-api" />}
          Kuis interaktif · {s.total} soal
        </p>
        <p className="text-sm tabular-nums text-muted" data-testid="quiz-score">
          {s.answered}/{s.total} dijawab · {s.correct} benar
        </p>
      </div>
      <Progress value={s.total ? (s.answered / s.total) * 100 : 0} className="mt-3" barClassName="bg-track-api" label="Soal terjawab" />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted">
        <span>
          {finished
            ? `Skor akhir ${s.percent}%. Ulangi soal yang salah setelah membaca ulang materinya.`
            : "Jawaban tersimpan otomatis di browser ini dan tetap ada setelah halaman dimuat ulang."}
        </span>
        {s.answered > 0 && (
          <Button variant="ghost" size="sm" onClick={() => clearQuizAnswers(ids)} data-testid="quiz-reset-all">
            <RotateCcw /> Ulangi semua soal
          </Button>
        )}
      </div>
    </section>
  );
}
