import type { Metadata } from "next";
import { SquareTerminal } from "lucide-react";
import { getCommands, getDataset } from "@/lib/os/data";
import { TerminalClient } from "@/components/os/terminal-client";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";

export const metadata: Metadata = { title: "Simulator Terminal", description: "Simulator Bash, Command Prompt, dan PowerShell dengan filesystem virtual dan data sintetis." };

export default function TerminalPage() {
  const docs = Object.fromEntries(getCommands().map((c) => [`${c.os}/${c.name.toLowerCase()}`, c.href]));
  return (
    <PageShell>
      <ToolHeading track="os" trackTitle="OS Security" trackHref="/operating-system-security" title="Simulator Terminal" icon={SquareTerminal}>
        Berlatih tanpa risiko. Filesystem, proses, dan layanannya virtual: tidak ada command yang dijalankan di komputer Anda, dan simulator tidak memiliki akses jaringan.
      </ToolHeading>
      <TerminalClient dataset={getDataset()} docs={docs} />
    </PageShell>
  );
}
