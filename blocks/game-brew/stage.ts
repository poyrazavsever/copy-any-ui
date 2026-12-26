/* Draws what moves in and around the still: the liquid behind the window, the vapour in the
   glass neck, the flames and the drops. The copper itself is a picture lying on top. */

import { blend, css, hexToLab, type Pigments, type Rgb } from "./colour";
import { D, makeFluid } from "./fluid";
import type { Mix } from "./potions";

/* Places on the picture, as parts of its width and height. */
export const RATIO = 1480 / 1309;
export const WINDOW = { x: 0.295, y: 0.655, r: 0.172 };
const SPOUT = { x: 0.8352, y: 0.533 };
const TABLE = 0.93;
const BURNER = { x: 0.3125, y: 0.893 };

type P = readonly [number, number];
const bend = (p: readonly P[], t: number): [number, number] => {
  const q = 1 - t;
  const f = (d: 0 | 1) =>
    q ** 3 * p[0][d] + 3 * q * q * t * p[1][d] + 3 * q * t * t * p[2][d] + t ** 3 * p[3][d];
  return [(f(0) + 3.3) / 6.4, (5.24 - f(1)) / 5.66];
};
const first: P[] = [
  [-1.3, 4.26],
  [-1.3, 5.14],
  [-0.4, 5.1],
  [0.32, 4.36],
];
const second: P[] = [
  [0.32, 4.36],
  [0.98, 3.68],
  [2.05, 3.55],
  [2.05, 2.32],
];
/** A point in the glass of the neck: 0 where it leaves the copper, 1 where it enters it again. */
const neck = (s: number) => {
  const t = 0.32 + s * 0.47;
  return t < 0.5 ? bend(first, t * 2) : bend(second, t * 2 - 1);
};

export type View = {
  mix: Mix;
  /** How full the pot is, 0 to 1. */
  full: number;
  temp: number;
  flame: number;
  dripping: boolean;
  /** Seconds until the next drop lands. */
  wait: number;
  kind: "misty" | "shine" | "dull";
  bottle: boolean;
  /** How full the bottle is, 0 to 1. */
  caught: number;
};

export type Stage = ReturnType<typeof makeStage>;

const FALL = 0.36;
const REST = 40_000;

