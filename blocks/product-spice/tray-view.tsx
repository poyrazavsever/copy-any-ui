"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import { dice, type Grain, H, outline, slotX, Tray, W } from "./grains";
import s from "./product-spice.module.css";
import { blendOf, colourOf, css, type Mix, type Rgb, rgbOf, spiceOf } from "./spices";

/** Free space over the tray in which the grains come down, in cells. */
const SKY = 10;
const LEVELS = 6;
const sizes = {
  powder: 1.75,
  seed: 1.75,
  ball: 2,
  clove: 1.75,
  bark: 1.75,
  flake: 1.8,
  chunk: 1.75,
};
const shadesOf = (c: Rgb): Rgb[] => [
  c,
  blendOf(c, [255, 246, 214], 0.24),
  blendOf(c, [40, 0, 20], 0.24),
];

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** What the shop asks of the tray. */
export type TrayHandle = {
  pour: (id: string, slot: number, grams: number, seconds: number) => void;
  take: (id: string, grams: number) => void;
  swap: (mix: Mix) => void;
  grind: (on: boolean, mix: Mix) => void;
  grindAll: (mix: Mix) => void;
};

/** Draws grains. Each kind, shade and fineness is painted once and then stamped. */
class Stamps {
  private made = new Map<string, HTMLCanvasElement>();
  private gaps = new Map<string, string>();
  private unit = 0;
  mixes: Rgb[] = [[255, 255, 255]];

  size(unit: number) {
    if (unit === this.unit) return;
    this.unit = unit;
    this.made.clear();
  }

  /** The colour between grains like this one. */
  gap(g: Grain) {
    const level = Math.round(g.fine * LEVELS);
    const key = `${g.id}.${level}.${level ? g.mix : 0}`;
    const old = this.gaps.get(key);
    if (old) return old;
    const raw = rgbOf(spiceOf(g.id).colour);
    const mixed = blendOf(raw, this.mixes[g.mix] ?? raw, (level / LEVELS) * 0.56);
    const colour = css(blendOf(mixed, [45, 0, 20], 0.3));
    this.gaps.set(key, colour);
    return colour;
  }

  of(g: Grain) {
    const level = Math.round(g.fine * LEVELS);
    const key = `${g.id}${g.look}.${level}.${level ? g.mix : 0}`;
    const old = this.made.get(key);
    if (old) return old;
    const spice = spiceOf(g.id);
    const t = level / LEVELS;
    const rnd = dice(g.look * 991 + 17);
    const raw = shadesOf(rgbOf(spice.colour))[g.look % 3];
    const colour = blendOf(raw, this.mixes[g.mix] ?? raw, t * 0.56);
    const kind = t > 0.55 ? "powder" : spice.kind;
    const size = (sizes[kind] + (1.5 - sizes[kind]) * t) * this.unit;
    const side = Math.ceil(size * 2.4);
    const stamp = document.createElement("canvas");
    stamp.width = stamp.height = side;
    const c = stamp.getContext("2d");
    if (c) {
      const turn = rnd() * Math.PI * 2;
      const middle = side / 2;
      c.fillStyle = css(blendOf(colour, [45, 0, 20], 0.38));
      c.fill(new Path2D(outline(kind, middle, middle + size * 0.09, size, turn, dice(g.look + 5))));
      c.fillStyle = css(colour);
      c.fill(new Path2D(outline(kind, middle, middle, size, turn, dice(g.look + 5))));
      if (kind === "seed" || kind === "bark") {
        /* The rib along a seed. */
        c.strokeStyle = css(blendOf(colour, [45, 0, 20], 0.3));
        c.lineWidth = size * 0.07;
        c.beginPath();
        c.moveTo(middle - Math.cos(turn) * size * 0.6, middle - Math.sin(turn) * size * 0.6);
        c.lineTo(middle + Math.cos(turn) * size * 0.6, middle + Math.sin(turn) * size * 0.6);
        c.stroke();
      }
    }
    this.made.set(key, stamp);
    return stamp;
  }
}

