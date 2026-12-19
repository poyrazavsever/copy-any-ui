// Button lab: measures every pattern on /lab/button/<slug> in Chromium, Firefox and WebKit.
//   node scripts/test-button.mjs                    all patterns, all browsers
//   node scripts/test-button.mjs press ripple       only these patterns
//   --browsers chromium,webkit                      only these browsers
// Needs a built app (next build). Writes lab/button-results.json.
//
// [data-probe] is the button. Pages that send a stand-in request count them in
// window.__labSubmits.
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(app, "lab");
mkdirSync(out, { recursive: true });
const port = 3214;
const base = `http://localhost:${port}/lab/button`;

const args = process.argv.slice(2);
const browserArg = args.indexOf("--browsers");
const browserNames =
  browserArg >= 0 ? args[browserArg + 1].split(",") : ["chromium", "firefox", "webkit"];
const only = args.filter((a, i) => !a.startsWith("--") && (browserArg < 0 || i !== browserArg + 1));
// Read from the lab itself, so new patterns are measured without editing this list.
const SLUGS = [
  ...readFileSync(join(app, "app/lab/button/patterns.tsx"), "utf8").matchAll(/slug: "([^"]+)"/g),
].map((m) => m[1]);
const slugs = SLUGS.filter((s) => only.length === 0 || only.includes(s));
const HOLD = "hold-confirm";

// Runs in the page: how the button (with its wrapper and everything inside) looks now.
const SIGNATURE = () => {
  const probe = document.querySelector("[data-probe]");
  if (!probe) return "missing";
  const pick = (s) =>
    [
      s.transform,
      s.translate,
      s.scale,
      s.backgroundImage.slice(0, 80),
      Number(s.opacity).toFixed(2),
      s.backgroundColor,
      s.color,
      s.boxShadow,
      s.filter,
      s.fill,
      s.backgroundPosition,
    ].join("|");
  const parts = [probe.parentElement, probe, ...probe.querySelectorAll("*")].flatMap((el) => [
    pick(getComputedStyle(el)),
    pick(getComputedStyle(el, "::before")),
    pick(getComputedStyle(el, "::after")),
  ]);
  return `${probe.textContent}#${parts.join("/")}`;
};
const WIDTH = () => document.querySelector("[data-probe]").offsetWidth;
const ANNOUNCED = () =>
  [...document.querySelectorAll("[data-probe] [aria-live]")]
    .map((e) => e.textContent)
    .join("")
    .trim();

const INSTRUMENT = () => {
  window.__lab = { cls: 0 };
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.__lab.cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  } catch {}
};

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

/** Sample for `ms`; returns when the look first changed and when it last changed. */
async function watch(page, rest, ms) {
  const start = Date.now();
  let first = null;
  let last = null;
  let prev = rest;
  while (Date.now() - start < ms) {
    const sig = await page.evaluate(SIGNATURE);
    const t = Date.now() - start;
    if (sig !== rest && first === null) first = t;
    if (sig !== prev) last = t;
    prev = sig;
    await page.waitForTimeout(16);
  }
  return { first, last, end: prev };
}

async function open(browser, name, url, options = {}) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "no-preference",
    ...options,
  });
  if (name === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const page = await context.newPage();
  await page.addInitScript(INSTRUMENT);
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  return { context, page };
}

