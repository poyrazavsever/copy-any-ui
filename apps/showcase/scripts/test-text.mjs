// Text lab: measures every pattern on /lab/text/<slug> in Chromium, Firefox and WebKit.
//   node scripts/test-text.mjs                    all patterns, all browsers
//   node scripts/test-text.mjs stream marquee     only these patterns
//   --browsers chromium,webkit                    only these browsers
// Needs a built app (next build). Writes lab/text-results.json.
//
// [data-probe] is the text being measured; [data-text] on it holds the words it should end
// up showing and the words screen readers should get.
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(app, "lab");
mkdirSync(out, { recursive: true });
const port = 3217;
const base = `http://localhost:${port}/lab/text`;

const args = process.argv.slice(2);
const browserArg = args.indexOf("--browsers");
const browserNames =
  browserArg >= 0 ? args[browserArg + 1].split(",") : ["chromium", "firefox", "webkit"];
const only = args.filter((a, i) => !a.startsWith("--") && (browserArg < 0 || i !== browserArg + 1));
const SLUGS = [
  ...readFileSync(join(app, "app/lab/text/patterns.tsx"), "utf8").matchAll(/slug: "([^"]+)"/g),
].map((m) => m[1]);
const slugs = SLUGS.filter((s) => only.length === 0 || only.includes(s));
// Patterns whose words should all be readable at some point after load.
const READS = [
  "split-words",
  "split-letters",
  "scramble",
  "stream",
  "long-typewriter",
  "count-up",
  "annotate",
];

const norm = (s) =>
  (s ?? "")
    .replace(/[\u00a0\s]+/g, " ")
    .replace(/[“”"]/g, "")
    .trim();

// Runs in the page: the words a sighted reader can see in the probe right now.
const VISIBLE = () => {
  const probe = document.querySelector("[data-probe]");
  if (!probe) return "";
  const walker = document.createTreeWalker(probe, NodeFilter.SHOW_TEXT);
  let text = "";
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    let el = n.parentElement;
    let shown = true;
    for (; el && el !== probe.parentElement; el = el.parentElement) {
      const s = getComputedStyle(el);
      if (
        el.classList.contains("sr-only") ||
        s.visibility === "hidden" ||
        Number(s.opacity) < 0.6 ||
        s.display === "none" ||
        (s.filter.includes("blur") && Number.parseFloat(s.filter.slice(5)) > 1)
      ) {
        shown = false;
        break;
      }
    }
    if (shown) text += n.textContent;
  }
  return text;
};
const LOOK = () => {
  const probe = document.querySelector("[data-probe]");
  if (!probe) return "missing";
  const pick = (s) =>
    [
      s.transform,
      s.opacity,
      s.backgroundPosition,
      s.backgroundSize,
      s.fontWeight,
      s.strokeDashoffset,
      s.clipPath,
      s.height,
    ].join("|");
  const parts = [probe, ...probe.querySelectorAll("*")].flatMap((el) => [
    pick(getComputedStyle(el)),
    pick(getComputedStyle(el, "::after")),
  ]);
  return `${probe.textContent}#${parts.join("/")}`;
};
const BOX = () => {
  const r = document.querySelector("[data-probe]").getBoundingClientRect();
  return { w: Math.round(r.width), h: Math.round(r.height) };
};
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

async function open(browser, url, options = {}) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "no-preference",
    ...options,
  });
  const page = await context.newPage();
  await page.addInitScript(INSTRUMENT);
  const t0 = Date.now();
  await page.goto(url, { waitUntil: "commit" });
  await page.waitForSelector("[data-probe]");
  await page.locator("[data-probe]").first().scrollIntoViewIfNeeded();
  return { context, page, t0 };
}

/** Ms from navigation until every word in the probe can be seen, or null within `limit`. */
async function readable(page, t0, want, limit) {
  while (Date.now() - t0 < limit) {
    // Spaces aside: text split into separate boxes has no space nodes between them.
    const seen = norm(await page.evaluate(VISIBLE)).replace(/ /g, "");
    if (seen === norm(want).replace(/ /g, "")) return Date.now() - t0;
    await page.waitForTimeout(50);
  }
  return null;
}

