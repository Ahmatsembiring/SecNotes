// Utilitas kecil: tandai baris file di IMPLEMENTATION-PROGRESS.md sebagai COMPLETED.
// Pemakaian: node website/scripts/mark-progress.cjs "nama-file.md" "nama-lain.md" ...
// File CommonJS (.cjs) sengaja memakai require(); aturan impor ESM tidak berlaku di sini.
/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("fs");
const path = require("path");
const p = path.join(__dirname, "..", "..", "IMPLEMENTATION-PROGRESS.md");
let s = fs.readFileSync(p, "utf8");
for (const name of process.argv.slice(2)) {
  const re = new RegExp("(\\| `" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "` \\|) (TODO|IN PROGRESS) \\|");
  if (!re.test(s)) { console.log("tidak ditemukan / sudah selesai:", name); continue; }
  s = s.replace(re, "$1 COMPLETED |");
  console.log("COMPLETED:", name);
}
fs.writeFileSync(p, s);
