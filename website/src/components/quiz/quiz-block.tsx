import { AlertTriangle } from "lucide-react";
import { parseQuizSource } from "@/lib/quiz/parse";
import { QuizCard } from "./quiz-card";

/**
 * Server component: blok ```quiz di Markdown → soal interaktif.
 * Bila format YAML/skema salah, tampilkan peringatan + sumber mentahnya
 * (konten tetap terbaca, tidak ada yang hilang diam-diam).
 */
export function QuizBlock({ source }: { source: string }) {
  const res = parseQuizSource(source);
  if (!res.ok) {
    return (
      <div className="rounded-xl border border-warning/50 bg-warning/[0.07] p-4 text-sm" role="note" data-testid="quiz-invalid">
        <p className="flex items-center gap-2 font-medium text-warning">
          <AlertTriangle className="size-4" /> Soal kuis tidak dapat ditampilkan
        </p>
        <p className="mt-1 text-muted">{res.error}</p>
        <pre className="mt-2 overflow-x-auto font-mono text-xs text-muted">{source}</pre>
      </div>
    );
  }
  return <QuizCard question={res.question} />;
}
