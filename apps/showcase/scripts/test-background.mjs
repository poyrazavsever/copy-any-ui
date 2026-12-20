// Background lab: measures every pattern on /lab/background/<slug> in Chromium, Firefox and WebKit.
//   node scripts/test-background.mjs                  all patterns, all browsers
//   node scripts/test-background.mjs mesh particles   only these patterns
//   --browsers chromium,webkit                        only these browsers
// Needs a built app (next build). Writes lab/background-results.json.
//
// [data-bg] is the area that moves; [data-text-probe] is the paragraph whose contrast
// against the moving background is checked, frame after frame.
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(app, "lab");
mkdirSync(out, { recursive: true });
const port = 3219;
const base = `http://localhost:${port}/lab/background`;

const args = process.argv.slice(2);
const browserArg = args.indexOf("--browsers");
const browserNames =
  browserArg >= 0 ? args[browserArg + 1].split(",") : ["chromium", "firefox", "webkit"];
const only = args.filter((a, i) => !a.startsWith("--") && (browserArg < 0 || i !== browserArg + 1));
const all = [
  ...readFileSync(join(app, "app/lab/background/patterns.tsx"), "utf8").matchAll(
    /slug: "([^"]+)"/g,
  ),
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
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...options });
  const page = await context.newPage();
  await page.addInitScript(INSTRUMENT);
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  return { context, page };
}

/** A blank page in the same browser that turns screenshots back into pixels. */
let decoder;
/** RGB pixels of a box on the page, decoded by the browser's own canvas. */
async function pixels(page, box) {
  const png = await page.screenshot({ clip: box, animations: "allow" });
  const rgb = await decoder.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = new OffscreenCanvas(img.width, img.height).getContext("2d");
    c.drawImage(img, 0, 0);
    const d = c.getImageData(0, 0, img.width, img.height).data;
    const out = new Array((d.length / 4) * 3);
    for (let i = 0, j = 0; i < d.length; i += 4, j += 3) {
      out[j] = d[i];
      out[j + 1] = d[i + 1];
      out[j + 2] = d[i + 2];
    }
    return out;
  }, png.toString("base64"));
  return { data: rgb, n: rgb.length / 3 };
}

/** Share of pixels that changed by more than a little between two frames. */
const changed = (a, b) => {
  let c = 0;
  for (let i = 0; i < a.n; i++) {
    const k = i * 3;
    if (
      Math.abs(a.data[k] - b.data[k]) +
        Math.abs(a.data[k + 1] - b.data[k + 1]) +
        Math.abs(a.data[k + 2] - b.data[k + 2]) >
      12
    )
      c++;
  }
  return c / a.n;
};

const lum = (r, g, b) => {
  const f = (v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** Worst contrast (2nd percentile) between the paragraph's colour and what's behind it. */
async function contrast(page) {
  const box = await page.locator("[data-text-probe]").boundingBox();
  const ink = await page.evaluate(() => {
    const el = document.querySelector("[data-text-probe]");
    const c = document.createElement("canvas").getContext("2d");
    c.fillStyle = getComputedStyle(el).color;
    c.fillRect(0, 0, 1, 1);
    const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
    el.style.color = "transparent";
    return [r, g, b];
  });
  const textLum = lum(...ink);
  const all = [];
  for (let f = 0; f < 4; f++) {
    const { data, n } = await pixels(page, box);
    for (let i = 0; i < n; i += 7)
      all.push(ratio(textLum, lum(data[i * 3], data[i * 3 + 1], data[i * 3 + 2])));
    await page.waitForTimeout(700);
  }
  await page.evaluate(() =>
    document.querySelector("[data-text-probe]").style.removeProperty("color"),
  );
  all.sort((a, b) => a - b);
  return Number(all[Math.floor(all.length * 0.02)].toFixed(2));
}

async function moves(page) {
  const box = await page.locator("[data-bg]").boundingBox();
  const clip = {
    x: box.x,
    y: Math.max(0, box.y),
    width: box.width,
    height: Math.min(box.height, 700),
  };
  const a = await pixels(page, clip);
  await page.waitForTimeout(700);
  const b = await pixels(page, clip);
  return Number((changed(a, b) * 100).toFixed(1));
}

// Screenshots are decoded in Chromium whatever browser took them (WebKit has no OffscreenCanvas).
const decoderBrowser = await chromium.launch();
decoder = await decoderBrowser.newPage();

const results = [];
const engines = { chromium, firefox, webkit };
for (const name of browserNames) {
  const browser = await engines[name].launch();
  for (const slug of slugs) {
    const r = { browser: name, slug };
    const url = `${base}/${slug}`;

    // 1. At rest: how much of the area changes, and the paragraph's worst contrast.
    {
      const { context, page } = await open(browser, url);
      r.changesAtRestPct = await moves(page);
      r.worstContrast = await contrast(page);
      r.cls = Number((await page.evaluate(() => window.__lab.cls)).toFixed(4));
      if (slug === "dot-glow") {
        const box = await page.locator("[data-bg]").boundingBox();
        const clip = {
          x: box.x - 200,
          y: box.y - 100,
          width: box.width + 400,
          height: box.height + 200,
        };
        await page.mouse.move(2, 2);
        await page.waitForTimeout(500);
        const before = await pixels(page, clip);
        await page.mouse.move(box.x + 40, box.y + 20, { steps: 5 });
        await page.waitForTimeout(600);
        r.answersPointerPct = Number((changed(before, await pixels(page, clip)) * 100).toFixed(2));
      }
      if (slug === "particles") {
        const frames = () =>
          page.evaluate(() => Number(document.querySelector("canvas")?.dataset.frames ?? 0));
        const a = await frames();
        await page.waitForTimeout(500);
        r.drawsWhenSeen = (await frames()) > a;
        await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
        await page.waitForTimeout(400);
        const b = await frames();
        await page.waitForTimeout(800);
        r.framesWhileOffscreen = (await frames()) - b;
        await page.evaluate(() => scrollTo(0, 0));
        await page.waitForTimeout(400);
        const c = await frames();
        await page.waitForTimeout(400);
        r.resumes = (await frames()) > c;
      }
      await context.close();
    }

    // 2. Reduced motion: it should hold still.
    {
      const { context, page } = await open(browser, url, { reducedMotion: "reduce" });
      r.reducedChangesPct = await moves(page);
      await context.close();
    }

    // 3. Smoothness under a 4× slower CPU, with nothing else happening.
    if (name === "chromium") {
      const { context, page } = await open(browser, url);
      const cdp = await context.newCDPSession(page);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      const frames = await page.evaluate(
        () =>
          new Promise((done) => {
            const f = [];
            let last = performance.now();
            const tick = (t) => {
              f.push(t - last);
              last = t;
              if (f.length < 180) requestAnimationFrame(tick);
              else done(f.slice(2));
            };
            requestAnimationFrame(tick);
          }),
      );
      r.slowFrames = `${frames.filter((x) => x > 50).length}/${frames.length}`;
      r.avgFrameMs = Number((frames.reduce((a, b) => a + b, 0) / frames.length).toFixed(1));
      await context.close();
    }

    // 4. Phone: overflow, and whether the touch screen shows anything stuck.
    if (name !== "firefox") {
      const { context, page } = await open(browser, url, {
        viewport: { width: 375, height: 812 },
        hasTouch: true,
        isMobile: true,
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

await decoderBrowser.close();
server.kill();
writeFileSync(join(out, "background-results.json"), JSON.stringify(results, null, 2));
console.log(`\n${results.length} runs. Results: lab/background-results.json`);
