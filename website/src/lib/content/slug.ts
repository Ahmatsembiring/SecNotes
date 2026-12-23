import GithubSlugger from "github-slugger";
import { indexFileNames } from "@/config/site";

/** Slug satu segmen path: huruf kecil, alfanumerik + tanda hubung. */
export function slugifySegment(segment: string): string {
  return (
    segment
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "untitled"
  );
}

export function isIndexFile(relPath: string): boolean {
  const name = relPath.split("/").pop() ?? "";
  return indexFileNames.includes(name);
}

/**
 * Slug URL dari path file. File indeks di dalam folder (INDEX.md) dipetakan
 * ke slug folder-nya. File di root selalu memakai nama file-nya
 * (README.md → /docs/readme) supaya /docs tidak bentrok.
 */
export function slugFromRelPath(relPath: string): string[] {
  const parts = relPath.replace(/\.md$/i, "").split("/");
  if (parts.length > 1 && isIndexFile(relPath)) parts.pop();
  return parts.map(slugifySegment);
}

/** Pembuat id heading yang deterministik (kompatibel gaya GitHub, dedup otomatis). */
export function createHeadingSlugger() {
  const slugger = new GithubSlugger();
  return (text: string) => slugger.slug(text.trim() || "bagian");
}
