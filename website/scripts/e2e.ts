/**
 * Pengujian end-to-end di browser sungguhan (Microsoft Edge / Chrome yang
 * sudah terpasang, lewat playwright-core — tanpa unduh browser).
 *
 *   npm run build && npm run test:e2e
 *
 * Env:
 *   E2E_BASE_URL   pakai server yang sudah berjalan (default: start sendiri di port 3311)
 *   E2E_BROWSER    "msedge" (default) | "chrome"
 */
import { spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chromium, type Browser, type BrowserContext, type Page } from "playwright-core";

const OUT = path.resolve("test-results");
fs.mkdirSync(OUT, { recursive: true });
const PORT = 3311;
const BASE = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;

type Result = { name: string; ok: boolean; detail?: string; ms: number };
const results: Result[] = [];
let server: ChildProcess | null = null;
let browser: Browser;

async function startServer() {
  if (process.env.E2E_BASE_URL) return;
  server = spawn(process.execPath, [path.resolve("node_modules/next/dist/bin/next"), "start", "-p", String(PORT)], { stdio: "pipe", env: { ...process.env } });
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(BASE);
      if (r.ok) return;
    } catch {
      /* belum siap */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("Server tidak siap — sudah menjalankan `npm run build`?");
}

async function newContext(opts: { width?: number; height?: number } = {}): Promise<BrowserContext> {
  return browser.newContext({ viewport: { width: opts.width ?? 1440, height: opts.height ?? 900 }, acceptDownloads: true });
}

/** Buka halaman & kumpulkan error console/pageerror (termasuk hydration). */
async function open(ctx: BrowserContext, url: string) {
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" || /hydrat/i.test(m.text())) errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));
  const res = await page.goto(BASE + url, { waitUntil: "networkidle" });
  // halaman reader: tunggu hydration (ReaderShell memasang data-focus di <html>)
  if (url.startsWith("/docs/") && res?.status() === 200) await page.waitForFunction(() => document.documentElement.dataset.focus !== undefined, null, { timeout: 10000 });
  return { page, errors, status: res?.status() ?? 0 };
}

async function test(name: string, fn: () => Promise<void>) {
  const t0 = Date.now();
  try {
    await fn();
    results.push({ name, ok: true, ms: Date.now() - t0 });
    console.log(`  ✓ ${name}`);
  } catch (e) {
    results.push({ name, ok: false, detail: (e as Error).message.split("\n")[0], ms: Date.now() - t0 });
    console.log(`  ✗ ${name}\n      ${(e as Error).message.split("\n")[0]}`);
  }
}

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}

/** Halaman alat interaktif jalur API Security & HTTP Reference Center. */
const TOOL_PAGES = ["/http-reference/status-codes", "/http-reference/headers", "/http-reference/explorer", "/http-reference/glossary", "/api-security/quiz"];

const overflowX = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

