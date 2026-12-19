// Card lab: measures every pattern on /lab/card/<slug> in Chromium, Firefox and WebKit.
//   node scripts/test-card.mjs                 all patterns, all browsers
//   node scripts/test-card.mjs swipe dismiss   only these patterns
//   --browsers chromium,webkit                 only these browsers
// Needs a built app (next build). Writes lab/card-results.json.
//
// On each page, [data-probe] is what the pointer rests on, and [data-card] marks every card,
// so the test can tell whether one card's motion moves or covers its neighbours.
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(app, "lab");
mkdirSync(out, { recursive: true });
const port = 3218;
const base = `http://localhost:${port}/lab/card`;

const args = process.argv.slice(2);
const browserArg = args.indexOf("--browsers");
const browserNames =
  browserArg >= 0 ? args[browserArg + 1].split(",") : ["chromium", "firefox", "webkit"];
const only = args.filter((a, i) => !a.startsWith("--") && (browserArg < 0 || i !== browserArg + 1));
const all = [
  ...readFileSync(join(app, "app/lab/card/patterns.tsx"), "utf8").matchAll(/slug: "([^"]+)"/g),
].map((m) => m[1]);
const slugs = all.filter((s) => only.length === 0 || only.includes(s));

/** Patterns that answer the pointer, so hover, focus and touch are measured. */
const HOVER = new Set(["tilt", "spotlight", "image-zoom", "fan", "expand-row", "grows-height"]);
/** Patterns that keep moving under the pointer: count slow frames while it sweeps across. */
const SWEEP = new Set(["tilt", "spotlight", "expand-row", "fan"]);

// Runs in the page: how the probe's card looks, its pseudo-elements and children included.
const LOOK = () => {
  const probe = document.querySelector("[data-probe]");
  if (!probe) return "missing";
  const root = probe.closest("[data-card]") ?? probe;
  const els = [root, ...root.querySelectorAll("*")].slice(0, 40);
  const pick = (s) =>
    [
      Number(s.opacity).toFixed(2),
      s.transform,
      s.scale,
      s.rotate,
      s.translate,
      s.boxShadow,
      s.backgroundColor,
      s.borderTopColor,
      s.flexGrow,
      s.backgroundPosition,
      s.backgroundImage.slice(0, 60),
    ].join("|");
  return els
    .map((el) =>
      [
        pick(getComputedStyle(el)),
        pick(getComputedStyle(el, "::before")),
        pick(getComputedStyle(el, "::after")),
      ].join("/"),
    )
    .join(";");
};

// Runs in the page: every card's box, and the probe's.
const BOXES = () => {
  const probe = document.querySelector("[data-probe]");
  const mine = probe?.closest("[data-card]") ?? probe;
  return [...document.querySelectorAll("[data-card]")].map((el) => {
    const r = (el.firstElementChild && el !== mine ? el : el).getBoundingClientRect();
    // The visible card may be a transformed child: measure the deepest box that moved.
    const inner = el.querySelector(".drape-tilt > *, article, [class*='rounded-xl']") ?? el;
    const v = inner.getBoundingClientRect();
    return {
      mine: el === mine || el.contains(probe),
      x: r.x,
      y: r.y,
      w: r.width,
      h: r.height,
      vx: v.x,
      vy: v.y,
      vw: v.width,
      vh: v.height,
    };
  });
};

const INSTRUMENT = () => {
  window.__lab = { cls: 0, frames: [] };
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

async function settle(page, fn = LOOK, arg, limit = 3000) {
  const start = Date.now();
  let last = await page.evaluate(fn, arg);
  let lastChange = start;
  while (Date.now() - start < limit) {
    await page.waitForTimeout(16);
    const now = await page.evaluate(fn, arg);
    if (now !== last) {
      last = now;
      lastChange = Date.now();
    } else if (Date.now() - lastChange > 250) break;
  }
  return [lastChange - start, last];
}

async function open(browser, url, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...options });
  const page = await context.newPage();
  await page.addInitScript(INSTRUMENT);
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  return { context, page };
}

const moved = (a, b) =>
  Math.max(
    0,
    ...a.map((x, i) =>
      x.mine
        ? 0
        : Math.max(Math.abs(x.vx - b[i].vx), Math.abs(x.vy - b[i].vy), Math.abs(x.vh - b[i].vh)),
    ),
  );
