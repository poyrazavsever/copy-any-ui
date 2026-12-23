"use client";

import { useEffect, useRef, useState } from "react";
import s from "./restaurant.module.css";

type Pose = { y: number; r: number; k: number; sy: number };
type Layer = {
  id: string;
  w: number;
  h: number;
  x: number;
  shut: Pose;
  open: Pose;
  label: string;
  side: "left" | "right";
  /** Where the label line meets the layer, in stage units from its middle. */
  at: number;
};

/** The five cut layers from the bottom up. One stage unit is one pixel of the 1200 wide stage. */
const layers: Layer[] = [
  {
    id: "heel",
    w: 1450,
    h: 793,
    x: 30,
    shut: { y: 196, r: -7, k: 0.8, sy: 0.74 },
    open: { y: 425, r: -3, k: 0.84, sy: 1 },
    label: "Crisp lettuce on a toasted heel",
    side: "right",
    at: 60,
  },
  {
    id: "patty",
    w: 1031,
    h: 535,
    x: 0,
    shut: { y: 74, r: -1, k: 1.03, sy: 0.86 },
    open: { y: 95, r: -3, k: 1, sy: 1 },
    label: "Beef ground at six each morning",
    side: "left",
    at: 70,
  },
  {
    id: "tomato",
    w: 1138,
    h: 537,
    x: 0,
    shut: { y: -52, r: 0, k: 0.83, sy: 0.3 },
    open: { y: -225, r: 2, k: 0.88, sy: 0.86 },
    label: "Beefsteak tomato, salted first",
    side: "right",
    at: 0,
  },
  {
    id: "onion",
    w: 964,
    h: 283,
    x: 0,
    shut: { y: -96, r: 0, k: 0.92, sy: 0.4 },
    open: { y: -455, r: -2, k: 0.9, sy: 1 },
    label: "Raw white onion",
    side: "left",
    at: 0,
  },
  {
    id: "bun",
    w: 962,
    h: 481,
    x: 0,
    shut: { y: -232, r: 6, k: 1.06, sy: 0.98 },
    open: { y: -700, r: 1, k: 1, sy: 1 },
    label: "Milk bun, baked at five",
    side: "right",
    at: -10,
  },
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Burger({ labels = true }: { labels?: boolean }) {
  const stage = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const wish = useRef(0);

  useEffect(() => {
    wish.current = open ? 1 : 0;
  }, [open]);

  useEffect(() => {
    const el = stage.current;
    if (!el || !labels) return;
    const parts = [...el.querySelectorAll<HTMLElement>("[data-layer]")];
    const tags = [...el.querySelectorAll<HTMLElement>("[data-tag]")];
    const pos = layers.map(() => ({ v: 0, d: 0 }));
    let raf = 0;
    let last = 0;
    let pull = 0;
    let from: { x: number; y: number; base: number } | null = null;
    let moved = false;
    const still = calm();

    const paint = () => {
      const u = el.offsetWidth / 1200;
      const small = innerWidth < 760;
      const mean = pos.reduce((a, p) => a + p.v, 0) / pos.length;
      const zoom = mix(1, small ? 0.64 : 0.76, Math.min(Math.max(mean, 0), 1));
      el.parentElement?.style.setProperty(
        "--open",
        Math.min(1, Math.max(0, mean * 1.3)).toFixed(3),
      );
      for (const [i, l] of layers.entries()) {
        const t = pos[i].v;
        const y = mix(l.shut.y, l.open.y * (small ? 0.94 : 1), t) * zoom;
        const k = mix(l.shut.k, l.open.k, t) * zoom;
        const sy = Math.max(mix(l.shut.sy, l.open.sy, t), 0.1);
        parts[i].style.transform =
          `translate(-50%,-50%) translate(${(l.x * zoom * u).toFixed(2)}px,${(y * u).toFixed(2)}px) rotate(${mix(l.shut.r, l.open.r, t).toFixed(2)}deg) scale(${k.toFixed(4)},${(k * sy).toFixed(4)})`;
        const tag = tags[i];
        tag.style.transform = `translateY(${((y + l.at * zoom) * u).toFixed(2)}px)`;
        const rest = tag.dataset.rest && !small ? 1 : 0;
        tag.style.opacity = String(Math.max(rest, Math.min(1, Math.max(0, t * 1.8 - 0.8))));
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30) / 3;
      last = now;
      const slide = Math.min(0.42, Math.max(0, (scrollY - 20) / (innerHeight * 0.9)));
      const goal = from ? pull : Math.max(wish.current, slide);
      let busy = !!from;
      for (const [i, p] of pos.entries()) {
        // The bun leads, the heel follows: each layer has its own weight.
        const stiff = 90 + i * 34;
        for (let n = 0; n < 3; n++) {
          p.d += ((goal - p.v) * stiff - p.d * (11 + i * 1.4)) * dt;
          p.v += p.d * dt;
        }
        if (Math.abs(goal - p.v) > 0.0005 || Math.abs(p.d) > 0.002) busy = true;
        else p.v = goal;
      }
      paint();
      raf = busy ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (still) {
        for (const p of pos) p.v = wish.current;
        paint();
        return;
      }
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const down = (e: PointerEvent) => {
      if (still || e.button) return;
      from = { x: e.clientX, y: e.clientY, base: pos[4].v };
      pull = from.base;
      moved = false;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!from) return;
      const dy = Math.abs(e.clientY - from.y) * (from.base > 0.6 ? -1 : 1);
      const dx = Math.abs(e.clientX - from.x) * (from.base > 0.6 ? -1 : 1);
      const d = Math.abs(dy) > Math.abs(dx) ? dy : dx;
      if (Math.abs(d) > 6) moved = true;
      pull = Math.min(1.12, Math.max(-0.05, from.base + d / 260));
      wake();
    };
    const up = () => {
      if (!from) return;
      from = null;
      if (moved) setOpen(pull > 0.5);
      wake();
    };
    const click = (e: MouseEvent) => {
      if (moved && e.detail) {
        moved = false;
        return;
      }
      setOpen((o) => !o);
    };

    paint();
    const ro = new ResizeObserver(paint);
    ro.observe(el);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", click);
    el.addEventListener("wake", wake);
    if (!still) addEventListener("scroll", wake, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click);
      el.removeEventListener("wake", wake);
      removeEventListener("scroll", wake);
    };
  }, [labels]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new wish has to wake the spring
  useEffect(() => {
    stage.current?.dispatchEvent(new Event("wake"));
  }, [open]);

  const stack = layers.map((l, i) => (
    <span
      key={l.id}
      data-layer
      className={s.layer}
      style={{
        width: `${(l.w / 1200) * 100}%`,
        transform: `translate(-50%,-50%) translate(${(l.x / l.w) * 100}%,${(l.shut.y / l.h) * 100}%) rotate(${l.shut.r}deg) scale(${l.shut.k},${l.shut.k * l.shut.sy})`,
      }}
    >
      {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
      <img
        src={`/blocks/restaurant/${l.id}.webp`}
        alt=""
        width={l.w}
        height={l.h}
        draggable={false}
        style={{ animationDelay: `${120 + i * 130}ms` }}
      />
    </span>
  ));

  if (!labels)
    return (
      <div className={s.burgerStill} aria-hidden="true">
        {stack}
      </div>
    );

  return (
    <button
      ref={stage}
      type="button"
      className={s.burger}
      aria-pressed={open}
      aria-label="Pull the burger apart"
    >
      <span className={s.ground} />
      {stack}
      {layers.map((l) => (
        <span
          key={l.id}
          data-tag
          data-rest={l.id === "patty" || l.id === "heel" ? "1" : undefined}
          className={l.side === "left" ? s.tagLeft : s.tagRight}
        >
          <span className={s.tagText}>{l.label}</span>
          <span className={s.tagLine} />
        </span>
      ))}
    </button>
  );
}
