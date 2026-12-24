import type { Metadata } from "next";
import { BookA } from "lucide-react";
import { getGlossary } from "@/lib/content/reference";
import { OS_GLOSSARY_DOC } from "@/lib/os/data";
import { GlossaryClient } from "@/components/reference/glossary-client";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";

export const metadata: Metadata = { title: "Glosarium OS Security", description: "Istilah sistem operasi dan keamanannya." };

export default function GlossaryPage() {
  return (
    <PageShell>
      <ToolHeading track="os" trackTitle="OS Security" trackHref="/operating-system-security" title="Glosarium OS Security" icon={BookA}>
        Istilah yang dipakai di jalur ini. Klik istilah untuk contoh dan materi lengkapnya.
      </ToolHeading>
      <GlossaryClient terms={getGlossary(OS_GLOSSARY_DOC)} />
    </PageShell>
  );
}
