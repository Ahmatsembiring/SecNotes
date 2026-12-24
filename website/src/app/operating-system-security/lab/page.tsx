import type { Metadata } from "next";
import { FlaskConical } from "lucide-react";
import Link from "next/link";
import { getContentIndex } from "@/lib/content";
import { getOsLabs } from "@/lib/os/data";
import { EntryList } from "@/components/os/entry-list";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";

export const metadata: Metadata = { title: "Laboratorium Praktik OS", description: "25 lab bertahap untuk Linux, Windows, dan keamanan sistem operasi." };

export default function LabPage() {
  const setup = getContentIndex().byId.get("operating-system-security/references/menyiapkan-lingkungan.md");
  const entries = getOsLabs().map((l) => ({ id: l.id, href: l.href, code: l.labId, title: l.title, os: l.os, level: l.level, minutes: l.minutes, tag: l.verified === "tested" ? { label: "Diuji", tone: "success" as const } : { label: "Dari dokumentasi", tone: "warning" as const } }));
  return (
    <PageShell>
      <ToolHeading track="os" trackTitle="OS Security" trackHref="/operating-system-security" title="Laboratorium Praktik OS" icon={FlaskConical}>
        Label Diuji berarti langkahnya sudah dijalankan dan outputnya direkam. Mulai dari {setup && <Link href={setup.href} className="text-link hover:underline">menyiapkan lingkungan</Link>}. Tandai halaman lab sebagai selesai setelah pembersihan.
      </ToolHeading>
      <EntryList entries={entries} noun="lab" />
    </PageShell>
  );
}
