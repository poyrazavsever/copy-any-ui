"use client";

import { type PointerEvent, type ReactNode, useEffect, useRef } from "react";
import s from "./article-flipbook.module.css";
import { flipKeys } from "./book";
import { drawing, H, PAGES, REST, W } from "./dive";
import { useFlip } from "./flip-context";
import { makePictures, readTones } from "./paint";

/** Runs a canvas at the size it is shown, and again whenever that size changes. */
function useCanvas(start: (canvas: HTMLCanvasElement) => () => void) {
  const ref = useRef<HTMLCanvasElement>(null);
  const fn = useRef(start);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let stop: (() => void) | undefined;
    const fit = () => {
      const dpr = Math.min(2, devicePixelRatio);
      const w = Math.round(el.offsetWidth * dpr);
      const h = Math.round(el.offsetHeight * dpr);
      if (!w || (stop && w === el.width && h === el.height)) return;
      stop?.();
      el.width = w;
      el.height = h;
      stop = fn.current(el);
    };
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => {
      watch.disconnect();
      stop?.();
    };
  }, []);
  return ref;
}

/** The edge of the same book, laid out flat: run a finger along it and the pages lean over. */
export function Edge({ label }: { label: string }) {
  const flip = useFlip();
  const grip = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const track = useRef<[number, number][]>([]);
  const canvas = useCanvas((el) => {
    const g = el.getContext("2d");
    if (!g) return () => {};
    const tones = readTones(el);
    const lean = new Float32Array(PAGES).map((_, i) => (i < flip.where() ? -1 : 1));
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const dpr = el.width / el.offsetWidth;
    return flip.listen(({ page, dt }) => {
      let busy = false;
      const { width: w, height: h } = el;
      g.clearRect(0, 0, w, h);
      const gap = (w - 28 * dpr) / (PAGES - 1);
      for (let i = 0; i < PAGES; i++) {
        const want = i < page ? -1 : i === page ? 0 : 1;
        const off = want - lean[i];
        lean[i] =
          calm.matches || Math.abs(off) < 0.004 ? want : lean[i] + off * (1 - Math.exp(-dt * 16));
        if (lean[i] !== want) busy = true;
        const x = 14 * dpr + gap * i;
        const up = 1 - Math.abs(lean[i]);
        g.strokeStyle = i === page ? tones.hot : tones.ink;
        g.globalAlpha = i === page ? 1 : i < page ? 0.95 : 0.36;
        g.lineWidth = (i === page ? 4 : 2) * dpr;
        g.beginPath();
        g.moveTo(x, h - 4 * dpr);
        g.quadraticCurveTo(x, h * 0.5, x + lean[i] * 9 * dpr, h * (0.3 - up * 0.26) + 2 * dpr);
        g.stroke();
      }
      g.globalAlpha = 1;
      if (grip.current) grip.current.setAttribute("aria-valuenow", String(page + 1));
      return busy;
    });
  });

  const at = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return ((e.clientX - box.left - 14) / (box.width - 28)) * (PAGES - 1);
  };
  return (
    <div
      ref={grip}
      className={s.edgeStrip}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={1}
      aria-valuemax={PAGES}
      aria-valuenow={REST + 1}
      onKeyDown={flipKeys(flip)}
      onPointerDown={(e) => {
        if (e.button) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        held.current = true;
        track.current = [[e.timeStamp, at(e)]];
        flip.hold();
        flip.move(at(e));
      }}
      onPointerMove={(e) => {
        if (!held.current) return;
        track.current = [
          ...track.current.filter(([t]) => e.timeStamp - t < 90),
          [e.timeStamp, at(e)],
        ];
        flip.move(at(e));
      }}
      onPointerUp={(e) => {
        if (!held.current) return;
        held.current = false;
        const [a, b] = [track.current[0], track.current[track.current.length - 1]];
        const quick = b[0] > a[0] && e.timeStamp - b[0] < 70;
        flip.letGo(quick ? ((b[1] - a[1]) / (b[0] - a[0])) * 1000 : 0);
      }}
      onPointerCancel={() => {
        if (held.current) flip.letGo(0);
        held.current = false;
      }}
    >
      <canvas ref={canvas} />
    </div>
  );
}

