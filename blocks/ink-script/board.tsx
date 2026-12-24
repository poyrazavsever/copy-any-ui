"use client";

import { RotateCcw } from "lucide-react";
import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { createInk } from "./ink";
import s from "./ink-script.module.css";
import { type Dab, SHEET, writeName } from "./stroke";

/** Seconds until ink drawn by hand has sunk into the paper. */
const LIVE = 4.2;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The same name without a graphics card. */
export function PlainName() {
  const line = writeName(5);
  return (
    <svg viewBox={`0 0 ${SHEET.w} ${SHEET.h}`} className={s.plain} aria-hidden="true">
      {line.slice(1).map((d, i) => (
        <path
          key={d.t}
          d={`M${line[i].x.toFixed(1)} ${line[i].y.toFixed(1)}L${d.x.toFixed(1)} ${d.y.toFixed(1)}`}
          strokeWidth={(d.r * 2).toFixed(1)}
        />
      ))}
    </svg>
  );
}

export function Board({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const place = useRef<HTMLDivElement>(null);
  const [plain, setPlain] = useState(false);
  const [life, setLife] = useState(0);
  const pen = useRef({ down: () => {}, move: (_x: number, _y: number) => {}, up: () => {} });
  const rewrite = useRef(() => {});

  useEffect(() => {
    const el = root.current;
    const board = canvas.current;
    const box = place.current;
    if (!el || !board || !box) return;
    const hex = getComputedStyle(el).getPropertyValue("--sec-ink").trim();
    const ink = createInk(
      board,
      [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255),
    );
    if (!ink) {
      setPlain(true);
      return;
    }

    const script = writeName();
    const written = script[script.length - 1].t;
    let name: Dab[] = [];
    let scale = 1;
    let frame = 0;
    let shown = true;
    // Two clocks, so that both stay small numbers: one for the name, one for the hand.
    let clock = calm() || life ? 60 : 0;
    let last = 0;
    // The line is laid four times, each a little later and wider: wet ink spreads after the brush.
    const coats = [0, 0.09, 0.2, 0.36].map((late, i) => ({ late, thin: 0.88 + i * 0.04, done: 0 }));

    const brush = { x: 0, y: 0, vx: 0, vy: 0, r: 0, left: 0 };
    const aim = { x: 0, y: 0 };
    let held = false;
    let trail: Dab[] = [];

    const end = () => name[name.length - 1];
    const draw = () => {
      const tip = end();
      const dry = clock > written;
      ink.draw(clock, LIVE, scale, dry ? [tip.x, tip.y, tip.r] : [-999, -999, 1]);
    };
    const upTo = (t: number) => {
      for (const c of coats) {
        const from = c.done;
        while (c.done < name.length - 1 && name[c.done + 1].t + c.late <= t) c.done++;
        if (c.done > from)
          ink.lay(
            "name",
            name.slice(from, c.done + 1).map((d) => ({ ...d, r: d.r * c.thin })),
          );
      }
    };

    const measure = () => {
      const a = el.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      scale = b.width / SHEET.w;
      const x = b.left - a.left;
      const y = b.top - a.top;
      name = script.map((d) => ({
        x: x + d.x * scale,
        y: y + d.y * scale,
        r: d.r * scale,
        t: d.t,
      }));
      ink.resize(a.width, a.height);
      for (const c of coats) c.done = 0;
      upTo(clock);
      trail = [];
      brush.left = -99;
      draw();
      wake();
    };

    const hand = (dt: number) => {
      const wide = Math.max(9, 23 * scale);
      const fresh: Dab[] = trail.length ? [trail[trail.length - 1]] : [];
      const parts = 4;
      for (let i = 0; i < parts; i++) {
        const h = dt / parts;
        if (held) {
          brush.vx += ((aim.x - brush.x) * 210 - brush.vx * 25) * h;
          brush.vy += ((aim.y - brush.y) * 210 - brush.vy * 25) * h;
        } else {
          brush.vx *= Math.exp(-h * 9);
          brush.vy *= Math.exp(-h * 9);
        }
        brush.x += brush.vx * h;
        brush.y += brush.vy * h;
        const speed = Math.hypot(brush.vx, brush.vy);
        // Slow presses the brush wide, fast pulls it thin, letting go lifts it.
        const want = held ? wide * (0.42 + 0.95 / (1 + speed / (900 * Math.max(0.5, scale)))) : 0;
        brush.r += (want - brush.r) * (1 - Math.exp(-h * (held ? 9 : 13)));
        const d = { x: brush.x, y: brush.y, r: brush.r, t: clock + h * i };
        const before = fresh[fresh.length - 1];
        if (!before || Math.hypot(d.x - before.x, d.y - before.y) > 0.8 || d.r > before.r + 0.3)
          if (d.r > 0.8) fresh.push(d);
      }
      if (fresh.length > 1) {
        ink.lay("own", fresh);
        trail = fresh.slice(-1);
        brush.left = clock;
      }
    };

    const step = (now: number) => {
      const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
      last = now;
      clock += dt;
      upTo(clock);
      if (held || brush.r > 0.8) hand(dt);
      draw();
      const busy = clock < written + 6 || held || brush.r > 0.8 || clock - brush.left < LIVE + 0.2;
      if (!busy && brush.left > 0) {
        ink.clear("own");
        brush.left = -99;
        clock = written + 60;
        draw();
      }
      frame = busy && shown ? requestAnimationFrame(step) : 0;
    };
    function wake() {
      if (frame || !shown) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    }

    pen.current = {
      down() {
        // The line goes on from where it stopped: the end of the name, or your own last stroke.
        if (clock - brush.left > LIVE * 0.7) {
          const tip = end();
          Object.assign(brush, { x: tip.x, y: tip.y, r: tip.r });
        }
        brush.vx = 0;
        brush.vy = 0;
        trail = [];
        if (clock < written + 0.4) {
          clock = written + 0.4;
          upTo(clock);
        }
        held = true;
        wake();
      },
      move(x, y) {
        aim.x = x;
        aim.y = y;
      },
      up() {
        held = false;
      },
    };
    rewrite.current = () => {
      ink.clear("name");
      ink.clear("own");
      for (const c of coats) c.done = 0;
      brush.left = -99;
      brush.r = 0;
      trail = [];
      clock = calm() ? 60 : 0;
      upTo(clock);
      draw();
      wake();
    };

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => {
      shown = e.isIntersecting;
      if (shown) wake();
    });
    io.observe(el);
    const lost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frame);
      shown = false;
    };
    const back = () => setLife((n) => n + 1);
    board.addEventListener("webglcontextlost", lost);
    board.addEventListener("webglcontextrestored", back);
    return () => {
      board.removeEventListener("webglcontextlost", lost);
      board.removeEventListener("webglcontextrestored", back);
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(frame);
      shown = false;
    };
  }, [life]);

  const at = (e: PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    pen.current.move(e.clientX - b.left, e.clientY - b.top);
  };
  return (
    <div
      ref={root}
      className={s.board}
      onPointerDown={(e) => {
        if (e.button || (e.target as Element).closest("a, button")) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        e.preventDefault();
        at(e);
        pen.current.down();
      }}
      onPointerMove={at}
      onPointerUp={() => pen.current.up()}
      onPointerCancel={() => pen.current.up()}
    >
      <canvas ref={canvas} className={s.ink} />
      {children}
      <div ref={place} className={s.name}>
        {plain && <PlainName />}
        <noscript>
          <PlainName />
        </noscript>
      </div>
      <p className={s.draw}>
        <button type="button" onClick={() => rewrite.current()}>
          <RotateCcw aria-hidden="true" />
          Write it again
        </button>
        <span>Or hold and draw the rest yourself.</span>
      </p>
    </div>
  );
}