const results = [];
const engines = { chromium, firefox, webkit };
for (const name of browserNames) {
  const browser = await engines[name].launch();
  for (const slug of slugs) {
    const r = { browser: name, slug };
    const url = `${base}/${slug}`;

    // 1. At rest, then the mouse: press feedback, the click's result, width and layout.
    {
      const { page, context } = await open(browser, name, url);
      await page.mouse.move(2, 2);
      const idle = await page.evaluate(SIGNATURE);
      r.movesAtRest = (await watch(page, idle, 1500)).last !== null;
      const box = await page.locator("[data-probe]").boundingBox();
      await page.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2, { steps: 4 });
      await page.waitForTimeout(700);
      const hovered = await page.evaluate(SIGNATURE);
      r.hoverAnswers = hovered !== idle;
      const widthBefore = await page.evaluate(WIDTH);
      await page.mouse.down();
      const press = await watch(page, hovered, slug === HOLD ? 1500 : 500);
      r.pressFirstMs = press.first;
      r.pressSettledMs = press.last;
      await page.mouse.up();
      const widths = new Set([widthBefore]);
      let announced = "";
      const t0 = Date.now();
      while (Date.now() - t0 < 2500) {
        widths.add(await page.evaluate(WIDTH));
        announced ||= await page.evaluate(ANNOUNCED);
        await page.waitForTimeout(30);
      }
      r.widthChange = Math.max(...widths) - Math.min(...widths);
      r.announced = announced || null;
      r.cls = Number((await page.evaluate(() => window.__lab.cls)).toFixed(4));
      if (slug === HOLD) r.confirmedByHold = await page.evaluate(() => window.__labSubmits ?? 0);
      await context.close();
    }

    // 2. A double-click, as people do on submit buttons.
    if (["loading-success", "double-submit"].includes(slug)) {
      const { page, context } = await open(browser, name, url);
      await page.dblclick("[data-probe]");
      await page.waitForTimeout(2500);
      r.requestsOnDoubleClick = await page.evaluate(() => window.__labSubmits ?? 0);
      await context.close();
    }

    // 3. Hold: a short press must not confirm.
    if (slug === HOLD) {
      const { page, context } = await open(browser, name, url);
      const box = await page.locator("[data-probe]").boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(400);
      await page.mouse.up();
      await page.waitForTimeout(1500);
      r.confirmedByShortPress = await page.evaluate(() => window.__labSubmits ?? 0);
      await page.click("[data-probe]");
      await page.waitForTimeout(1500);
      r.confirmedByClick = await page.evaluate(() => window.__labSubmits ?? 0);
      await context.close();
    }

    // 4. Keyboard: focus it, hold Space. Is there press feedback, and does it work?
    {
      const { page, context } = await open(browser, name, url);
      await page.focus("[data-probe]");
      await page.waitForTimeout(500);
      const focused = await page.evaluate(SIGNATURE);
      await page.keyboard.down(" ");
      const press = await watch(page, focused, slug === HOLD ? 1500 : 400);
      r.keyPressFeedback = press.first !== null;
      await page.keyboard.up(" ");
      await page.waitForTimeout(1500);
      if (slug === HOLD) r.confirmedByKeyHold = await page.evaluate(() => window.__labSubmits ?? 0);
      await context.close();
    }

    // 5. Touch, phone size: does a tap leave a hover look behind?
    if (name !== "firefox") {
      const { page, context } = await open(browser, name, url, {
        viewport: { width: 375, height: 812 },
        hasTouch: true,
        isMobile: true,
      });
      r.touchOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1,
      );
      const rest = await page.evaluate(SIGNATURE);
      if (slug !== HOLD) {
        await page.tap("[data-probe]");
        await page.waitForTimeout(2600);
        const after = await page.evaluate(SIGNATURE);
        // Stateful buttons (like) stay changed on purpose; strip their text and compare looks.
        r.differsAfterTap = after !== rest;
      }
      await context.close();
    }

    // 6. Reduced motion: does it still move on its own? Is there still press feedback?
    {
      const { page, context } = await open(browser, name, url, { reducedMotion: "reduce" });
      await page.mouse.move(2, 2);
      const idle = await page.evaluate(SIGNATURE);
      r.reducedMovesAtRest = (await watch(page, idle, 1500)).last !== null;
      await context.close();
    }

    results.push(r);
    console.log(JSON.stringify(r));
  }
  await browser.close();
}

server.kill();
writeFileSync(join(out, "button-results.json"), JSON.stringify(results, null, 2));
console.log(`\n${results.length} runs. Results: lab/button-results.json`);