export function TrayView({
  first,
  handle,
  onFine,
}: {
  first: Mix;
  handle: RefObject<TrayHandle | null>;
  /** 0 to 1, how much of the tray is ground. */
  onFine: (part: number) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const tell = useRef(onFine);
  tell.current = onFine;

  useEffect(() => {
    const el = canvas.current;
    const box = el?.parentElement;
    const c = el?.getContext("2d");
    if (!el || !box || !c) return;
    const tray = new Tray();
    const stamps = new Stamps();
    tray.fill(first);
    let frame = 0;
    let holding = false;
    let spin = 0;
    let unit = 0;

    const paint = () => {
      if (unit === 0) return;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, el.width, el.height);
      const put = (g: Grain, bigger = 1) => {
        const stamp = stamps.of(g);
        const side = stamp.width * bigger;
        c.drawImage(
          stamp,
          (g.x + g.dx + 0.5) * unit - side / 2,
          (g.y + g.dy + SKY + 0.5) * unit - side / 2,
          side,
          side,
        );
      };
      const whirl = tray.grains.filter((g) => g.mode === "swirl");
      whirl.sort((a, b) => Math.sin(a.turn) - Math.sin(b.turn));
      for (const g of whirl) if (Math.sin(g.turn) < 0) put(g, 0.92);
      /* Inside a heap it is dark between the grains, not white. */
      for (let i = W; i < W * H; i++) {
        const g = tray.cells[i];
        if (!g || !tray.cells[i - W]) continue;
        c.fillStyle = stamps.gap(g);
        c.fillRect(g.x * unit, (g.y + SKY) * unit, unit + 0.5, unit + 0.5);
      }
      /* Back rows first, so that the near grains lie on top. */
      for (const g of tray.cells) if (g) put(g);
      for (const g of tray.grains) if (g.mode === "fall") put(g);
      for (const g of whirl) if (Math.sin(g.turn) >= 0) put(g, 1.08);
      c.globalCompositeOperation = "source-atop";
      const light = c.createLinearGradient(0, el.height * 0.4, el.width * 0.06, el.height);
      light.addColorStop(0, "rgb(70 0 40 / 0)");
      light.addColorStop(1, "rgb(70 0 40 / 0.2)");
      c.fillStyle = light;
      c.fillRect(0, 0, el.width, el.height);
      /* One soft shadow of the whole heap on the enamel. */
      c.globalCompositeOperation = "destination-over";
      c.fillStyle = "rgb(110 40 90 / 0.13)";
      c.beginPath();
      c.moveTo(0, el.height);
      for (let x = 0; x < W; x += 2) {
        let y = 0;
        while (y < H && !tray.cells[y * W + x]) y++;
        c.lineTo((x + 3.4) * unit, (y + SKY + (y < H ? 0.6 : 0)) * unit);
      }
      c.lineTo(el.width, el.height);
      c.fill();
      c.globalCompositeOperation = "source-over";
    };

    let last = 0;
    let seen = true;
    const step = (time: number) => {
      const dt = Math.min(0.034, Math.max(0.001, (time - last) / 1000));
      last = time;
      spin += ((holding ? 1 : 0) - spin) * (1 - Math.exp(-dt * 3.5));
      const busy = tray.step(dt, spin);
      if (holding) tell.current(tray.fineness());
      paint();
      frame = busy && seen && !document.hidden ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (frame || !seen || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };

    const fit = () => {
      const wide = box.clientWidth * Math.min(2.5, devicePixelRatio || 1);
      if (!wide) return;
      unit = wide / W;
      el.width = Math.round(wide);
      el.height = Math.round((H + SKY) * unit);
      stamps.size(unit);
      paint();
    };
    const colourIn = (mix: Mix) => {
      const colour = colourOf(mix);
      const same = stamps.mixes.findIndex((m) => css(m) === css(colour));
      return same > 0 ? same : stamps.mixes.push(colour) - 1;
    };
    handle.current = {
      pour(id, slot, grams, seconds) {
        tray.pour(id, slot, grams, seconds, calm());
        tell.current(tray.fineness());
        if (calm()) paint();
        else wake();
      },
      take(id, grams) {
        tray.take(id, grams);
        tell.current(tray.fineness());
        wake();
        paint();
      },
      swap(mix) {
        holding = false;
        tray.clear();
        mix.forEach((p, slot) => {
          if (p) tray.pour(p.id, slot, p.grams, 0.75, calm());
        });
        tell.current(0);
        if (calm()) paint();
        else wake();
      },
      grind(on, mix) {
        if (on === holding) return;
        holding = on;
        if (on) tray.lift(colourIn(mix));
        else {
          tray.release();
          tell.current(tray.fineness());
        }
        wake();
      },
      grindAll(mix) {
        const number = colourIn(mix);
        for (const g of tray.grains) {
          g.fine = 1;
          g.mix = number;
        }
        tell.current(1);
        paint();
      },
    };
    const size = new ResizeObserver(fit);
    size.observe(box);
    const watch = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) wake();
    });
    watch.observe(box);
    document.addEventListener("visibilitychange", wake);
    fit();
    setReady(true);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      watch.disconnect();
      document.removeEventListener("visibilitychange", wake);
      handle.current = null;
    };
  }, [first, handle]);

  return (
    <div className={s.basin} data-ready={ready || undefined}>
      <Still mix={first} />
      <canvas ref={canvas} className={s.canvas} />
    </div>
  );
}

/** The same heaps as plain dots, for the first moment and for pages without scripts. */
function Still({ mix }: { mix: Mix }) {
  const [dots] = useState(() => {
    const tray = new Tray();
    tray.fill(mix);
    const rows = new Map<string, string[]>();
    for (const g of tray.cells) {
      if (!g) continue;
      const key = css(shadesOf(rgbOf(spiceOf(g.id).colour))[g.look % 3]);
      const row = rows.get(key) ?? [];
      row.push(`M${(g.x + g.dx).toFixed(1)} ${(g.y + g.dy).toFixed(1)}h1`);
      rows.set(key, row);
    }
    return [...rows].map(([colour, row]) => ({ colour, d: row.join("") }));
  });
  return (
    <svg className={s.still} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      {dots.map((row) => (
        <path key={row.colour} d={row.d} stroke={row.colour} transform="translate(0 .5)" />
      ))}
    </svg>
  );
}

export const slotShare = (slot: number) => slotX(slot) / W;
