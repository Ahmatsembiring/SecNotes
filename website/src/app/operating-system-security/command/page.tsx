import type { Metadata } from "next";
import { BookMarked } from "lucide-react";
import { getCommands } from "@/lib/os/data";
import { CommandBrowser } from "@/components/os/command-browser";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";

export const metadata: Metadata = { title: "Ensiklopedia Command", description: "Cari 165 command Linux, Command Prompt, dan PowerShell menurut nama, parameter, fungsi, atau kategori." };

export default function CommandPage() {
  const commands = getCommands();
  return (
    <PageShell>
      <ToolHeading track="os" trackTitle="OS Security" trackHref="/operating-system-security" title="Ensiklopedia Command" icon={BookMarked}>
        Setiap command memuat cara kerja, parameter, contoh beserta output, risiko, dan latihan. Command berbahaya selalu dijelaskan akibatnya sebelum dipakai.
      </ToolHeading>
      <CommandBrowser commands={commands} />
    </PageShell>
  );
}