/** Two dots that take turns, one turn a page. What you see depends on nothing but the pace. */
export function Dots({ children }: { children: ReactNode }) {
  const flip = useFlip();
  const root = useRef<HTMLDivElement>(null);
  useEffect(
    () =>
      flip.listen(({ page, speed }) => {
        const el = root.current;
        if (!el) return false;
        el.dataset.on = page % 2 ? "right" : "left";
        const see = speed < 0.5 ? "" : speed < 7 ? "turns" : speed < 26 ? "moves" : "both";
        if (el.dataset.see !== see) el.dataset.see = see;
        return false;
      }),
    [flip],
  );
  return (
    <figure className={s.figure}>
      <div className={s.dots} ref={root} data-on="right" data-see="">
        <div className={s.pair} aria-hidden="true">
          <i />
          <i />
        </div>
        <ol>
          <li data-is="turns">
            <b>Slow</b> One dot, then another
          </li>
          <li data-is="moves">
            <b>Quicker</b> One dot, jumping
          </li>
          <li data-is="both">
            <b>Very fast</b> Two dots at once
          </li>
        </ol>
      </div>
      <Edge label="Turn the pages to make the two dots take turns" />
      {children}
    </figure>
  );
}

/** The same strip of drawings twice: pulled past in one go, and stopped at every page. */
export function Windows({ children }: { children: ReactNode }) {
  const flip = useFlip();
  const make = (slides: boolean) => (el: HTMLCanvasElement) => {
    const g = el.getContext("2d");
    if (!g) return () => {};
    const { width: w, height: h } = el;
    const tones = readTones(el);
    const scale = Math.max(w / W, h / H);
    const picture = makePictures(tones, scale, 8, false);
    const lap = (page: number) => picture(((page % PAGES) + PAGES) % PAGES);
    let old = "";
    return flip.listen(({ at, page, speed }) => {
      const key = slides ? `${at.toFixed(3)} ${speed.toFixed(1)}` : String(page);
      if (key === old) return false;
      old = key;
      const pw = W * scale;
      const dx = (w - pw) / 2;
      const dy = (h - H * scale) * 0.7;
      g.globalAlpha = 1;
      if (!slides) {
        g.drawImage(lap(page), dx, dy);
        return false;
      }
      /* What the eye collects in a twentieth of a second while the strip keeps going. */
      const smear = Math.min(1.6, speed / 20);
      const many = 1 + Math.round(smear * 30);
      for (let i = 0; i < many; i++) {
        const where = at + 0.38 - (many > 1 ? (i / (many - 1)) * smear : 0);
        const base = Math.floor(where);
        g.globalAlpha = 1 / (i + 1);
        for (let k = -1; k <= 1; k++) {
          const x = dx + (base + k - where) * (pw + 26 * scale);
          if (x > w || x + pw < 0) continue;
          g.drawImage(lap(base + k), x, dy);
          g.fillStyle = tones.ink;
          g.fillRect(x + pw, 0, 26 * scale, h);
        }
      }
      return false;
    });
  };
  const slide = useCanvas(make(true));
  const stop = useCanvas(make(false));
  return (
    <figure className={s.figure}>
      <div className={s.windows}>
        <div>
          <canvas ref={slide} />
          <p>
            <b>Pulled past</b> The pictures smear
          </p>
        </div>
        <div>
          <canvas ref={stop} />
          <p>
            <b>Stopped</b> The diver moves
          </p>
        </div>
      </div>
      <Edge label="Turn the pages to compare a sliding strip with one that stops" />
      {children}
    </figure>
  );
}

/** The diver of the current page, set into the picture that holds all forty-eight places. */
export function Now({ path }: { path: string }) {
  const flip = useFlip();
  const body = useRef<SVGGElement>(null);
  useEffect(() => {
    let old = -1;
    return flip.listen(({ page }) => {
      const g = body.current;
      if (page === old || !g) return false;
      old = page;
      const parts = drawing(page).slice(-4);
      [...g.children].forEach((c, i) => {
        c.setAttribute("d", parts[i].d);
      });
      g.ownerSVGElement?.querySelectorAll(`.${path} circle`).forEach((c, i) => {
        c.toggleAttribute("data-now", i === page);
      });
      return false;
    });
  }, [flip, path]);
  const first = drawing(REST).slice(-4);
  return (
    <g ref={body}>
      {first.map((p, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: four fixed parts of one body
        <path key={i} className={s[p.tone]} d={p.d} />
      ))}
    </g>
  );
}
