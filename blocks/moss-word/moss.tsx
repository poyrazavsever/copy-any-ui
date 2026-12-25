"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { type Bed, growBed, seeded } from "./bed";
import s from "./moss-word.module.css";
import { drawRoof, ridgeMoss } from "./roof";
import { bladeFrag, bladeVert, flowerFrag, flowerVert, program } from "./shaders";

const CELL = 14; // px between two points of the bend field
const MAX_FLOWERS = 96;

/** The first flowers: place across the word, place down it, size, kind (0 daisy, 1 coral, 2 butter), turn. */
const FIRST = [
  [0.055, 0.2, 1.05, 0, 0.2],
  [0.095, 0.33, 0.62, 0, 1.1],
  [0.215, 0.79, 0.8, 1, 0.5],
  [0.3, 0.3, 0.6, 2, 0.1],
  [0.455, 0.72, 1.1, 0, 0.9],
  [0.49, 0.58, 0.6, 0, 0.4],
  [0.6, 0.17, 0.85, 1, 0.2],
  [0.725, 0.76, 0.62, 2, 0.8],
  [0.8, 0.22, 0.7, 0, 0.3],
  [0.94, 0.17, 1, 0, 0.7],
];

type Flower = { x: number; y: number; r: number; kind: number; turn: number; born: number };

/** Colour of a custom property as three numbers from 0 to 1. */
function readColor(el: Element, name: string): [number, number, number] {
  const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!c) return [0.2, 0.4, 0.1];
  c.fillStyle = getComputedStyle(el).getPropertyValue(name).trim();
  c.fillRect(0, 0, 1, 1);
  const d = c.getImageData(0, 0, 1, 1).data;
  return [d[0] / 255, d[1] / 255, d[2] / 255];
}

/** Opens with a small overshoot, like a petal finding its place. */
const openAt = (t: number) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const u = t - 1;
  return 1 + 2.4 * u * u * u + 1.4 * u * u;
};

/**
 * A word made of living moss on a tiled roof. Thousands of blades stand inside the letters and along the ridge; a grid
 * of small springs bends them where the pointer strokes, and holding still makes flowers come up.
 */
