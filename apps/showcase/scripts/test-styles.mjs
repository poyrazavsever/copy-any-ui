// Motion styles lab: plays each scene on /lab/styles/<slug> in Chromium, Firefox and WebKit and
// measures how its parts move.
//   node scripts/test-styles.mjs                 all patterns, all browsers
//   node scripts/test-styles.mjs compare mixed   only these patterns
//   --browsers chromium,webkit                   only these browsers
// Needs a built app (next build). Writes lab/styles-results.json.
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(app, "lab");
mkdirSync(out, { recursive: true });
const port = 3224;
const base = `http://localhost:${port}/lab/styles`;

const args = process.argv.slice(2);
const browserArg = args.indexOf("--browsers");
const browserNames =
  browserArg >= 0 ? args[browserArg + 1].split(",") : ["chromium", "firefox", "webkit"];
const only = args.filter((a, i) => !a.startsWith("--") && (browserArg < 0 || i !== browserArg + 1));
const all = [
  ...readFileSync(join(app, "app/lab/styles/patterns.tsx"), "utf8").matchAll(/slug: "([^"]+)"/g),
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

/**
 * Plays every scene on the page at once and follows each, frame by frame:
 * the dot's overshoot past its end, when each row is fully in, and when everything is still.
 */
const PLAY = () =>
  new Promise((done) => {
    const scenes = [...document.querySelectorAll("[data-scene]")];
    const track = (s) => {
      const strip = s.querySelector("[data-dot]");
      const dot = strip.firstElementChild;
      const rail = strip.parentElement.getBoundingClientRect();
      return {
        s,
        dot,
        rail,
        xs: [],
        rows: [...s.querySelectorAll("[data-row]")],
        rowIn: [],
        toastIn: null,
        still: null,
      };
    };
    const t = scenes.map(track);
    for (const s of scenes) {
      s.setAttribute("data-reset", "");
      s.removeAttribute("data-on");
    }
    void document.body.offsetWidth;
    for (const s of scenes) s.removeAttribute("data-reset");
    requestAnimationFrame(() => {
      const t0 = performance.now();
      for (const s of scenes) s.setAttribute("data-on", "");
      const tick = () => {
        const now = performance.now() - t0;
        for (const x of t) {
          const r = x.dot.getBoundingClientRect();
          x.xs.push(r.left - x.rail.left);
          x.rows.forEach((row, i) => {
            if (x.rowIn[i] === undefined && Number(getComputedStyle(row).opacity) > 0.99)
              x.rowIn[i] = Math.round(now);
          });
          if (
            x.toastIn === null &&
            Number(getComputedStyle(x.s.querySelector("[data-toast]")).opacity) > 0.99
          )
            x.toastIn = Math.round(now);
          const moving = x.s
            .getAnimations({ subtree: true })
            .filter((a) => a.playState === "running").length;
          if (x.still === null && now > 50 && moving === 0) x.still = Math.round(now);
        }
        if (now < 2500 && t.some((x) => x.still === null)) requestAnimationFrame(tick);
        else
          done(
            t.map((x) => {
              const end = x.xs[x.xs.length - 1];
              const travel = end - x.xs[0];
              const max = Math.max(...x.xs);
              return {
                scene: x.s.dataset.scene,
                travelPx: Math.round(travel),
                overshootPct: travel > 0 ? Number((((max - end) / travel) * 100).toFixed(1)) : 0,
                rowsInMs: x.rowIn,
                toastInMs: x.toastIn,
                stillMs: x.still,
              };
            }),
          );
      };
      tick();
    });
  });

const results = [];
const engines = { chromium, firefox, webkit };
for (const name of browserNames) {
  const browser = await engines[name].launch();
  for (const slug of slugs) {
    const r = { browser: name, slug };
    for (const reduced of [false, true]) {
      const context = await browser.newContext({
        viewport: { width: 1280, height: 900 },
        ...(reduced ? { reducedMotion: "reduce" } : {}),
      });
      const page = await context.newPage();
      await page.goto(`${base}/${slug}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(2600);
      if ((await page.locator("[data-scene]").count()) > 0)
        r[reduced ? "reduced" : "scenes"] = await page.evaluate(PLAY);
      else if (!reduced)
        r.curvesPeak = await page.evaluate(() =>
          Object.fromEntries(
            [...document.querySelectorAll("[data-curve]")].map((p) => {
              const ys = p.getAttribute("d").match(/[\d.]+(?= |$)/g);
              return [p.dataset.curve, ys.length];
            }),
          ),
        );
      await context.close();
    }
    if (name !== "firefox") {
      const context = await browser.newContext({
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage();
      await page.goto(`${base}/${slug}`, { waitUntil: "networkidle" });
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
writeFileSync(join(out, "styles-results.json"), JSON.stringify(results, null, 2));
console.log(`\n${results.length} runs. Results: lab/styles-results.json`);
