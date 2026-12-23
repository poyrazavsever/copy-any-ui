"use client";

import { useEffect, useRef } from "react";
import { around, size } from "./data";
import s from "./grocer.module.css";

type Veg = { x: number; y: number; vx: number; vy: number; r: number; vr: number; wait: number };

/** Vegetables that roll in from the edges, then lean away from the pointer. */
export function Around() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    const panel = el?.parentElement;
    if (!el || !panel || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = [...el.children] as HTMLElement[];
    const turns = items.map((i) => [...i.querySelectorAll<HTMLElement>("img")]);
    const angle = items.map((i) => Number(i.dataset.angle));
    const rest = items.map(() => ({ x: 0, y: 0, d: 1 }));
    const measure = () => {
      for (const [i, n] of items.entries())
        rest[i] = {
          x: n.offsetLeft,
          y: n.offsetTop,
          d: Math.min(n.offsetWidth, n.offsetHeight * 1.4),
        };
    };
    measure();
    const W = panel.offsetWidth;
    const H = panel.offsetHeight;
    const v: Veg[] = rest.map((r, i) => {
      const dx = r.x / W - 0.5;
      const dy = r.y / H - 0.5;
      const m = Math.hypot(dx, dy) || 1;
      const far = 420 + r.d;
      const x = (dx / m) * far;
      const y = (dy / m) * far;
      // Rolling without slipping: the turn follows the distance and the radius.
      const roll = ((Math.abs(x) > Math.abs(y) ? x : -y) / (r.d / 2)) * 57.3;
      return { x, y, vx: 0, vy: 0, r: roll, vr: 0, wait: 0.05 + ((i * 7) % 15) * 0.045 };
    });
    let raf = 0;
    let last = performance.now();
    let px = -9999;
    let py = -9999;

    const paint = () => {
      for (const [i, n] of items.entries()) {
        const q = v[i];
        n.style.transform = `translate(-50%,-50%) translate(${q.x.toFixed(2)}px,${q.y.toFixed(2)}px)`;
        for (const t of turns[i]) t.style.rotate = `${(angle[i] + q.r).toFixed(2)}deg`;
      }
    };
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      let busy = false;
      for (const [i, q] of v.entries()) {
        if (q.wait > 0) {
          q.wait -= dt;
          busy = true;
          continue;
        }
        const r = rest[i];
        const dx = r.x + q.x - px;
        const dy = r.y + q.y - py;
        const d = Math.hypot(dx, dy) || 1;
        const reach = r.d * 0.5 + 150;
        let tx = 0;
        let ty = 0;
        if (d < reach) {
          const f = (1 - d / reach) ** 0.8 * 95;
          tx = (dx / d) * f;
          ty = (dy / d) * f;
        }
        const tr = ((Math.abs(tx) > Math.abs(ty) ? tx : -ty) / (r.d / 2)) * 40;
        q.vx += ((tx - q.x) * 42 - q.vx * 9.5) * dt;
        q.vy += ((ty - q.y) * 42 - q.vy * 9.5) * dt;
        q.vr += ((tr - q.r) * 42 - q.vr * 9.5) * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.r += q.vr * dt;
        if (Math.abs(q.vx) + Math.abs(q.vy) + Math.abs(q.vr) > 0.4 || Math.abs(tx - q.x) > 0.3)
          busy = true;
      }
      paint();
      raf = busy ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      const b = panel.getBoundingClientRect();
      px = e.clientX - b.left;
      py = e.clientY - b.top;
      wake();
    };
    const leave = () => {
      px = py = -9999;
      wake();
    };
    paint();
    wake();
    const ro = new ResizeObserver(measure);
    ro.observe(panel);
    panel.addEventListener("pointermove", move);
    panel.addEventListener("pointerdown", move);
    panel.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      panel.removeEventListener("pointermove", move);
      panel.removeEventListener("pointerdown", move);
      panel.removeEventListener("pointerleave", leave);
      for (const [i, n] of items.entries()) {
        n.style.transform = "";
        for (const t of turns[i]) t.style.rotate = `${angle[i]}deg`;
      }
    };
  }, []);

  return (
    <div ref={host} className={s.around} aria-hidden="true">
      {around.map(([id, x, y, w, a]) => {
        const [iw, ih] = size[id];
        const k = 160 / Math.max(iw, ih);
        return (
          <div
            key={id}
            data-angle={a}
            data-veg={id}
            style={
              {
                "--x": `${x * 100}%`,
                "--y": `${y * 100}%`,
                "--w": w,
                aspectRatio: `${iw} / ${ih}`,
              } as React.CSSProperties
            }
          >
            {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
            <img
              className={s.shade}
              src={`/blocks/grocer/${id}-sh.webp`}
              alt=""
              style={{
                rotate: `${a}deg`,
                left: `${(-100 * 20) / (iw * k)}%`,
                top: `${(-100 * 20) / (ih * k)}%`,
                width: `${(100 * (iw * k + 40)) / (iw * k)}%`,
                height: `${(100 * (ih * k + 40)) / (ih * k)}%`,
              }}
            />
            {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
            <img
              src={`/blocks/grocer/${id}.webp`}
              alt=""
              width={iw}
              height={ih}
              draggable={false}
              style={{ rotate: `${a}deg` }}
            />
          </div>
        );
      })}
    </div>
  );
}
