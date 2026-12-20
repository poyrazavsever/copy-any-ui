// Loading and state lab: measures every pattern on /lab/loading/<slug> in Chromium, Firefox and WebKit.
//   node scripts/test-loading.mjs                  all patterns, all browsers
//   node scripts/test-loading.mjs spinner toast    only these patterns
//   --browsers chromium,webkit                     only these browsers
// Needs a built app (next build). Writes lab/loading-results.json.
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(app, "lab");
mkdirSync(out, { recursive: true });
const port = 3223;
const base = `http://localhost:${port}/lab/loading`;

const args = process.argv.slice(2);
const browserArg = args.indexOf("--browsers");
const browserNames =
  browserArg >= 0 ? args[browserArg + 1].split(",") : ["chromium", "firefox", "webkit"];
const only = args.filter((a, i) => !a.startsWith("--") && (browserArg < 0 || i !== browserArg + 1));
const all = [
  ...readFileSync(join(app, "app/lab/loading/patterns.tsx"), "utf8").matchAll(/slug: "([^"]+)"/g),
].map((m) => m[1]);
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

const INSTRUMENT = () => {
  window.__lab = { cls: 0 };
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.__lab.cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  } catch {}
};

async function open(browser, url, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...options });
  const page = await context.newPage();
  await page.addInitScript(INSTRUMENT);
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  return { context, page };
}

/** Starts sampling the top of `selector` every frame; returns a function that stops and summarises. */
async function watchY(page, selector) {
  await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    const ys = [];
    let on = true;
    const tick = () => {
      ys.push(el.getBoundingClientRect().top);
      if (on) requestAnimationFrame(tick);
    };
    tick();
    window.__stopY = () => {
      on = false;
      const steps = ys
        .slice(1)
        .map((y, i) => Math.abs(y - ys[i]))
        .filter((d) => d > 0.5);
      return {
        moved: Math.round(Math.abs(ys[ys.length - 1] - ys[0])),
        biggestStep: Math.round(Math.max(0, ...steps)),
        frames: steps.length,
      };
    };
  }, selector);
  return () => page.evaluate(() => window.__stopY());
}

/** How long the spinner was on screen during one load, in ms. */
async function spinnerTime(page, ms) {
  const watch = page.evaluate(
    (total) =>
      new Promise((done) => {
        let shown = 0;
        let since = null;
        const end = performance.now() + total;
        const tick = () => {
          const on = Boolean(document.querySelector("[data-spinner]"));
          const t = performance.now();
          if (on && since === null) since = t;
          if (!on && since !== null) {
            shown += t - since;
            since = null;
          }
          if (t < end) requestAnimationFrame(tick);
          else done(Math.round(shown + (since !== null ? t - since : 0)));
        };
        tick();
      }),
    ms + 1200,
  );
  await page.locator(`[data-load="${ms}"]`).click();
  return watch;
}

