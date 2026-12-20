// Builds the README reel from the drapeui.com gallery: each design's own preview, wiped one into the next.
//   assets/demo/gallery.png  a still of the first design
//   assets/demo/gallery.mp4  the full reel
//   assets/demo/gallery.gif  the same, smaller, for places that can't play video
//
// Run the site first (pnpm --filter site dev, port 3100), then:
//   node scripts/gallery-reel.mjs kern cassette splitflap …
// Set SITE to shoot another address. The video and GIF need ffmpeg on the PATH.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const out = join(dirname(fileURLToPath(import.meta.url)), "../../../assets/demo");
const site = process.env.SITE ?? "http://localhost:3100";
const W = 1280;
const H = 640;
const FPS = 30;

const names = process.argv.slice(2);
if (names.length < 2) {
  console.error("Usage: node scripts/gallery-reel.mjs <design> <design> …");
  process.exit(1);
}

const browser = await chromium.launch(
  process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {},
);

// 1. Shoot each design's light preview at the reel's size, once its entrance has settled.
const shots = [];
for (const name of names) {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.goto(`${site}/designs/${name}`, { waitUntil: "load" });
  await page.waitForTimeout(2500); // let React hydrate before touching the page
  await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  // Lift the light preview out of the page and pin it to the viewport, at the reel's size.
  await page
    .locator("main [data-layout]")
    .first()
    .evaluate((el) => {
      el.style.cssText +=
        ";position:fixed;inset:0;width:100vw;height:100vh;max-width:none;z-index:2147483647;margin:0;border-radius:0";
    });
  await page.waitForTimeout(3500);
  const png = await page.screenshot();
  const title = await page.locator("h1").first().innerText();
  shots.push({ name, title, src: `data:image/png;base64,${png.toString("base64")}` });
  await page.close();
  console.log(`shot ${name}`);
}

// 2. Compose: a vertical line wipes from one design into the next, with its name and command.
const html = `<!doctype html><html><head><style>
  @import url("https://fonts.googleapis.com/css2?family=Geist:wght@500;600&family=Geist+Mono:wght@500&display=swap");
  * { margin: 0; box-sizing: border-box; }
  body { width: ${W}px; height: ${H}px; overflow: hidden; background: #05070b; }
  .layer { position: absolute; inset: 0; background-size: cover; background-position: top center; }
  .line { position: absolute; top: 0; bottom: 0; width: 2px; margin-left: -1px; background: #fff;
    box-shadow: 0 0 0 1px rgba(5,7,11,.2), 0 0 18px rgba(5,7,11,.35); }
  .tag { position: absolute; top: 20px; padding: 7px 14px; border-radius: 999px; background: #05070b; color: #fff;
    font: 600 17px Geist, sans-serif; box-shadow: 0 4px 14px rgba(5,7,11,.25); }
  .tag.from { left: 20px; } .tag.to { right: 20px; }
  .cmd { position: absolute; left: 50%; bottom: 24px; transform: translateX(-50%); padding: 12px 20px;
    border-radius: 12px; background: #05070b; color: #fff; white-space: nowrap;
    font: 500 19px "Geist Mono", monospace; box-shadow: 0 10px 30px rgba(5,7,11,.35); }
  .cmd b { color: #7aa2ff; font-weight: 500; }
</style></head><body>
  <div class="layer" id="from"></div>
  <div class="layer" id="to"></div>
  <div class="line" id="line"></div>
  <div class="tag from" id="tagFrom"></div>
  <div class="tag to" id="tagTo"></div>
  <div class="cmd"><b>$</b> npx drapeui apply <span id="cmd"></span></div>
<script>
  const shots = ${JSON.stringify(shots)};
  // x: where the line is, from 0 (all "to") to 1 (all "from").
  window.frame = ({ from, to, x }) => {
    const f = shots[from], t = shots[to];
    document.getElementById("from").style.backgroundImage = "url(" + f.src + ")";
    const toEl = document.getElementById("to");
    toEl.style.backgroundImage = "url(" + t.src + ")";
    toEl.style.clipPath = "inset(0 0 0 " + (x * 100) + "%)";
    const line = document.getElementById("line");
    line.style.left = (x * 100) + "%";
    line.style.opacity = x > 0 && x < 1 ? 1 : 0;
    const tf = document.getElementById("tagFrom");
    tf.textContent = f.title; tf.style.opacity = x > 0.12 ? 1 : 0;
    const tt = document.getElementById("tagTo");
    tt.textContent = t.title; tt.style.opacity = x < 0.88 ? 1 : 0;
    document.getElementById("cmd").textContent = (x < 0.5 ? t : f).name;
  };
</script></body></html>`;

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const frames = [];
const hold = (state, s) => {
  for (let i = 0; i < s * FPS; i++) frames.push(state);
};
const wipe = (from, to, s) => {
  const n = Math.round(s * FPS);
  for (let i = 0; i <= n; i++) frames.push({ from, to, x: 1 - ease(i / n) });
};
for (let k = 0; k < shots.length; k++) {
  const next = (k + 1) % shots.length; // the last wipes back to the first, so the loop is seamless
  hold({ from: k, to: next, x: 1 }, 1.6);
  wipe(k, next, 0.9);
}

mkdirSync(out, { recursive: true });
const page = await browser.newPage({ viewport: { width: W, height: H } });
await page.setContent(html, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.evaluate((s) => window.frame(s), { from: 0, to: 1, x: 1 });
await page.screenshot({ path: join(out, "gallery.png") });

const dir = mkdtempSync(join(tmpdir(), "drapeui-reel-"));
for (const [i, state] of frames.entries()) {
  await page.evaluate((s) => window.frame(s), state);
  await page.screenshot({ path: join(dir, `${String(i).padStart(5, "0")}.png`) });
}
const input = ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", join(dir, "%05d.png")];
execFileSync("ffmpeg", [
  ...input,
  "-c:v",
  "libx264",
  "-pix_fmt",
  "yuv420p",
  "-crf",
  "20",
  "-movflags",
  "+faststart",
  join(out, "gallery.mp4"),
]);
execFileSync("ffmpeg", [
  ...input,
  "-vf",
  "fps=15,scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=192[p];[b][p]paletteuse=dither=sierra2_4a",
  "-loop",
  "0",
  join(out, "gallery.gif"),
]);
rmSync(dir, { recursive: true, force: true });
await browser.close();
console.log(`Still, video and GIF in ${out}`);
