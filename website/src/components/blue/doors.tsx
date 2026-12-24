"use client";

import Link from "next/link";
import { ArrowRight, FlaskConical, Sprout, Wrench } from "lucide-react";
import { useContinueLab } from "./continue-practice";

const cls = "group flex h-full flex-col rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-track-blue/60 focus-visible:outline-2 focus-visible:outline-ring";

export function Doors({ start, tools, labs }: { start: { href: string; minutes: string }; tools: { href: string; count: number }; labs: { id: string; href: string; title: string }[] }) {
  const latest = useContinueLab(labs);
  const items = [
    { icon: Sprout, title: "Mulai dari nol", href: start.href, body: `Tes penempatan singkat, lalu Tingkat A. ${start.minutes}`, need: "Prasyarat: bisa membuka berkas dan memakai browser." },
    { icon: FlaskConical, title: "Lanjutkan praktik", href: latest?.href ?? "/blue-team/lab/bt-001", body: latest ? `Terakhir dikerjakan: ${latest.id} — ${latest.title}.` : "Belum ada praktik berjalan. Mulai dari tiket BT-001, sekitar 45 menit tanpa instalasi.", need: "Prasyarat tiap lab tertulis di halamannya." },
    { icon: Wrench, title: "Cari panduan alat", href: tools.href, body: `${tools.count} panduan: Event Viewer, journalctl, Wireshark, SQLite, Sigma, Wazuh, dan lainnya. Sekitar 30–60 menit per alat.`, need: "Prasyarat: sebagian besar panduan memiliki jalur tanpa instalasi." },
  ];
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {items.map((d) => (
        <li key={d.title}>
          <Link href={d.href} className={cls} data-testid="blue-door">
            <d.icon className="size-6 text-track-blue" />
            <span className="mt-3 flex items-center justify-between text-lg font-semibold">{d.title}<ArrowRight className="size-4 text-muted transition-transform group-hover:translate-x-0.5" /></span>
            <span className="mt-1 text-sm leading-relaxed">{d.body}</span>
            <span className="mt-3 text-xs text-muted">{d.need}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
