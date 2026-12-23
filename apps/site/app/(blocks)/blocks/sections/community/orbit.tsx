"use client";

import {
  type CSSProperties,
  type FormEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./community.module.css";
import { discs } from "./discs";

/** One slow lap of the ring, in seconds. */
const LAP = 200;
const RAD = Math.PI / 180;
/** Superellipse exponent: below 1 the ring reaches into the corners of a wide page. */
const SQUARE = 0.72;

type Body = {
  el: HTMLElement;
  at: number;
  out: number;
  r: number;
  size: number;
  near: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Falling towards the ring after joining; springs take over when it lands. */
  falling: boolean;
  wait: number;
  grow: number;
};

const bend = (v: number) => Math.sign(v) * Math.abs(v) ** SQUARE;

export function Orbit({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const middle = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const you = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const hello = useRef<HTMLParagraphElement>(null);
  const drop = useRef<(x: number, y: number) => void>(() => {});
  const [name, setName] = useState("");
  const [joined, setJoined] = useState("");

  useEffect(() => {
    const box = stage.current;
    const mid = middle.current;
    if (!box || !mid) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const els = [...box.querySelectorAll<HTMLElement>("[data-disc]")];
    const bodies: Body[] = discs.map((d, i) => ({
      el: els[i],
      at: d.at * RAD,
      out: d.out,
      size: d.size,
      r: d.size / 2,
      near: d.near,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      falling: false,
      wait: 0.05 + i * 0.035,
      grow: 0,
    }));
    const page = { w: 0, h: 0, rx: 0, ry: 0, scale: 1, tw: 0, th: 0, narrow: false };
    const mouse = { x: 0, y: 0, on: false };
    let turn = 0;
    let clock = 0;
    let last = 0;
    let raf = 0;

    function measure() {
      if (!box || !mid) return;
      const w = box.clientWidth;
      const h = box.clientHeight;
      page.w = w;
      page.h = h;
      page.narrow = w < 760;
      page.scale = page.narrow ? 0.6 : Math.max(0.72, Math.min(w / 1440, h / 860, 1.2));
      page.tw = mid.offsetWidth / 2;
      page.th = mid.offsetHeight / 2;
      const big = 95 * page.scale;
      // On a phone the ring runs past both sides, so discs only show above and below the text.
      page.rx = page.narrow ? w / 2 + big + 10 : w / 2 - big - 34;
      page.ry = h / 2 - big - (page.narrow ? 14 : 30);
      for (const b of bodies) {
        b.r = (b.size * page.scale) / 2;
        b.el.style.setProperty("--d", `${b.r * 2}px`);
      }
    }

    function home(b: Body) {
      const a = b.at + turn;
      // Near discs sway wide, far ones barely move.
      const sway = (3 + b.near * 13) * page.scale;
      return {
        x: bend(Math.cos(a)) * page.rx * b.out + Math.sin(clock * 0.5 + b.at * 5) * sway,
        y: bend(Math.sin(a)) * page.ry * b.out + Math.cos(clock * 0.41 + b.at * 7) * sway,
      };
    }

    function step(dt: number) {
      clock += dt;
      turn += (dt / LAP) * Math.PI * 2;
      for (const b of bodies) {
        if (b.wait > 0) {
          b.wait -= dt;
          continue;
        }
        b.grow += (1 - b.grow) * (1 - Math.exp(-dt * 6));
        const to = home(b);
        if (b.falling) {
          b.vy += 2100 * dt;
          b.vx += (to.x - b.x) * 30 * dt - b.vx * 5 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          if (b.vy > 0 && b.y >= to.y) {
            b.falling = false;
            b.vy *= 0.22;
            // Splash: everyone nearby gets shoved outwards.
            for (const o of bodies) {
              if (o === b) continue;
              const dx = o.x - b.x;
              const dy = o.y - b.y;
              const far = Math.hypot(dx, dy) || 1;
              const hit = Math.max(0, 1 - far / (560 * page.scale)) * 720 * (0.4 + o.near * 0.6);
              o.vx += (dx / far) * hit;
              o.vy += (dy / far) * hit;
            }
          }
          continue;
        }
        let ax = (to.x - b.x) * 9;
        let ay = (to.y - b.y) * 9;
        for (const o of bodies) {
          if (o === b || o.wait > 0) continue;
          // Someone about to land already claims their place, so the others make room in time.
          const spot = o.falling ? home(o) : o;
          const dx = b.x - spot.x;
          const dy = b.y - spot.y;
          const far = Math.hypot(dx, dy) || 1;
          const over = b.r + o.r + 22 * page.scale - far;
          if (over <= 0) continue;
          const share = o.r / (b.r + o.r);
          ax += (dx / far) * over * 46 * share;
          ay += (dy / far) * over * 46 * share;
        }
        // Keep clear of the words in the middle.
        const cx = Math.max(-page.tw, Math.min(page.tw, b.x));
        const cy = Math.max(-page.th, Math.min(page.th, b.y));
        const ex = b.x - cx;
        const ey = b.y - cy;
        const gap = Math.hypot(ex, ey) || 1;
        const press = b.r + 18 - gap;
        if (press > 0) {
          ax += (ex / gap) * press * 70;
          ay += (ey / gap) * press * 70;
        }
        // And inside the page.
        const wx = page.w / 2 - b.r - 16;
        const wy = page.h / 2 - b.r - 16;
        if (!page.narrow && Math.abs(b.x) > wx) ax -= (b.x - Math.sign(b.x) * wx) * 70;
        if (Math.abs(b.y) > wy) ay -= (b.y - Math.sign(b.y) * wy) * 70;
        if (mouse.on) {
          const dx = b.x - mouse.x;
          const dy = b.y - mouse.y;
          const far = Math.hypot(dx, dy) || 1;
          const reach = b.r + 190;
          if (far < reach) {
            const push = (1 - far / reach) ** 1.4 * (900 + b.near * 2600);
            ax += (dx / far) * push;
            ay += (dy / far) * push;
          }
        }
        b.vx += (ax - b.vx * 5.2) * dt;
        b.vy += (ay - b.vy * 5.2) * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
      }
    }

    function paint() {
      for (const b of bodies)
        b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0) scale(${b.grow})`;
    }

    function frame(now: number) {
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      step(dt / 2);
      step(dt / 2);
      paint();
      raf = requestAnimationFrame(frame);
    }

    /** Lets the ring settle without showing it. Used for reduced motion. */
    function settle() {
      for (const b of bodies) {
        b.wait = 0;
        b.falling = false;
        b.grow = 1;
      }
      for (let i = 0; i < 400; i++) step(0.016);
      turn = 0;
      paint();
    }

    measure();
    for (const b of bodies) {
      const to = home(b);
      b.x = to.x * 0.62;
      b.y = to.y * 0.62;
    }
    if (still) settle();

    drop.current = (x, y) => {
      const el = you.current;
      if (!el || bodies.some((b) => b.el === el)) return;
      const size = 136;
      const b: Body = {
        el,
        size,
        r: (size * page.scale) / 2,
        // Straight below the button, wherever the ring has turned to.
        at: Math.PI / 2 - turn,
        out: 0.93,
        near: 1,
        x,
        y,
        vx: 0,
        vy: -560,
        falling: true,
        wait: 0,
        grow: 0.3,
      };
      el.style.setProperty("--d", `${b.r * 2}px`);
      el.dataset.in = "";
      bodies.push(b);
      if (still) {
        const to = home(b);
        b.x = to.x;
        b.y = to.y;
        settle();
      }
    };

    const ro = new ResizeObserver(() => {
      measure();
      if (still) settle();
    });
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (!e.isIntersecting || still) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    });
    io.observe(box);

    function move(e: PointerEvent) {
      const r = (box as HTMLElement).getBoundingClientRect();
      mouse.x = e.clientX - r.left - r.width / 2;
      mouse.y = e.clientY - r.top - r.height / 2;
      mouse.on = true;
    }
    function leave() {
      mouse.on = false;
    }
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerdown", move);
    box.addEventListener("pointerleave", leave);
    box.addEventListener("pointercancel", leave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerdown", move);
      box.removeEventListener("pointerleave", leave);
      box.removeEventListener("pointercancel", leave);
    };
  }, []);

  useEffect(() => {
    if (joined) hello.current?.focus({ preventScroll: true });
  }, [joined]);

  function join(e: FormEvent) {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) {
      input.current?.focus();
      return;
    }
    const b = button.current?.getBoundingClientRect();
    const r = stage.current?.getBoundingClientRect();
    setJoined(clean);
    if (b && r)
      drop.current(
        b.left + b.width / 2 - r.left - r.width / 2,
        b.top + b.height / 2 - r.top - r.height / 2,
      );
  }

  return (
    <div ref={stage} className={s.stage}>
      <div className={s.ring} aria-hidden="true">
        {discs.map((d) => (
          <div
            key={d.src}
            className={s.disc}
            data-disc=""
            data-tone={d.tone}
            style={{ "--near": d.near } as CSSProperties}
          >
            {/* biome-ignore lint/performance/noImgElement: small static cut-outs */}
            <img src={`/sections/community/${d.src}.webp`} alt="" draggable={false} />
          </div>
        ))}
        <div ref={you} className={`${s.disc} ${s.you}`}>
          {[...joined][0]?.toLocaleUpperCase("en")}
        </div>
      </div>
      <div ref={middle} className={s.middle}>
        {children}
        {joined ? (
          <p ref={hello} className={s.hello} tabIndex={-1} role="status">
            That is you in the ring, {joined}. See you Sunday.
          </p>
        ) : (
          <form className={s.form} onSubmit={join}>
            <label className={s.srOnly} htmlFor="community-name">
              Your first name
            </label>
            <input
              ref={input}
              id="community-name"
              className={s.input}
              name="name"
              placeholder="Your first name"
              autoComplete="given-name"
              maxLength={24}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <button ref={button} type="submit" className={s.join}>
              Join
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
