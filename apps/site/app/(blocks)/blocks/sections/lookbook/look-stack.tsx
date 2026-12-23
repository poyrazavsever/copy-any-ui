"use client";

import {
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import s from "./lookbook.module.css";

export interface Look {
  file: string;
  word: string;
  name: string;
  price: string;
  alt: string;
  at: string;
}

type Strip = { h: number; w: number; vh: number; vw: number };

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** At rest: share of the stack's height, and width as a share of the widest open strip. */
const REST = [
  [0.177, 0.55],
  [0.199, 0.67],
  [0.248, 0.82],
  [0.199, 0.67],
  [0.177, 0.55],
];
/** Opened: the same two numbers by distance from the open strip. */
const OPEN = [
  [0.54, 1],
  [0.15, 0.74],
  [0.115, 0.58],
  [0.09, 0.46],
  [0.075, 0.37],
];

function layout(active: number | null, height: number, width: number) {
  const raw = REST.map((rest, i) => (active === null ? rest : OPEN[Math.abs(i - active)]));
  const sum = raw.reduce((n, [h]) => n + h, 0);
  return raw.map(([h, w]) => ({ h: (h / sum) * height, w: w * width }));
}

export function LookStack({ looks }: { looks: Look[] }) {
  const stack = useRef<HTMLDivElement>(null);
  const figs = useRef<(HTMLElement | null)[]>([]);
  const rows = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const m = useRef({
    strips: [] as Strip[],
    goal: [] as { h: number; w: number }[],
    active: null as number | null,
    tall: 0,
    wide: 0,
    raf: 0,
  });

  const paint = useCallback(() => {
    const st = m.current;
    const boxH = st.tall;
    const boxW = st.wide;
    const dpr = devicePixelRatio || 1;
    const snap = (n: number) => Math.round(n * dpr) / dpr;
    let y = 0;
    st.strips.forEach((strip, i) => {
      // Edges are snapped to whole pixels so neighbours always touch.
      const top = snap(y);
      y += strip.h;
      const h = snap(y) - top;
      const mid = top + h / 2;
      const w = Math.min(strip.w, boxW);
      const fig = figs.current[i];
      if (fig) {
        const cy = (boxH - h) / 2;
        const cx = (boxW - w) / 2;
        fig.style.transform = `translate3d(-50%, ${mid - boxH / 2}px, 0)`;
        fig.style.clipPath = `inset(${cy}px ${cx}px)`;
        // The photo steps back as its strip closes, so a narrow strip still shows the garment.
        const k = Math.max(w / boxW, h / boxH, 0.56);
        (fig.firstElementChild as HTMLElement).style.transform = `scale(${k})`;
      }
      const row = rows.current[i];
      if (row) row.style.transform = `translate3d(0, ${mid}px, 0) translateY(-50%)`;
    });
  }, []);

  const run = useCallback(() => {
    const st = m.current;
    if (calm()) {
      st.strips = st.goal.map((g) => ({ ...g, vh: 0, vw: 0 }));
      paint();
      return;
    }
    if (st.raf) return;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30) / 4;
      last = now;
      let moving = false;
      st.strips.forEach((p, i) => {
        const g = st.goal[i];
        for (let k = 0; k < 4; k++) {
          // One spring for every height keeps the stack's total constant. Widths are looser, so
          // the silhouette swings in just after the strips have moved.
          p.vh += (190 * (g.h - p.h) - 20 * p.vh) * dt;
          p.h += p.vh * dt;
          p.vw += (150 * (g.w - p.w) - 13.5 * p.vw) * dt;
          p.w += p.vw * dt;
        }
        if (Math.abs(g.h - p.h) + Math.abs(g.w - p.w) > 0.1 || Math.abs(p.vh) + Math.abs(p.vw) > 2)
          moving = true;
        else {
          p.h = g.h;
          p.w = g.w;
          p.vh = 0;
          p.vw = 0;
        }
      });
      paint();
      st.raf = moving ? requestAnimationFrame(frame) : 0;
    };
    st.raf = requestAnimationFrame(frame);
  }, [paint]);

  const open = useCallback(
    (i: number | null) => {
      const st = m.current;
      const el = stack.current;
      if (!el || st.active === i) return;
      st.active = i;
      st.goal = layout(i, el.clientHeight, st.wide);
      setActive(i);
      run();
    },
    [run],
  );

  useLayoutEffect(() => {
    const el = stack.current;
    if (!el) return;
    const st = m.current;
    const size = () => {
      const h = el.clientHeight;
      const w = el.clientWidth;
      st.wide = w < 720 ? w * 0.55 : Math.min(w * 0.5, h * 0.96);
      st.tall = h * 0.58;
      el.style.setProperty("--open-w", `${st.wide}px`);
      el.style.setProperty("--open-h", `${st.tall}px`);
      st.goal = layout(st.active, h, st.wide);
      st.strips = st.goal.map((g) => ({ ...g, vh: 0, vw: 0 }));
      paint();
    };
    size();
    // Entrance: the strips start as one thin column and spread to their widths.
    if (!calm()) for (const p of st.strips) p.w = st.wide * 0.3;
    paint();
    setReady(true);
    run();
    let first = true;
    const ro = new ResizeObserver(() => {
      if (!first) size();
      first = false;
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    };
  }, [paint, run]);

  /** Hit-test against where the strips are heading, so the stack never flickers underfoot. */
  const hit = (e: PointerEvent<HTMLElement> | React.MouseEvent<HTMLElement>) => {
    const y = e.clientY - e.currentTarget.getBoundingClientRect().top;
    let edge = 0;
    const i = m.current.goal.findIndex((g) => {
      edge += g.h;
      return y < edge;
    });
    return i < 0 ? looks.length - 1 : i;
  };
  const before = useRef<number | null>(null);

  // Drop back to the resting shape when the block is out of sight.
  useEffect(() => {
    const el = stack.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) open(null);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [open]);

  const shown = looks[active ?? 2];
  return (
    <>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the buttons inside carry the keyboard and screen reader access */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Enter and Space reach this through the buttons */}
      <div
        ref={stack}
        className={s.stack}
        data-ready={ready}
        onPointerMove={(e) => {
          if (e.pointerType === "mouse") open(hit(e));
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") open(null);
        }}
        onPointerDown={() => {
          before.current = m.current.active;
        }}
        onClick={(e) => {
          // detail 0 is a key press on a focused button; its strip is already open.
          if (e.detail === 0) return;
          if ((e.nativeEvent as globalThis.PointerEvent).pointerType === "mouse") return;
          const i = hit(e);
          open(before.current === i ? null : i);
        }}
      >
        {looks.map((l, i) => (
          <div
            key={l.file}
            ref={(el) => {
              figs.current[i] = el;
            }}
            className={s.strip}
          >
            {/* biome-ignore lint/performance/noImgElement: a plain img keeps the block portable */}
            <img
              src={`/sections/lookbook/${l.file}.webp`}
              alt={l.alt}
              style={{ objectPosition: l.at }}
              draggable={false}
            />
          </div>
        ))}
        {looks.map((l, i) => (
          <button
            key={l.file}
            ref={(el) => {
              rows.current[i] = el;
            }}
            type="button"
            className={s.row}
            data-open={active === i}
            aria-expanded={active === i}
            aria-label={`${l.name}, ${l.price}`}
            onFocus={(e) => {
              if (e.currentTarget.matches(":focus-visible")) open(i);
            }}
            onBlur={() => {
              if (m.current.active === i) open(null);
            }}
          >
            <span>(00{i + 1})</span>
            <span className={s.word}>
              {l.word}
              <span className={s.detail}>
                {l.name}
                <br />
                {l.price}
              </span>
            </span>
          </button>
        ))}
      </div>
      <p className={s.caption} data-on={active !== null}>
        {shown.name}, {shown.price}
      </p>
    </>
  );
}
