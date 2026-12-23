"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { books } from "./books";
import s from "./sticky-story.module.css";

const START = 3;
/** The first books stand left of the open space, the rest to the right of it. */
const LEFT = 6;
const NARROW = 700;

type Spring = { x: number; v: number; to: number };
type Slot = { x: number; turn: number };
type Body = { p: Spring; x: Spring; turn: Spring; lean: Spring; nudge: Spring };

const spring = (x = 0): Spring => ({ x, v: 0, to: x });
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const rad = (deg: number) => (deg * Math.PI) / 180;

function tick(q: Spring, stiffness: number, damping: number, dt: number) {
  q.v += ((q.to - q.x) * stiffness - q.v * damping) * dt;
  q.x += q.v * dt;
}

/** Where every book stands, in scene units, measured from the middle of the shelf. */
function layout(narrow: boolean, picked: number): Slot[] {
  const slots: Slot[] = books.map(() => ({ x: 0, turn: 0 }));
  const row = (from: number, to: number, edge: number, turn: number, dir: 1 | -1) => {
    let x = edge;
    const wide = (i: number) => books[i].t / Math.cos(rad(turn)) + 7;
    for (let i = dir > 0 ? from : to; dir > 0 ? i <= to : i >= from; i += dir) {
      slots[i] = { x: x + (dir * wide(i)) / 2, turn };
      x += dir * wide(i);
    }
  };
  if (narrow) {
    // On a phone the row opens around the chosen book instead.
    row(0, picked - 1, -128, -7, -1);
    row(picked + 1, books.length - 1, 128, -7, 1);
    slots[picked] = { x: 0, turn: -7 };
  } else {
    row(0, LEFT - 1, -300, -33, -1);
    row(LEFT, books.length - 1, 436, -43, 1);
    slots[books.length - 1].turn = -56;
    slots[books.length - 1].x += 34;
  }
  return slots;
}

/** Neighbours tip into the empty slot until they would touch at the top. */
function leaning(narrow: boolean, picked: number): number[] {
  const lean = books.map(() => 0);
  if (narrow) {
    if (picked > 0) lean[picked - 1] = 5;
    if (picked < books.length - 1) lean[picked + 1] = -5;
    return lean;
  }
  const first = picked < LEFT ? 0 : LEFT;
  const last = picked < LEFT ? LEFT - 1 : books.length - 1;
  if (picked === first || picked === last) return lean;
  const tip = (Math.asin((books[picked].t + 9) / 320) * 180) / Math.PI;
  lean[picked - 1] = tip * 0.8;
  if (picked - 2 >= first) lean[picked - 2] = tip * 0.34;
  lean[picked + 1] = tip * -0.2;
  return lean;
}

