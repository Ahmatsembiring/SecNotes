import fs from "node:fs";
import path from "node:path";
import { contentExcludedPaths, contentExclusions } from "@/config/site";

/** Batas ukuran satu file Markdown (proteksi terhadap file tak wajar). */
export const MAX_FILE_BYTES = 5 * 1024 * 1024;

export const IMAGE_EXTENSIONS: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
};

/** Root konten absolut (sudah di-realpath). Default: satu tingkat di atas folder website. */
export function getContentRoot(): string {
  const configured = process.env.KB_CONTENT_ROOT?.trim() || "..";
  const abs = path.resolve(/*turbopackIgnore: true*/ process.cwd(), configured);
  try {
    return fs.realpathSync(abs);
  } catch {
    throw new Error(`KB_CONTENT_ROOT tidak ditemukan: ${abs}`);
  }
}

/** Ubah path OS menjadi path POSIX relatif (pemisah "/"). */
export function toPosix(p: string): string {
  return p.split(path.sep).join("/");
}

/**
 * Pastikan `target` berada di dalam `root`. Dipakai sebagai pagar terakhir
 * terhadap path traversal (../) maupun symlink yang keluar dari root.
 */
export function isInside(root: string, target: string): boolean {
  const rel = path.relative(root, target);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

export function isExcludedName(name: string, depth: number): boolean {
  if (name.startsWith(".")) return true; // .git, .env, .vscode, …
  if (name === "node_modules") return true;
  if (depth === 0 && contentExclusions.includes(name)) return true;
  return false;
}

/**
 * Normalisasi path relatif POSIX terhadap direktori dokumen. Mengembalikan
 * null bila hasilnya keluar dari root konten.
 */
export function resolveRelative(fromDir: string, href: string): string | null {
  const joined = path.posix.normalize(path.posix.join(fromDir, href));
  if (joined.startsWith("../") || joined === ".." || path.posix.isAbsolute(joined)) return null;
  return joined.replace(/^\.\//, "");
}

export interface DiscoveredFile {
  absPath: string;
  relPath: string;
  size: number;
  mtimeMs: number;
}

/** Penelusuran rekursif file Markdown di dalam root konten. */
export function discoverMarkdownFiles(root: string): DiscoveredFile[] {
  const out: DiscoveredFile[] = [];
  const walk = (dir: string, depth: number) => {
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (isExcludedName(entry.name, depth)) continue;
      if (entry.isSymbolicLink()) continue; // tidak mengikuti symlink
      const abs = path.join(dir, entry.name);
      if (!isInside(root, abs)) continue;
      if (entry.isDirectory()) {
        if (contentExcludedPaths.includes(toPosix(path.relative(root, abs)))) continue;
        walk(abs, depth + 1);
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
        const st = fs.statSync(abs);
        if (st.size > MAX_FILE_BYTES) continue;
        out.push({ absPath: abs, relPath: toPosix(path.relative(root, abs)), size: st.size, mtimeMs: st.mtimeMs });
      }
    }
  };
  walk(root, 0);
  return out.sort((a, b) => a.relPath.localeCompare(b.relPath));
}
