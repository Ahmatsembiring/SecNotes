"use client";

import { useState } from "react";
import Link from "next/link";
import type { InterviewQuestion } from "@/lib/os/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RichText } from "@/components/quiz/rich-text";
import { LEVEL_LABEL, Pills } from "./shared";

/** Latihan wawancara: jawab dulu, baru buka kerangka jawabannya. */
export function InterviewClient({ items }: { items: InterviewQuestion[] }) {
  const topics = [...new Set(items.map((i) => i.topic))];
  const [topic, setTopic] = useState("all");
  const [open, setOpen] = useState<string[]>([]);
  const list = items.filter((i) => topic === "all" || i.topic === topic);
  return (
    <div className="space-y-5">
      <Pills label="Bidang" value={topic} onChange={setTopic} options={[{ value: "all", label: "Semua" }, ...topics.map((t) => ({ value: t, label: t }))]} />
      <ol className="space-y-3">
        {list.map((i) => {
          const on = open.includes(i.question);
          return (
            <li key={i.question} className="rounded-xl border border-border bg-surface p-5" data-testid="interview-item">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h2 className="font-medium leading-snug">{i.question.replace(/`/g, "")}</h2>
                  <div className="mt-2 flex flex-wrap gap-1.5"><Badge variant="os">{i.topic}</Badge><Badge>{LEVEL_LABEL[i.level] ?? i.level}</Badge></div>
                </div>
                <Button variant="secondary" size="sm" aria-expanded={on} onClick={() => setOpen(on ? open.filter((x) => x !== i.question) : [...open, i.question])}>
                  {on ? "Tutup kerangka" : "Buka kerangka"}
                </Button>
              </div>
              {on && (
                <div className="mt-4 border-t border-border pt-4 text-[15px] leading-relaxed">
                  <RichText text={i.answer} />
                  {i.link && <p className="mt-3 text-sm">Pelajari: <Link href={i.link.href} className="text-link hover:underline">{i.link.text}</Link></p>}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
