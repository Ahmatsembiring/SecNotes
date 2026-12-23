import { buildSearchSections } from "@/lib/content";

export const dynamic = "force-static";

/** Indeks pencarian (dibuat saat build; di dev dibuat ulang tiap request). */
export function GET() {
  const sections = buildSearchSections();
  return Response.json({ version: 1, count: sections.length, sections });
}
