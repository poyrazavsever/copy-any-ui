"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * A heading dial: the top of a large ring of degree ticks under a fixed needle. Grab the
 * ring anywhere and turn it around its centre; it follows your pointer's angle exactly, and
 * if you let go while it's still turning it spins on and slows to a stop, like a real bezel.
 * The scale never jumps at north: going from 359 to 0 keeps turning the same way.
 *
 * A real `role="slider"` (0–359): arrows turn one degree, Shift+arrows fifteen, Page Up/Down
 * ten, Home to north. The value is announced as degrees plus a compass point.
 */
const css = `
.drape-dial { outline: none; touch-action: none; user-select: none; -webkit-user-select: none; cursor: grab; border-radius: 1rem; }
.drape-dial:focus-visible { box-shadow: 0 0 0 2px var(--background, #fff), 0 0 0 4px var(--ring, #888); }
.drape-dial[data-drag] { cursor: grabbing; }
.drape-dial svg { display: block; width: 100%; height: auto; overflow: visible;
  -webkit-mask-image: linear-gradient(to right, transparent, #000 18%, #000 82%, transparent);
  mask-image: linear-gradient(to right, transparent, #000 18%, #000 82%, transparent); }
.drape-dial__ring { transform-origin: 200px 340px; }
.drape-dial[data-glide] .drape-dial__ring { transition: transform var(--dui-duration-slow, 400ms) var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1)); }
@media (prefers-reduced-motion: reduce) { .drape-dial[data-glide] .drape-dial__ring { transition: none; } }
`;

const POINTS = [
  "N",
  "NNE",
  "NE",
  "ENE",
  "E",
  "ESE",
  "SE",
  "SSE",
  "S",
  "SSW",
  "SW",
  "WSW",
  "W",
  "WNW",
  "NW",
  "NNW",
];
export const compassPoint = (deg: number) => POINTS[Math.round(deg / 22.5) % 16];
const CARDINAL: Record<number, string> = { 0: "N", 90: "E", 180: "S", 270: "W" };
const mod = (v: number) => ((v % 360) + 360) % 360;

export function ArcDial({
  defaultValue = 0,
  onChange,
  label,
  readout,
  className = "",
}: {
  defaultValue?: number;
  onChange?: (deg: number) => void;
  label: string;
  /** Big text above the needle; gets the rounded heading. */
  readout?: (deg: number) => ReactNode;
  className?: string;
}) {
  // `turn` is unwrapped (can be 725 or -40), so the ring always turns the short way.
  const [turn, setTurn] = useState(defaultValue);
  const [glide, setGlide] = useState(false);
  const [drag, setDrag] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const g = useRef<{ last: number; v: number; t: number } | null>(null);
  const raf = useRef(0);
  const value = Math.round(mod(turn)) % 360;
  const reported = useRef(value);

  useEffect(() => {
    if (reported.current !== value) {
      reported.current = value;
      onChange?.(value);
    }
  }, [value, onChange]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const angleAt = (x: number, y: number) => {
    const r = svg.current?.getBoundingClientRect();
    if (!r) return 0;
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height * (340 / 200);
    return (Math.atan2(y - cy, x - cx) * 180) / Math.PI;
  };

  const nudge = (by: number) => {
    setGlide(true);
    setTurn((t) => Math.round(t) + by);
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={value}
      aria-valuetext={`${value} degrees, ${compassPoint(value)}`}
      data-glide={glide ? "" : undefined}
      data-drag={drag ? "" : undefined}
      className={`drape-dial grid justify-items-center ${className}`}
      onKeyDown={(e) => {
        const by = e.shiftKey ? 15 : 1;
        if (e.key === "ArrowRight" || e.key === "ArrowUp") nudge(by);
        else if (e.key === "ArrowLeft" || e.key === "ArrowDown") nudge(-by);
        else if (e.key === "PageUp") nudge(10);
        else if (e.key === "PageDown") nudge(-10);
        else if (e.key === "Home") nudge(((540 - value) % 360) - 180);
        else if (e.key === "End") nudge(((899 - value) % 360) - 180);
        else return;
        e.preventDefault();
      }}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        cancelAnimationFrame(raf.current);
        e.currentTarget.setPointerCapture(e.pointerId);
        g.current = { last: angleAt(e.clientX, e.clientY), v: 0, t: e.timeStamp };
        setGlide(false);
        setDrag(true);
      }}
      onPointerMove={(e) => {
        const s = g.current;
        if (!s) return;
        const a = angleAt(e.clientX, e.clientY);
        const d = ((a - s.last + 540) % 360) - 180;
        const dt = Math.max(1, e.timeStamp - s.t);
        s.v = s.v * 0.4 + (d / dt) * 0.6;
        s.last = a;
        s.t = e.timeStamp;
        // Turning the ring clockwise brings lower numbers under the needle.
        setTurn((t) => t - d);
      }}
      onPointerUp={(e) => {
        const s = g.current;
        g.current = null;
        setDrag(false);
        if (!s) return;
        let v = e.timeStamp - s.t > 80 ? 0 : s.v;
        if (Math.abs(v) < 0.04 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setGlide(true);
          setTurn((t) => Math.round(t));
          return;
        }
        let last = performance.now();
        const spin = (now: number) => {
          const dt = Math.min(32, now - last);
          last = now;
          setTurn((t) => t - v * dt);
          v *= 0.94 ** (dt / 16);
          if (Math.abs(v) > 0.01) raf.current = requestAnimationFrame(spin);
          else {
            setGlide(true);
            setTurn((t) => Math.round(t));
          }
        };
        raf.current = requestAnimationFrame(spin);
      }}
      onPointerCancel={() => {
        g.current = null;
        setDrag(false);
      }}
    >
      <style href="drapeui-arc-dial" precedence="drapeui">
        {css}
      </style>
      {readout && <div className="pointer-events-none">{readout(value)}</div>}
      <svg ref={svg} viewBox="0 0 400 200" aria-hidden>
        <g
          className="drape-dial__ring"
          style={{ transform: `rotate(${Math.round(-turn * 100) / 100}deg)` }}
        >
          <circle
            cx="200"
            cy="340"
            r="300"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.18"
          />
          {Array.from({ length: 120 }, (_, i) => {
            const deg = i * 3;
            const major = deg % 30 === 0;
            const mid = deg % 15 === 0;
            return (
              <g key={deg} transform={`rotate(${deg} 200 340)`}>
                <line
                  x1="200"
                  x2="200"
                  y1="40"
                  y2={major ? 62 : mid ? 54 : 49}
                  stroke="currentColor"
                  strokeOpacity={major ? 0.85 : 0.4}
                  strokeWidth={major ? 1.6 : 1}
                />
                {major && (
                  <text
                    x="200"
                    y="82"
                    textAnchor="middle"
                    fontSize={CARDINAL[deg] ? 15 : 11}
                    fontWeight={CARDINAL[deg] ? 600 : 400}
                    fill="currentColor"
                    fillOpacity={CARDINAL[deg] ? 0.95 : 0.6}
                  >
                    {CARDINAL[deg] ?? deg}
                  </text>
                )}
              </g>
            );
          })}
        </g>
        <path
          d="M200 30 L200 74"
          stroke="var(--dial-accent, var(--primary))"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path d="M193 24 L207 24 L200 34 Z" fill="var(--dial-accent, var(--primary))" />
      </svg>
    </div>
  );
}
