"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * A row of cards with no first or last: drag it either way forever. The row follows your
 * finger one-to-one, keeps the speed of a flick (a hard throw travels several cards), and
 * eases to rest with a card exactly in the middle. The card in the middle is full size; the
 * others sit slightly smaller and dimmer, so the snap reads as a focus change. Arrow keys
 * move one card, and the centred card is announced. Cards wrap round off-screen, so there
 * are no clones to keep in sync.
 */
const css = `
.drape-loop { position: relative; overflow: hidden; outline: none; touch-action: pan-y; user-select: none; -webkit-user-select: none; cursor: grab; }
.drape-loop:focus-visible { box-shadow: 0 0 0 2px var(--background, #fff), 0 0 0 4px var(--ring, #888); }
.drape-loop[data-drag] { cursor: grabbing; }
.drape-loop__item { position: absolute; top: 0; left: 0; will-change: transform; }
`;

export interface LoopItem {
  id: string;
  label: string;
  content: ReactNode;
}

const r2 = (n: number) => Math.round(n * 100) / 100;
const easeOut = (t: number) => 1 - (1 - t) ** 3;

export function DragCarousel({
  items,
  label,
  gap = 16,
  maxWidth = 280,
  ratio = 0.62,
  className = "",
}: {
  items: LoopItem[];
  label: string;
  gap?: number;
  /** Card width as a share of the row, up to `maxWidth` px. */
  ratio?: number;
  maxWidth?: number;
  className?: string;
}) {
  const n = items.length;
  const ref = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(0);
  const [x, setX] = useState(0);
  const [drag, setDrag] = useState(false);
  const xr = useRef(0);
  const raf = useRef(0);
  const g = useRef<{
    sx: number;
    x0: number;
    v: number;
    t: number;
    lx: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf.current);
    };
  }, []);

  const w = Math.min(maxWidth, Math.max(140, W * ratio));
  const step = w + gap;
  const L = n * step;
  // When the row resizes, keep the same card in the middle.
  const lastStep = useRef(step);
  useEffect(() => {
    if (lastStep.current !== step) {
      const k = Math.round(xr.current / lastStep.current);
      lastStep.current = step;
      xr.current = k * step;
      setX(k * step);
    }
  }, [step]);

  const moveTo = (v: number) => {
    xr.current = v;
    setX(v);
  };
  const animateTo = (target: number, ms = 520) => {
    cancelAnimationFrame(raf.current);
    const from = xr.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return moveTo(target);
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / ms);
      moveTo(from + (target - from) * easeOut(p));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const snap = (v: number) => Math.round(v / step) * step;
  const active = ((Math.round(x / step) % n) + n) % n || 0;

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className={`grid min-w-0 gap-3 ${className}`}
    >
      <style href="drapeui-drag-carousel" precedence="drapeui">
        {css}
      </style>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the row takes arrow keys */}
      <div
        ref={ref}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the row takes arrow keys
        tabIndex={0}
        className="drape-loop w-full rounded-2xl"
        style={{ height: Math.round(w * 1.3) + 8 }}
        data-drag={drag ? "" : undefined}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            animateTo(snap(xr.current) + (e.key === "ArrowRight" ? step : -step), 420);
          }
        }}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          cancelAnimationFrame(raf.current);
          g.current = {
            sx: e.clientX,
            x0: xr.current,
            v: 0,
            t: e.timeStamp,
            lx: e.clientX,
            moved: false,
          };
        }}
        onPointerMove={(e) => {
          const s = g.current;
          if (!s) return;
          if (!s.moved && Math.abs(e.clientX - s.sx) < 6) return;
          if (!s.moved) {
            s.moved = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag(true);
          }
          const dt = Math.max(1, e.timeStamp - s.t);
          s.v = s.v * 0.35 + ((e.clientX - s.lx) / dt) * 0.65;
          s.t = e.timeStamp;
          s.lx = e.clientX;
          moveTo(s.x0 - (e.clientX - s.sx));
        }}
        onPointerUp={(e) => {
          const s = g.current;
          g.current = null;
          if (!s) return;
          if (!s.moved) {
            // A tap on a side card brings it to the middle, the short way round.
            const hit = (e.target as HTMLElement).closest<HTMLElement>("[data-loop-off]");
            const off = Number(hit?.dataset.loopOff ?? 0);
            if (off) animateTo(snap(xr.current) + off * step, 460);
            return;
          }
          setDrag(false);
          // A stale velocity (the finger stopped before lifting) doesn't count.
          const v = e.timeStamp - s.t > 80 ? 0 : s.v;
          const target = snap(xr.current - v * 320);
          animateTo(target, 380 + Math.min(500, Math.abs(target - xr.current) * 0.8));
        }}
        onPointerLeave={() => {
          if (g.current && !g.current.moved) g.current = null;
        }}
        onPointerCancel={() => {
          g.current = null;
          setDrag(false);
          animateTo(snap(xr.current));
        }}
      >
        {W > 0 &&
          items.map((it, i) => {
            const raw = i * step - x;
            const v = ((((raw + L / 2) % L) + L) % L) - L / 2;
            const d = Math.min(1, Math.abs(v) / step);
            const off = Math.round(v / step);
            return (
              // biome-ignore lint/a11y/useSemanticElements: a carousel slide, not a form fieldset
              <div
                key={it.id}
                data-loop-off={off}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${n}: ${it.label}`}
                aria-hidden={i !== active}
                className="drape-loop__item"
                style={{
                  width: w,
                  transform: `translate3d(${r2((W - w) / 2 + v)}px, 4px, 0) scale(${r2(1 - d * 0.08)})`,
                  opacity: r2(1 - d * 0.35),
                }}
              >
                {it.content}
              </div>
            );
          })}
      </div>
      <div className="flex items-center justify-center gap-3 text-sm">
        <button
          type="button"
          aria-label="Previous"
          onClick={() => animateTo(snap(xr.current) - step, 420)}
          className="grid size-8 place-items-center rounded-full border transition-colors hover:bg-muted"
        >
          ←
        </button>
        <span
          aria-live="polite"
          className="min-w-40 text-center text-muted-foreground tabular-nums"
        >
          {items[active]?.label} · {active + 1}/{n}
        </span>
        <button
          type="button"
          aria-label="Next"
          onClick={() => animateTo(snap(xr.current) + step, 420)}
          className="grid size-8 place-items-center rounded-full border transition-colors hover:bg-muted"
        >
          →
        </button>
      </div>
    </section>
  );
}
