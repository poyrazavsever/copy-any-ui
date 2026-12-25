"use client";

import { useEffect, useRef } from "react";
import type { Engine } from "./engine";
import { drawing, type Link, type Values } from "./rack";
import s from "./synth-patch.module.css";

const COUNT = 260;

/** Five valves behind glass. What the speaker gets runs through them as light. */
export function Valve({
  engine,
  links,
  values,
  on,
}: {
  engine: Engine;
  links: Link[];
  values: Values;
  on: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const trace = useRef(new Float32Array(COUNT));
  const first = useRef(true);

  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    const frame = box.current;
    if (!el || !g || !frame) return;
    const paper = drawing(links, values, COUNT);
    const y = trace.current;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (first.current || calm) y.set(paper);
    first.current = false;
    const data = new Float32Array(4096);
    let id = 0;
    let seen = true;
    let heat = 0;

    const paint = () => {
      const r = Math.min(2, devicePixelRatio);
      const w = Math.round(el.clientWidth * r);
      const h = Math.round(el.clientHeight * r);
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
      }
      g.clearRect(0, 0, w, h);
      const line = new Path2D();
      const pad = h * 0.16;
      for (let i = 0; i < COUNT; i++) {
        const t = i / (COUNT - 1);
        const fade = Math.min(1, t * 9, (1 - t) * 9);
        const px = pad + t * (w - pad * 2);
        const py = h / 2 - y[i] * h * 0.3 * fade;
        if (i) line.lineTo(px, py);
        else line.moveTo(px, py);
      }
      const { color } = getComputedStyle(el);
      g.lineJoin = g.lineCap = "round";
      g.strokeStyle = color;
      g.globalCompositeOperation = "lighter";
      for (const [wide, a] of [
        [15, 0.05],
        [9, 0.09],
        [5, 0.2],
        [2, 1],
      ]) {
        g.globalAlpha = a;
        g.lineWidth = wide * r;
        g.stroke(line);
      }
      g.globalAlpha = 1;
    };

    const run = () => {
      id = 0;
      let left = 0;
      let loud = 0;
      const scope = engine.scope();
      scope?.getFloatTimeDomainData(data);
      if (scope) for (let i = 0; i < 2048; i += 8) loud = Math.max(loud, Math.abs(data[i]));
      const sounding = loud > 0.004;
      if (sounding) {
        // Start where the wave goes up through the middle, so that the picture stands still.
        let at = 1;
        while (at < 1700 && !(data[at - 1] < 0 && data[at] >= 0)) at++;
        const size = Math.min(8, 0.75 / loud) * Math.min(1, loud * 14);
        for (let i = 0; i < COUNT; i++)
          y[i] += (data[at + i * 8] * size * 1.3 - y[i]) * (calm ? 0.2 : 0.6);
      } else
        for (let i = 0; i < COUNT; i++) {
          const d = paper[i] - y[i];
          y[i] += d * 0.14;
          left = Math.max(left, Math.abs(d));
        }
      heat += ((sounding ? Math.min(1, loud * 1.6) : 0) - heat) * 0.12;
      frame.style.setProperty("--heat", heat.toFixed(3));
      paint();
      if (seen && !document.hidden && (on || sounding || left > 0.002 || heat > 0.01))
        id = requestAnimationFrame(run);
    };
    const wake = () => {
      if (!id && !document.hidden) id = requestAnimationFrame(run);
    };
    run();
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) wake();
    });
    io.observe(el);
    const ro = new ResizeObserver(wake);
    ro.observe(el);
    document.addEventListener("visibilitychange", wake);
    return () => {
      cancelAnimationFrame(id);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", wake);
    };
  }, [engine, links, values, on]);

  return (
    <div
      ref={box}
      className={s.valve}
      role="img"
      aria-label="Glowing valves that show the wave your patch makes"
    >
      <svg viewBox="0 0 440 124" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="vp-plate">
            <stop offset="0" stopColor="#241312" />
            <stop offset=".35" stopColor="#75655c" />
            <stop offset="1" stopColor="#1d0f0e" />
          </linearGradient>
          <linearGradient id="vp-glass">
            <stop offset="0" stopColor="#ffe9d6" stopOpacity=".4" />
            <stop offset=".16" stopColor="#ffd9b8" stopOpacity=".06" />
            <stop offset=".84" stopColor="#ffc48e" stopOpacity=".04" />
            <stop offset="1" stopColor="#ffdcbc" stopOpacity=".28" />
          </linearGradient>
          <radialGradient id="vp-hot">
            <stop offset="0" stopColor="#ffe0a3" />
            <stop offset=".25" stopColor="#ff9d48" stopOpacity=".85" />
            <stop offset=".6" stopColor="#e4531f" stopOpacity=".28" />
            <stop offset="1" stopColor="#b5300f" stopOpacity="0" />
          </radialGradient>
          <symbol id="vp-tube" viewBox="-44 0 88 124" overflow="visible">
            <g className={s.hot}>
              <ellipse cy="70" rx="58" ry="80" fill="url(#vp-hot)" opacity=".8" />
            </g>
            <path d="M-13 96V50M13 96V50" stroke="#a99b90" strokeWidth="2" />
            <rect x="-17" y="42" width="34" height="44" rx="3" fill="url(#vp-plate)" />
            <path d="M-21 40H21M-21 88H21" stroke="#d8cbbd" strokeWidth="3" />
            <g className={s.hot}>
              <ellipse cy="64" rx="18" ry="38" fill="url(#vp-hot)" />
            </g>
            <path d="M-2.500 46V82M2.500 46V82" stroke="#fff3d2" strokeWidth="1.400" />
            <path
              d="M-27 106V42C-27 24 -18 17 -7 14C-4 13 -4 8 0 8S4 13 7 14C18 17 27 24 27 42V106Z"
              fill="url(#vp-glass)"
              stroke="#ffe6cf"
              strokeOpacity=".28"
            />
            <path d="M-28 104H28V124H-28Z" fill="#1c0a09" />
            <path d="M-28 105H28" stroke="#b9aca2" strokeWidth="2" />
          </symbol>
        </defs>
        {[0, 1, 2, 3, 4].map((i) => (
          <use key={i} href="#vp-tube" x={i * 86 + 4} y="0" width="88" height="124" />
        ))}
      </svg>
      <canvas ref={canvas} />
    </div>
  );
}
