"use client";

import { type CSSProperties, type PointerEvent, useState } from "react";
import { type PlayState, r2 } from "./play-in-view";

/**
 * A two-stage flow (sankey): sources pour into one total, which splits into categories.
 * Ribbon thickness is the amount. On entry the ribbons unroll left to right, the incoming
 * ones first; after that, a thin dashed line runs down the middle of each ribbon to show
 * the direction of the money. Point at a category or its ribbon to fade the rest back.
 * Labels are HTML beside the drawing, so they stay readable at any width.
 */
const css = `
@keyframes drape-flow-unroll { from { clip-path: inset(0 100% 0 0); } }
@keyframes drape-flow-node { from { transform: scaleY(0); } }
@keyframes drape-flow-dash { to { stroke-dashoffset: -24; } }
@keyframes drape-flow-in { from { opacity: 0; } }
.drape-flow [data-link], .drape-flow [data-label] { transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
.drape-flow[data-active] [data-link]:not([data-on]), .drape-flow[data-active] [data-label]:not([data-on]) { opacity: 0.18; }
.drape-flow [data-node] { transform-box: fill-box; transform-origin: center; }
.drape-flow [data-dash] { animation: drape-flow-dash 1.2s linear infinite; }
.drape-flow[data-viz="pending"] [data-link], .drape-flow[data-viz="pending"] [data-label], .drape-flow[data-viz="pending"] [data-dash] { opacity: 0; }
.drape-flow[data-viz="pending"] [data-node] { transform: scaleY(0); }
.drape-flow[data-viz="play"] [data-link] { animation: drape-flow-unroll calc(var(--dui-duration-slow, 360ms) * 2) var(--dui-ease-out, ease-out) var(--delay) both; }
.drape-flow[data-viz="play"] [data-node] { animation: drape-flow-node var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out) var(--delay) both; }
.drape-flow[data-viz="play"] [data-label] { animation: drape-flow-in var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out) var(--delay) both; }
.drape-flow[data-viz="play"] [data-dash] { animation: drape-flow-in 400ms ease-out 1500ms both, drape-flow-dash 1.2s linear infinite; }
@media (prefers-reduced-motion: reduce) { .drape-flow * { animation: none !important; } }
`;

export interface FlowNode {
  label: string;
  value: number;
  /** Any CSS colour; used for targets. */
  color?: string;
}

interface FlowSankeyProps {
  sources: FlowNode[];
  targets: FlowNode[];
  /** The node in the middle, e.g. "Budget". */
  middle: string;
  state?: PlayState;
  format?: (n: number) => string;
  /** Drawing height in px. */
  height?: number;
}

const W = 400;
const NODE = 8;
const PAD = 10;
const GAP = 12;

function ribbon(x0: number, a0: number, a1: number, x1: number, b0: number, b1: number) {
  const xm = r2((x0 + x1) / 2);
  return `M${x0} ${r2(a0)}C${xm} ${r2(a0)} ${xm} ${r2(b0)} ${x1} ${r2(b0)}L${x1} ${r2(b1)}C${xm} ${r2(b1)} ${xm} ${r2(a1)} ${x0} ${r2(a1)}Z`;
}
function centre(x0: number, a: number, x1: number, b: number) {
  const xm = r2((x0 + x1) / 2);
  return `M${x0} ${r2(a)}C${xm} ${r2(a)} ${xm} ${r2(b)} ${x1} ${r2(b)}`;
}