const overlap = (boxes) => {
  const me = boxes.find((b) => b.mine);
  if (!me) return 0;
  let most = 0;
  for (const o of boxes) {
    if (o.mine) continue;
    const w = Math.min(me.vx + me.vw, o.vx + o.vw) - Math.max(me.vx, o.vx);
    const h = Math.min(me.vy + me.vh, o.vy + o.vh) - Math.max(me.vy, o.vy);
    if (w > 0 && h > 0) most = Math.max(most, Math.round(w));
  }
  return most;
};
const focusInProbe = (page) =>
  page.evaluate(() => {
    const p = document.querySelector("[data-probe]");
    const c = p?.closest("[data-card]") ?? p;
    return Boolean(c && (c === document.activeElement || c.contains(document.activeElement)));
  });
const tabTo = async (page, test = focusInProbe) => {
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    if (await test(page)) return true;
  }
  return false;
};
const topCard = (page) =>
  page.evaluate(
    () => document.querySelector(".drape-swipe__card[data-top]")?.textContent ?? "none",
  );

const results = [];
const engines = { chromium, firefox, webkit };
for (const name of browserNames) {
  const browser = await engines[name].launch();
  for (const slug of slugs) {
    const r = { browser: name, slug };
    const url = `${base}/${slug}`;

    // 1. Mouse: does the card answer, how fast, does it come back, does it move or cover others.
    if (HOVER.has(slug)) {
      const { context, page } = await open(browser, url);
      if (name === "chromium") {
        const cdp = await context.newCDPSession(page);
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      }
      const rest = await page.evaluate(LOOK);
      const before = await page.evaluate(BOXES);
      const box = await page.locator("[data-probe]").first().boundingBox();
      await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.4, { steps: 3 });
      const [inMs, hovered] = await settle(page);
      r.answers = hovered !== rest;
      r.hoverInMs = inMs;
      const during = await page.evaluate(BOXES);
      r.neighboursMovePx = Math.round(moved(before, during));
      r.coversNeighbourPx = overlap(during);
      if (SWEEP.has(slug) && name === "chromium") {
        await page.evaluate(() => {
          const f = [];
          window.__lab.frames = f;
          let last = performance.now();
          const tick = (t) => {
            f.push(t - last);
            last = t;
            if (f.length < 400) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
        const row = await page.locator("[data-probe]").first().boundingBox();
        for (let i = 0; i <= 30; i++)
          await page.mouse.move(
            row.x + (row.width * i) / 30,
            row.y + row.height * (0.3 + 0.4 * Math.sin(i / 5)),
          );
        const frames = await page.evaluate(() => window.__lab.frames.slice(2));
        r.slowFrames = `${frames.filter((f) => f > 50).length}/${frames.length}`;
      }
      await page.mouse.move(2, 2);
      const [outMs] = await settle(page);
      r.hoverOutMs = outMs;
      await page.waitForTimeout(600);
      // Compare only what shows: a light's position may stay where the pointer left, invisible.
      const visible = (look) => look.replace(/\|[^|;/]*radial-gradient[^|;/]*/g, "");
      r.returns = visible(await page.evaluate(LOOK)) === visible(rest);
      r.cls = Number((await page.evaluate(() => window.__lab.cls)).toFixed(4));
      r._hover = hovered;
      await context.close();
    }

    // 2. Keyboard: can Tab reach it, and does focus show the same as hover?
    if (HOVER.has(slug)) {
      const { context, page } = await open(browser, url);
      const rest = await page.evaluate(LOOK);
      r.keyboardReaches = await tabTo(page);
      if (r.keyboardReaches) {
        const [, focused] = await settle(page);
        r.focusAnswers = focused !== rest;
      }
      await context.close();
    }

    // 3. Phone: sideways overflow, and whether a tap leaves a hover effect stuck.
    if (name !== "firefox") {
      const { context, page } = await open(browser, url, {
        viewport: { width: 375, height: 812 },
        hasTouch: true,
        isMobile: true,
      });
      r.phoneOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1,
      );
      if (HOVER.has(slug) && !["image-zoom", "grows-height"].includes(slug)) {
        const rest = await page.evaluate(LOOK);
        await page.locator("[data-probe]").first().scrollIntoViewIfNeeded();
        await page.tap("[data-probe]");
        await page.waitForTimeout(700);
        r.stuckAfterTap = (await page.evaluate(LOOK)) !== rest;
      }
      if (slug === "expand-row")
        r.phoneStacks = await page.evaluate(
          () =>
            getComputedStyle(document.querySelector(".drape-expand-row")).flexDirection ===
            "column",
        );
      await context.close();
    }

    // 4. Reduced motion: hover change should be immediate or a plain fade.
    if (HOVER.has(slug)) {
      const { context, page } = await open(browser, url, { reducedMotion: "reduce" });
      const box = await page.locator("[data-probe]").first().boundingBox();
      await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.4);
      const [ms, look] = await settle(page);
      r.reducedInMs = ms;
      r.reducedMovesCard =
        /matrix|rotate|translate/.test(look.split(";")[0].split("/")[0].split("|")[1]) &&
        !/^none/.test(look.split(";")[0].split("/")[0].split("|")[1]);
      await context.close();
    }

    // 5. What each pattern promises.
    const { context, page } = await open(browser, url);
    if (slug === "flip") {
      r.keyboardReaches = await tabTo(page);
      await page.keyboard.press("Enter");
      await page.waitForTimeout(700);
      r.enterFlips =
        (await page.locator("[data-probe] button").getAttribute("aria-pressed")) === "true";
      await page.keyboard.press("Space");
      await page.waitForTimeout(700);
      r.spaceFlipsBack =
        (await page.locator("[data-probe] button").getAttribute("aria-pressed")) === "false";
    }
    if (slug === "expand") {
      const panelLook = () =>
        getComputedStyle(document.querySelector("[data-probe] .drape-expand-panel")).transform +
        document.querySelector("[data-probe] .drape-expand-panel").getAnimations().length;
      await page.click("[data-probe] .drape-expand-card");
      const [openMs] = await settle(page, panelLook);
      r.openMs = openMs;
      r.dialogOpen = await page.evaluate(() => document.querySelector("[data-probe] dialog").open);
      r.focusInDialog = await page.evaluate(() =>
        document.querySelector("[data-probe] dialog").contains(document.activeElement),
      );
      r.dialogName = (await page.locator("[data-probe] dialog").ariaSnapshot())
        .split("\n")[0]
        .trim();
      await page.keyboard.press("Escape");
      await page.waitForTimeout(900);
      r.escapeCloses = !(await page.evaluate(
        () => document.querySelector("[data-probe] dialog").open,
      ));
      r.focusReturnsToCard = await page.evaluate(
        () =>
          document.activeElement?.classList.contains("drape-expand-card") &&
          document.activeElement.closest("[data-probe]") !== null,
      );
      await page.click("[data-probe] .drape-expand-card");
      await page.waitForTimeout(800);
      await page.mouse.click(10, 10);
      await page.waitForTimeout(900);
      r.backdropCloses = !(await page.evaluate(
        () => document.querySelector("[data-probe] dialog").open,
      ));
      const red = await open(browser, url, { reducedMotion: "reduce" });
      await red.page.click("[data-probe] .drape-expand-card");
      const [ms] = await settle(red.page, panelLook);
      r.reducedOpenMs = ms;
      await red.context.close();
    }
    if (slug === "swipe") {
      const drag = async (dx) => {
        const c = await page.locator(".drape-swipe__card[data-top]").boundingBox();
        await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
        await page.mouse.down();
        await page.mouse.move(c.x + c.width / 2 + dx, c.y + c.height / 2 + 6, { steps: 12 });
        await page.mouse.up();
        await page.waitForTimeout(700);
      };
      const first = await topCard(page);
      await drag(40);
      r.shortDragSpringsBack = (await topCard(page)) === first;
      await drag(200);
      r.longDragDecides = (await topCard(page)) !== first;
      const second = await topCard(page);
      await page.getByRole("button", { name: "Keep" }).focus();
      await page.keyboard.press("Enter");
      await page.waitForTimeout(500);
      r.buttonDecides = (await topCard(page)) !== second;
      const third = await topCard(page);
      await page.keyboard.press("ArrowLeft");
      await page.waitForTimeout(500);
      r.arrowDecides = (await topCard(page)) !== third;
      r.announced = (await page.locator(".drape-swipe [aria-live]").textContent()) ?? "";
      for (let i = 0; i < 6 && (await topCard(page)) !== "none"; i++) {
        await page.keyboard.press("ArrowRight");
        await page.waitForTimeout(150);
      }
      await page.waitForTimeout(300);
      r.focusKeptWhenEmpty = await page.evaluate(
        () => document.activeElement?.textContent === "Start over",
      );
    }
    if (slug === "select") {
      r.screenReader = (await page.locator("[data-probe]").ariaSnapshot())
        .split("\n")
        .slice(0, 3)
        .join(" ")
        .replace(/\s+/g, " ");
      const checked = () =>
        page.evaluate(() => document.querySelector("[data-probe] input:checked")?.value);
      const start = await checked();
      r.keyboardReaches = await tabTo(page, (p) =>
        p.evaluate(() => document.activeElement?.type === "radio"),
      );
      await page.keyboard.press("ArrowRight");
      await page.waitForTimeout(300);
      r.arrowMovesChoice = (await checked()) !== start;
      await page.getByText("Starter").click();
      r.clickChooses = (await checked()) === "starter";
    }
    if (slug === "dismiss") {
      const list = page.locator(".drape-dismiss");
      await page.click('[data-dismiss="New comment"]');
      const heights = new Set();
      for (let i = 0; i < 70; i++) {
        heights.add(Math.round((await list.boundingBox()).height));
        await page.waitForTimeout(16);
      }
      r.heightSteps = heights.size;
      r.itemsLeft = await page.locator(".drape-dismiss__item").count();
      r.focusOn = await page.evaluate(() => document.activeElement?.getAttribute("aria-label"));
      r.announced = (await page.locator("[data-probe] [aria-live]").textContent()) ?? "";
      r.cls = Number((await page.evaluate(() => window.__lab.cls)).toFixed(4));
      const red = await open(browser, url, { reducedMotion: "reduce" });
      await red.page.click('[data-dismiss="New comment"]');
      await red.page.waitForTimeout(150);
      r.reducedGoneIn150ms = (await red.page.locator(".drape-dismiss__item").count()) === 3;
      await red.context.close();
    }
    if (slug === "expand-row") {
      const widths = () =>
        page.evaluate(() =>
          [...document.querySelectorAll(".drape-expand-row > *")].map((e) =>
            Math.round(e.getBoundingClientRect().width),
          ),
        );
      const second = page.locator(".drape-expand-row > *").nth(1);
      await second.hover();
      await page.waitForTimeout(900);
      const w = await widths();
      r.openRatio = Number((w[1] / w[0]).toFixed(1));
      await page.mouse.move(2, 2);
      await page.waitForTimeout(900);
      await page.keyboard.press("Tab");
      for (let i = 0; i < 40; i++) {
        if (
          await page.evaluate(() => document.activeElement?.closest(".drape-expand-row") !== null)
        )
          break;
        await page.keyboard.press("Tab");
      }
      await page.keyboard.press("Tab");
      await page.waitForTimeout(900);
      const k = await widths();
      r.focusOpensPanel = k[1] > k[0] * 2;
    }
    if (slug === "glow") {
      const a = await page.evaluate(LOOK);
      await page.waitForTimeout(500);
      r.movesAtRest = a !== (await page.evaluate(LOOK));
      const red = await open(browser, url, { reducedMotion: "reduce" });
      const b = await red.page.evaluate(LOOK);
      await red.page.waitForTimeout(500);
      r.reducedMovesAtRest = b !== (await red.page.evaluate(LOOK));
      await red.context.close();
    }
    if (slug === "skeleton") {
      const heights = () =>
        page.evaluate(() =>
          [...document.querySelectorAll("[data-card]")]
            .map((e) => e.getBoundingClientRect().height)
            .join(","),
        );
      await page.getByRole("button", { name: "Load again" }).click();
      await page.mouse.move(2, 2);
      const loading = await heights();
      await page.waitForTimeout(1800);
      r.sameSizeWhenLoaded = loading === (await heights());
      r.cls = Number((await page.evaluate(() => window.__lab.cls)).toFixed(4));
      r.busyCleared = (await page.locator("[aria-busy]").getAttribute("aria-busy")) === "false";
    }
    await context.close();

    delete r._hover;
    results.push(r);
    console.log(JSON.stringify(r));
  }
  await browser.close();
}

server.kill();
writeFileSync(join(out, "card-results.json"), JSON.stringify(results, null, 2));
console.log(`\n${results.length} runs. Results: lab/card-results.json`);
