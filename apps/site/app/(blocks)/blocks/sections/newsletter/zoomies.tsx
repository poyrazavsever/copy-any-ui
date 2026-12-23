"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./newsletter.module.css";

type Mood = "peek" | "keen" | "hidden" | "shy";

/** Where the dog wants to be. y is a share of its own height, lean and head are degrees, x is px. */
const poses: Record<Mood, { y: number; lean: number; head: number; x: number }> = {
  peek: { y: 0.1, lean: -2, head: -2, x: 0 },
  keen: { y: 0, lean: 7, head: 4, x: 46 },
  hidden: { y: 1.12, lean: -6, head: -5, x: -30 },
  shy: { y: 0.5, lean: 2, head: 3, x: 0 },
};

type Axis = { v: number; d: number };
const axis = (v: number): Axis => ({ v, d: 0 });

/** One step of a damped spring. */
function spring(a: Axis, target: number, k: number, c: number, dt: number) {
  a.d += ((target - a.v) * k - a.d * c) * dt;
  a.v += a.d * dt;
}

export function Zoomies() {
  const stage = useRef<HTMLDivElement>(null);
  const dog = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLImageElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const plane = useRef<SVGSVGElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const mood = useRef<Mood>("peek");
  const nod = useRef<Axis>(axis(0));
  const flight = useRef(0);
  const timers = useRef<number[]>([]);
  const [sent, setSent] = useState(false);
  const [still, setStill] = useState(false);

  // The dog: four springs, a slow breath, and a head that follows the pointer a little.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const y = axis(1.12);
    const lean = axis(-6);
    const x = axis(-30);
    const look = axis(0);
    let gaze = 0;
    let raf = 0;
    let last = 0;

    const draw = (breath: number) => {
      if (dog.current)
        dog.current.style.transform = `translate3d(${x.v}px, ${(y.v + breath) * 100}%, 0) rotate(${lean.v}deg)`;
      if (head.current) head.current.style.transform = `rotate(${look.v + nod.current.v}deg)`;
    };
    const tick = (now: number) => {
      const step = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      const p = poses[mood.current];
      const rest = mood.current === "shy" && el.clientWidth <= 860 ? 0.34 : p.y;
      const quick = mood.current === "hidden";
      for (let i = 0; i < 2; i++) {
        const dt = step / 2;
        spring(y, rest, quick ? 130 : 62, quick ? 19 : 10.5, dt);
        spring(lean, p.lean, 58, 9.5, dt);
        spring(x, p.x, 58, 11, dt);
        spring(look, p.head + gaze, 46, 9, dt);
        spring(nod.current, 0, 150, 11, dt);
      }
      draw(Math.sin(now / 900) * 0.003);
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const start = () => {
      if (raf || query.matches) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !dog.current) return;
      const b = el.getBoundingClientRect();
      gaze = ((e.clientX - b.left) / b.width - 0.35) * 5;
    };
    const watch = new IntersectionObserver(([e]) => (e?.isIntersecting ? start() : stop()));
    const onQuery = () => {
      setStill(query.matches);
      if (query.matches) {
        stop();
        if (dog.current) dog.current.style.transform = "";
        if (head.current) head.current.style.transform = "";
      } else start();
    };
    onQuery();
    watch.observe(el);
    query.addEventListener("change", onQuery);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      stop();
      watch.disconnect();
      query.removeEventListener("change", onQuery);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  useEffect(
    () => () => {
      cancelAnimationFrame(flight.current);
      for (const t of timers.current) window.clearTimeout(t);
    },
    [],
  );

  /** Fly the plane from the button, up and round, then low over the dog and out. */
  const fly = () => {
    const box = stage.current?.getBoundingClientRect();
    const from = button.current?.getBoundingClientRect();
    const d = dog.current;
    const path = trail.current;
    const craft = plane.current;
    if (!box || !from || !d || !path || !craft) return;
    const x0 = from.left - box.left + from.width / 2;
    const y0 = from.top - box.top;
    const w = d.offsetWidth;
    const hx = d.offsetLeft + w * 0.45;
    const hy = d.offsetTop + w * 0.42;
    const wide = box.width > 860;
    path.setAttribute(
      "d",
      wide
        ? `M${x0} ${y0} C${x0 + 210} ${y0 - 50} ${x0 + 250} ${y0 - 430} ${x0 - 60} ${y0 - 440} S${hx + 330} ${hy - 20} ${hx + 40} ${hy + 10} S${hx - 260} ${hy - 160} -160 ${hy - 260}`
        : `M${x0} ${y0} C${x0 + 120} ${y0 - 130} ${box.width + 30} ${y0 + 10} ${box.width - 60} ${hy - 90} S${hx + 60} ${hy + 20} ${hx} ${hy} S${hx - 140} ${hy - 120} -120 ${hy - 190}`,
    );
    const total = path.getTotalLength();
    const time = wide ? 2300 : 1900;
    const t0 = performance.now();
    cancelAnimationFrame(flight.current);
    craft.style.opacity = "1";
    const frame = (now: number) => {
      const t = Math.min(1, (now - t0) / time);
      const e = t * t * (1.9 - 0.9 * t); // eases in, leaves at speed
      const at = total * e;
      const p = path.getPointAtLength(at);
      const q = path.getPointAtLength(Math.min(total, at + 2));
      const b = path.getPointAtLength(Math.max(0, at - 2));
      const angle = Math.atan2(q.y - b.y, q.x - b.x);
      const roll = Math.max(-1, Math.min(1, Math.cos(angle) * 2.6));
      const grow = Math.min(1, 0.3 + t * 7);
      craft.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${angle}rad) scale(${grow}, ${grow * (Math.abs(roll) < 0.25 ? 0.25 : roll)})`;
      const tail = Math.min(at, 260);
      path.style.strokeDasharray = `0 ${at - tail} ${tail} ${total}`;
      path.style.opacity = String(t > 0.85 ? (1 - t) / 0.15 : 1);
      if (t < 1) flight.current = requestAnimationFrame(frame);
      else craft.style.opacity = "0";
    };
    flight.current = requestAnimationFrame(frame);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const after = (ms: number, run: () => void) => timers.current.push(window.setTimeout(run, ms));
    if (!still) {
      const small = window.innerWidth <= 860;
      fly();
      after(small ? 640 : 900, () => {
        mood.current = "hidden";
      });
      after(3100, () => {
        mood.current = "shy";
      });
    }
    setSent(true);
    after(0, () => status.current?.focus({ preventScroll: true }));
  };

  const reset = () => {
    for (const t of timers.current) window.clearTimeout(t);
    timers.current = [];
    setSent(false);
    timers.current.push(window.setTimeout(() => input.current?.focus({ preventScroll: true }), 0));
  };

  return (
    <div className={s.stage} ref={stage}>
      <div className={s.window} aria-hidden="true">
        {/* Photo: S J on Unsplash (photo-1633835080106-0832760e904b), cut out into a head and a body. */}
        <div className={s.dog} ref={dog}>
          {/* biome-ignore lint/performance/noImgElement: static cut-out moved by a spring */}
          <img src="/sections/newsletter/body.webp" alt="" width={1100} height={1540} />
          {/* biome-ignore lint/performance/noImgElement: static cut-out moved by a spring */}
          <img
            ref={head}
            className={s.head}
            src="/sections/newsletter/head.webp"
            alt=""
            width={1100}
            height={1540}
          />
        </div>
      </div>

      <div className={s.copy}>
        <h2 id="newsletter-title" className={s.title}>
          zoomies
        </h2>
        <p className={s.line}>One quick lap around the week.</p>
        <p className={s.text}>
          Five good links, one odd fact and a photo of somebody’s dog. It lands on Sunday and takes
          four minutes.
        </p>

        <div className={s.slot}>
          {sent ? (
            <div className={s.done}>
              <p ref={status} role="status" tabIndex={-1}>
                Off it goes. See you Sunday.
              </p>
              <button type="button" className={s.again} onClick={reset}>
                Add another address
              </button>
            </div>
          ) : (
            <form className={s.form} onSubmit={submit}>
              <label className={s.srOnly} htmlFor="newsletter-email">
                Email address
              </label>
              <input
                ref={input}
                id="newsletter-email"
                className={s.input}
                type="email"
                name="email"
                required
                autoComplete="email"
                placeholder="you@home.com"
                onFocus={() => {
                  mood.current = "keen";
                }}
                onBlur={() => {
                  if (mood.current === "keen") mood.current = "peek";
                }}
                onInput={() => {
                  nod.current.d += nod.current.d > 0 ? -26 : 26;
                }}
              />
              <button ref={button} type="submit" className={s.button}>
                Subscribe
              </button>
            </form>
          )}
        </div>
      </div>

      <svg className={s.sky} aria-hidden="true">
        <path ref={trail} className={s.trail} />
      </svg>
      <svg ref={plane} className={s.plane} viewBox="-32 -20 64 40" aria-hidden="true">
        <path className={s.planeDark} d="M30 0 -16 6 -12 17Z" />
        <path className={s.planeFold} d="M30 0 -16 6 -24 -1Z" />
        <path className={s.planeWing} d="M30 0 -28 -17 -20 1Z" />
      </svg>
    </div>
  );
}
