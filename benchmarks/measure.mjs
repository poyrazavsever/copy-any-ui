// Measures one build of a scenario the same way for every arm. The site must already be running.
// Usage: node benchmarks/measure.mjs <base-url> <out-dir> <path-to-axe.min.js> <page> [<page>...]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const require = createRequire(new URL("../apps/showcase/package.json", import.meta.url));
const { chromium } = require("playwright");

const [base, out, axePath, ...pages] = process.argv.slice(2);
const axe = readFileSync(axePath, "utf8");
const SIZES = { desktop: { width: 1440, height: 900 }, phone: { width: 375, height: 812 } };
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: process.env.BENCH_BROWSER ?? "msedge" });
const rows = [];
const views = ["light", "dark"].flatMap((mode) =>
  Object.entries(SIZES).map(([size, viewport]) => ({ mode, size, viewport })),
);
// The four views run side by side; nothing measured here depends on timing.
await Promise.all(
  views.map(async ({ mode, size, viewport }) => {
    const context = await browser.newContext({ viewport, colorScheme: mode });
    // Both common storage keys, so the site's own switch agrees with the mode under test.
    await context.addInitScript((m) => localStorage.setItem("theme", m), mode);
    for (const path of pages) {
      const page = await context.newPage();
      const errors = [];
      let bytes = 0;
      page.on("pageerror", (e) => errors.push(e.message.slice(0, 200)));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
      // Transferred script bytes on a cold cache, whatever the previous page loaded.
      const cdp = await context.newCDPSession(page);
      await cdp.send("Network.enable");
      await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
      const scripts = new Set();
      cdp.on("Network.responseReceived", (e) => e.type === "Script" && scripts.add(e.requestId));
      cdp.on("Network.loadingFinished", (e) => {
        if (scripts.has(e.requestId)) bytes += e.encodedDataLength;
      });
      await page.goto(base + path, { waitUntil: "networkidle" });
      // Scroll through once so content revealed on scroll is present, then settle.
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < height; y += 500) {
        await page.evaluate((v) => window.scrollTo(0, v), y);
        await page.waitForTimeout(150);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(1500);
      const facts = await page.evaluate(() => {
        const visible = (e) =>
          e.getClientRects().length && getComputedStyle(e).visibility !== "hidden";
        const small = [
          ...document.querySelectorAll("button, a[data-slot], [role=radio], input, select"),
        ]
          .filter(visible)
          .filter((e) => {
            // A control inside or tied to a label is as easy to hit as that label.
            const label =
              e.closest("label") ??
              (e.id && document.querySelector(`label[for="${CSS.escape(e.id)}"]`));
            const r = (label || e).getBoundingClientRect();
            return r.width > 4 && r.height < 40;
          });
        return {
          dark: document.documentElement.classList.contains("dark"),
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          smallTargets: small.length,
        };
      });
      await page.evaluate(axe);
      const violations = await page.evaluate(async () =>
        (await window.axe.run()).violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          nodes: v.nodes.length,
          example: v.nodes[0].html.slice(0, 160),
          why: v.nodes[0].any[0]?.message?.slice(0, 160),
        })),
      );
      const name = `${path === "/" ? "home" : path.slice(1).replaceAll("/", "-")}-${size}-${mode}`;
      await page.screenshot({ path: join(out, `${name}.png`), fullPage: true });
      rows.push({ name, ...facts, scriptKB: Math.round(bytes / 1024), errors, violations });
      await page.close();
    }
    await context.close();
  }),
);
rows.sort((x, y) => x.name.localeCompare(y.name));
await browser.close();
writeFileSync(join(out, "results.json"), `${JSON.stringify(rows, null, 2)}\n`);
for (const r of rows)
  console.log(
    r.name.padEnd(26),
    `dark=${r.dark} overflow=${r.overflow} small=${r.smallTargets} js=${r.scriptKB}KB errors=${r.errors.length}`,
    r.violations.map((v) => `${v.id}:${v.nodes}`).join(" ") || "axe clean",
  );
