"use client";

import {
  type CSSProperties,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./reviews-wall.module.css";

type Tone = "ink" | "blue" | "paper" | "sun";
type Review = { name: string; stars: number; tone: Tone; text: string };

const reviews: Review[] = [
  {
    name: "Ivo P.",
    stars: 5,
    tone: "ink",
    text: "Third floor, no lift, one very heavy piano. Nobody sighed once. It was in tune when we opened the lid.",
  },
  {
    name: "Marguerite D.",
    stars: 5,
    tone: "blue",
    text: "They labelled every box by room and by shelf. I found the kettle in under a minute.",
  },
  {
    name: "Callum R.",
    stars: 5,
    tone: "paper",
    text: "Quoted 480, charged 480. After two other movers, that alone gets the five stars.",
  },
  {
    name: "Noor A.",
    stars: 4,
    tone: "paper",
    text: "Forty minutes late, so one star off. They rang ahead though, and brought pastries.",
  },
  {
    name: "Beth and Omar",
    stars: 5,
    tone: "sun",
    text: "Our cat hid inside the wardrobe. The crew waited, moved everything else first and never rushed her.",
  },
  {
    name: "Lena S.",
    stars: 5,
    tone: "blue",
    text: "Eleven years of books, packed in one morning. Still in alphabetical order.",
  },
  {
    name: "Gordon T.",
    stars: 5,
    tone: "ink",
    text: "I am 81 and was dreading it. They put my chair by the window before anything else.",
  },
  {
    name: "Priya V.",
    stars: 5,
    tone: "sun",
    text: "Not one plant lost, and I own fifty-three of them. The big fern had its own seatbelt.",
  },
];

/** Resting places: centre offset in % of the pile width (x, y) and angle. m* is the phone layout. */
const slots = [
  { x: 26.5, y: 0, r: 7, mx: 21, my: -40, mr: 8 },
  { x: 7, y: -11.5, r: -8, mx: 23, my: 2, mr: 6 },
  { x: -25, y: -6.5, r: -11, mx: -20, my: -34, mr: -9 },
  { x: 12, y: 10.5, r: 2, mx: 14, my: 35, mr: -3 },
  { x: -10.5, y: 6.5, r: -5, mx: -17, my: 12, mr: -7 },
];
const NARROW = 640;
const VISIBLE = slots.length;

type Card = { key: number; review: number; slot: number };

/** One sheet of paper. x/y are px from the pile centre, h is the height above the pile (0 to 1). */
type Body = {
  slot: number;
  z: number;
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  vr: number;
  hx: number; // home
  hy: number;
  hr: number;
  h: number;
  hTarget: number;
  toss: null | { t: number; dur: number; x: number; y: number; r: number; landed: boolean };
  leaving: number; // 0 = no, otherwise progress
  moved: boolean;
  drag: null | { dx: number; dy: number; px: number; py: number; time: number };
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const easeOut = (t: number) => 1 - (1 - t) ** 3;

function Star({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className={off ? s.starOff : undefined} aria-hidden="true">
      <path
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
        d="M10 2.2l2.35 4.95 5.4.72-3.95 3.75.98 5.38L10 14.4 5.22 17l.98-5.38L2.25 7.87l5.4-.72z"
      />
    </svg>
  );
}

export function ReviewPile() {
  const [cards, setCards] = useState<Card[]>(() =>
    slots.map((_, i) => ({ key: i, review: i, slot: i })),
  );
  const [spoken, setSpoken] = useState("");
  const pile = useRef<HTMLUListElement>(null);
  const els = useRef(new Map<number, HTMLLIElement>());
  const bodies = useRef(new Map<number, Body>());
  const raf = useRef(0);
  const topZ = useRef(VISIBLE);
  const nextKey = useRef(VISIBLE);
  const reduced = useRef(false);
  const step = useRef<(now: number) => void>(() => {});
  const last = useRef(0);

  const wake = useCallback(() => {
    if (raf.current) return;
    last.current = performance.now();
    raf.current = requestAnimationFrame((n) => step.current(n));
  }, []);

  const home = useCallback((slot: number) => {
    const w = pile.current?.clientWidth ?? 1000;
    const p = slots[slot];
    return w < NARROW
      ? { x: (p.mx * w) / 100, y: (p.my * w) / 100, r: p.mr }
      : { x: (p.x * w) / 100, y: (p.y * w) / 100, r: p.r };
  }, []);

  const write = useCallback((key: number) => {
    const el = els.current.get(key);
    const b = bodies.current.get(key);
    if (!el || !b) return;
    el.style.transform = `translate(-50%, -50%) translate3d(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px, 0) rotate(${b.r.toFixed(2)}deg) scale(${(1 + b.h * 0.07).toFixed(4)})`;
    el.style.zIndex = String(b.z);
    el.style.setProperty("--lift", b.h.toFixed(3));
    el.style.opacity = b.leaving ? String(1 - b.leaving) : "1";
  }, []);

  /** Throw a sheet from below the pile; it lands on its slot after `delay` ms. */
  const makeBody = useCallback(
    (slot: number, delay: number, tossed: boolean): Body => {
      const h = home(slot);
      const w = pile.current?.clientWidth ?? 1000;
      const side = h.x >= 0 ? 1 : -1;
      const from = {
        x: h.x * 0.4 + side * w * 0.28,
        y: Math.max(w * 0.55, 620),
        r: h.r + side * 64,
      };
      const start = tossed ? from : h;
      return {
        slot,
        z: ++topZ.current,
        ...start,
        vx: 0,
        vy: 0,
        vr: 0,
        hx: h.x,
        hy: h.y,
        hr: h.r,
        h: tossed ? 1 : 0,
        hTarget: 0,
        toss: tossed ? { t: -delay, dur: 720, ...from, landed: false } : null,
        leaving: 0,
        moved: false,
        drag: null,
      };
    },
    [home],
  );

  step.current = (now: number) => {
    const dt = Math.min(32, now - last.current);
    last.current = now;
    const sec = dt / 1000;
    let busy = false;

    for (const [key, b] of bodies.current) {
      if (b.leaving) {
        b.leaving = Math.min(1, b.leaving + dt / 320);
        b.x += b.vx * sec;
        b.y += b.vy * sec;
        b.r += b.vr * sec;
        write(key);
        if (b.leaving >= 1) {
          bodies.current.delete(key);
          setCards((c) => c.filter((k) => k.key !== key));
        }
        busy = true;
        continue;
      }
      if (b.toss) {
        const t = b.toss;
        t.t += dt;
        busy = true;
        if (t.t <= 0) continue;
        const p = clamp(t.t / t.dur, 0, 1);
        const e = easeOut(p);
        b.x = t.x + (b.hx - t.x) * e;
        b.y = t.y + (b.hy - t.y) * e;
        b.r = t.r + (b.hr - t.r) * e;
        b.h = 1 - clamp(p / 0.62, 0, 1) ** 2.4;
        if (p >= 0.62 && !t.landed) {
          // Contact: the sheets under it shuffle a little.
          t.landed = true;
          for (const o of bodies.current.values()) {
            if (o === b || o.toss || o.leaving || o.drag) continue;
            const dx = o.x - b.hx;
            const dy = o.y - b.hy;
            const d = Math.hypot(dx, dy) || 1;
            const near = clamp(1 - d / ((pile.current?.clientWidth ?? 1000) * 0.5), 0, 1);
            o.vx += (dx / d) * 170 * near;
            o.vy += (dy / d) * 120 * near;
            o.vr += (dx > 0 ? 1 : -1) * 42 * near;
          }
        }
        if (p >= 1) b.toss = null;
        write(key);
        continue;
      }

      // Everything else is a damped spring toward home; a held sheet has its position set directly.
      const k = 170;
      const c = 21;
      if (b.drag) {
        const idle = now - b.drag.time > 40;
        if (idle) {
          b.vx *= 0.8;
          b.vy *= 0.8;
        }
        b.hr = slots[b.slot].r * 0.35 + clamp(b.vx * 0.022, -26, 26);
        busy = true;
      } else {
        b.vx += ((b.hx - b.x) * k - b.vx * c) * sec;
        b.vy += ((b.hy - b.y) * k - b.vy * c) * sec;
        b.x += b.vx * sec;
        b.y += b.vy * sec;
      }
      b.vr += ((b.hr - b.r) * 190 - b.vr * 17) * sec;
      b.r += b.vr * sec;
      b.h += (b.hTarget - b.h) * (1 - Math.exp(-dt / 70));
      const still =
        !b.drag &&
        Math.abs(b.hx - b.x) + Math.abs(b.hy - b.y) + Math.abs(b.hr - b.r) < 0.1 &&
        Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.vr) < 1 &&
        Math.abs(b.h - b.hTarget) < 0.004;
      if (still) {
        b.x = b.hx;
        b.y = b.hy;
        b.r = b.hr;
        b.h = b.hTarget;
        b.vx = b.vy = b.vr = 0;
      } else busy = true;
      write(key);
    }
    raf.current = busy ? requestAnimationFrame((n) => step.current(n)) : 0;
  };

  // First throw, plus keeping the sheets in place when the pile resizes.
  useEffect(() => {
    const el = pile.current;
    if (!el) return;
    reduced.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    bodies.current.clear();
    topZ.current = 0;
    for (let i = 0; i < VISIBLE; i++) {
      bodies.current.set(i, makeBody(i, 150 + i * 190, !reduced.current));
      write(i);
    }
    el.dataset.ready = "";
    let width = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      for (const b of bodies.current.values()) {
        const h = home(b.slot);
        b.hx = h.x;
        b.hy = h.y;
        b.hr = h.r;
        b.moved = false;
      }
      wake();
    });
    ro.observe(el);
    wake();
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [home, makeBody, wake, write]);

  function deal() {
    const live = [...bodies.current.entries()].filter(([, b]) => !b.leaving);
    if (live.length < VISIBLE) return;
    const [outKey, out] = live.reduce((a, b) => (b[1].z < a[1].z ? b : a));
    const used = new Set(cards.map((c) => c.review));
    let review = (Math.max(...cards.map((c) => c.key)) + 1) % reviews.length;
    while (used.has(review) && used.size < reviews.length) review = (review + 1) % reviews.length;
    const key = nextKey.current++;

    if (reduced.current) {
      bodies.current.delete(outKey);
      setCards((c) => [...c.filter((k) => k.key !== outKey), { key, review, slot: out.slot }]);
    } else {
      // The oldest sheet slips out from under the pile.
      const d = Math.hypot(out.x, out.y) || 1;
      out.leaving = 0.001;
      out.drag = null;
      out.toss = null;
      out.vx = (out.x / d) * 380;
      out.vy = 90;
      out.vr = out.x > 0 ? 24 : -24;
      setCards((c) => [...c, { key, review, slot: out.slot }]);
    }
    bodies.current.set(key, makeBody(out.slot, 0, !reduced.current));
    const r = reviews[review];
    setSpoken(`${r.name}, ${r.stars} out of 5 stars. ${r.text}`);
    wake();
  }

  function down(e: PointerEvent<HTMLLIElement>, key: number) {
    const b = bodies.current.get(key);
    if (!b || b.leaving || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.dataset.held = "";
    b.toss = null;
    b.z = ++topZ.current;
    b.hTarget = reduced.current ? 0 : 1;
    b.vx = b.vy = 0;
    b.drag = {
      dx: b.x - e.clientX,
      dy: b.y - e.clientY,
      px: e.clientX,
      py: e.clientY,
      time: performance.now(),
    };
    write(key);
    wake();
  }

  function move(e: PointerEvent<HTMLLIElement>, key: number) {
    const b = bodies.current.get(key);
    if (!b?.drag) return;
    const now = performance.now();
    const dt = Math.max(4, now - b.drag.time) / 1000;
    const mix = 0.35;
    b.vx += ((e.clientX - b.drag.px) / dt - b.vx) * mix;
    b.vy += ((e.clientY - b.drag.py) / dt - b.vy) * mix;
    b.x = e.clientX + b.drag.dx;
    b.y = e.clientY + b.drag.dy;
    b.drag.px = e.clientX;
    b.drag.py = e.clientY;
    b.drag.time = now;
    b.moved = true;
  }

  function up(e: PointerEvent<HTMLLIElement>, key: number) {
    const b = bodies.current.get(key);
    delete e.currentTarget.dataset.held;
    if (!b?.drag || !pile.current) return;
    b.drag = null;
    b.hTarget = 0;
    if (b.moved) {
      // It slides on a little in the direction of the throw, but never off the table.
      const maxX = pile.current.clientWidth / 2 - e.currentTarget.offsetWidth * 0.42;
      const maxY = pile.current.clientHeight / 2 - e.currentTarget.offsetHeight * 0.3;
      const throwBy = reduced.current ? 0 : 0.16;
      b.hx = clamp(b.x + b.vx * throwBy, -maxX, maxX);
      b.hy = clamp(b.y + b.vy * throwBy, -maxY, maxY);
      b.hr = reduced.current ? b.r : clamp(b.r * 0.6, -13, 13);
    } else b.hr = home(b.slot).r;
    wake();
  }

  return (
    <>
      <ul className={s.pile} ref={pile}>
        {cards.map((c) => {
          const r = reviews[c.review];
          const p = slots[c.slot];
          return (
            <li
              key={c.key}
              ref={(el) => {
                if (el) {
                  els.current.set(c.key, el);
                  write(c.key);
                } else els.current.delete(c.key);
              }}
              className={s.note}
              data-tone={r.tone}
              style={
                {
                  "--x": p.x,
                  "--y": p.y,
                  "--r": `${p.r}deg`,
                  "--mx": p.mx,
                  "--my": p.my,
                  "--mr": `${p.mr}deg`,
                } as CSSProperties
              }
              onPointerDown={(e) => down(e, c.key)}
              onPointerMove={(e) => move(e, c.key)}
              onPointerUp={(e) => up(e, c.key)}
              onPointerCancel={(e) => up(e, c.key)}
            >
              <span className={s.stars} role="img" aria-label={`${r.stars} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} off={n > r.stars} />
                ))}
              </span>
              <p className={s.text}>{r.text}</p>
              <p className={s.name}>{r.name}</p>
            </li>
          );
        })}
      </ul>
      <button type="button" className={s.deal} onClick={deal}>
        Next note
      </button>
      <p className={s.srOnly} aria-live="polite">
        {spoken}
      </p>
    </>
  );
}
