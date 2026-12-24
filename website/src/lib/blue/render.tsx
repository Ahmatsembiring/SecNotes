import type { DocRecord } from "@/types/content";
import { MarkdownContent } from "@/components/markdown/markdown-content";
import { readLabDoc, type LabDocName, type LabPackage } from "./data";

/** Render satu berkas Markdown paket lab memakai pipeline artikel yang sama (sanitasi, tautan, sorotan kode). */
export function LabMarkdown({ lab, name, body }: { lab: LabPackage; name: LabDocName; body?: string }) {
  const relPath = `${lab.dir}/${name}`;
  const doc = { id: relPath, relPath, body: body ?? readLabDoc(lab, name) } as DocRecord;
  return <MarkdownContent doc={doc} />;
}
