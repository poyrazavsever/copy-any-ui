// Page transition lab: measures every pattern on /lab/transition/<slug> in Chromium, Firefox and WebKit.
//   node scripts/test-transition.mjs                 all patterns, all browsers
//   node scripts/test-transition.mjs slide shared    only these patterns
//   --browsers chromium,webkit                       only these browsers
// Needs a built app (next build). Writes lab/transition-results.json.
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(app, "lab");
mkdirSync(out, { recursive: true });
const port = 3220;
const base = `http://localhost:${port}/lab/transition`;

const args = process.argv.slice(2);
const browserArg = args.indexOf("--browsers");
const browserNames =
  browserArg >= 0 ? args[browserArg + 1].split(",") : ["chromium", "firefox", "webkit"];
const only = args.filter((a, i) => !a.startsWith("--") && (browserArg < 0 || i !== browserArg + 1));
const source = readFileSync(join(app, "app/lab/transition/patterns.tsx"), "utf8");
const all = [...source.matchAll(/slug: "([^"]+)"/g)].map((m) => m[1]);
const slugs = all.filter((s) => only.length === 0 || only.includes(s));

const server = spawn(
  process.execPath,
  [join(app, "node_modules/next/dist/bin/next"), "start", "-p", String(port)],
  { cwd: app, stdio: "ignore" },
);
for (let i = 0; i < 60; i++) {
  try {
    if ((await fetch(base)).ok) break;
  } catch {}
  await new Promise((r) => setTimeout(r, 500));
}

/** Records when a view transition starts and ends (the data-vt attribute on <html>), and layout shift. */
const INSTRUMENT = () => {
  window.__lab = { cls: 0, vt: [], pseudo: new Set() };
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.__lab.cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  } catch {}
  addEventListener("DOMContentLoaded", () => {
    new MutationObserver(() => {
      const v = document.documentElement.dataset.vt;
      window.__lab.vt.push({ t: performance.now(), v: v ?? null });
      if (v) {
        // Which snapshot groups animate: proof that the shared element morphs. The
        // pseudo-elements appear a frame or two after the transition starts, so look for a while.
        const end = performance.now() + 400;
        const look = () => {
          for (const a of document.getAnimations()) {
            const p = a.effect?.pseudoElement;
            if (p?.startsWith("::view-transition-group")) window.__lab.pseudo.add(p);
          }
          if (performance.now() < end) requestAnimationFrame(look);
        };
        look();
      }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-vt"] });
  });
};

async function open(browser, url, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...options });
  const page = await context.newPage();
  await page.addInitScript(INSTRUMENT);
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  return { context, page };
}

const pageId = (page) => page.locator("[data-page]").getAttribute("data-page");
const settle = (page) =>
  page.waitForFunction(() => !document.documentElement.dataset.vt, null, { timeout: 5000 });

/** Last transition's length and kind, from the attribute records. */
const lastTransition = (page) =>
  page.evaluate(() => {
    const vt = window.__lab.vt;
    const start = [...vt].reverse().find((r) => r.v);
    const end = start && vt.find((r) => r.t > start.t && !r.v);
    return start && end ? { ms: Math.round(end.t - start.t), kind: start.v } : null;
  });

const focused = (page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    return el === document.body || !el
      ? "body"
      : `${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 24)}"`;
  });