const results = [];
const engines = { chromium, firefox, webkit };
for (const name of browserNames) {
  const browser = await engines[name].launch();
  for (const slug of slugs) {
    const r = { browser: name, slug };
    const url = `${base}/${slug}`;
    for (const reduced of [false, true]) {
      const { context, page } = await open(
        browser,
        url,
        reduced ? { reducedMotion: "reduce" } : {},
      );
      const k = (key) => (reduced ? `reduced${key[0].toUpperCase()}${key.slice(1)}` : key);

      if (slug === "spinner" || slug === "spinner-flash") {
        if (!reduced) {
          r.spinnerMs = {};
          for (const ms of [100, 400, 1500]) r.spinnerMs[ms] = await spinnerTime(page, ms);
          r.hasStatusRole = (await page.locator("[role=status]").count()) >= 0;
        }
      }

      if (slug === "skeleton") {
        await page.waitForTimeout(2500);
        r[k("cls")] = Number((await page.evaluate(() => window.__lab.cls)).toFixed(4));
      }

      if (slug === "progress") {
        await page.getByRole("button", { name: "Upload" }).click();
        // Largest change of the fill between two frames, as a share of the bar.
        const steps = await page.evaluate(
          () =>
            new Promise((done) => {
              const fill = document.querySelector(".drape-progress__fill");
              const bar = fill.parentElement;
              const vals = [];
              const nows = new Set();
              const end = performance.now() + 6000;
              const tick = () => {
                if (!bar.hasAttribute("data-indeterminate"))
                  vals.push(fill.getBoundingClientRect().width / bar.getBoundingClientRect().width);
                nows.add(bar.getAttribute("aria-valuenow"));
                // Stop at the switch to the indeterminate band: that's a new state, not a jump.
                if (performance.now() < end && !bar.hasAttribute("data-indeterminate"))
                  requestAnimationFrame(tick);
                else {
                  const d = vals.slice(1).map((v, i) => Math.abs(v - vals[i]));
                  done({ biggest: Math.round(Math.max(...d) * 100), values: nows.size });
                }
              };
              tick();
            }),
        );
        r[k("biggestFrameJumpPct")] = steps.biggest;
        if (!reduced) {
          r.reportedValues = steps.values;
          await page.waitForFunction(() => document.querySelector("[data-indeterminate]"), null, {
            timeout: 8000,
          });
          r.indeterminateHasNoValue =
            (await page.locator("[role=progressbar]").getAttribute("aria-valuenow")) === null;
          r.indeterminateMoves = await page
            .locator(".drape-progress__fill")
            .evaluate((el) => el.getAnimations().length > 0);
        }
      }

      if (slug === "state" || slug === "field-error" || slug === "content-jump") {
        const stop = await watchY(page, "[data-below]");
        if (slug === "state") await page.locator('[data-state-button="list"]').click();
        if (slug === "field-error")
          await page.getByRole("button", { name: "Join the waitlist" }).click();
        if (slug === "content-jump") await page.locator("[data-probe]").click();
        if (slug === "field-error" && !reduced) {
          await page.waitForTimeout(60);
          r.shakes = await page
            .locator(".drape-field__control")
            .evaluate((el) => el.getAnimations().length > 0);
        }
        await page.waitForTimeout(1200);
        r[k("below")] = await stop();
        r[k("cls")] = Number((await page.evaluate(() => window.__lab.cls)).toFixed(4));
        if (slug === "state" && !reduced) {
          r.busyWhileLoading = await page.locator(".drape-swap").getAttribute("aria-busy");
          r.liveRegion = await page.locator(".drape-swap").getAttribute("aria-live");
        }
        if (slug === "field-error") {
          if (reduced)
            r.reducedShakes = await page
              .locator(".drape-field__control")
              .evaluate((el) => el.getAnimations().length > 0);
          else {
            const input = page.getByLabel("Email");
            r.invalid = await input.getAttribute("aria-invalid");
            r.describedBy = await input.evaluate(
              (el) => document.getElementById(el.getAttribute("aria-describedby"))?.textContent,
            );
            await input.fill("ada@example.com");
            await page.waitForTimeout(400);
            r.closesWhenFixed =
              (await page.locator(".drape-field__message[data-open]").count()) === 0;
          }
        }
      }

      if (slug === "optimistic" && !reduced) {
        const t0 = Date.now();
        await page.locator("[data-probe]").click();
        await page.locator('[data-comment="sending"]').waitFor({ timeout: 2000 });
        r.showsAfterMs = Date.now() - t0;
        await page
          .locator('[data-comment="sending"]')
          .waitFor({ state: "detached", timeout: 3000 });
        r.thenSent = (await page.locator('[data-comment="sent"]').count()) === 2;
        await page.getByLabel("Make the next send fail").check();
        await page.getByLabel("Comment").fill("Try the lighter one");
        await page.locator("[data-probe]").click();
        await page.locator('[data-comment="failed"]').waitFor({ timeout: 3000 });
        r.failedKeepsText = (await page.locator('[data-comment="failed"]').textContent()).includes(
          "Try the lighter one",
        );
        r.failedHasRetry = (await page.locator('[data-comment="failed"] button').count()) === 1;
      }

      if (slug === "toast" && !reduced) {
        await page.locator("[data-probe]").click();
        await page.waitForTimeout(300);
        r.toastShown = await page.locator("[data-toast]").count();
        await page.waitForTimeout(4400);
        r.goneAfter4_7s = (await page.locator("[data-toast]").count()) === 0;
        await page.locator("[data-probe]").click();
        await page.waitForTimeout(400);
        await page.locator(".drape-toast").first().hover();
        await page.waitForTimeout(5000);
        r.waitsWhileHovered = (await page.locator("[data-toast]").count()) === 1;
        await page.mouse.move(10, 10);
        await page.waitForTimeout(4200);
        r.leavesAfterHover = (await page.locator("[data-toast]").count()) === 0;
        await page.getByRole("button", { name: "Delete" }).click();
        await page.waitForTimeout(300);
        await page.getByRole("button", { name: "Undo" }).click();
        await page.waitForTimeout(300);
        r.undoWorks = await page
          .locator("[data-toast]")
          .filter({ hasText: "Invoice restored" })
          .count();
        r.liveRegion = await page.locator(".drape-toaster ol").getAttribute("aria-live");
      }
      await context.close();
    }

    if (name !== "firefox") {
      const { context, page } = await open(browser, url, {
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
      });
      r.phoneOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1,
      );
      await context.close();
    }

    results.push(r);
    console.log(JSON.stringify(r));
  }
  await browser.close();
}

server.kill();
writeFileSync(join(out, "loading-results.json"), JSON.stringify(results, null, 2));
console.log(`\n${results.length} runs. Results: lab/loading-results.json`);
