// Cursor lab: measures every pattern on /lab/cursor/<slug> in Chromium, Firefox and WebKit.
//   node scripts/test-cursor.mjs                  all patterns, all browsers
//   node scripts/test-cursor.mjs follower spark   only these patterns
//   --browsers chromium,webkit                    only these browsers
// Needs a built app (next build). Writes lab/cursor-results.json.
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(app, "lab");
mkdirSync(out, { recursive: true });
const port = 3221;
const base = `http://localhost:${port}/lab/cursor`;

const args = process.argv.slice(2);
const browserArg = args.indexOf("--browsers");
const browserNames =
  browserArg >= 0 ? args[browserArg + 1].split(",") : ["chromium", "firefox", "webkit"];
const only = args.filter((a, i) => !a.startsWith("--") && (browserArg < 0 || i !== browserArg + 1));
const all = [
  ...readFileSync(join(app, "app/lab/cursor/patterns.tsx"), "utf8").matchAll(/slug: "([^"]+)"/g),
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

const RING = ".drape-cursor, [data-fake-cursor]";

/** Centre of the ring or stand-in cursor, and whether it can be seen. */
const ring = (page) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const b = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return {
      x: b.x + b.width / 2,
      y: b.y + b.height / 2,
      w: Math.round(b.width),
      visible: cs.display !== "none" && Number(cs.opacity) > 0.05,
      state: el.dataset.state ?? "",
      text: el.textContent.trim(),
    };
  }, RING);