const results = [];
const engines = { chromium, firefox, webkit };
for (const name of browserNames) {
  const browser = await engines[name].launch();
  for (const slug of slugs) {
    const r = { browser: name, slug };
    const url = `${base}/${slug}`;
    const mode = source.match(new RegExp(`slug: "${slug}"[\\s\\S]*?mode: "([^"]+)"`))?.[1];
    const isSite = slug !== "tabs";

    if (isSite) {
      // 1. Mouse: open a project, then go back.
      {
        const { context, page } = await open(browser, url);
        r.supported = await page.evaluate(() => "startViewTransition" in document);
        await page.locator("[data-work]").first().click();
        if (mode === "progress") await page.waitForTimeout(200);
        if (mode === "progress")
          r.barShownOnSlowLoad = (await page.locator("[data-shown]").count()) > 0;
        await page.waitForFunction(
          () => document.querySelector("[data-page]")?.dataset.page !== "work",
          null,
          { timeout: 5000 },
        );
        await settle(page);
        r.opened = await pageId(page);
        r.openMs = (await lastTransition(page))?.ms ?? 0;
        r.focusAfter = await focused(page);
        r.morphs = await page.evaluate(() =>
          [...window.__lab.pseudo].filter((p) => !p.includes("root")).join(" "),
        );
        await page.locator("[data-back]").click();
        await page.waitForFunction(
          () => document.querySelector("[data-page]")?.dataset.page === "work",
          null,
          { timeout: 5000 },
        );
        await settle(page);
        r.backMs = (await lastTransition(page))?.ms ?? 0;

        if (mode === "slide") {
          await page.getByRole("button", { name: "studio" }).click();
          await settle(page);
          const fwd = (await lastTransition(page))?.kind;
          await page.getByRole("button", { name: "work" }).click();
          await settle(page);
          r.direction = `${fwd}/${(await lastTransition(page))?.kind}`;
        }
        if (mode === "progress") {
          await page.waitForTimeout(800);
          // A fast page: the bar must never appear.
          const seen = page.evaluate(
            () =>
              new Promise((done) => {
                let shown = false;
                const end = performance.now() + 600;
                const tick = () => {
                  if (document.querySelector("[data-shown]")) shown = true;
                  if (performance.now() < end) requestAnimationFrame(tick);
                  else done(shown);
                };
                tick();
              }),
          );
          await page.getByRole("button", { name: "contact" }).click();
          r.barShownOnFastLoad = await seen;
          await page.waitForTimeout(800);
          r.barGoneAfter = (await page.locator("[data-shown]").count()) === 0;
        }
        r.cls = Number((await page.evaluate(() => window.__lab.cls)).toFixed(4));
        await context.close();
      }

      // 2. A second click while the first transition runs: does it count?
      if (mode !== "progress") {
        const { context, page } = await open(browser, url);
        const studio = await page.getByRole("button", { name: "studio" }).boundingBox();
        await page.locator("[data-work]").first().click();
        await page.waitForTimeout(120);
        await page.mouse.click(studio.x + studio.width / 2, studio.y + studio.height / 2);
        await page.waitForTimeout(1800);
        r.secondClickCounted = (await pageId(page)) === "studio";
        await context.close();
      }

      // 3. Keyboard: Tab to the first project, Enter, then where does the next Tab go?
      {
        const { context, page } = await open(browser, url);
        await page.locator("[data-work]").first().focus();
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () => document.querySelector("[data-page]")?.dataset.page !== "work",
          null,
          { timeout: 5000 },
        );
        await settle(page).catch(() => {});
        await page.waitForTimeout(mode === "progress" ? 1600 : 200);
        r.keyFocus = await focused(page);
        await page.keyboard.press("Tab");
        r.nextTab = await focused(page);
        await context.close();
      }

      // 4. Reduced motion: how long it takes.
      {
        const { context, page } = await open(browser, url, { reducedMotion: "reduce" });
        await page.locator("[data-work]").first().click();
        await page.waitForFunction(
          () => document.querySelector("[data-page]")?.dataset.page !== "work",
          null,
          { timeout: 5000 },
        );
        await settle(page);
        const t = await lastTransition(page);
        r.reducedMs = t?.ms ?? 0;
        r.reducedKind = t?.kind ?? "none";
        await context.close();
      }
    } else {
      // Tabs: direction, arrow keys, and reduced motion.
      const { context, page } = await open(browser, url);
      const tabs = page.getByRole("tab");
      await tabs.nth(2).click();
      r.dirRight = await page
        .getByRole("tabpanel")
        .evaluate((el) => el.style.getPropertyValue("--dir"));
      await tabs.nth(0).click();
      r.dirLeft = await page
        .getByRole("tabpanel")
        .evaluate((el) => el.style.getPropertyValue("--dir"));
      r.panelMs = await page
        .getByRole("tabpanel")
        .evaluate((el) =>
          Math.round(
            el
              .getAnimations()
              .reduce((m, a) => Math.max(m, a.effect.getComputedTiming().endTime), 0),
          ),
        );
      await tabs.nth(0).focus();
      await page.keyboard.press("ArrowRight");
      r.arrowSelects = await page.evaluate(
        () =>
          document.activeElement?.getAttribute("aria-selected") === "true" &&
          document.activeElement.textContent,
      );
      r.panelLabelled = Boolean(await page.getByRole("tabpanel").getAttribute("aria-labelledby"));
      r.cls = Number((await page.evaluate(() => window.__lab.cls)).toFixed(4));
      await context.close();
      const rm = await open(browser, url, { reducedMotion: "reduce" });
      await rm.page.getByRole("tab").nth(1).click();
      r.reducedMoves = await rm.page
        .getByRole("tabpanel")
        .evaluate((el) =>
          el
            .getAnimations()
            .some((a) =>
              a.effect.getKeyframes().some((k) => k.transform && k.transform !== "none"),
            ),
        );
      await rm.context.close();
    }

    // 5. Phone.
    if (name !== "firefox") {
      const { context, page } = await open(browser, url, {
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
      });
      r.phoneOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1,
      );
      if (isSite) {
        await page.locator("[data-work]").first().tap();
        await page.waitForTimeout(mode === "progress" ? 1800 : 900);
        r.phoneOpened = (await pageId(page)) !== "work";
      }
      await context.close();
    }

    results.push(r);
    console.log(JSON.stringify(r));
  }
  await browser.close();
}

server.kill();
writeFileSync(join(out, "transition-results.json"), JSON.stringify(results, null, 2));
console.log(`\n${results.length} runs. Results: lab/transition-results.json`);
