"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./image-trail.module.css";
import { projects } from "./projects";
import { wordDrum } from "./word-drum";

const N = projects.length;
/** Degrees between two cards. */
const STEP = 25;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const mod = (n: number, m: number) => ((n % m) + m) % m;

/** While dragged the wheel leans into the nearest notch, so each project clicks past. */
const notch = (p: number) => p - Math.sin(p * Math.PI * 2) * 0.085;

/** Fall of card i in seconds t: drops in, one small bounce. 1 is far above, 0 is seated. */
function fall(t: number, i: number) {
  const x = (t - 0.12 - Math.abs(i) * 0.09 - (i < 0 ? 0.045 : 0)) / 0.62;
  if (x <= 0) return 1;
  if (x < 1) return 1 - x * x;
  const y = (x - 1) / 0.5;
  return y < 1 ? 0.032 * 4 * y * (1 - y) : 0;
}

export function Dial() {
  const wheel = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLCanvasElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const pawl = useRef<HTMLSpanElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const [at, setAt] = useState(0);
  const m = useRef({ raw: 0, p: 0, v: 0, to: 0, held: false, at: 0, flick: 0, fv: 0, born: 0 });
  const wake = useRef(() => {});

  useEffect(() => {
    const cv = word.current;
    const el = wheel.current;
    if (!cv || !el) return;
    const st = m.current;
    const drum = wordDrum(cv);
    let raf = 0;
    let last = 0;
    let seen = true;
    let live = true;
    let ready = false;

    const paint = (t: number) => {
      for (let i = 0; i < N; i++) {
        const card = cards.current[i];
        if (!card) continue;
        const d = mod(i - st.p + N / 2, N) - N / 2;
        const lift = Math.max(0, 1 - Math.abs(d)) ** 2 * (3 - 2 * Math.max(0, 1 - Math.abs(d)));
        const drop = fall(t, Math.round(d));
        card.style.transform = `translate3d(0, ${-drop * 130}vh, 0) rotate(${d * STEP}deg) translate3d(0, calc(var(--reach) * ${-1 - lift * 0.055}), 0) scale(${1 + lift * 0.07})`;
        card.style.zIndex = String(20 - Math.round(Math.abs(d) * 2));
        card.style.visibility = Math.abs(d) > 3.7 ? "hidden" : "visible";
      }
      if (ring.current) ring.current.style.transform = `rotate(${-st.p * STEP}deg)`;
      if (pawl.current) pawl.current.style.transform = `rotate(${st.flick}deg)`;
      drum.draw(st.p);
      const now = mod(Math.round(st.p), N);
      if (now !== st.at) {
        st.at = now;
        setAt(now);
      }
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      const t = (now - st.born) / 1000;
      // Held or not, the wheel is a sprung thing: heavy enough to overshoot its notch once.
      const goal = st.held ? notch(st.raw) : st.to;
      const w = st.held ? 34 : 13;
      const z = st.held ? 1.7 : 1.16;
      for (let i = 0; i < 4; i++) {
        st.v += (w * w * (goal - st.p) - z * w * st.v) * (dt / 4);
        st.p += st.v * (dt / 4);
        // The pointer rides the teeth: pushed aside until halfway, then it snaps back.
        const push = (st.p - Math.round(st.p)) * -46;
        st.fv += (2600 * (push - st.flick) - 44 * st.fv) * (dt / 4);
        st.flick += st.fv * (dt / 4);
      }
      const done = !st.held && t > 2 && Math.abs(goal - st.p) < 0.0005 && Math.abs(st.v) < 0.004;
      if (done) {
        st.p = st.to;
        st.v = 0;
        st.flick = 0;
        st.fv = 0;
      }
      paint(t);
      raf = done ? 0 : requestAnimationFrame(frame);
    };
    const start = () => {
      if (raf || !seen || !ready) return;
      if (calm()) {
        st.p = st.held ? Math.round(st.raw) : st.to;
        st.born = -1e6;
        paint(1e3);
        return;
      }
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    wake.current = start;

    const size = () => {
      if (!ready) return;
      drum.print();
      if (!raf) paint(1e3);
    };
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) start();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(el);

    const face = getComputedStyle(cv).getPropertyValue("--font-display");
    document.fonts
      .load(`expanded 900 100px ${face}`)
      .catch(() => {})
      .then(() => {
        if (!live) return;
        ready = true;
        drum.print();
        el.dataset.ready = "true";
        st.born = performance.now();
        if (!calm()) st.p = st.to - 0.8;
        start();
      });
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const grab = useRef({ a: 0, t: 0, moved: 0, v: 0 });
  /** Pointer angle around the hub, in steps. The hub is the wheel's zero-size centre. */
  const angle = (e: PointerEvent) => {
    const r = ring.current?.parentElement?.getBoundingClientRect();
    if (!r) return 0;
    return (Math.atan2(e.clientX - r.left, r.top - e.clientY) * 180) / Math.PI / STEP;
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const st = m.current;
    st.raw = st.p;
    st.held = true;
    grab.current = { a: angle(e), t: e.timeStamp, moved: 0, v: 0 };
    wake.current();
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const st = m.current;
    if (!st.held) return;
    const g = grab.current;
    const a = angle(e);
    let d = a - g.a;
    if (Math.abs(d) > 180 / STEP) d -= Math.sign(d) * (360 / STEP);
    const dt = Math.max(e.timeStamp - g.t, 1) / 1000;
    st.raw -= d;
    g.v = g.v * 0.6 - (d / dt) * 0.4;
    g.moved += Math.abs(d);
    g.a = a;
    g.t = e.timeStamp;
    wake.current();
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const st = m.current;
    if (!st.held) return;
    st.held = false;
    const g = grab.current;
    if (g.moved < 0.06) {
      const hit = document
        .elementFromPoint(e.clientX, e.clientY)
        ?.closest<HTMLElement>("[data-card]")?.dataset.card;
      const here = Math.round(st.p);
      st.to = hit ? here + mod(Number(hit) - here + N / 2, N) - N / 2 : here;
    } else {
      const v = e.timeStamp - g.t > 90 ? 0 : Math.max(-14, Math.min(14, g.v));
      st.to = Math.round(st.raw + v * 0.22);
    }
    wake.current();
  };
  const key = useCallback((e: KeyboardEvent) => {
    const st = m.current;
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (by) st.to += by;
    else if (e.key === "Home") st.to -= mod(st.to, N);
    else if (e.key === "End") st.to += N - 1 - mod(st.to, N);
    else return;
    e.preventDefault();
    wake.current();
  }, []);

  const now = projects[at];
  return (
    <>
      <div className={s.panel}>
        <span
          className={s.block}
          style={{ "--x": now.x, background: `var(--block-${now.block})` } as CSSProperties}
        />
        <i className={s.marks} />
        <h2 id="it-title" className={s.title}>
          Eight jobs,
          <br />
          one wheel
        </h2>
        <p className={s.studio}>Studio Klev</p>
        <canvas ref={word} className={s.word} role="img" aria-label={now.word} />
        <p className={s.what}>{now.what}</p>
        <p className={s.year}>{now.year}</p>
      </div>

      <div
        ref={wheel}
        className={s.wheel}
        role="slider"
        tabIndex={0}
        aria-label="Project wheel"
        aria-valuemin={1}
        aria-valuemax={N}
        aria-valuenow={at + 1}
        aria-valuetext={`${now.word}. ${now.what}, ${now.year}`}
        onKeyDown={key}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <div className={s.hub}>
          <div ref={ring} className={s.ring}>
            <svg viewBox="-100 -100 200 200" aria-hidden="true">
              <circle r="99" pathLength="288" />
            </svg>
          </div>
          <span className={s.pointer}>
            <span ref={pawl} />
            {String(at + 1).padStart(2, "0")}
          </span>
          {projects.map((p, i) => (
            <div
              key={p.word}
              ref={(el) => {
                cards.current[i] = el;
              }}
              data-card={i}
              className={s.card}
            >
              {p.photo ? (
                // biome-ignore lint/performance/noImgElement: a plain img keeps the block portable
                <img
                  src={`/sections/image-trail/${p.photo}.webp`}
                  alt={p.alt}
                  width={760}
                  height={1000}
                  draggable={false}
                />
              ) : (
                <svg viewBox="0 0 190 250" className={s.mark} role="img" aria-label={p.alt}>
                  <path d="M95 58c-18-20-50-6-46 22-26 6-32 40-10 54-14 24 10 50 34 40 8 25 40 25 48 0 24 10 48-16 34-40 22-14 16-48-10-54 4-28-32-42-50-22Z" />
                  <path d="M52 125c22-34 64-34 86 0-22 34-64 34-86 0Z" />
                  <circle cx="95" cy="125" r="15" />
                </svg>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
