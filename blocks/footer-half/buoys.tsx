"use client";

import { type PointerEvent, type ReactNode, useEffect, useRef } from "react";
import s from "./footer-half.module.css";
import { BOTTOM, type Grip, LEVEL, letters, makeWater, WIDE } from "./water";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Rings and round-ended bars, drawn around the middle of the letter with its foot at 0. */
const shapes = {
  d: (
    <path
      fillRule="evenodd"
      d="M96 -538a52 52 0 0 1 104 0V-52a52 52 0 0 1 -100 25.2A200 200 0 1 1 96 -375.5ZM0 -304a104 104 0 1 0 0 208a104 104 0 1 0 0 -208Z"
    />
  ),
  o: (
    <path
      fillRule="evenodd"
      d="M0 -400a200 200 0 1 1 0 400a200 200 0 1 1 0 -400ZM0 -304a104 104 0 1 0 0 208a104 104 0 1 0 0 -208Z"
    />
  ),
  b: (
    <path
      fillRule="evenodd"
      d="M-96 -538a52 52 0 0 0 -104 0V-52a52 52 0 0 0 100 25.2A200 200 0 1 0 -96 -375.5ZM0 -304a104 104 0 1 0 0 208a104 104 0 1 0 0 -208Z"
    />
  ),
  l: <rect x="-52" y="-590" width="104" height="590" rx="52" />,
  i: <rect x="-52" y="-400" width="104" height="400" rx="52" />,
};

const still = `M0 900V${LEVEL}Q223 ${LEVEL - 12} 445 ${LEVEL}T890 ${LEVEL}T1335 ${LEVEL}T1780 ${LEVEL}V900Z`;

export function Buoys({ children }: { children: ReactNode }) {
  const svg = useRef<SVGSVGElement>(null);
  const parts = useRef<(SVGGElement | null)[]>([]);
  const dot = useRef<SVGCircleElement>(null);
  const back = useRef<SVGPathElement>(null);
  const water = useRef<SVGPathElement>(null);
  const drops = useRef<SVGPathElement>(null);
  const api = useRef<ReturnType<typeof makeWater>>(undefined);
  const grip = useRef<Grip>(undefined);
  const start = useRef({ x: 0, y: 0, moved: false });
  const wave = useRef<(() => boolean) | undefined>(undefined);

  useEffect(() => {
    const el = svg.current;
    if (!el || calm()) return;
    const sea = makeWater();
    api.current = sea;
    let frame = 0;
    let last = 0;
    let seen = false;
    let hover: { x: number; y: number } | undefined;
    let past = { x: 0, t: 0 };

    const draw = () => {
      sea.buoys.forEach((b, i) => {
        const l = letters[i];
        // Turns around its middle, not its foot.
        const mid = l.h / 2;
        const deg = ((b.a * 180) / Math.PI).toFixed(2);
        parts.current[i]?.setAttribute(
          "transform",
          `translate(${(l.x + b.x).toFixed(1)} ${(BOTTOM + b.y).toFixed(1)}) rotate(${deg} 0 ${-mid})`,
        );
      });
      dot.current?.setAttribute(
        "transform",
        `translate(${sea.bead.x.toFixed(1)} ${sea.bead.y.toFixed(1)})`,
      );
      const d = sea.waterPath();
      back.current?.setAttribute("d", d);
      water.current?.setAttribute("d", d);
      drops.current?.setAttribute("d", sea.dropPath());
    };
    const step = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
      last = now;
      if (wave.current && !wave.current()) wave.current = undefined;
      for (let i = 0; i < 3; i++) sea.step(dt / 3, grip.current, hover);
      draw();
      frame = seen && !document.hidden ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (frame || !seen || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      wake();
    });
    io.observe(el);

    const watch = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = el.getBoundingClientRect();
      const k = WIDE / box.width;
      const y = (e.clientY - box.top) * k;
      hover = y > -30 ? { x: (e.clientX - box.left) * k, y } : undefined;
      if (hover) {
        const pace = (hover.x - past.x) / Math.max(8, e.timeStamp - past.t);
        if (y > LEVEL - 60 && e.timeStamp - past.t < 60)
          sea.press(hover.x, -Math.min(70, Math.abs(pace) * 16), 50);
        past = { x: hover.x, t: e.timeStamp };
      }
    };
    const leave = () => {
      hover = undefined;
    };
    addEventListener("pointermove", watch, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", wake);
    return () => {
      io.disconnect();
      removeEventListener("pointermove", watch);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", wake);
      cancelAnimationFrame(frame);
    };
  }, []);

  const spot = (e: PointerEvent) => {
    const box = svg.current?.getBoundingClientRect();
    if (!box) return { x: 0, y: 0 };
    const k = WIDE / box.width;
    return { x: (e.clientX - box.left) * k, y: (e.clientY - box.top) * k };
  };
  const take = (e: PointerEvent<SVGGElement>, i: number) => {
    const b = api.current?.buoys[i];
    if (!b || e.button) return;
    e.preventDefault();
    const p = spot(e);
    const l = letters[i];
    const dx = p.x - l.x - b.x;
    const dy = p.y - BOTTOM - b.y + l.h / 2;
    const cos = Math.cos(b.a);
    const sin = Math.sin(b.a);
    // The point in the letter's own upright frame, so it stays under the finger while it turns.
    grip.current = {
      i,
      gx: dx * cos + dy * sin,
      gy: dy * cos - dx * sin,
      x: p.x - l.x,
      y: p.y - BOTTOM + l.h / 2,
    };
    start.current = { ...p, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const drag = (e: PointerEvent) => {
    const g = grip.current;
    if (!g) return;
    const p = spot(e);
    const l = letters[g.i];
    const s0 = start.current;
    if (Math.hypot(p.x - s0.x, p.y - s0.y) > 10) s0.moved = true;
    g.x = Math.max(l.w / 2 - l.x, Math.min(WIDE - l.w / 2 - l.x, p.x - l.x - g.gx)) + g.gx;
    g.y = p.y - BOTTOM + l.h / 2;
  };
  const drop = () => {
    const g = grip.current;
    grip.current = undefined;
    const b = g && api.current?.buoys[g.i];
    // A tap ducks the letter under.
    if (b && !start.current.moved) b.vy += 900;
  };

  return (
    <>
      <div className={s.info}>
        {children}
        <button
          type="button"
          className={s.wave}
          onClick={() => {
            wave.current = api.current?.swell();
          }}
        >
          Make a wave
        </button>
      </div>
      <div className={s.sea}>
        <svg ref={svg} viewBox={`0 0 ${WIDE} 480`} role="img" aria-label="Dobli">
          <path ref={back} className={s.deep} d={still} />
          <g className={s.letters}>
            {letters.map((l, i) => (
              <g
                key={l.id}
                ref={(el) => {
                  parts.current[i] = el;
                }}
                transform={`translate(${l.x} ${BOTTOM})`}
                onPointerDown={(e) => take(e, i)}
                onPointerMove={drag}
                onPointerUp={drop}
                onPointerCancel={drop}
              >
                {shapes[l.id as keyof typeof shapes]}
              </g>
            ))}
            <circle ref={dot} cx={letters[4].x} cy={BOTTOM - 524} r="64" />
          </g>
          <path ref={water} className={s.water} d={still} />
          <path ref={drops} className={s.drops} />
        </svg>
      </div>
    </>
  );
}
