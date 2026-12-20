"use client";

import { type CSSProperties, type ReactNode, useRef, useState } from "react";

/**
 * Covers on a 3D shelf: the one in front faces you, the ones either side turn away and stack
 * up behind it. Drag sideways and the whole shelf turns under your finger, every cover's
 * angle and depth following continuously; let go and it carries your speed for a moment,
 * then settles on the nearest cover. Click a side cover to bring it forward. Arrow keys,
 * Home and End move one cover at a time, and the cover in front is announced.
 */
const css = `
.drape-flow { position: relative; overflow: hidden; outline: none; perspective: 1100px; touch-action: pan-y; user-select: none; -webkit-user-select: none; cursor: grab; }
.drape-flow:focus-visible { box-shadow: 0 0 0 2px var(--background, #fff), 0 0 0 4px var(--ring, #888); }
.drape-flow[data-drag] { cursor: grabbing; }
.drape-flow__item { position: absolute; left: 50%; top: 50%; width: var(--flow-w, 42%); translate: -50% -50%; transform-style: preserve-3d;
  transition: transform calc(var(--dui-duration-slow, 400ms) * 1.5) var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1)),
    opacity var(--dui-duration-slow, 400ms) var(--dui-ease-out, ease-out), filter var(--dui-duration-slow, 400ms) var(--dui-ease-out, ease-out); }
.drape-flow[data-drag] .drape-flow__item { transition: none; }
.drape-flow__caption { animation: drape-flow-caption var(--dui-duration-slow, 400ms) var(--dui-ease-out, ease-out) both; }
@keyframes drape-flow-caption { from { opacity: 0; transform: translateY(6px); } }
@media (prefers-reduced-motion: reduce) {
  .drape-flow__item { transition-duration: var(--dui-duration-fast, 120ms); }
  .drape-flow__caption { animation: none; }
}
`;

export interface FlowItem {
  id: string;
  label: string;
  /** Shown under the shelf while this cover is in front. */
  caption?: ReactNode;
  content: ReactNode;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

function place(o: number): CSSProperties {
  const a = Math.abs(o);
  const s = Math.sign(o);
  const x = a <= 1 ? o * 68 : s * (68 + (a - 1) * 30);
  const ry = -s * Math.min(a, 1) * 52;
  const z = -Math.min(a, 1) * 160 - Math.max(0, a - 1) * 70;
  return {
    transform: `translateX(${r2(x)}%) translateZ(${r2(z)}px) rotateY(${r2(ry)}deg)`,
    opacity: r2(Math.max(0, Math.min(1, 3.4 - a))),
    filter: `brightness(${r2(1 - Math.min(a, 2) * 0.16)})`,
    zIndex: 100 - Math.round(a * 10),
  };
}

export function Coverflow({
  items,
  label,
  initial = 0,
  className = "",
}: {
  items: FlowItem[];
  label: string;
  initial?: number;
  className?: string;
}) {
  const n = items.length;
  const [pos, setPos] = useState(initial);
  const [drag, setDrag] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const g = useRef<{
    x: number;
    start: number;
    px: number;
    v: number;
    t: number;
    lx: number;
    moved: boolean;
  } | null>(null);
  const active = Math.max(0, Math.min(n - 1, Math.round(pos)));
  const clamp = (p: number) => Math.max(0, Math.min(n - 1, p));
  const go = (i: number) => setPos(clamp(Math.round(i)));

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className={`grid min-w-0 gap-4 ${className}`}
    >
      <style href="drapeui-coverflow" precedence="drapeui">
        {css}
      </style>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the shelf takes arrow keys */}
      <div
        ref={ref}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the shelf takes arrow keys
        tabIndex={0}
        className="drape-flow aspect-[16/9] w-full rounded-2xl"
        data-drag={drag ? "" : undefined}
        onKeyDown={(e) => {
          const map: Record<string, number> = {
            ArrowRight: active + 1,
            ArrowLeft: active - 1,
            Home: 0,
            End: n - 1,
          };
          if (e.key in map) {
            e.preventDefault();
            go(map[e.key]);
          }
        }}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          const item = ref.current?.querySelector<HTMLElement>(`[data-flow-i="${active}"]`);
          g.current = {
            x: e.clientX,
            start: pos,
            px: item?.offsetWidth ?? 200,
            v: 0,
            t: e.timeStamp,
            lx: e.clientX,
            moved: false,
          };
        }}
        onPointerMove={(e) => {
          const s = g.current;
          if (!s) return;
          const dx = e.clientX - s.x;
          if (!s.moved && Math.abs(dx) < 6) return;
          if (!s.moved) {
            s.moved = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag(true);
          }
          const dt = Math.max(1, e.timeStamp - s.t);
          s.v = s.v * 0.4 + ((e.clientX - s.lx) / dt) * 0.6;
          s.t = e.timeStamp;
          s.lx = e.clientX;
          // Past the ends the shelf gives a little, then resists.
          const raw = s.start - dx / (s.px * 0.68);
          const over = raw < 0 ? raw : raw > n - 1 ? raw - (n - 1) : 0;
          setPos(clamp(raw) + over * 0.3);
        }}
        onPointerUp={(e) => {
          const s = g.current;
          g.current = null;
          if (!s) return;
          if (!s.moved) {
            const hit = (e.target as HTMLElement).closest<HTMLElement>("[data-flow-i]");
            if (hit) go(Number(hit.dataset.flowI));
            return;
          }
          setDrag(false);
          go(pos - (s.v * 260) / (s.px * 0.68));
        }}
        onPointerLeave={() => {
          if (g.current && !g.current.moved) g.current = null;
        }}
        onPointerCancel={() => {
          g.current = null;
          setDrag(false);
          go(pos);
        }}
      >
        {items.map((it, i) => (
          // biome-ignore lint/a11y/useSemanticElements: a carousel slide, not a form fieldset
          <div
            key={it.id}
            data-flow-i={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${n}: ${it.label}`}
            aria-hidden={i !== active}
            className="drape-flow__item"
            style={place(i - pos)}
          >
            {it.content}
          </div>
        ))}
      </div>
      <div aria-live="polite" className="min-h-12 text-center">
        <div key={items[active]?.id} className="drape-flow__caption">
          {items[active]?.caption ?? items[active]?.label}
        </div>
      </div>
    </section>
  );
}
