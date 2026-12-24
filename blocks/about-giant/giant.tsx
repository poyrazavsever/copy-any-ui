"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import s from "./about-giant.module.css";

/** z puts every letter on its own plane, so a picture can pass before one and behind the next. */
const letters = [
  { l: "a", z: 2 },
  { l: "b", z: 5 },
  { l: "o", z: 4 },
  { l: "u", z: 2 },
  { l: "t", z: 4 },
  { l: " ", z: 0 },
  { l: "u", z: 2 },
  { l: "s", z: 5 },
];

/** fall: how far a picture travels against the letters over one screen of scroll, in letter sizes. */
const pictures = [
  {
    src: "ball",
    alt: "A mirror ball with beams of light behind it",
    w: 480,
    h: 600,
    z: 3,
    fall: 1.8,
    sway: 26,
  },
  {
    src: "room",
    alt: "An orange room lined with white light tubes",
    w: 960,
    h: 1240,
    z: 3,
    fall: 0.62,
    sway: 12,
  },
  {
    src: "tubes",
    alt: "Windows filled with coloured light at night",
    w: 480,
    h: 600,
    z: 3,
    fall: -0.75,
    sway: 40,
  },
];

export function Giant() {
  const stage = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const now = { p: 0, x: 0, y: 0, w: 0 };
    const to = { p: 0, x: 0, y: 0 };
    let frame = 0;
    let last = 0;
    let seen = true;
    const read = () => {
      to.p = Math.min(1.2, Math.max(0, scrollY / el.offsetHeight));
    };
    const paint = (t: number) => {
      const dt = Math.min(t - last, 50);
      last = t;
      const before = now.p;
      now.p += (to.p - now.p) * (1 - Math.exp(-dt / 70));
      const soft = 1 - Math.exp(-dt / 190);
      now.x += (to.x - now.x) * soft;
      now.y += (to.y - now.y) * soft;
      // The foot of the letters shivers with the speed of the scroll, like a reflection.
      const rush = Math.max(-1, Math.min(1, ((now.p - before) / Math.max(dt, 1)) * 500));
      now.w += (rush - now.w) * (1 - Math.exp(-dt / 120));
      el.style.setProperty("--p", now.p.toFixed(4));
      el.style.setProperty("--x", now.x.toFixed(4));
      el.style.setProperty("--y", now.y.toFixed(4));
      el.style.setProperty("--w", now.w.toFixed(4));
      const go =
        Math.abs(to.p - now.p) > 0.0004 ||
        Math.abs(to.x - now.x) + Math.abs(to.y - now.y) > 0.002 ||
        Math.abs(now.w) > 0.004;
      frame = go && seen ? requestAnimationFrame(paint) : 0;
    };
    const wake = () => {
      if (frame || calm.matches || !seen) return;
      last = performance.now();
      frame = requestAnimationFrame(paint);
    };
    const scroll = () => {
      read();
      wake();
    };
    const point = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      to.x = (e.clientX / innerWidth) * 2 - 1;
      to.y = (e.clientY / innerHeight) * 2 - 1;
      wake();
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      wake();
    });
    io.observe(el);
    scroll();
    addEventListener("scroll", scroll, { passive: true });
    addEventListener("pointermove", point, { passive: true });
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener("scroll", scroll);
      removeEventListener("pointermove", point);
    };
  }, []);

  return (
    <section ref={stage} className={s.stage} aria-labelledby="giant-title">
      <div className={s.word}>
        <h1 id="giant-title" className={s.srOnly}>
          about us
        </h1>
        {letters.map(({ l, z }, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: the word never changes
            key={i}
            className={s.letter}
            style={{ zIndex: z }}
            aria-hidden="true"
          >
            <span>{l}</span>
            <span>{l}</span>
            <span>{l}</span>
          </span>
        ))}
        {pictures.map((p) => (
          // biome-ignore lint/performance/noImgElement: static block
          <img
            key={p.src}
            src={`/blocks/about-giant/${p.src}.webp`}
            alt={p.alt}
            width={p.w}
            height={p.h}
            className={s[p.src]}
            style={{ zIndex: p.z, "--fall": p.fall, "--sway": `${p.sway}px` } as CSSProperties}
          />
        ))}
      </div>
    </section>
  );
}