export function MossRoof({ word, children }: { word: string[]; children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const under = useRef<HTMLCanvasElement>(null);
  const over = useRef<HTMLCanvasElement>(null);
  const touch = useRef<HTMLDivElement>(null);
  const sign = useRef<HTMLDivElement>(null);
  const plantSome = useRef<() => void>(() => {});

  useEffect(() => {
    const box = stage.current;
    const ground = under.current;
    const canvas = over.current;
    const pad = touch.current;
    const plain = sign.current;
    if (!box || !ground || !canvas || !pad || !plain) return;
    const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
    if (!gl) return; // the plain green word stays
    const blade = program(gl, bladeVert, bladeFrag);
    const bloom = program(gl, flowerVert, flowerFrag);
    if (!blade || !bloom) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const uniforms = (p: WebGLProgram, names: string[]) =>
      Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)]));
    const ub = uniforms(blade, [
      ..."uSize uField uTime uGust uGustX uGrow uScale uDark uMid uTip".split(" "),
    ]);
    const uf = uniforms(bloom, [..."uSize uField uGust uGustX".split(" ")]);

    const layout = (stride: number, parts: [number, number, number][]) => {
      const vao = gl.createVertexArray();
      const buffer = gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      for (const [slot, size, offset] of parts) {
        gl.enableVertexAttribArray(slot);
        gl.vertexAttribPointer(slot, size, gl.FLOAT, false, stride * 4, offset * 4);
        gl.vertexAttribDivisor(slot, 1);
      }
      return { vao, buffer };
    };
    const bladeSet = layout(8, [
      [0, 4, 0],
      [1, 4, 4],
    ]);
    const flowerSet = layout(6, [
      [0, 4, 0],
      [1, 2, 4],
    ]);
    const flowerData = new Float32Array(MAX_FLOWERS * 6);

    const field = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, field);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);

    let bed: Bed | null = null;
    let width = 0;
    let height = 0;
    let letter = 0;
    // The word in its own level frame: where it starts on the page, its slope, size and first and last line.
    let frameOf = { x: 0, y: 0, cos: 1, sin: 0, w: 1, top: 0, ridge: 1, rows: 1, size: 1 };
    let cols = 1;
    let rows = 1;
    let bend = new Float32Array(4); // x, y shown; the other two channels stay empty
    let speed = new Float32Array(2);
    let lay = new Float32Array(2); // where combed blades would like to stay for a while
    let flowers: Flower[] = [];
    const rand = seeded(23);

    const put = (x: number, y: number, r: number, kind: number, turn: number, born: number) => {
      flowers.push({ x, y, r, kind, turn, born });
      if (flowers.length > MAX_FLOWERS) flowers.shift();
    };

    const measure = () => {
      const b = box.getBoundingClientRect();
      if (!b.width || (b.width === width && b.height === height)) return;
      const spans = [...box.querySelectorAll<HTMLElement>("[data-letter]")];
      const before = frameOf;
      const moved = flowers;
      width = b.width;
      height = b.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = ground.width = Math.round(width * dpr);
      canvas.height = ground.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);

      const css = getComputedStyle(spans[0]);
      letter = Number.parseFloat(css.fontSize);
      const font = `${css.fontWeight} ${letter}px ${css.fontFamily}`;
      const glyphs = spans.map((el) => {
        return {
          t: el.textContent ?? "",
          x: el.offsetLeft,
          y: el.offsetTop,
          w: el.offsetWidth,
          h: el.offsetHeight,
        };
      });
      const slope = (Number.parseFloat(css.getPropertyValue("--slope")) * Math.PI) / 180;
      const pen = document.createElement("canvas").getContext("2d");
      if (!pen) return;
      pen.font = font;
      const tall = pen.measureText("F");
      const line = (g: (typeof glyphs)[number]) =>
        g.y +
        (g.h - tall.fontBoundingBoxAscent - tall.fontBoundingBoxDescent) / 2 +
        tall.fontBoundingBoxAscent;
      const end = glyphs[glyphs.length - 1];
      frameOf = {
        x: plain.offsetLeft,
        y: plain.offsetTop,
        cos: Math.cos(slope),
        sin: Math.sin(slope),
        w: Math.max(...glyphs.map((g) => g.x + g.w)),
        top: line(glyphs[0]) - tall.actualBoundingBoxAscent,
        ridge: line(end) + letter * 0.045,
        rows: end.y > glyphs[0].y + letter * 0.5 ? 2 : 1,
        size: letter,
      };
      const f = frameOf;
      // The roof runs past both sides of the page, whatever the slope.
      const reach = { ridge: f.ridge, letter, from: -f.x - letter, to: width - f.x + letter };
      const enter = (c: CanvasRenderingContext2D) => {
        c.translate(f.x, f.y);
        c.rotate(slope);
      };
      const write = (c: CanvasRenderingContext2D) => {
        c.font = font;
        for (const g of glyphs) c.fillText(g.t, g.x, line(g));
        // Only as far as the stem of the last letter, so it does not grow a foot.
        ridgeMoss(c, { ridge: f.ridge, letter, start: glyphs[0].x, end: end.x + end.w * 0.42 });
      };

      const mask = document.createElement("canvas");
      const scale = Math.min(1, 900 / width);
      mask.width = Math.ceil(width * scale);
      mask.height = Math.ceil(height * scale);
      const mc = mask.getContext("2d", { willReadFrequently: true });
      const gc = ground.getContext("2d");
      if (!mc || !gc) return;
      mc.scale(scale, scale);
      enter(mc);
      write(mc);
      bed = growBed(mc, scale, width, height, letter);

      // The hand only finds the moss, not the sky around it.
      const room = letter * 0.06;
      pad.style.clipPath = `polygon(${[
        toPage(0, f.top - room),
        toPage(f.w, f.top - room),
        toPage(reach.to, f.ridge - room),
        toPage(reach.to, f.ridge + letter * 0.75),
        toPage(reach.from, f.ridge + letter * 0.75),
        toPage(reach.from, f.ridge - room),
        toPage(0, f.ridge - room),
      ]
        .map(([x, y]) => `${x}px ${y}px`)
        .join(",")})`;

      // The tiles, the shadow the moss drops on them, and the soil under the blades.
      const look = getComputedStyle(box);
      const shadow = look.getPropertyValue("--sec-shadow").trim();
      gc.setTransform(dpr, 0, 0, dpr, 0, 0);
      enter(gc);
      drawRoof(gc, { ...reach, down: height }, look.getPropertyValue("--sec-tile").trim(), shadow);
      gc.save();
      gc.beginPath();
      gc.rect(reach.from, f.ridge, reach.to - reach.from, height);
      gc.clip();
      gc.fillStyle = look.getPropertyValue("--sec-moss-root").trim();
      for (const [y, blur, alpha] of [
        [0.075, 0.13, 0.34],
        [0.028, 0.035, 0.5],
      ]) {
        gc.shadowColor = `color-mix(in srgb, ${shadow} ${alpha * 100}%, transparent)`;
        gc.shadowBlur = letter * blur * dpr;
        gc.shadowOffsetY = letter * y * dpr;
        gc.shadowOffsetX = letter * y * 0.35 * dpr;
        write(gc);
      }
      gc.restore();
      gc.fillStyle = look.getPropertyValue("--sec-moss-root").trim();
      write(gc);

      gl.bindBuffer(gl.ARRAY_BUFFER, bladeSet.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, bed.blades, gl.STATIC_DRAW);
      cols = Math.ceil(width / CELL) + 1;
      rows = Math.ceil(height / CELL) + 1;
      bend = new Float32Array(cols * rows * 4);
      speed = new Float32Array(cols * rows * 2);
      lay = new Float32Array(cols * rows * 2);

      // After a resize the flowers keep their place in the word.
      flowers = moved.flatMap((p) => {
        const [x, y] = [p.x - before.x, p.y - before.y];
        const k = letter / before.size;
        const at = toPage(
          (x * before.cos + y * before.sin) * k,
          (y * before.cos - x * before.sin - before.ridge) * k + f.ridge,
        );
        const spot = { ...p, x: at[0], y: at[1], r: p.r * k };
        return bed && bed.depth(...at) > 0.3 ? [spot] : [];
      });
      // The word has just folded into two rows, or back: start with the first flowers again.
      if (!flowers.length || before.rows !== f.rows) {
        flowers = [];
        plantFirst();
      }
    };

    /** From the level frame of the word to the page. */
    const toPage = (x: number, y: number): [number, number] => [
      frameOf.x + x * frameOf.cos - y * frameOf.sin,
      frameOf.y + x * frameOf.sin + y * frameOf.cos,
    ];
    /** A place on the word, 0 to 1 across and down; two by two, its right half is the second row. */
    const onWord = (u: number, v: number) => {
      const { w, top, ridge, rows: lines } = frameOf;
      const second = u >= 0.5 ? 0.5 : 0;
      return lines === 2
        ? toPage((u % 0.5) * 2 * w, top + (v / 2 + second) * (ridge - top))
        : toPage(u * w, top + v * (ridge - top));
    };

    const plantFirst = () => {
      for (const [i, [u, v, size, kind, turn]] of FIRST.entries()) {
        const spot = nearest(...onWord(u, v));
        const r = letter * 0.062 * size;
        if (spot && flowers.every((f) => Math.hypot(f.x - spot[0], f.y - spot[1]) > f.r + r))
          put(spot[0], spot[1], r, kind, turn, now + 0.75 + i * 0.07);
      }
    };

    /** The closest place on the moss, looking outward in a spiral. */
    const nearest = (x: number, y: number): [number, number] | null => {
      for (let i = 0; i < 160; i++) {
        const r = letter * 0.012 * Math.sqrt(i) * 2;
        const px = x + Math.cos(i * 2.4) * r;
        const py = y + Math.sin(i * 2.4) * r;
        if (bed && bed.depth(px, py) > 0.72) return [px, py];
      }
      return null;
    };

    // ---------- the hand ----------
    const hand = { x: 0, y: 0, px: 0, py: 0, inside: false, down: false, held: 0, next: 0 };
    let now = 0;
    let last = 0;
    let frame = 0;
    let visible = true;
    let touched = 0; // the last time somebody did something
    let grow = still.matches ? 1 : 0;

    const stir = (dt: number) => {
      const vx = (hand.x - hand.px) / dt;
      const vy = (hand.y - hand.py) / dt;
      const reach = letter * 0.21;
      const steps = Math.min(
        12,
        Math.ceil(Math.hypot(hand.x - hand.px, hand.y - hand.py) / (reach * 0.4)) || 1,
      );
      const fast = Math.hypot(vx, vy);
      const k = fast ? Math.min(fast / (letter * 1.3), 1) / fast : 0;
      if (hand.inside && fast)
        for (let n = 1; n <= steps; n++) {
          const cx = hand.px + ((hand.x - hand.px) * n) / steps;
          const cy = hand.py + ((hand.y - hand.py) * n) / steps;
          const c0 = Math.max(0, Math.floor((cx - reach) / CELL));
          const c1 = Math.min(cols - 1, Math.ceil((cx + reach) / CELL));
          const r0 = Math.max(0, Math.floor((cy - reach) / CELL));
          const r1 = Math.min(rows - 1, Math.ceil((cy + reach) / CELL));
          for (let r = r0; r <= r1; r++)
            for (let c = c0; c <= c1; c++) {
              const dx = c * CELL - cx;
              const dy = r * CELL - cy;
              const q = 1 - (dx * dx + dy * dy) / (reach * reach);
              if (q <= 0) continue;
              const f = Math.min(1, q * q * 1.5 * (0.35 + 0.65 / steps));
              const i = (r * cols + c) * 2;
              // Mostly the way the hand goes, a little out to the sides, like fingers through fur.
              const tx = vx * k * 2.3 + (dx / reach) * 0.35;
              const ty = vy * k * 2.3 + (dy / reach) * 0.35;
              lay[i] += (tx - lay[i]) * f;
              lay[i + 1] += (ty - lay[i + 1]) * f;
            }
        }
      hand.px = hand.x;
      hand.py = hand.y;
    };

    /** Moves the springs on; true while anything still moves. */
    const settle = (dt: number) => {
      const relax = Math.exp(-dt / 1.7);
      const n = Math.max(1, Math.ceil(dt / 0.012));
      const h = dt / n;
      let most = 0;
      for (let i = 0, j = 0; i < lay.length; i += 2, j += 4) {
        for (let a = 0; a < 2; a++) {
          let p = bend[j + a];
          let v = speed[i + a];
          const goal = lay[i + a];
          if (p === 0 && v === 0 && goal === 0) continue;
          for (let q = 0; q < n; q++) {
            v += ((goal - p) * 210 - v * 13) * h;
            p += v * h;
          }
          const size = Math.abs(p) + Math.abs(v) * 0.05 + Math.abs(goal);
          if (size < 0.002) p = v = lay[i + a] = 0;
          else lay[i + a] = goal * relax;
          bend[j + a] = p;
          speed[i + a] = v;
          if (size > most) most = size;
        }
      }
      return most > 0.002;
    };

    const paint = (gust: number, gustX: number) => {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!bed) return;
      gl.bindTexture(gl.TEXTURE_2D, field);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, cols, rows, 0, gl.RGBA, gl.FLOAT, bend);
      gl.disable(gl.BLEND);
      // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
      gl.useProgram(blade);
      gl.uniform2f(ub.uSize, width, height);
      gl.uniform1f(ub.uTime, now);
      gl.uniform1f(ub.uGust, gust);
      gl.uniform1f(ub.uGustX, gustX);
      gl.uniform1f(ub.uGrow, grow);
      gl.uniform1f(ub.uScale, letter / 368);
      gl.uniform3fv(ub.uDark, dark);
      gl.uniform3fv(ub.uMid, mid);
      gl.uniform3fv(ub.uTip, tip);
      gl.bindVertexArray(bladeSet.vao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 7, bed.count);

      let n = 0;
      for (const f of flowers) {
        const open = still.matches ? 1 : openAt((now - f.born) / 0.75);
        if (open <= 0) continue;
        flowerData.set([f.x, f.y, f.r, open, f.kind, f.turn + (1 - open) * 0.9], n * 6);
        n++;
      }
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
      gl.useProgram(bloom);
      gl.uniform2f(uf.uSize, width, height);
      gl.uniform1f(uf.uGust, gust);
      gl.uniform1f(uf.uGustX, gustX);
      gl.bindVertexArray(flowerSet.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, flowerSet.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, flowerData.subarray(0, n * 6), gl.DYNAMIC_DRAW);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    };

    const dark = readColor(box, "--sec-moss-root");
    const mid = readColor(box, "--sec-moss");
    const tip = readColor(box, "--sec-moss-tip");
    let timer = 0;

    const tick = (t: number) => {
      frame = 0;
      const dt = Math.min(0.05, Math.max(0.001, t / 1000 - last));
      last = t / 1000;
      now += dt;
      if (still.matches) grow = 1;
      else grow = Math.min(1, grow + dt / 1.7);

      if (!still.matches) stir(dt);
      const moving = settle(dt);

      // Hold: flowers come up around the finger, further and further out.
      if (hand.down && bed) {
        hand.held += dt;
        while (hand.held > hand.next) {
          const far = letter * 0.035 * Math.sqrt((hand.next - 0.22) * 22);
          const a = rand() * 6.283;
          const x = hand.x + Math.cos(a) * far;
          const y = hand.y + Math.sin(a) * far;
          const size = letter * (0.028 + rand() * 0.03);
          const free = flowers.every((f) => Math.hypot(f.x - x, f.y - y) > (f.r + size) * 0.62);
          if (free && bed.depth(x, y) > 0.5)
            put(x, y, size, [0, 0, 1, 2][Math.floor(rand() * 4)], a, now);
          hand.next += 0.055;
        }
      }

      // A slow wind: one gust every eight seconds, none once the page has been left alone.
      const cycle = (now - 2.6) % 8;
      const gusty = !still.matches && now > 2.6 && cycle < 4.2;
      paint(gusty ? Math.sin((cycle / 4.2) * Math.PI) : 0, -0.25 + (cycle / 4.2) * 1.5);
      if (grow > 0) box.dataset.grown = "";

      const opening = flowers.some((f) => now - f.born < 0.8);
      const busy = moving || opening || gusty || grow < 1 || hand.down;
      if (!visible || document.hidden) return;
      if (busy) frame = requestAnimationFrame(tick);
      else if (!still.matches && now - touched < 40) {
        // Nothing moves until the next gust: sleep instead of drawing the same picture.
        const wait = now < 2.6 ? 2.6 - now : 8 - cycle;
        timer = window.setTimeout(() => {
          now += wait;
          wake();
        }, wait * 1000);
      }
    };
    const wake = () => {
      window.clearTimeout(timer);
      if (frame || !visible || document.hidden || !bed) return;
      last = performance.now() / 1000;
      frame = requestAnimationFrame(tick);
    };

    const place = (e: PointerEvent) => {
      const b = box.getBoundingClientRect();
      hand.x = e.clientX - b.left;
      hand.y = e.clientY - b.top;
      touched = now;
    };
    const enter = (e: PointerEvent) => {
      place(e);
      hand.px = hand.x;
      hand.py = hand.y;
      hand.inside = true;
      wake();
    };
    const move = (e: PointerEvent) => {
      place(e);
      wake();
    };
    const press = (e: PointerEvent) => {
      if (e.button) return;
      enter(e);
      hand.down = true;
      hand.held = 0;
      hand.next = 0.22;
    };
    const release = () => {
      hand.down = false;
    };
    const leave = () => {
      hand.inside = false;
      hand.down = false;
    };
    const quiet = (e: Event) => e.preventDefault();

    // Without a pointer: the line below plants a small drift at the next letter.
    let turn = 0;
    plantSome.current = () => {
      const spots = [0.42, 0.88, 0.16, 0.66];
      const [x, y] = onWord(spots[turn++ % spots.length], 0.5);
      for (let i = 0; i < 14; i++) {
        const a = rand() * 6.283;
        const far = letter * 0.075 * Math.sqrt(i);
        const spot = nearest(x + Math.cos(a) * far, y + Math.sin(a) * far);
        const size = letter * (0.03 + rand() * 0.03);
        if (
          spot &&
          flowers.every((f) => Math.hypot(f.x - spot[0], f.y - spot[1]) > (f.r + size) * 0.62)
        )
          put(spot[0], spot[1], size, [0, 0, 1, 2][i % 4], a, now + i * 0.06);
      }
      touched = now;
      wake();
    };

    const lost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frame);
      delete box.dataset.grown;
    };
    const resize = new ResizeObserver(() => {
      measure();
      wake();
    });
    const watch = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    });
    let gone = false;
    document.fonts.ready.then(() => {
      if (gone) return;
      resize.observe(box);
      watch.observe(box);
    });
    pad.addEventListener("pointerenter", enter);
    pad.addEventListener("pointermove", move);
    pad.addEventListener("pointerdown", press);
    pad.addEventListener("pointerup", release);
    pad.addEventListener("pointercancel", leave);
    pad.addEventListener("pointerleave", leave);
    pad.addEventListener("contextmenu", quiet);
    canvas.addEventListener("webglcontextlost", lost);
    document.addEventListener("visibilitychange", wake);
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      resize.disconnect();
      watch.disconnect();
      pad.removeEventListener("pointerenter", enter);
      pad.removeEventListener("pointermove", move);
      pad.removeEventListener("pointerdown", press);
      pad.removeEventListener("pointerup", release);
      pad.removeEventListener("pointercancel", leave);
      pad.removeEventListener("pointerleave", leave);
      pad.removeEventListener("contextmenu", quiet);
      canvas.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", wake);
      delete box.dataset.grown;
    };
  }, []);

  return (
    <div ref={stage} className={s.stage}>
      {children}
      <button type="button" className={s.hint} onClick={() => plantSome.current()}>
        Stroke the moss. Hold it, and something flowers.
      </button>
      <div aria-hidden="true">
        <div ref={sign} className={s.word}>
          {word.map((half) => (
            <span key={half} className={s.half}>
              {[...half].map((l) => (
                <span key={l} data-letter className={s.letter}>
                  {l}
                </span>
              ))}
            </span>
          ))}
        </div>
        <canvas ref={under} className={s.canvas} />
        <canvas ref={over} className={s.canvas} />
        <div ref={touch} className={s.touch} />
      </div>
    </div>
  );
}