/** Largest change in the probe's width and height while sampling for `ms`. */
async function boxDrift(page, ms) {
  const first = await page.evaluate(BOX);
  let dw = 0;
  let dh = 0;
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const b = await page.evaluate(BOX);
    dw = Math.max(dw, Math.abs(b.w - first.w));
    dh = Math.max(dh, Math.abs(b.h - first.h));
    await page.waitForTimeout(60);
  }
  return { dw, dh };
}

async function moves(page, gap = 1500) {
  const a = await page.evaluate(LOOK);
  await page.waitForTimeout(gap);
  return a !== (await page.evaluate(LOOK));
}

const results = [];
const engines = { chromium, firefox, webkit };
for (const name of browserNames) {
  const browser = await engines[name].launch();
  for (const slug of slugs) {
    const r = { browser: name, slug };
    const url = `${base}/${slug}`;
    try {
      // 1. Load: when it's readable, what screen readers get, whether the box shifts.
      {
        const { context, page, t0 } = await open(browser, url);
        const want = await page.getAttribute("[data-probe]", "data-text");
        if (want && READS.includes(slug)) r.readableMs = await readable(page, t0, want, 30000);
        await page.waitForTimeout(400);
        if (want) {
          const snap = norm(await page.locator("[data-probe]").first().ariaSnapshot());
          r.screenReaderGetsText = snap.includes(norm(want));
          r.screenReader = snap.slice(0, 160);
        }
        const drift = await boxDrift(page, 5000);
        r.widthDrift = drift.dw;
        r.heightDrift = drift.dh;
        r.cls =
          name === "chromium"
            ? Number((await page.evaluate(() => window.__lab.cls)).toFixed(4))
            : null;
        await page.waitForTimeout(3000);
        r.movesAtRest = await moves(page);
        await context.close();
      }

      // 2. Pattern-specific checks.
      {
        const { context, page } = await open(browser, url);
        await page.waitForTimeout(600);
        const probe = page.locator("[data-probe]").first();
        if (slug === "weight-wave") {
          const bb = await probe.boundingBox();
          const before = await page.evaluate(BOX);
          let dw = 0;
          for (let i = 0; i <= 20; i++) {
            await page.mouse.move(bb.x + (bb.width * i) / 20, bb.y + bb.height / 2);
            await page.waitForTimeout(40);
            dw = Math.max(dw, Math.abs((await page.evaluate(BOX)).w - before.w));
          }
          r.answersPointer = await page.evaluate(() =>
            [...document.querySelectorAll(".drape-wave-l [data-face]")].some(
              (e) => getComputedStyle(e).fontWeight !== "300",
            ),
          );
          r.widthChangeWhileMoving = dw;
        }
        if (slug === "outline-fill") {
          const rest = await page.evaluate(LOOK);
          await probe.hover();
          await page.waitForTimeout(700);
          const hovered = await page.evaluate(LOOK);
          r.answersPointer = hovered !== rest;
          await page.mouse.move(5, 5);
          await page.waitForTimeout(800);
          await page.keyboard.press("Tab");
          await page.waitForTimeout(700);
          r.focusMatchesHover = (await page.evaluate(LOOK)) === hovered;
        }
        if (slug === "marquee") {
          r.hasPauseButton =
            (await page.locator("[data-probe] button[aria-pressed]").count()) === 1;
          await page.locator("[data-probe] button").click();
          const track = () =>
            page.evaluate(
              () => getComputedStyle(document.querySelector(".drape-marquee-track")).transform,
            );
          const still = async () => {
            await page.waitForTimeout(150);
            const a = await track();
            await page.waitForTimeout(800);
            return a === (await track());
          };
          r.pausedByButton = await still();
          await page.locator("[data-probe] button").click();
          await page.mouse.move(0, 0);
          r.movesAfterPlay = !(await still());
          const view = page.locator(".drape-marquee-view");
          await view.hover();
          await page.waitForTimeout(100);
          r.pausedByHover = await still();
          r.copiesHidden = await page.evaluate(
            () => document.querySelectorAll(".drape-marquee-track > [aria-hidden]").length === 1,
          );
        }
        if (slug === "read-more") {
          const btn = page.locator("[data-probe] button");
          const closed = await page.evaluate(BOX);
          r.closedHeight = closed.h;
          r.wholeTextInPage = (await probe.textContent()).includes("hundred components");
          await btn.click();
          await page.waitForTimeout(150);
          const mid = (await page.evaluate(BOX)).h;
          await page.waitForTimeout(900);
          const open = (await page.evaluate(BOX)).h;
          r.opensSmoothly = mid > closed.h && mid < open;
          r.openHeight = open;
          r.expandedState = await btn.getAttribute("aria-expanded");
        }
        if (slug === "placeholder") {
          const input = page.locator("[data-probe] input");
          r.fieldName = await input.evaluate((el) => el.getAttribute("aria-label"));
          r.hintsHiddenFromScreenReaders = await page.evaluate(
            () => document.querySelector(".drape-ph-hints")?.getAttribute("aria-hidden") === "true",
          );
          await input.fill("tokens");
          await page.waitForTimeout(400);
          r.hintsGoneWhenTyped = await page.evaluate(
            () =>
              getComputedStyle(document.querySelector(".drape-ph-hints")).visibility === "hidden",
          );
        }
        if (slug === "number-roll") {
          const w0 = (await page.evaluate(BOX)).w;
          await page.locator("main button", { hasText: "Yearly" }).click();
          await page.waitForTimeout(1200);
          r.screenReaderAfterChange = norm(await probe.ariaSnapshot()).slice(0, 80);
          r.widthChangeOnSwitch = (await page.evaluate(BOX)).w - w0;
        }
        if (slug === "morph") {
          await probe.click();
          await page.waitForTimeout(800);
          r.announcedAfterChange = await page.evaluate(() =>
            [...document.querySelectorAll("[data-probe] [aria-live]")]
              .map((e) => e.textContent)
              .join(""),
          );
          r.ghostsCleanedUp = (await page.locator("[data-out]").count()) === 0;
        }
        if (slug === "stream") {
          r.busyWhileStreaming = await page.evaluate(
            () => document.querySelector("[data-probe] p")?.getAttribute("aria-busy") === "true",
          );
          await page.waitForTimeout(9000);
          r.busyWhenDone = await page.evaluate(
            () => document.querySelector("[data-probe] p")?.getAttribute("aria-busy") === "true",
          );
        }
        await context.close();
      }

      // 3. Reduced motion: readable at once, nothing drifting at rest.
      {
        const { context, page, t0 } = await open(browser, url, { reducedMotion: "reduce" });
        const want = await page.getAttribute("[data-probe]", "data-text");
        if (want && READS.includes(slug) && slug !== "stream" && slug !== "long-typewriter")
          r.reducedReadableMs = await readable(page, t0, want, 8000);
        await page.waitForTimeout(3500);
        r.reducedMovesAtRest = await moves(page);
        await context.close();
      }

      // 4. Phone: no sideways overflow.
      {
        const { context, page } = await open(browser, url, {
          viewport: { width: 375, height: 812 },
          ...(name === "firefox" ? {} : { isMobile: true, hasTouch: true }),
        });
        await page.waitForTimeout(1200);
        r.phoneOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1,
        );
        await context.close();
      }

      // 5. Smoothness under a 4× slower CPU (Chromium), for the patterns that keep moving.
      if (
        name === "chromium" &&
        ["marquee", "gradient", "shine", "live-counter", "weight-wave"].includes(slug)
      ) {
        const { context, page } = await open(browser, url);
        const cdp = await context.newCDPSession(page);
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
        await page.waitForTimeout(300);
        if (slug === "weight-wave") {
          const bb = await page.locator("[data-probe]").boundingBox();
          const sweep = (async () => {
            for (let i = 0; i < 60; i++) {
              await page.mouse.move(bb.x + (bb.width * (i % 30)) / 30, bb.y + bb.height / 2);
              await page.waitForTimeout(30);
            }
          })();
          r.slowFrames = await page.evaluate(countSlowFrames);
          await sweep;
        } else r.slowFrames = await page.evaluate(countSlowFrames);
        await context.close();
      }
    } catch (e) {
      r.error = String(e).slice(0, 200);
    }
    results.push(r);
    console.log(JSON.stringify(r));
  }
  await browser.close();
}

function countSlowFrames() {
  return new Promise((res) => {
    let last = performance.now();
    let slow = 0;
    let frames = 0;
    const end = last + 2500;
    const tick = (t) => {
      if (t - last > 34) slow++;
      frames++;
      last = t;
      if (t < end) requestAnimationFrame(tick);
      else res(`${slow}/${frames}`);
    };
    requestAnimationFrame(tick);
  });
}

server.kill();
writeFileSync(join(out, "text-results.json"), JSON.stringify(results, null, 2));