const results = [];
const engines = { chromium, firefox, webkit };
for (const name of browserNames) {
  const browser = await engines[name].launch();
  for (const slug of slugs) {
    const r = { browser: name, slug };
    const url = `${base}/${slug}`;
    const hasRing = ["follower", "label", "laggy-cursor", "touch-stuck"].includes(slug);

    // 1. Mouse.
    {
      const { context, page } = await open(browser, url);
      const probe = page.locator("[data-probe]").first();
      const box = await probe.boundingBox();
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height / 2;

      if (hasRing) {
        // Sweep onto the probe, then measure how far behind the ring is 50ms and 400ms later.
        await page.mouse.move(cx - 300, cy - 150);
        await page.waitForTimeout(100);
        await page.mouse.move(cx, cy, { steps: 12 });
        await page.waitForTimeout(50);
        const a = await ring(page);
        r.lagPx50ms = a ? Math.round(Math.hypot(a.x - cx, a.y - cy)) : null;
        await page.waitForTimeout(350);
        const b = await ring(page);
        r.lagPx400ms = b ? Math.round(Math.hypot(b.x - cx, b.y - cy)) : null;
        r.overLink = b ? `${b.state || "plain"} ${b.w}px${b.text ? ` "${b.text}"` : ""}` : null;
        r.systemCursor = await probe.evaluate((el) => getComputedStyle(el).cursor);
        // A click lands on the link under the ring.
        await page.mouse.click(cx, cy);
        await page.waitForTimeout(100);
        r.clickReachesLink = (await page.evaluate(() => location.hash)) !== "";
      }

      if (slug === "spark") {
        await page.mouse.click(cx, cy);
        r.sparksAfterClick = await page.locator(".drape-spark").count();
        // Painted, not just present: pixels around the click change while it plays.
        const ring = { x: cx - 60, y: cy - 60, width: 120, height: 120 };
        await page.waitForTimeout(500);
        const after = await page.screenshot({ clip: ring });
        await page.mouse.click(cx, cy);
        await page.waitForTimeout(110);
        const during = await page.screenshot({ clip: ring });
        r.sparkPainted = !after.equals(during);
        r.buttonFocused = await probe.evaluate(
          (el) => el === document.activeElement || el.matches(":focus"),
        );
        for (let i = 0; i < 20; i++) await page.mouse.click(cx + i * 3, cy);
        await page.waitForTimeout(1600);
        r.sparksLeftAfter20 = await page.locator(".drape-spark").count();
      }

      if (slug === "trail") {
        const area = await page.locator(".drape-trail").boundingBox();
        await page.mouse.move(area.x + 20, area.y + area.height / 2);
        await page.mouse.move(area.x + area.width - 20, area.y + area.height / 2, { steps: 40 });
        r.picturesDuringSweep = await page.locator(".drape-trail__img").count();
        await page.waitForTimeout(1500);
        r.picturesLeft = await page.locator(".drape-trail__img").count();
      }

      if (slug === "lens") {
        await page.mouse.move(cx, cy, { steps: 5 });
        await page.waitForTimeout(500);
        r.lensRadius = await page
          .locator(".drape-lens")
          .evaluate((el) => getComputedStyle(el).getPropertyValue("--lens-r"));
        await page.mouse.move(5, 5);
        const btn = page.getByRole("button", { name: "Show the design" });
        await btn.focus();
        await page.keyboard.press("Enter");
        await page.waitForTimeout(500);
        r.buttonShowsAll = `${await btn.getAttribute("aria-pressed")} ${await page.locator(".drape-lens").evaluate((el) => getComputedStyle(el).getPropertyValue("--lens-r"))}`;
      }
      r.cls = Number((await page.evaluate(() => window.__lab.cls)).toFixed(4));
      await context.close();
    }

    // 2. Smoothness while the pointer sweeps back and forth, CPU slowed 4× (Chromium).
    if (name === "chromium") {
      const { context, page } = await open(browser, url);
      const cdp = await context.newCDPSession(page);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      const area = await page.locator("main section").first().boundingBox();
      const done = page.evaluate(
        () =>
          new Promise((resolve) => {
            const f = [];
            let last = performance.now();
            const tick = (t) => {
              f.push(t - last);
              last = t;
              if (f.length < 120) requestAnimationFrame(tick);
              else resolve(f.slice(2));
            };
            requestAnimationFrame(tick);
          }),
      );
      for (let k = 0; k < 4; k++) {
        await page.mouse.move(area.x + 40, area.y + area.height / 2);
        await page.mouse.move(area.x + area.width - 40, area.y + area.height / 2 - 60, {
          steps: 20,
        });
      }
      const frames = await done;
      r.slowFrames = `${frames.filter((x) => x > 50).length}/${frames.length}`;
      await context.close();
    }

    // 3. Reduced motion.
    {
      const { context, page } = await open(browser, url, { reducedMotion: "reduce" });
      const probe = page.locator("[data-probe]").first();
      const box = await probe.boundingBox();
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height / 2;
      if (hasRing) {
        await page.mouse.move(cx - 300, cy - 150);
        await page.mouse.move(cx, cy, { steps: 12 });
        await page.waitForTimeout(20);
        const a = await ring(page);
        r.reducedLagPx = a ? Math.round(Math.hypot(a.x - cx, a.y - cy)) : null;
      }
      if (slug === "spark") {
        await page.mouse.click(cx, cy);
        r.reducedSparks = await page.locator(".drape-spark").count();
      }
      if (slug === "trail") {
        await page.mouse.move(cx - 300, cy);
        await page.mouse.move(cx + 300, cy, { steps: 20 });
        r.reducedPictures = await page.locator(".drape-trail__img").count();
      }
      await context.close();
    }

    // 4. Phone: tap the probe; nothing should be left behind.
    if (name !== "firefox") {
      const { context, page } = await open(browser, url, {
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
      });
      r.phoneOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1,
      );
      const probe = page.locator("[data-probe]").first();
      await probe.scrollIntoViewIfNeeded();
      const box = await probe.boundingBox();
      await page.touchscreen.tap(box.x + box.width / 2, Math.min(box.y + box.height / 2, 700));
      await page.waitForTimeout(600);
      if (hasRing) r.phoneRingVisible = (await ring(page))?.visible ?? false;
      if (slug === "trail") r.phonePictures = await page.locator(".drape-trail__img").count();
      if (slug === "lens")
        r.phoneLensRadius = await page
          .locator(".drape-lens")
          .evaluate((el) => getComputedStyle(el).getPropertyValue("--lens-r"));
      await context.close();
    }

    results.push(r);
    console.log(JSON.stringify(r));
  }
  await browser.close();
}

server.kill();
writeFileSync(join(out, "cursor-results.json"), JSON.stringify(results, null, 2));
console.log(`\n${results.length} runs. Results: lab/cursor-results.json`);