export function makeStage(root: HTMLElement, liquid: HTMLCanvasElement, air: HTMLCanvasElement) {
  const style = getComputedStyle(root);
  const lab = (name: string) => hexToLab(style.getPropertyValue(name).trim());
  const pigments: Pigments = [lab("--sec-wild"), lab("--sec-bloom"), lab("--sec-ember")];
  const water: Rgb = lab("--sec-water");
  const flameColour = style.getPropertyValue("--sec-flame").trim();
  const mist = style.getPropertyValue("--sec-fg").trim();
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const fluid = makeFluid(pigments, water);
  const inside = liquid.getContext("2d") as CanvasRenderingContext2D;
  const above = air.getContext("2d") as CanvasRenderingContext2D;
  const cell = new OffscreenCanvas(D, D);
  const cellInk = cell.getContext("2d") as OffscreenCanvasRenderingContext2D;

  let view: View | null = null;
  let stamp = 0;
  let level = 0.5;
  let aim = [0, 0, 0];
  let frame = 0;
  let last = 0;
  let clock = 0;
  let awake = performance.now();
  let seen = true;
  let wide = 0;
  let size = 0;
  let scale = 1;

  const wave = new Float32Array(40);
  const rise = new Float32Array(40);
  const bubbles: { x: number; y: number; r: number; wob: number }[] = [];
  const vapour = Array.from({ length: 26 }, (_, i) => ({
    s: (i * 0.618) % 1,
    side: ((i * 7) % 11) / 5.5 - 1,
    r: 0.6 + ((i * 5) % 7) / 9,
  }));
  const beads = Array.from({ length: 7 }, (_, i) => ({
    s: (i * 0.377) % 1,
    r: 0.6 + ((i * 3) % 5) / 8,
  }));
  const pours: { x: number; at: number; of: Mix }[] = [];
  const rings: { at: number; colour: string }[] = [];
  let landed = false;
  let settled: Mix | null = null;

  const surface = (x: number) => {
    const f = Math.max(0, Math.min(38.99, x * 39));
    const i = f | 0;
    return level + (wave[i] + (wave[i + 1] - wave[i]) * (f - i)) * 0.06;
  };

  const goal = (v: View) => 0.6 - v.full * 0.33;

  function live(dt: number) {
    if (!view) return;
    const heat = view.temp / 100;
    clock += dt;
    level += (goal(view) - level) * (1 - Math.exp(-dt * 2.2));
    fluid.level(level);
    const sum = view.mix[0] + view.mix[1] + view.mix[2];
    aim = sum ? view.mix.map((v) => (v / sum) * (0.55 + Math.min(1, sum / 9) * 1.1)) : [0, 0, 0];

    for (const p of pours) {
      const age = clock - p.at;
      if (age < 0) continue;
      const y = level + 0.03 + age * 0.62;
      const x = p.x + Math.sin(age * 9) * 0.03;
      if (y < 0.86) {
        const all = p.of[0] + p.of[1] + p.of[2];
        const ink = p.of.map((v) => (v / all) * 2.4);
        fluid.pour(x, y, ink, 0.075 - age * 0.03, 0.5);
        fluid.push(x, y, Math.sin(age * 11) * 0.09, 0.15, 0.08);
      }
    }
    while (pours.length && clock - pours[0].at > 0.9) pours.shift();
    fluid.step(dt, heat * heat * 0.9 + heat * 0.12, aim);

    for (let n = 0; n < 2; n++)
      for (let i = 0; i < 40; i++) {
        const l = wave[i ? i - 1 : 0];
        const r = wave[i < 39 ? i + 1 : 39];
        rise[i] = (rise[i] + (l + r - 2 * wave[i]) * 0.22 - wave[i] * 0.012) * 0.985;
      }
    for (let i = 0; i < 40; i++) {
      wave[i] += rise[i];
      rise[i] += (Math.random() - 0.5) * 0.012 * heat;
    }

    if (Math.random() < dt * (1 + heat * heat * 46) && bubbles.length < 46)
      bubbles.push({
        x: 0.5 + (Math.random() - 0.5) * 0.66,
        y: 0.9,
        r: 0.006 + Math.random() ** 2 * (0.01 + heat * 0.022),
        wob: Math.random() * 6,
      });
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.y -= dt * (0.16 + b.r * 9 + heat * 0.1);
      b.x += Math.sin(clock * 5 + b.wob) * dt * 0.04;
      if (b.y < surface(b.x) + b.r) {
        rise[Math.round(Math.max(0, Math.min(1, b.x)) * 39)] -= b.r * 9;
        bubbles.splice(i, 1);
      }
    }
    for (const p of vapour) p.s = (p.s + dt * (0.03 + heat * 0.2)) % 1;
    for (const b of beads) b.s = (b.s + dt * heat * (0.03 + b.s * 0.22)) % 1;
  }

  function drawPot() {
    if (!view) return;
    const c = inside;
    const heat = view.temp / 100;
    const n = size;
    c.clearRect(0, 0, n, n);
    c.save();
    c.beginPath();
    c.arc(n / 2, n / 2, n * 0.497, 0, 7);
    c.clip();
    const tint = blend(view.mix, pigments);
    const has = view.mix[0] + view.mix[1] + view.mix[2] > 0;
    const back = c.createLinearGradient(0, 0, 0, n * level);
    back.addColorStop(0, css([0.13, -0.02, -0.02]));
    back.addColorStop(1, css(has ? [0.34, tint[1] * 0.45, tint[2] * 0.45] : [0.24, -0.03, -0.02]));
    c.fillStyle = back;
    c.fillRect(0, 0, n, n);
    /* Steam over the surface. */
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 7; i++) {
      const s = (clock * (0.09 + heat * 0.12) + i / 7) % 1;
      const x = n * (0.2 + ((i * 0.37) % 0.62) + Math.sin(clock * 0.6 + i * 2) * 0.05);
      const y = n * (level - s * level * 0.95);
      const r = n * (0.1 + s * 0.13);
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      const k = Math.sin(s * Math.PI) * (0.03 + heat * 0.16);
      g.addColorStop(
        0,
        `color-mix(in srgb, ${mist} ${Math.max(0, k * 100).toFixed(1)}%, transparent)`,
      );
      g.addColorStop(1, "transparent");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    c.globalCompositeOperation = "source-over";

    cellInk.putImageData(fluid.paint(heat), 0, 0);
    c.save();
    c.beginPath();
    c.moveTo(0, n);
    for (let i = 0; i <= 39; i++) c.lineTo((i / 39) * n, surface(i / 39) * n);
    c.lineTo(n, n);
    c.clip();
    c.imageSmoothingQuality = "high";
    c.drawImage(cell, 0, 0, n, n);
    for (const b of bubbles) {
      const x = b.x * n;
      const y = b.y * n;
      const r = b.r * n;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fillStyle = "rgb(255 255 255 / .1)";
      c.fill();
      c.beginPath();
      c.arc(x, y, r * 0.86, 2.6, 5.2);
      c.lineWidth = Math.max(1, r * 0.24);
      c.strokeStyle = "rgb(255 255 255 / .62)";
      c.stroke();
    }
    c.restore();

    /* The skin of the liquid, seen a little from above. */
    c.beginPath();
    for (let i = 0; i <= 39; i++) c.lineTo((i / 39) * n, surface(i / 39) * n);
    for (let i = 39; i >= 0; i--) {
      const x = i / 39;
      c.lineTo(x * n, (surface(x) - 0.028 * Math.sin(x * Math.PI)) * n);
    }
    c.closePath();
    c.fillStyle = css(
      has ? [Math.min(0.95, tint[0] + 0.13), tint[1] * 0.75, tint[2] * 0.75] : [0.62, -0.03, -0.02],
    );
    c.globalAlpha = 0.86;
    c.fill();
    c.restore();
  }

  const flameShape = (
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    lean: number,
  ) => {
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x - w * 1.25, y - h * 0.12, x - w * 0.7, y - h * 0.55, x + lean, y - h);
    c.bezierCurveTo(x + w * 0.75, y - h * 0.5, x + w * 1.25, y - h * 0.1, x, y);
    c.fill();
  };

  function drawAir(now: number) {
    if (!view) return;
    const c = above;
    const W = wide;
    const H = wide / RATIO;
    const heat = view.temp / 100;
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.clearRect(0, 0, W, H);
    const tint = blend(view.mix, pigments);

    /* Flames. */
    const f = view.flame / 100;
    if (f > 0.02) {
      c.save();
      c.globalCompositeOperation = "lighter";
      c.fillStyle = flameColour;
      for (let i = 0; i < 9; i++) {
        const a = (i / 8 - 0.5) * 2;
        const x = W * (BURNER.x + a * 0.052);
        const lick =
          0.78 + 0.22 * Math.sin(clock * (7 + (i % 3)) + i * 2.1) + 0.1 * Math.sin(clock * 17 + i);
        const h = H * (0.018 + f * 0.085) * lick * (1 - a * a * 0.35);
        const lean = Math.sin(clock * 5 + i * 1.7) * W * 0.004 + a * W * 0.012 * f;
        c.globalAlpha = 0.3;
        flameShape(c, x, H * BURNER.y, W * 0.0125, h, lean);
        c.globalAlpha = 0.5;
        flameShape(c, x, H * BURNER.y, W * 0.007, h * 0.55, lean * 0.4);
      }
      c.restore();
    }

    /* Vapour runs the neck and settles on the glass. */
    const steam = Math.max(0, Math.min(1, (view.temp - 12) / 50)) * (view.dripping ? 1 : 0.62);
    if (steam > 0) {
      const colour = view.dripping ? css([0.9, tint[1] * 0.35, tint[2] * 0.35]) : mist;
      c.save();
      c.beginPath();
      for (let i = 0; i <= 48; i++) {
        const back = i > 24;
        const q = (back ? 48 - i : i) / 24;
        const [x, y] = neck(q);
        const [nx, ny] = neck(Math.min(1, q + 0.02));
        const [px, py] = neck(Math.max(0, q - 0.02));
        const tx = (nx - px) * W;
        const ty = (ny - py) * H;
        const w = ((back ? -1 : 1) * W * (0.0285 - q * 0.012)) / Math.hypot(tx, ty);
        c.lineTo(x * W - ty * w, y * H + tx * w);
      }
      c.clip();
      for (const p of vapour) {
        const [x, y] = neck(p.s);
        const r = W * (0.05 - p.s * 0.022) * p.r;
        const off = p.side * W * (0.018 - p.s * 0.008);
        const g = c.createRadialGradient(
          x * W + off * 0.5,
          y * H + off,
          0,
          x * W + off * 0.5,
          y * H + off,
          r,
        );
        const k = steam * 0.4 * Math.min(1, p.s * 9, (1 - p.s) * 9);
        g.addColorStop(
          0,
          `color-mix(in srgb, ${colour} ${Math.max(0, k * 100).toFixed(1)}%, transparent)`,
        );
        g.addColorStop(1, "transparent");
        c.fillStyle = g;
        c.fillRect(x * W - r * 2, y * H - r * 2, r * 4, r * 4);
      }
      c.restore();
      c.fillStyle = colour;
      for (const b of beads) {
        const [x, y] = neck(b.s);
        c.globalAlpha = steam * 0.5 * Math.min(1, b.s * 8, (1 - b.s) * 8);
        c.beginPath();
        c.arc(
          x * W - W * 0.009 * (1 - b.s * 0.5),
          y * H + W * (0.02 - b.s * 0.007),
          W * 0.0022 * (0.7 + b.r),
          0,
          7,
        );
        c.fill();
      }
      c.globalAlpha = 1;
    }

    /* The next drop: it swells at the spout, lets go and lands when `wait` runs out. */
    if (view.dripping) {
      const wait = Math.max(0, view.wait - (now - stamp) / 1000);
      const colour =
        view.kind === "shine"
          ? css([Math.min(0.93, tint[0] + 0.06), tint[1], tint[2]])
          : view.kind === "misty"
            ? css([0.82, tint[1] * 0.12, tint[2] * 0.12])
            : css([tint[0] * 0.55, tint[1] * 0.4, tint[2] * 0.4]);
      const x = W * SPOUT.x;
      const r = W * 0.0085;
      if (wait > FALL && wait < FALL + 0.5) {
        const k = 1 - (wait - FALL) / 0.5;
        c.fillStyle = colour;
        c.beginPath();
        c.ellipse(x, H * SPOUT.y + r * k * 0.8, r * (0.4 + k * 0.5), r * (0.3 + k), 0, 0, 7);
        c.fill();
      } else if (wait <= FALL && !(wait === 0 && landed)) {
        const k = 1 - wait / FALL;
        const end = view.bottle ? TABLE - 0.03 - view.caught * 0.15 : TABLE;
        const y = H * (SPOUT.y + 0.012 + (end - SPOUT.y - 0.012) * k * k);
        if (view.kind === "shine") {
          const g = c.createRadialGradient(x, y, 0, x, y, r * 5);
          g.addColorStop(0, `color-mix(in srgb, ${colour} 55%, transparent)`);
          g.addColorStop(1, "transparent");
          c.fillStyle = g;
          c.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
        }
        c.fillStyle = colour;
        c.beginPath();
        c.moveTo(x, y - r * (1.4 + k * 1.6));
        c.quadraticCurveTo(x + r * 1.05, y - r * 0.2, x + r * 0.86, y + r * 0.35);
        c.arc(x, y + r * 0.35, r * 0.86, 0, Math.PI);
        c.quadraticCurveTo(x - r * 1.05, y - r * 0.2, x, y - r * (1.4 + k * 1.6));
        c.fill();
      }
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const k = (now - rings[i].at) / 520;
      if (k > 1) {
        rings.splice(i, 1);
        continue;
      }
      c.strokeStyle = rings[i].colour;
      c.globalAlpha = 1 - k;
      c.lineWidth = 2 * (1 - k) + 0.5;
      c.beginPath();
      c.ellipse(W * SPOUT.x, H * TABLE, W * (0.008 + k * 0.035), W * (0.002 + k * 0.008), 0, 0, 7);
      c.stroke();
      c.globalAlpha = 1;
    }
  }

  const loop = (now: number) => {
    frame = 0;
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    if (!seen || document.hidden) return;
    if (!view?.dripping && now - awake > REST) return;
    live(dt);
    drawPot();
    drawAir(now);
    frame = requestAnimationFrame(loop);
  };

  /** One finished picture, for those who asked for less movement. */
  const still = () => {
    frame = 0;
    if (view && view.mix !== settled) {
      for (let i = 0; i < 70; i++) live(0.03);
      settled = view.mix;
    }
    drawPot();
    drawAir(performance.now());
  };

  const wake = () => {
    awake = performance.now();
    if (calm.matches) {
      if (!frame) frame = requestAnimationFrame(still);
    } else if (!frame && view) {
      last = awake;
      frame = requestAnimationFrame(loop);
    }
  };

  const fit = () => {
    const w = root.clientWidth;
    if (!w) return;
    wide = w;
    scale = Math.min(2, devicePixelRatio || 1);
    size = Math.round(w * WINDOW.r * 2 * scale);
    liquid.width = size;
    liquid.height = size;
    air.width = Math.round(w * scale);
    air.height = Math.round((w / RATIO) * scale);
    if (view) {
      drawPot();
      drawAir(performance.now());
    }
    wake();
  };

  const watch = new ResizeObserver(fit);
  watch.observe(root);
  const eye = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) wake();
  });
  eye.observe(root);
  document.addEventListener("visibilitychange", wake);

  /* Stir with the pointer. */
  let hand: P | null = null;
  const stir = (e: PointerEvent) => {
    const box = liquid.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    if (hand) fluid.push(x, y, (x - hand[0]) * 5, (y - hand[1]) * 5, 0.09);
    hand = [x, y];
    wake();
  };
  const away = () => {
    hand = null;
  };
  liquid.addEventListener("pointermove", stir);
  liquid.addEventListener("pointerleave", away);

  return {
    show: (v: View) => {
      const begin = !view;
      const drop = view?.dripping && v.dripping && v.wait > view.wait;
      if (drop && !v.bottle)
        rings.push({
          at: performance.now(),
          colour: v.kind === "misty" ? mist : css(blend(v.mix, pigments)),
        });
      landed = v.wait <= 0;
      view = v;
      stamp = performance.now();
      if (begin) {
        level = goal(v);
        const sum = v.mix[0] + v.mix[1] + v.mix[2] || 1;
        fluid.fill(v.mix.map((q) => (q / sum) * 1.1));
        for (let i = 0; i < 50; i++) live(0.03);
        /* The first picture shows the pigments still finding each other. */
        v.mix.forEach((n, i) => {
          if (!n || n === Math.max(...v.mix)) return;
          const ink = [0, 1, 2].map((c) => (c === i ? 2 : 0));
          for (let k = 0; k < 16; k++) {
            fluid.pour(0.62 - k * 0.012, level + 0.05 + k * 0.022, ink, 0.05, 0.5);
            fluid.push(0.6 - k * 0.012, level + 0.1 + k * 0.02, -0.12, 0.09, 0.1);
            live(0.03);
          }
        });
        for (let i = 0; i < 14; i++) live(0.03);
        drawPot();
        drawAir(stamp);
      }
      wake();
    },
    /** Something falls in: a splash, then its colour sinks and unrolls. */
    drop: (of: Mix, x = 0.5) => {
      if (calm.matches) return;
      pours.push({ x, at: clock, of });
      const i = Math.round(x * 39);
      for (let k = -4; k <= 4; k++) {
        const j = Math.max(0, Math.min(39, i + k));
        rise[j] += (Math.abs(k) < 2 ? 0.5 : -0.24) * 0.9;
      }
      fluid.push(x, level + 0.08, 0, 0.42, 0.1);
      wake();
    },
    stop: () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      eye.disconnect();
      document.removeEventListener("visibilitychange", wake);
      liquid.removeEventListener("pointermove", stir);
      liquid.removeEventListener("pointerleave", away);
    },
  };
}