export function Shelf() {
  const [picked, setPicked] = useState(START);
  const scene = useRef<HTMLDivElement>(null);
  const bookEls = useRef<(HTMLButtonElement | null)[]>([]);
  const shadowEls = useRef<(HTMLSpanElement | null)[]>([]);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  const sim = useRef({
    ready: false,
    reduced: false,
    narrow: false,
    picked: START,
    raf: 0,
    last: 0,
    bodies: books.map(
      (): Body => ({ p: spring(), x: spring(), turn: spring(), lean: spring(), nudge: spring() }),
    ),
  });

  const draw = useCallback(() => {
    const m = sim.current;
    const showTurn = m.narrow ? -84 : -77;
    m.bodies.forEach((b, i) => {
      const el = bookEls.current[i];
      const shadow = shadowEls.current[i];
      if (!el || !shadow) return;
      const { t, w } = books[i];
      // First straight out along its own spine, then across and round to the cover.
      const out = smooth(b.p.x / 0.42);
      const go = smooth((b.p.x - 0.26) / 0.74);
      const pull = out * w * 1.06 + b.nudge.x * 20;
      const a = rad(b.turn.x);
      const homeX = b.x.x + Math.sin(a) * pull;
      const homeZ = Math.cos(a) * pull;
      const showX = -w / 2 - (m.narrow ? 0 : 6);
      const x = mix(homeX, showX, go);
      const z = mix(homeZ, 96, go);
      const y = -Math.sin(clamp(b.p.x, 0, 1) * Math.PI) * 44;
      const turn = mix(b.turn.x, showTurn, go);
      const edge = (b.lean.x > 0 ? t : -t) / 2;
      const u = (v: number) => `calc(var(--u) * ${v.toFixed(2)})`;
      el.style.transform =
        `translate3d(${u(x)}, ${u(y)}, ${u(z)}) rotateY(${turn.toFixed(2)}deg) ` +
        `translateX(${u(edge)}) rotateZ(${b.lean.x.toFixed(2)}deg) translateX(${u(-edge)})`;
      shadow.style.transform = `translate3d(${u(x)}, ${u(-1)}, ${u(z)}) rotateY(${turn.toFixed(2)}deg) rotateX(90deg)`;
      shadow.style.opacity = (1 + y / 70).toFixed(2);
      // Window light comes from the front left.
      const n = rad(turn);
      el.style.setProperty(
        "--cover-shade",
        (0.5 * (1 + 0.24 * Math.cos(n) + 0.97 * Math.sin(n))).toFixed(3),
      );
      el.style.setProperty(
        "--spine-shade",
        (0.6 * (1 + 0.24 * Math.sin(n) - 0.97 * Math.cos(n))).toFixed(3),
      );
    });
  }, []);

  const wake = useCallback(() => {
    const m = sim.current;
    const all = m.bodies.flatMap((b) => [b.p, b.x, b.turn, b.lean, b.nudge]);
    if (m.reduced) {
      for (const q of all) {
        q.x = q.to;
        q.v = 0;
      }
      draw();
      return;
    }
    if (m.raf) return;
    m.last = performance.now();
    const loop = (now: number) => {
      const steps = 4;
      const dt = Math.min(0.04, (now - m.last) / 1000) / steps;
      m.last = now;
      // The next book waits until the old one has cleared the space in front of the shelf.
      const busy = m.bodies.some((b, i) => i !== m.picked && b.p.x > 0.62);
      for (let k = 0; k < steps; k++) {
        m.bodies.forEach((b, i) => {
          if (i !== m.picked || !busy) tick(b.p, 34, 11.2, dt);
          tick(b.x, 60, 14, dt);
          tick(b.turn, 60, 14, dt);
          tick(b.nudge, 220, 22, dt);
          // A book falls against its neighbour with a small knock.
          tick(b.lean, 70, 9.5, dt);
        });
      }
      draw();
      const calm = all.every((q) => Math.abs(q.to - q.x) < 0.002 && Math.abs(q.v) < 0.02);
      m.raf = calm ? 0 : requestAnimationFrame(loop);
    };
    m.raf = requestAnimationFrame(loop);
  }, [draw]);

  const arrange = useCallback(
    (index: number) => {
      const m = sim.current;
      m.picked = index;
      const slots = layout(m.narrow, index);
      const lean = leaning(m.narrow, index);
      m.bodies.forEach((b, i) => {
        b.p.to = i === index ? 1 : 0;
        b.x.to = slots[i].x;
        b.turn.to = slots[i].turn;
        b.lean.to = lean[i];
        if (i === index) b.nudge.to = 0;
      });
      wake();
    },
    [wake],
  );

  useLayoutEffect(() => {
    const el = scene.current;
    const m = sim.current;
    if (!el) return;
    m.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const measure = () => {
      const narrow = el.offsetWidth < NARROW;
      if (m.ready && narrow === m.narrow) {
        wake();
        return;
      }
      m.narrow = narrow;
      arrange(m.picked);
      for (const b of m.bodies) {
        b.x = spring(b.x.to);
        b.turn = spring(b.turn.to);
      }
      m.ready = true;
      draw();
      el.dataset.ready = "true";
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(m.raf);
      m.raf = 0;
    };
  }, [arrange, draw, wake]);

  const pick = useCallback(
    (index: number) => {
      const next = clamp(index, 0, books.length - 1);
      setPicked(next);
      arrange(next);
    },
    [arrange],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      const at = document.activeElement;
      if (!step || (at && at !== document.body && !scene.current?.contains(at))) return;
      e.preventDefault();
      pick(sim.current.picked + step);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [pick]);

  const nudge = (index: number, to: number) => {
    sim.current.bodies[index].nudge.to = index === sim.current.picked ? 0 : to;
    wake();
  };

  const book = books[picked];

  return (
    <div
      ref={scene}
      className={s.scene}
      onPointerDown={(e) => {
        swipe.current = { x: e.clientX, y: e.clientY };
        swiped.current = false;
      }}
      onPointerUp={(e) => {
        const from = swipe.current;
        swipe.current = null;
        if (!from) return;
        const dx = e.clientX - from.x;
        if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(e.clientY - from.y)) return;
        swiped.current = true;
        pick(picked + (dx < 0 ? 1 : -1));
      }}
      onPointerCancel={() => {
        swipe.current = null;
      }}
    >
      <div className={s.aside}>
        <div key={picked} className={s.note} aria-live="polite">
          <span className={s.hidden}>{book.title}. </span>
          <p className={s.text}>{book.note}</p>
          <p className={s.meta}>
            {book.author}, {book.pages} pages
          </p>
        </div>
        <div className={s.arrows}>
          <button
            type="button"
            aria-label="Previous book"
            disabled={picked === 0}
            onClick={() => pick(picked - 1)}
          >
            <ArrowLeft aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next book"
            disabled={picked === books.length - 1}
            onClick={() => pick(picked + 1)}
          >
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className={s.room}>
        <div className={s.world}>
          <span className={s.plank} />
          <span className={s.lip} />
          <span className={s.under} />
          {books.map((b, i) => (
            <span
              key={b.title}
              ref={(el) => {
                shadowEls.current[i] = el;
              }}
              className={s.shadow}
              style={{ "--t": b.t, "--w": b.w } as CSSProperties}
            />
          ))}
          {books.map((b, i) => (
            <button
              key={b.title}
              ref={(el) => {
                bookEls.current[i] = el;
              }}
              type="button"
              className={s.book}
              data-cloth={b.cloth}
              style={{ "--t": b.t, "--h": b.h, "--w": b.w } as CSSProperties}
              aria-label={`${b.title} by ${b.author}`}
              aria-pressed={i === picked}
              onClick={() => {
                if (!swiped.current) pick(i);
              }}
              onPointerEnter={(e) => e.pointerType === "mouse" && nudge(i, 1)}
              onPointerLeave={() => nudge(i, 0)}
              onFocus={() => nudge(i, 1)}
              onBlur={() => nudge(i, 0)}
            >
              <span className={s.back} />
              <span className={s.pages} />
              <span className={s.cover}>
                <span className={s.frame}>
                  <svg viewBox="0 0 100 60" className={s.mark} aria-hidden="true">
                    {b.mark}
                  </svg>
                  <span className={s.name}>{b.title}</span>
                  <span className={s.author}>{b.author}</span>
                </span>
              </span>
              <span className={s.spine}>
                <span className={s.name}>{b.title}</span>
                <span className={s.author}>{b.author}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
