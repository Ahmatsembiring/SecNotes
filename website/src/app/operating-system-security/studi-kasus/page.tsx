import type { Metadata } from "next";
import { Briefcase } from "lucide-react";
import { getCases } from "@/lib/os/data";
import { EntryList } from "@/components/os/entry-list";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";

export const metadata: Metadata = { title: "Pusat Studi Kasus", description: "Sepuluh kasus kerja administrator, SOC analyst, dan security engineer." };

export default function CasePage() {
  const entries = getCases().map((c, i) => ({ id: c.id, href: c.href, code: `K-${String(i + 1).padStart(2, "0")}`, title: c.title, description: c.description, os: c.os, level: c.level, tag: { label: c.role, tone: "default" as const } }));
  return (
    <PageShell>
      <ToolHeading track="os" trackTitle="OS Security" trackHref="/operating-system-security" title="Pusat Studi Kasus" icon={Briefcase}>
        Tulis hipotesis Anda di catatan pribadi sebelum membuka data dan solusinya. Semua kasus fiktif.
      </ToolHeading>
      <EntryList entries={entries} noun="kasus" />
    </PageShell>
  );
}