export function FlowSankey({
  sources,
  targets,
  middle,
  state = "idle",
  format = String,
  height = 320,
}: FlowSankeyProps) {
  const [active, setActive] = useState<number | null>(null);
  const total = targets.reduce((s, d) => s + d.value, 0);
  const s = (height - PAD * 2 - GAP * (targets.length - 1)) / total;
  const midH = total * s;
  const midTop = (height - midH) / 2;
  const mx0 = W / 2 - NODE / 2;
  const mx1 = W / 2 + NODE / 2;

  // Sources, stacked and centred, feeding the middle top to bottom.
  const srcSpan = midH + GAP * (sources.length - 1);
  let sy = (height - srcSpan) / 2;
  let inY = midTop;
  const left = sources.map((d, i) => {
    const h = d.value * s;
    const node = { ...d, y: sy, h, delay: i * 90 };
    const link = ribbon(NODE, sy, sy + h, mx0, inY, inY + h);
    const line = centre(NODE, sy + h / 2, mx0, inY + h / 2);
    sy += h + GAP;
    inY += h;
    return { ...node, link, line };
  });

  let ty = PAD;
  let outY = midTop;
  const right = targets.map((d, i) => {
    const h = d.value * s;
    const node = { ...d, y: ty, h, delay: 520 + i * 90 };
    const link = ribbon(mx1, outY, outY + h, W - NODE, ty, ty + h);
    const line = centre(mx1, outY + h / 2, W - NODE, ty + h / 2);
    ty += h + GAP;
    outY += h;
    return { ...node, link, line };
  });

  const hover = (i: number) => ({
    onPointerEnter: (e: PointerEvent) => e.pointerType === "mouse" && setActive(i),
  });

  return (
    <div
      className="drape-flow grid grid-cols-[4.75rem_minmax(0,1fr)_6.75rem] gap-2 sm:grid-cols-[6rem_minmax(0,1fr)_9rem] sm:gap-3"
      data-viz={state}
      data-active={active === null ? undefined : ""}
      onPointerLeave={() => setActive(null)}
    >
      <style href="drapeui-flow-sankey" precedence="drapeui">
        {css}
      </style>
      <div className="relative text-right text-xs" style={{ height }}>
        {left.map((n) => (
          <span
            key={n.label}
            data-label=""
            className="absolute right-0 grid -translate-y-1/2 leading-tight"
            style={{ top: r2(n.y + n.h / 2), "--delay": `${n.delay}ms` } as CSSProperties}
          >
            <span className="font-medium">{n.label}</span>
            <span className="text-muted-foreground tabular-nums">{format(n.value)}</span>
          </span>
        ))}
      </div>
      <div className="relative min-w-0" style={{ height }}>
        <svg
          viewBox={`0 0 ${W} ${height}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
          aria-hidden
        >
          {left.map((n) => (
            <path
              key={n.label}
              data-link=""
              data-on={active !== null ? "" : undefined}
              d={n.link}
              className="fill-muted-foreground/25"
              style={{ "--delay": `${n.delay}ms` } as CSSProperties}
            />
          ))}
          {right.map((n, i) => (
            <path
              key={n.label}
              data-link=""
              data-on={active === i ? "" : undefined}
              d={n.link}
              fill={n.color}
              fillOpacity={0.55}
              style={{ "--delay": `${n.delay}ms` } as CSSProperties}
              {...hover(i)}
            />
          ))}
          {[...left, ...right].map((n, i) => (
            <path
              key={`line-${n.label}`}
              data-dash=""
              d={n.line}
              fill="none"
              className="stroke-background"
              strokeOpacity={0.7}
              strokeWidth={1.5}
              strokeDasharray="3 9"
              vectorEffect="non-scaling-stroke"
              style={{ opacity: active !== null && i - left.length !== active ? 0 : undefined }}
            />
          ))}
          {left.map((n) => (
            <rect
              key={n.label}
              data-node=""
              x={0}
              y={r2(n.y)}
              width={NODE}
              height={r2(n.h)}
              rx={2}
              className="fill-muted-foreground"
              style={{ "--delay": `${n.delay}ms` } as CSSProperties}
            />
          ))}
          <rect
            data-node=""
            x={mx0}
            y={r2(midTop)}
            width={NODE}
            height={r2(midH)}
            rx={2}
            className="fill-foreground"
            style={{ "--delay": "380ms" } as CSSProperties}
          />
          {right.map((n) => (
            <rect
              key={n.label}
              data-node=""
              x={W - NODE}
              y={r2(n.y)}
              width={NODE}
              height={r2(n.h)}
              rx={2}
              fill={n.color}
              style={{ "--delay": `${n.delay + 300}ms` } as CSSProperties}
            />
          ))}
        </svg>
        <span
          data-label=""
          data-on=""
          className="absolute top-1/2 left-1/2 grid -translate-x-1/2 -translate-y-1/2 rounded-md border bg-card px-2 py-1 text-center text-xs leading-tight shadow-sm"
          style={{ "--delay": "380ms" } as CSSProperties}
        >
          <span className="font-medium">{middle}</span>
          <span className="text-muted-foreground tabular-nums">{format(total)}</span>
        </span>
      </div>
      <ul className="relative text-xs" style={{ height }}>
        {right.map((n, i) => (
          <li
            key={n.label}
            data-label=""
            data-on={active === i ? "" : undefined}
            className="absolute inset-x-0 -translate-y-1/2"
            style={{ top: r2(n.y + n.h / 2), "--delay": `${n.delay + 300}ms` } as CSSProperties}
          >
            <button
              type="button"
              aria-pressed={active === i}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              onClick={() => setActive(active === i ? null : i)}
              className="flex w-full items-baseline gap-1.5 rounded px-1 py-0.5 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="min-w-0 truncate font-medium">{n.label}</span>
              <span className="ml-auto text-muted-foreground tabular-nums">{format(n.value)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
