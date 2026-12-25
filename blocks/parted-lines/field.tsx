"use client";

import { ArrowRight, X } from "lucide-react";
import { type PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import s from "./parted-lines.module.css";
import { createStrokes, PAD, POINTS } from "./strokes";

type Show = { name: string; when: string; href: string };
type Props = { id: string; name: string; line: string; shows: Show[] };

/** An opening in the field: a place, half a width, half a height, and springs that move them. */
type Eye = {
  x: number;
  y: number;
  a: number;
  b: number;
  tx: number;
  ty: number;
  tb: number;
  vb: number;
  vy: number;
  vx: number;
};
const eye = (): Eye => ({ x: 0, y: 0, a: 1, b: 0, tx: 0, ty: 0, tb: 0, vb: 0, vy: 0, vx: 0 });

const spring = (at: number, to: number, v: number, k: number, c: number, dt: number) => {
  const nv = v + ((to - at) * k - v * c) * dt;
  return [at + nv * dt, nv] as const;
};

/** The letters stand on one line and reach up to the lid of the eye: tallest in the middle. */
const reach = (i: number, n: number) => 1 + 0.92 * Math.cos(((i + 0.5) / n - 0.5) * Math.PI * 0.94);

const AWAKE = 16;

export function Field({ id, name, line, shows }: Props) {
  const [turn, setTurn] = useState(-1);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const wake = useRef<() => void>(() => {});

  const field = useRef({
    width: 0,
    height: 0,
    main: eye(),
    second: eye(),
    hand: eye(),
    shown: false,
    below: true,
    drag: null as null | { x: number; y: number; id: number; far: number },
    quiet: 0,
  });

  /** Where both eyes want to be, given the size of the screen and what is open. */
  const settle = useCallback(() => {
    const f = field.current;
    const { width: w, height: h, main, second } = f;
    const tall = w < h;
    main.a = tall ? Math.min(w * 0.62, 520) : Math.min(w * 0.44, h * 0.82);
    second.a = tall ? Math.min(w * 0.56, 420) : Math.min(w * 0.33, h * 0.56);
    const wide = tall ? h * 0.2 : h * 0.262;
    const pull = f.shown ? 1 : f.drag ? Math.min(1, f.drag.far / 170) : 0;
    const dir = f.below ? 1 : -1;
    main.tx = w / 2;
    main.ty = h * (0.5 - 0.19 * dir * pull);
    main.tb = wide * (1 - 0.1 * pull);
    second.tb = h * 0.148 * pull;
    const edge = Math.min(w / 2, second.a * 0.82 + 12);
    second.tx = Math.max(edge, Math.min(w - edge, second.tx));
    second.ty = h * (0.5 + 0.27 * dir);
  }, []);

  useEffect(() => {
    const box = root.current;
    const el = canvas.current;
    if (!box || !el) return;
    const strokes = createStrokes(el);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const f = field.current;
    let rows = 0;
    let gap = 40;
    let shift = new Float32Array(0);
    let speed = new Float32Array(0);
    let heights = new Float32Array(0);
    let sides = new Int8Array(0);
    let time = 0;
    let flow = 1;
    let frame = 0;
    let last = 0;
    let seen = true;

    /** One opening pushes a height away from its middle, less and less further out. */
    const part = (y: number, x: number, e: Eye, side: number, round: number) => {
      if (e.b < 0.5) return y;
      const u = (x - e.x) / e.a;
      if (u <= -1 || u >= 1) return y;
      const lid = e.b * Math.cos((u * Math.PI) / 2) ** round;
      const d = (y - e.y) * side;
      return y + side * lid * Math.exp(-Math.max(0, d) / (e.b * 1.28));
    };

    const wave = (r: number, x: number) =>
      (r - 5.5) * gap +
      Math.sin(x * 0.0068 + r * 0.24 + time * 0.34) * gap * 0.42 +
      Math.sin(x * 0.0147 - r * 0.17 - time * 0.23) * gap * 0.2;

    /** A row belongs to one lid as a whole, and only changes over when it is clearly on the other side. */
    const lidOf = (r: number, n: number, y: number, e: Eye, slack: number) => {
      const at = r * 3 + n;
      const d = y - e.y;
      if (!sides[at] || e.b < 0.5 || d * sides[at] < -gap * slack) sides[at] = d < 0 ? -1 : 1;
      return sides[at];
    };

    const put = () => {
      const { main, second } = f;
      const wide = f.width < f.height ? f.height * 0.2 : f.height * 0.262;
      const m = Math.max(0, main.b / wide);
      if (words.current) {
        words.current.style.transform = `translate(${main.x.toFixed(1)}px, ${main.y.toFixed(1)}px) translate(-50%, -50%) scale(${(0.4 + 0.6 * Math.min(1, m)).toFixed(3)})`;
        title.current?.style.setProperty("--open", Math.min(1.12, m).toFixed(3));
      }
      if (card.current) {
        const o = Math.max(0, Math.min(1, (second.b / (f.height * 0.148) - 0.45) / 0.45));
        card.current.style.transform = `translate(${second.x.toFixed(1)}px, ${second.y.toFixed(1)}px) translate(-50%, -50%) scale(${(0.93 + 0.07 * o).toFixed(3)})`;
        card.current.style.opacity = o.toFixed(3);
      }
    };

    const step = (dt: number, snap: boolean) => {
      const { main, second, hand } = f;
      settle();
      for (const [e, k, c] of [
        [main, 70, 13],
        [second, 95, 14],
        [hand, 260, 26],
      ] as const) {
        if (snap) {
          Object.assign(e, { x: e.tx, y: e.ty, b: e.tb, vx: 0, vy: 0, vb: 0 });
          continue;
        }
        [e.x, e.vx] = spring(e.x, e.tx, e.vx, k, c, dt);
        [e.y, e.vy] = spring(e.y, e.ty, e.vy, k, c, dt);
        [e.b, e.vb] = spring(e.b, e.tb, e.vb, k, c, dt);
        if (e.b < 0) e.b = e.vb = 0;
      }
      time += dt * flow;
      const span = f.width + PAD * 2;
      const lid = f.width < f.height ? 0.8 : 1.15;
      const dx = span / (POINTS - 1);
      for (let r = 0; r < rows; r++) {
        const one = lidOf(r, 0, wave(r, main.x), main, 0.9);
        const y2 = part(wave(r, second.x), second.x, main, one, lid);
        const two = lidOf(r, 1, y2, second, 0.9);
        const y3 = part(wave(r, hand.x), hand.x, main, one, lid);
        const three = lidOf(r, 2, part(y3, hand.x, second, two, lid), hand, 0.3);
        for (let i = 0; i < POINTS; i++) {
          const n = r * POINTS + i;
          const x = i * dx - PAD;
          const base = wave(r, x);
          let y = part(base, x, main, one, lid);
          y = part(y, x, second, two, lid);
          y = part(y, x, hand, three, 2);
          const to = y - base;
          if (snap) {
            shift[n] = to;
            speed[n] = 0;
          } else {
            speed[n] += ((to - shift[n]) * 210 - speed[n] * 19) * dt;
            shift[n] += speed[n] * dt;
          }
          heights[n * 4] = base + shift[n];
          heights[n * 4 + 2] = speed[n];
        }
        for (let i = 0; i < POINTS; i++) {
          const n = r * POINTS + i;
          const l = i ? n - 1 : n;
          const g = i < POINTS - 1 ? n + 1 : n;
          heights[n * 4 + 1] = (heights[g * 4] - heights[l * 4]) / ((g - l) * dx);
        }
      }
    };

    const show = () => {
      strokes?.draw(heights, rows, time * 9);
      put();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      f.quiet += dt;
      // Left alone, the field slows down and comes to rest.
      flow += ((f.quiet > AWAKE ? 0 : 1) - flow) * Math.min(1, dt * 1.4);
      step(dt / 2, false);
      step(dt / 2, false);
      show();
      frame = f.quiet > AWAKE + 5 ? 0 : requestAnimationFrame(tick);
    };
    const go = () => {
      f.quiet = 0;
      if (calm) {
        step(0, true);
        show();
        return;
      }
      if (frame || !seen || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const halt = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    wake.current = go;

    let first = true;
    const fit = () => {
      const w = box.clientWidth;
      const h = box.clientHeight;
      if (!w || !h) return;
      f.width = w;
      f.height = h;
      gap = Math.max(27, Math.min(56, Math.sqrt(w * h) * 0.033));
      rows = Math.ceil(h / gap) + 12;
      shift = new Float32Array(rows * POINTS);
      speed = new Float32Array(rows * POINTS);
      heights = new Float32Array(rows * POINTS * 4);
      sides = new Int8Array(rows * 3);
      if (first) f.second.tx = w * 0.62;
      const tint = getComputedStyle(el)
        .color.match(/[\d.]+/g)
        ?.slice(0, 3)
        .map((n) => Number(n) / 255) ?? [1, 1, 1];
      strokes?.plant(w, h, Math.min(2, window.devicePixelRatio || 1), rows, gap, tint);
      step(0, true);
      if (first && !calm) {
        // On arrival the eye is a little shut and opens.
        f.main.b *= 0.68;
        for (let i = 0; i < shift.length; i++) shift[i] *= 0.68;
        step(0.0001, false);
      }
      first = false;
      show();
      go();
    };
    const size = new ResizeObserver(fit);
    size.observe(box);
    const view = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) go();
      else halt();
    });
    view.observe(box);
    const tab = () => (document.hidden ? halt() : go());
    document.addEventListener("visibilitychange", tab);
    return () => {
      halt();
      size.disconnect();
      view.disconnect();
      document.removeEventListener("visibilitychange", tab);
      strokes?.dispose();
    };
  }, [settle]);

  /* ---------- the hand ---------- */

  const place = (e: PointerEvent) => {
    const r = root.current?.getBoundingClientRect();
    return { x: e.clientX - (r?.left ?? 0), y: e.clientY - (r?.top ?? 0) };
  };

  const onMove = (e: PointerEvent) => {
    const f = field.current;
    const p = place(e);
    const { hand, drag } = f;
    if (hand.b < 1) Object.assign(hand, { x: p.x, y: p.y, vx: 0, vy: 0 });
    hand.tx = p.x;
    hand.ty = p.y;
    hand.a = Math.min(210, f.width * 0.34);
    if (drag && drag.id === e.pointerId) {
      drag.far = Math.abs(p.x - drag.x);
      f.second.tx = (p.x + drag.x) / 2;
      hand.tb = 0;
    } else hand.tb = e.pointerType === "mouse" ? Math.min(74, f.height * 0.085) : 0;
    wake.current();
  };

  const onDown = (e: PointerEvent) => {
    if (e.button || (e.target instanceof Element && e.target.closest("a,button"))) return;
    const f = field.current;
    const p = place(e);
    f.drag = { ...p, id: e.pointerId, far: 0 };
    // A finger parts the field as soon as it touches it.
    if (e.pointerType !== "mouse") {
      Object.assign(f.hand, {
        x: p.x,
        y: p.y,
        tx: p.x,
        ty: p.y,
        tb: f.height * 0.07,
        a: f.width * 0.34,
      });
    }
    if (!f.shown) {
      f.below = p.y >= f.height / 2;
      Object.assign(f.second, { x: p.x, tx: p.x, y: f.height * (f.below ? 0.77 : 0.23) });
    }
    setTurn((t) => (f.shown ? t : (t + 1) % shows.length));
    e.currentTarget.setPointerCapture(e.pointerId);
    wake.current();
  };

  const onUp = (e: PointerEvent) => {
    const f = field.current;
    const { drag } = f;
    if (!drag || drag.id !== e.pointerId) return;
    f.drag = null;
    if (e.pointerType !== "mouse") f.hand.tb = 0;
    if (f.shown) {
      // Dragging again while it is open turns to the next show.
      if (drag.far > 70) setTurn((t) => (t + 1) % shows.length);
    } else if (drag.far > 70) {
      f.shown = true;
      setOpen(true);
    } else setTurn((t) => (t + shows.length - 1) % shows.length);
    wake.current();
  };

  const press = () => {
    const f = field.current;
    setTurn((t) => (t + 1) % shows.length);
    if (!f.shown) {
      f.shown = true;
      f.below = true;
      f.second.tx = f.width * 0.62;
      Object.assign(f.second, { x: f.second.tx, y: f.height * 0.77 });
      setOpen(true);
    }
    wake.current();
  };

  const close = useCallback(() => {
    field.current.shown = false;
    setOpen(false);
    next.current?.focus({ preventScroll: true });
    wake.current();
  }, []);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, close]);

  const show = shows[Math.max(0, turn)];

  return (
    <div
      ref={root}
      className={s.field}
      onPointerMove={onMove}
      onPointerDown={onDown}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerLeave={() => {
        field.current.hand.tb = 0;
        wake.current();
      }}
    >
      <canvas ref={canvas} className={s.canvas} />
      <div ref={words} className={s.words}>
        <h1 id={id} className={s.name} aria-label={name}>
          <span ref={title} aria-hidden="true">
            {[...name].map((letter, i) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: letters never change places
                key={i}
                style={{ "--reach": reach(i, name.length).toFixed(3) } as React.CSSProperties}
              >
                {letter}
              </span>
            ))}
          </span>
        </h1>
        <p className={s.line}>{line}</p>
        <button type="button" ref={next} className={s.next} onClick={press}>
          Next show
          <ArrowRight aria-hidden="true" />
        </button>
      </div>
      <div ref={card} className={s.card} data-open={open || undefined} inert={!open}>
        <h2 className={s.show}>{show.name}</h2>
        <p className={s.when}>{show.when}</p>
        <p className={s.actions}>
          <a href={show.href}>Book a seat</a>
          <button type="button" aria-label="Close" onClick={close}>
            <X aria-hidden="true" />
          </button>
        </p>
      </div>
      <p className={s.quiet} role="status">
        {open ? `Next show: ${show.name}, ${show.when}` : ""}
      </p>
    </div>
  );
}