async function main() {
  await startServer();
  browser = await chromium.launch({ channel: process.env.E2E_BROWSER ?? "msedge" });
  const index = (await (await fetch(BASE + "/search-index.json")).json()) as { sections: { href: string; docId: string }[] };
  const docHrefs = [...new Set(index.sections.map((s) => s.href))];
  console.log(`Base: ${BASE} · ${docHrefs.length} dokumen di indeks\n`);

  // ------------------------------------------------------------------ halaman
  await test("Semua halaman utama terbuka (200) tanpa error console/hydration", async () => {
    const ctx = await newContext();
    for (const url of ["/", "/web-security", "/android-security", "/api-security", "/http-reference", "/general", "/search", "/bookmarks", "/progress", "/notes", ...TOOL_PAGES]) {
      const { page, errors, status } = await open(ctx, url);
      assert(status === 200, `${url} status ${status}`);
      assert(errors.length === 0, `${url}: ${errors[0]}`);
      await page.close();
    }
    await ctx.close();
  });

  await test(`Seluruh ${docHrefs.length} dokumen terbuka, judul tampil, TOC & anchor valid, tanpa error`, async () => {
    const ctx = await newContext();
    for (const href of docHrefs) {
      const { page, errors, status } = await open(ctx, href);
      assert(status === 200, `${href} status ${status}`);
      assert(errors.length === 0, `${href}: ${errors[0]}`);
      const info = await page.evaluate(() => {
        const title = document.querySelector("[data-testid=doc-title]")?.textContent?.trim();
        const tocLinks = [...document.querySelectorAll<HTMLAnchorElement>("aside [data-testid=toc] a[href^='#']")].map((a) => a.getAttribute("href")!.slice(1));
        const missing = tocLinks.filter((id) => !document.getElementById(id));
        const ids = [...document.querySelectorAll(".doc-prose [id]")].map((e) => e.id);
        return { title, toc: tocLinks.length, missing, dupIds: ids.length - new Set(ids).size };
      });
      assert(info.title, `${href}: judul kosong`);
      assert(info.missing.length === 0, `${href}: anchor TOC tidak ada: ${info.missing.slice(0, 3).join(", ")}`);
      assert(info.dupIds === 0, `${href}: id heading duplikat`);
      await page.close();
    }
    await ctx.close();
  });

  await test("Halaman 404 tersedia untuk URL tak dikenal & slug traversal", async () => {
    const ctx = await newContext();
    for (const url of ["/tidak-ada", "/docs/owasp-top10/zzz", "/docs/..%2F..%2Fpackage.json"]) {
      const { page, status } = await open(ctx, url);
      assert(status === 404, `${url} status ${status}`);
      assert(await page.locator("[data-testid=not-found]").count(), `${url}: komponen 404 tidak tampil`);
      await page.close();
    }
    for (const url of ["/.env", "/.git/config", "/content-assets/..%2F.git%2Fconfig", "/content-assets/website/package.json"]) {
      const r = await fetch(BASE + url);
      assert(r.status === 404, `${url} seharusnya 404, dapat ${r.status}`);
    }
    await ctx.close();
  });

  // ------------------------------------------------- API Security & HTTP Reference
  await test("Status Code Dictionary: cari 403 lalu buka detailnya", async () => {
    const ctx = await newContext();
    const { page, errors } = await open(ctx, "/http-reference/status-codes");
    await page.getByTestId("status-search").fill("403");
    await page.locator("[data-testid=status-item][data-code='403']").first().click();
    await page.locator("[data-testid=status-detail][data-code='403']").waitFor({ timeout: 5000 });
    assert(errors.length === 0, errors[0] ?? "");
    await ctx.close();
  });

  await test("Header Dictionary: pencarian 'cache' menampilkan Cache-Control", async () => {
    const ctx = await newContext();
    const { page } = await open(ctx, "/http-reference/headers");
    const before = await page.getByTestId("header-item").count();
    await page.getByTestId("header-search").fill("cache");
    await page.locator("[data-testid=header-item][data-header='Cache-Control']").waitFor({ timeout: 5000 });
    const after = await page.getByTestId("header-item").count();
    assert(after > 0 && after < before, `hasil filter tidak menyempit: ${before} → ${after}`);
    await ctx.close();
  });

  await test("HTTP Message Explorer: klik bagian pesan menampilkan penjelasannya", async () => {
    const ctx = await newContext();
    const { page } = await open(ctx, "/http-reference/explorer");
    const part = page.locator("[data-testid=explorer-part][data-part='header-0']").first();
    await part.click();
    await page.locator("[data-testid=explorer-explain][data-part='header-0']").waitFor({ timeout: 5000 });
    assert((await part.getAttribute("aria-pressed")) === "true", "bagian yang diklik tidak aktif");
    await ctx.close();
  });

  await test("Glosarium: istilah dapat diklik untuk membuka definisi", async () => {
    const ctx = await newContext();
    const { page } = await open(ctx, "/http-reference/glossary");
    await page.getByTestId("glossary-toggle").first().click();
    await page.getByTestId("glossary-detail").first().waitFor({ timeout: 5000 });
    await ctx.close();
  });

  await test("Kuis: jawaban tersimpan setelah refresh & terhitung di halaman kuis", async () => {
    const ctx = await newContext();
    const quizHref = docHrefs.find((h) => /kuis-01/.test(h));
    assert(quizHref, "dokumen kuis-01 tidak ada di indeks");
    const { page, errors } = await open(ctx, quizHref);
    assert((await page.getByTestId("quiz-card").count()) >= 8, "kurang dari 8 soal dirender");
    assert((await page.getByTestId("quiz-invalid").count()) === 0, "ada soal yang gagal diparse");
    const single = page.locator("[data-testid=quiz-card][data-quiz-id='api-m01-q01']");
    await single.getByTestId("quiz-option").first().check();
    await single.getByTestId("quiz-check").click();
    await single.getByTestId("quiz-result").waitFor({ timeout: 5000 });
    const tf = page.locator("[data-testid=quiz-card][data-quiz-id='api-m01-q02']");
    await tf.getByTestId("quiz-true").click();
    await tf.getByTestId("quiz-result").waitFor({ timeout: 5000 });
    await page.reload({ waitUntil: "networkidle" });
    await page.locator("[data-testid=quiz-card][data-quiz-id='api-m01-q01'] [data-testid=quiz-result]").waitFor({ timeout: 5000 });
    await page.locator("[data-testid=quiz-card][data-quiz-id='api-m01-q02'] [data-testid=quiz-result]").waitFor({ timeout: 5000 });
    assert(errors.length === 0, errors[0] ?? "");
    const hub = await ctx.newPage();
    await hub.goto(BASE + "/api-security/quiz", { waitUntil: "networkidle" });
    const score = (await hub.getByTestId("quiz-hub-score").textContent()) ?? "";
    assert(/^2\/\d+ dijawab/.test(score.trim()), `skor hub tidak sesuai: "${score}"`);
    assert((await hub.getByTestId("quiz-hub-item").count()) >= 13, "daftar kuis di hub kurang dari 13");
    await ctx.close();
  });

  await test("Kategori Web & Android menampilkan materi terkait API/HTTP (metadata lintas jalur)", async () => {
    const ctx = await newContext();
    for (const url of ["/docs/owasp-top10/a01-broken-access-control", docHrefs.find((h) => /owasp-mobile-top10\/m03/.test(h))!]) {
      const { page } = await open(ctx, url);
      const hrefs = await page.locator("[data-testid=related-meta] a").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
      assert(hrefs.some((h) => h.startsWith("/docs/api-security/") || h.startsWith("/docs/http-reference/")), `${url}: tidak ada tautan API/HTTP di related-meta`);
      await page.close();
    }
    await ctx.close();
  });

  // ---------------------------------------------------------- navigasi konten
  await test("Anchor heading: URL #anchor menggulir ke heading", async () => {
    const ctx = await newContext();
    const { page } = await open(ctx, "/docs/owasp-top10/a01-broken-access-control#7-jebakan-umum--verifikasi-identitas-sebelum-klaim-non-admin");
    await page.waitForTimeout(500);
    const top = await page.evaluate(() => document.getElementById("7-jebakan-umum--verifikasi-identitas-sebelum-klaim-non-admin")?.getBoundingClientRect().top ?? -1);
    assert(top >= 0 && top < 200, `heading tidak di atas viewport (top=${top})`);
    await ctx.close();
  });

  await test("Tautan internal antardokumen bekerja (FITUR-API → M03)", async () => {
    const ctx = await newContext();
    const { page } = await open(ctx, "/docs/fitur-api-wajib-diuji-mobile-banking");
    await page.locator(".doc-prose a[href='/docs/owasp-mobile-top10/m03-insecure-authentication-authorization']").first().click();
    await page.waitForURL("**/m03-insecure-authentication-authorization");
    assert((await page.locator("[data-testid=doc-title]").textContent())?.includes("M03"), "judul M03 tidak tampil");
    await ctx.close();
  });

  await test("Table of Contents: scroll spy menandai heading aktif", async () => {
    const ctx = await newContext();
    const { page } = await open(ctx, "/docs/owasp-top10/a03-injection");
    await page.evaluate(() => document.getElementById("bagian-iii--ssti-server-side-template-injection")?.scrollIntoView());
    await page.waitForTimeout(400);
    const active = await page.locator("aside [data-testid=toc] a[aria-current=location]").getAttribute("href");
    assert(active === "#bagian-iii--ssti-server-side-template-injection", `aktif: ${active}`);
    await ctx.close();
  });

  await test("Previous/Next & shortcut ] berpindah artikel", async () => {
    const ctx = await newContext();
    const { page } = await open(ctx, "/docs/owasp-top10/a01-broken-access-control");
    await page.keyboard.press("]");
    await page.waitForFunction(() => location.pathname.endsWith("/a02-cryptographic-failures"));
    await page.waitForFunction(() => document.querySelector("[data-doc-id]")?.getAttribute("data-doc-id") === "owasp-top10/A02-cryptographic-failures.md");
    await page.keyboard.press("[");
    await page.waitForFunction(() => location.pathname.endsWith("/a01-broken-access-control"));
    await ctx.close();
  });

  await test("Mermaid dirender menjadi SVG; code block bisa di-wrap", async () => {
    const ctx = await newContext();
    const { page } = await open(ctx, "/docs/roadmap-senior-mobile-pentest");
    await page.locator(".mermaid-diagram svg").first().waitFor({ timeout: 15000 });
    const p2 = (await open(ctx, "/docs/owasp-mobile-top10/m01-improper-credential-usage")).page;
    const block = p2.locator(".code-block").first();
    await block.locator("button[aria-label='Word wrap']").click();
    assert((await block.getAttribute("data-wrap")) === "true", "word wrap tidak aktif");
    await ctx.close();
  });

  // ------------------------------------------------------------------ search
  await test("Search: Ctrl+K → ketik → Enter membuka artikel & heading yang sesuai", async () => {
    const ctx = await newContext();
    const { page } = await open(ctx, "/");
    await page.keyboard.press("Control+k");
    await page.locator("[data-testid=search-input]").fill("Union-Based SQLi");
    await page.locator("[data-testid=search-result]").first().waitFor();
    const firstText = await page.locator("[data-testid=search-result]").first().textContent();
    assert(/sqli/i.test(firstText ?? ""), `hasil pertama tidak relevan: ${firstText}`);
    assert(await page.locator("[data-testid=search-result] mark.search-hit").count(), "tidak ada highlight");
    await page.keyboard.press("Enter");
    await page.waitForURL("**/a03-injection#*");
    await ctx.close();
  });

  await test("Search page: filter kategori, empty state, recent searches", async () => {
    const ctx = await newContext();
    const { page } = await open(ctx, "/search?q=frida&kategori=android");
    await page.locator("[data-testid=search-group]").first().waitFor();
    const groups = await page.locator("[data-testid=search-group] a").first().textContent();
    assert(groups && !/A0\d/.test(groups), "filter android memuat dokumen web");
    await page.locator("[data-testid=search-page-input]").fill("zzqxqzzqxq");
    await page.getByText("Tidak ada hasil").waitFor();
    await page.locator("[data-testid=search-page-input]").fill("ssrf");
    await page.locator("[data-testid=search-page-input]").press("Enter");
    await page.locator("[data-testid=search-page-input]").fill("");
    await page.getByText("Pencarian terakhir").waitFor();
    await ctx.close();
  });

  // ------------------------------------------------------- learning features
  await test("Bookmark tersimpan setelah refresh & muncul di halaman Bookmark", async () => {
    const ctx = await newContext();
    const { page } = await open(ctx, "/docs/owasp-top10/a10-ssrf");
    await page.locator("[data-testid=bookmark-toggle]").click();
    await page.reload({ waitUntil: "networkidle" });
    assert((await page.locator("[data-testid=bookmark-toggle]").getAttribute("aria-pressed")) === "true", "bookmark hilang setelah refresh");
    await page.goto(BASE + "/bookmarks", { waitUntil: "networkidle" });
    assert((await page.locator("[data-testid=bookmark-item]").count()) === 1, "bookmark tidak tampil");
    await page.locator("[data-testid=bookmark-search]").fill("tidak-cocok-xyz");
    assert((await page.locator("[data-testid=bookmark-item]").count()) === 0, "pencarian bookmark tidak memfilter");
    await page.locator("[data-testid=bookmark-search]").fill("");
    await page.locator("[data-testid=bookmark-remove]").click();
    await page.getByText("Belum ada bookmark").waitFor();
    await ctx.close();
  });

  await test("Progress: tandai selesai tersimpan setelah refresh, terhitung, export/import/reset", async () => {
    const ctx = await newContext();
    const { page } = await open(ctx, "/docs/owasp-mobile-top10/m05-insecure-communication");
    await page.locator("[data-testid=mark-complete]").click();
    await page.reload({ waitUntil: "networkidle" });
    assert((await page.locator("[data-testid=mark-complete]").getAttribute("aria-pressed")) === "true", "status selesai hilang");
    await page.goto(BASE + "/progress", { waitUntil: "networkidle" });
    assert((await page.locator("[data-testid='progress-Selesai']").textContent()) === "1", "jumlah selesai bukan 1");
    const [dl] = await Promise.all([page.waitForEvent("download"), page.locator("[data-testid=export-json]").click()]);
    const file = path.join(OUT, "export.json");
    await dl.saveAs(file);
    const exported = JSON.parse(fs.readFileSync(file, "utf8"));
    assert(exported.app === "secnotes" && exported.progress["owasp-mobile-top10/M05-insecure-communication.md"]?.status === "completed", "isi ekspor salah");
    // import file tidak valid → pesan error
    const bad = path.join(OUT, "bad.json");
    fs.writeFileSync(bad, '{"app":"lain"}');
    await page.locator("[data-testid=import-file]").setInputFiles(bad);
    await page.locator("[data-testid=data-message]").waitFor();
    assert(/Format tidak sesuai/.test((await page.locator("[data-testid=data-message]").textContent()) ?? ""), "validasi import tidak menolak");
    // reset dengan konfirmasi
    await page.locator("[data-testid=reset-progress]").click();
    await page.locator("[data-testid=reset-confirm]").click();
    await page.waitForTimeout(200);
    assert((await page.locator("[data-testid='progress-Selesai']").textContent()) === "0", "reset gagal");
    // import file valid → data kembali
    await page.locator("[data-testid=import-file]").setInputFiles(file);
    await page.locator("[data-testid=import-confirm]").click();
    await page.waitForTimeout(200);
    assert((await page.locator("[data-testid='progress-Selesai']").textContent()) === "1", "import valid gagal");
    await ctx.close();
  });

  await test("Catatan pribadi: buat, tersimpan setelah refresh, tampil di /notes, ekspor Markdown, hapus", async () => {
    const ctx = await newContext();
    const { page } = await open(ctx, "/docs/owasp-top10/a07-auth-failures");
    await page.locator("[data-testid=open-notes]").click();
    await page.locator("#note-anchor").selectOption({ index: 2 });
    await page.locator("[data-testid=note-input]").fill("Catatan uji E2E: cek ulang rate limit reset password.");
    await page.locator("[data-testid=note-save]").click();
    await page.reload({ waitUntil: "networkidle" });
    await page.locator("[data-testid=open-notes]").click();
    assert((await page.locator("[data-testid=note-item]").count()) === 1, "catatan hilang setelah refresh");
    await page.goto(BASE + "/notes", { waitUntil: "networkidle" });
    assert((await page.locator("[data-testid=notes-item]").count()) === 1, "catatan tidak tampil di /notes");
    const [dl] = await Promise.all([page.waitForEvent("download"), page.locator("[data-testid=notes-export]").click()]);
    const mdFile = path.join(OUT, "notes.md");
    await dl.saveAs(mdFile);
    assert(fs.readFileSync(mdFile, "utf8").includes("rate limit reset password"), "ekspor Markdown tidak berisi catatan");
    await page.locator("[data-testid=notes-delete]").click();
    await page.locator("[data-testid=notes-delete-confirm]").click();
    await page.getByText("Belum ada catatan").waitFor();
    await ctx.close();
  });

  await test("Dark/Light mode berganti & tersimpan", async () => {
    const ctx = await newContext();
    const { page } = await open(ctx, "/");
    assert(await page.evaluate(() => document.documentElement.classList.contains("dark")), "default bukan dark");
    await page.locator("[data-testid=theme-toggle]").click();
    await page.locator("[data-testid=theme-light]").click();
    await page.reload({ waitUntil: "networkidle" });
    assert(await page.evaluate(() => document.documentElement.classList.contains("light")), "light tidak tersimpan");
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    assert(bg === "rgb(255, 255, 255)", `background light: ${bg}`);
    await ctx.close();
  });

  await test("Focus mode menyembunyikan header & sidebar; Esc keluar", async () => {
    const ctx = await newContext();
    const { page } = await open(ctx, "/docs/owasp-top10/a04-insecure-design");
    await page.keyboard.press("f");
    await page.waitForTimeout(200);
    assert((await page.locator("[data-site-header]").count()) === 0, "header masih tampil");
    assert((await page.locator("[data-testid=doc-sidebar]").count()) === 0, "sidebar masih tampil");
    await page.keyboard.press("Escape");
    await page.locator("[data-site-header]").waitFor();
    await ctx.close();
  });

  await test("Posisi scroll terakhir dipulihkan (Continue Reading)", async () => {
    const ctx = await newContext();
    const { page } = await open(ctx, "/docs/owasp-top10/a05-security-misconfiguration");
    await page.evaluate(() => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * 0.5));
    await page.waitForTimeout(900);
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.locator("[data-testid=continue-reading]").waitFor();
    await page.locator("[data-testid=continue-reading] a").click();
    await page.waitForURL("**/a05-security-misconfiguration");
    await page.waitForTimeout(800);
    const ratio = await page.evaluate(() => scrollY / (document.documentElement.scrollHeight - innerHeight));
    assert(ratio > 0.4 && ratio < 0.6, `rasio scroll ${ratio.toFixed(2)}`);
    await ctx.close();
  });

  await test("LocalStorage rusak tidak membuat halaman error (dipulihkan)", async () => {
    const ctx = await newContext();
    await ctx.addInitScript(() => {
      if (!sessionStorage.getItem("seeded")) {
        localStorage.setItem("secnotes:v1:progress", "{rusak");
        localStorage.setItem("secnotes:v1:bookmarks", JSON.stringify([{ bogus: 1 }]));
        sessionStorage.setItem("seeded", "1");
      }
    });
    const { page, errors } = await open(ctx, "/progress");
    const real = errors.filter((e) => !/rusak — dipulihkan/.test(e));
    assert(real.length === 0, real[0] ?? "");
    assert((await page.locator("[data-testid='progress-Selesai']").textContent()) === "0", "progress tidak dipulihkan");
    await ctx.close();
  });

  // --------------------------------------------------------------- responsive
  await test("Tanpa horizontal overflow di 1920/1366/768/390/360 (halaman utama, reader, search, alat API/HTTP)", async () => {
    const apiDocs = [/kuis-13/, /cross-platform-security-concepts/, /peta-keterkaitan-web-android-api/, /galeri-contoh-pesan-http/].map((re) => docHrefs.find((h) => re.test(h))).filter((h): h is string => !!h);
    for (const [w, h] of [[1920, 1080], [1366, 768], [768, 1024], [390, 844], [360, 740]] as const) {
      const ctx = await newContext({ width: w, height: h });
      for (const url of ["/", "/web-security", "/docs/owasp-top10/a01-broken-access-control", "/docs/owasp-top10/a03-injection", "/docs/celah-kritis-dan-sinyal-arsitektur", "/search?q=jwt", "/progress", "/notes", "/bookmarks", "/api-security", "/http-reference", ...TOOL_PAGES, ...apiDocs]) {
        const { page } = await open(ctx, url);
        const ox = await overflowX(page);
        assert(ox <= 0, `${w}px ${url}: overflow ${ox}px`);
        if (w === 390 && url === "/") await page.screenshot({ path: path.join(OUT, "mobile-390-home.png"), fullPage: false });
        if (w === 390 && url === "/http-reference/explorer") await page.screenshot({ path: path.join(OUT, "mobile-390-explorer.png"), fullPage: false });
        await page.close();
      }
      await ctx.close();
    }
  });

  await test("Mobile: drawer navigasi & TOC dapat dibuka dan dipakai (390px)", async () => {
    const ctx = await newContext({ width: 390, height: 844 });
    const { page } = await open(ctx, "/docs/owasp-mobile-top10/m01-improper-credential-usage");
    await page.locator("[data-testid=doc-nav-open]").click();
    await page.getByRole("dialog").getByRole("link", { name: /M02/ }).click();
    await page.waitForURL("**/m02-inadequate-supply-chain-security");
    await page.locator("[data-testid=open-toc]").click();
    const dlg = page.getByRole("dialog");
    await dlg.locator("a[href^='#']").nth(2).click();
    await page.waitForTimeout(300);
    assert((await page.getByRole("dialog").count()) === 0, "sheet TOC tidak tertutup setelah dipilih");
    await page.screenshot({ path: path.join(OUT, "mobile-390-reader.png") });
    await ctx.close();
  });

  await test("Tabel panjang: scroll di dalam wadah (360px) & tampilan fullscreen", async () => {
    const ctx = await newContext({ width: 360, height: 740 });
    const { page } = await open(ctx, "/docs/celah-kritis-dan-sinyal-arsitektur");
    const scroll = await page.evaluate(() => {
      const els = [...document.querySelectorAll<HTMLElement>(".doc-table-scroll")];
      return { count: els.length, scrollable: els.filter((e) => e.scrollWidth > e.clientWidth).length };
    });
    assert(scroll.count > 0 && scroll.scrollable > 0, `tabel: ${JSON.stringify(scroll)}`);
    assert((await overflowX(page)) <= 0, "halaman overflow");
    await page.locator("button[aria-label='Perbesar tabel']").first().click();
    await page.getByText("Tampilan tabel penuh").waitFor();
    await ctx.close();
  });

  await test("Print stylesheet menyembunyikan navigasi", async () => {
    const ctx = await newContext();
    const { page } = await open(ctx, "/docs/owasp-top10/a06-vulnerable-components");
    await page.emulateMedia({ media: "print" });
    const hidden = await page.evaluate(() => getComputedStyle(document.querySelector("[data-site-header]")!).display === "none");
    assert(hidden, "header tetap tampil saat print");
    await page.pdf?.({ path: path.join(OUT, "print-a06.pdf") }).catch(() => {});
    await ctx.close();
  });

  await browser.close();
  server?.kill();

  const passed = results.filter((r) => r.ok).length;
  console.log(`\n${passed}/${results.length} skenario lulus`);
  fs.writeFileSync(path.join(OUT, "e2e-results.json"), JSON.stringify({ base: BASE, date: new Date().toISOString(), results }, null, 2));
  process.exit(passed === results.length ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  server?.kill();
  process.exit(1);
});
