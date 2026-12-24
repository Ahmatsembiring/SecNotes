import type { Metadata } from "next";
import Link from "next/link";
import { ScrollText } from "lucide-react";
import { getCheatSheets } from "@/lib/os/data";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";
import { PrintButton } from "@/components/os/print-button";

export const metadata: Metadata = { title: "Cheat Sheet Command", description: "Command harian Linux, Command Prompt, dan PowerShell dalam satu halaman." };

export default function CheatSheetPage() {
  const sheets = getCheatSheets();
  return (
    <PageShell>
      <ToolHeading track="os" trackTitle="OS Security" trackHref="/operating-system-security" title="Cheat Sheet Command" icon={ScrollText}>
        Pengingat singkat, bukan pengganti dokumentasi. Klik command untuk parameter, risiko, dan contohnya.
      </ToolHeading>
      <div className="no-print mb-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        {sheets.map((s) => <a key={s.os} href={`#${s.os}`} className="text-link hover:underline">{s.title}</a>)}
        <PrintButton />
      </div>
      <div className="space-y-12">
        {sheets.map((s) => (
          <section key={s.os} id={s.os} aria-labelledby={`${s.os}-h`} className="scroll-mt-24">
            <h2 id={`${s.os}-h`} className="mb-4 text-xl font-semibold tracking-tight">{s.title}</h2>
            <div className="gap-6 lg:columns-2">
              {s.groups.map((g) => (
                <div key={g.title} className="mb-6 break-inside-avoid">
                  <h3 className="mb-2 font-semibold">{g.title}</h3>
                  <dl className="divide-y divide-border rounded-xl border border-border bg-surface">
                    {g.rows.map(([cmd, use]) => {
                      const code = <code className="break-words font-mono text-[13px]">{cmd!.text.replace(/^`|`$/g, "")}</code>;
                      return (
                        <div key={cmd!.text} className="px-4 py-2.5">
                          <dt>{cmd!.href ? <Link href={cmd!.href} className="text-link hover:underline">{code}</Link> : code}</dt>
                          <dd className="mt-0.5 text-[13px] text-muted">{use?.text.replace(/`/g, "")}</dd>
                        </div>
                      );
                    })}
                  </dl>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </PageShell>
  );
}
