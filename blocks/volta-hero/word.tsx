"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { type Point, SETS, type SetName } from "./letters";
import { Pile, Soft, STEPS } from "./soft";
import s from "./volta-hero.module.css";

/** Letter that wears the sticker, and where. */
const STICKER = { body: 3, q: { x: 58, y: -42 } };
const HOPS = [3, 1, 4, 0, 2];

const Still = ({ set }: { set: SetName }) => (
  <svg viewBox={`0 0 ${SETS[set].w} ${SETS[set].h}`} data-set={set} aria-hidden="true">
    {SETS[set].letters.map((l) => (
      <path key={l.x + l.y * 9} d={l.d} transform={`translate(${l.x} ${l.y})`} fillRule="evenodd" />
    ))}
  </svg>
);

export function Word({ children }: { children: ReactNode }) {
  const hero = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sticker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const box = hero.current;
    const el = canvas.current;
    const g = el?.getContext("2d");
    const rest = word.current;
    if (!box || !el || !g || !rest) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let pile: Pile | null = null;
    let size = 1;
    let off = { x: 0, y: 0 };
    let ratio = 1;
    let frame = 0;
    let then = 0;
    let left = 0;
    let seen = true;
    let touched = 0;
    let quiet = 0;
    let hop = 0;
    /** After a few hops without company it goes to sleep. */
    let hops = 6;
    let nap: ReturnType<typeof setTimeout> | undefined;
    let mouse: (Point & { t: number }) | null = null;
    let wide = 0;
    let tall = 0;

    const place = () => {
      const on = !calm.matches;
      box.toggleAttribute("data-live", on);
      if (!on) {
        pile = null;
        return;
      }
      const w = box.clientWidth;
      const h = box.clientHeight;
      if (pile && w === wide && h === tall) return;
      wide = w;
      tall = h;
      const svg = [...rest.querySelectorAll<SVGSVGElement>("svg[data-set]")].find(
        (x) => x.getBoundingClientRect().width > 0,
      );
      if (!svg) return;
      const set = SETS[svg.dataset.set as SetName];
      const a = box.getBoundingClientRect();
      const b = svg.getBoundingClientRect();
      size = b.width / set.w;
      off = { x: b.left - a.left, y: b.top - a.top };
      ratio = Math.min(2, devicePixelRatio);
      el.width = Math.round(w * ratio);
      el.height = Math.round(h * ratio);
      const pad = off.x / size;
      pile = new Pile(
        set.letters.map((l) => new Soft(l.d, { x: l.x + pad, y: l.y })),
        w / size,
        set.h,
      );
      paint();
      wake();
    };

    const paint = () => {
      if (!pile) return;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, el.width, el.height);
      const k = size * ratio;
      g.setTransform(k, 0, 0, k, 0, off.y * ratio);
      g.fillStyle = getComputedStyle(el).color;
      for (const b of pile.all) {
        g.beginPath();
        b.trace(g);
        g.fill("evenodd");
      }
      const b = pile.all[STICKER.body];
      const p = b.spot(STICKER.q);
      const dx = (p.x - b.home.x - STICKER.q.x) * size;
      const dy = (p.y - b.home.y - STICKER.q.y) * size;
      if (sticker.current)
        sticker.current.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${b.a.toFixed(3)}rad)`;
    };

    const run = (t: number) => {
      frame = 0;
      if (!pile) return;
      left = Math.min(1 / 24, left + (then ? (t - then) / 1000 : 0));
      then = t;
      while (left >= 1 / STEPS) {
        pile.step();
        left -= 1 / STEPS;
      }
      paint();
      const { all, grab } = pile;
      const loose = all.filter((b) => !b.held && !b.flying && b.wait < 0);
      const slow = all.every((b) => b.speed() < 26);
      if (grab) touched = t;
      // They lie about for a moment, then climb back, lowest row first.
      if (loose.length && !grab && t - touched > (slow ? 1100 : 3800)) {
        const order = [...loose].sort((a, b) => b.home.y - a.home.y || a.home.x - b.home.x);
        for (const b of all) b.ghost = true;
        order.forEach((b, i) => {
          b.leap(i * 0.15);
        });
      }
      const busy = grab || loose.length || all.some((b) => b.flying || b.wait >= 0) || !slow;
      quiet = busy ? 0 : quiet + 1;
      if (quiet > 40) {
        // Nobody there: one of them cannot help itself.
        clearTimeout(nap);
        if (hops > 0)
          nap = setTimeout(() => {
            hops--;
            if (!pile || !seen || document.hidden) return;
            pile.all[HOPS[hop++ % HOPS.length]].leap(0);
            wake();
          }, 3600);
      } else if (seen && !document.hidden) frame = requestAnimationFrame(run);
    };
    const wake = () => {
      clearTimeout(nap);
      quiet = 0;
      if (frame || !pile || !seen || document.hidden) return;
      then = 0;
      left = 0;
      frame = requestAnimationFrame(run);
    };

    const point = (e: { clientX: number; clientY: number }): Point => {
      const r = box.getBoundingClientRect();
      return { x: (e.clientX - r.left) / size, y: (e.clientY - r.top - off.y) / size };
    };
    const under = (e: { clientX: number; clientY: number; target: EventTarget | null }) => {
      if (!pile || (e.target as Element).closest("a, button")) return;
      const p = point(e);
      return [...pile.all].reverse().find((b) => b.has(p));
    };
    let start: (Point & { t: number }) | null = null;
    const down = (e: PointerEvent) => {
      const body = e.button ? undefined : under(e);
      if (!pile || !body) return;
      e.preventDefault();
      box.setPointerCapture(e.pointerId);
      const p = point(e);
      const [cos, sin] = [Math.cos(-body.a), Math.sin(-body.a)];
      const [dx, dy] = [p.x - body.c.x, p.y - body.c.y];
      for (const b of pile.all) b.ghost = false;
      body.jump = null;
      body.wait = -1;
      pile.grab = { body, q: { x: cos * dx - sin * dy, y: sin * dx + cos * dy }, to: p };
      start = { ...p, t: performance.now() };
      box.dataset.cursor = "grabbing";
      wake();
    };
    const move = (e: PointerEvent) => {
      if (!pile) return;
      hops = 6;
      const p = point(e);
      if (pile.grab) {
        pile.grab.to = p;
        wake();
        return;
      }
      if (e.pointerType !== "mouse") return;
      const body = under(e);
      box.dataset.cursor = body ? "grab" : "";
      const now = performance.now();
      if (body && mouse && !body.flying) {
        // Brushing past makes them lean.
        const dt = Math.max(8, now - mouse.t) / 1000;
        const vx = Math.max(-500, Math.min(500, (p.x - mouse.x) / dt));
        const far = Math.max(-1, Math.min(1, (body.c.y - p.y) / 50));
        body.push(vx * 0.09, 0, vx * 0.0022 * far);
        wake();
      }
      mouse = { ...p, t: now };
    };
    const up = () => {
      const held = pile?.grab;
      if (!pile || !held) return;
      const tap =
        start &&
        performance.now() - start.t < 240 &&
        Math.hypot(held.to.x - start.x, held.to.y - start.y) < 6;
      pile.grab = null;
      touched = performance.now();
      if (tap && start) {
        held.body.held = false;
        const side = Math.sign(held.body.c.x - start.x) || 1;
        held.body.push(side * 90, -430, side * 3.4);
      }
      box.dataset.cursor = "";
      wake();
    };
    const hold = (e: TouchEvent) => {
      if (
        e.cancelable &&
        under({
          ...e.touches[0],
          clientX: e.touches[0].clientX,
          clientY: e.touches[0].clientY,
          target: e.target,
        })
      )
        e.preventDefault();
    };
    const shove = (e: MouseEvent) => {
      if (!pile || !(e.target as Element).closest("[data-shove]")) return;
      touched = performance.now();
      pile.all.forEach((b, i) => {
        b.ghost = false;
        b.jump = null;
        b.wait = -1;
        b.held = false;
        b.push(230 - i * 34, -120 - ((i * 7) % 5) * 58, 2.6 - i * 0.35);
      });
      wake();
    };

    place();
    const ro = new ResizeObserver(place);
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) wake();
      else clearTimeout(nap);
    });
    io.observe(rest);
    calm.addEventListener("change", place);
    document.addEventListener("visibilitychange", wake);
    box.addEventListener("click", shove);
    box.addEventListener("pointerdown", down);
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerup", up);
    box.addEventListener("pointercancel", up);
    box.addEventListener("touchstart", hold, { passive: false });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(nap);
      ro.disconnect();
      io.disconnect();
      calm.removeEventListener("change", place);
      document.removeEventListener("visibilitychange", wake);
      box.removeEventListener("click", shove);
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerup", up);
      box.removeEventListener("pointercancel", up);
      box.removeEventListener("touchstart", hold);
    };
  }, []);

  return (
    <div ref={hero} className={s.hero}>
      {children}
      <div ref={word} className={s.word}>
        <Still set="line" />
        <Still set="pile" />
        <span className={s.pin}>
          <span ref={sticker} className={s.sticker}>
            <span className={s.seal}>
              <svg viewBox="-1 -1 122 122" aria-hidden="true">
                <path d="M110.0 60.0A11.6 11.6 0 0 1 105.0 81.7A11.6 11.6 0 0 1 91.2 99.1A11.6 11.6 0 0 1 71.1 108.7A11.6 11.6 0 0 1 48.9 108.7A11.6 11.6 0 0 1 28.8 99.1A11.6 11.6 0 0 1 15.0 81.7A11.6 11.6 0 0 1 10.0 60.0A11.6 11.6 0 0 1 15.0 38.3A11.6 11.6 0 0 1 28.8 20.9A11.6 11.6 0 0 1 48.9 11.3A11.6 11.6 0 0 1 71.1 11.3A11.6 11.6 0 0 1 91.2 20.9A11.6 11.6 0 0 1 105.0 38.3A11.6 11.6 0 0 1 110.0 60.0Z" />
              </svg>
              <span>
                Free from
                <br />
                March
              </span>
            </span>
          </span>
        </span>
      </div>
      <canvas ref={canvas} className={s.canvas} />
    </div>
  );
}
