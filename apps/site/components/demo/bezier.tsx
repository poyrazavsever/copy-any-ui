"use client";

import { ArrowLeft, RotateCcw } from "lucide-react";
import { type PointerEvent, useContext, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Bezier: a 404 page for a vector tool, drawn as its own construction. An arch and two
 * circles in pale grey fill with hairline outlines, every anchor and handle visible. The
 * outlines draw themselves in, the top handles rock slowly, and every anchor can be dragged.
 */

const CSS = `
.bezier-draw {
  animation: bezier-draw 1.6s cubic-bezier(0.45, 0, 0.2, 1) both;
}
.bezier-fill {
  animation: bezier-fill 0.9s ease-out 1.1s both;
}
.bezier-pop {
  animation: bezier-pop 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) both;
  animation-delay: calc(1.2s + var(--bezier-i, 0) * 60ms);
  transform-box: fill-box;
  transform-origin: center;
}
.bezier-settle path,
.bezier-settle circle,
.bezier-settle line {
  transition: d 0.55s cubic-bezier(0.2, 0.8, 0.2, 1), cx 0.55s cubic-bezier(0.2, 0.8, 0.2, 1),
    cy 0.55s cubic-bezier(0.2, 0.8, 0.2, 1), x1 0.55s cubic-bezier(0.2, 0.8, 0.2, 1),
    y1 0.55s cubic-bezier(0.2, 0.8, 0.2, 1), x2 0.55s cubic-bezier(0.2, 0.8, 0.2, 1),
    y2 0.55s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.bezier-knob {
  cursor: grab;
  transition: r 0.15s ease-out, fill 0.15s ease-out;
}
.bezier-knob:hover {
  r: 5.5px;
}
.bezier-grab .bezier-knob {
  cursor: grabbing;
}
@keyframes bezier-draw {
  from { stroke-dashoffset: 1; }
  to { stroke-dashoffset: 0; }
}
@keyframes bezier-fill {
  from { fill-opacity: 0; }
}
@keyframes bezier-pop {
  from { opacity: 0; transform: scale(0.2); }
}
@media (prefers-reduced-motion: reduce) {
  .bezier-draw, .bezier-fill, .bezier-pop { animation: none; }
  .bezier-settle path, .bezier-settle circle, .bezier-settle line { transition: none; }
}
`;

type Pt = { x: number; y: number };
type Node = Pt & { h?: Pt };
type Key = "lb" | "l" | "t" | "r" | "rb" | "irb" | "ir" | "it" | "il" | "ilb";
type Shape = { nodes: Record<Key, Node>; eyes: [Pt, Pt] };

const K_OUT = 55.2;
const K_IN = 33.1;

const START: Shape = {
  nodes: {
    lb: { x: 100, y: 180 },
    l: { x: 100, y: 140, h: { x: 0, y: -K_OUT } },
    t: { x: 200, y: 40, h: { x: K_OUT, y: 0 } },
    r: { x: 300, y: 140, h: { x: 0, y: -K_OUT } },
    rb: { x: 300, y: 180 },
    irb: { x: 260, y: 180 },
    ir: { x: 260, y: 140, h: { x: 0, y: -K_IN } },
    it: { x: 200, y: 80, h: { x: K_IN, y: 0 } },
    il: { x: 140, y: 140, h: { x: 0, y: -K_IN } },
    ilb: { x: 140, y: 180 },
  },
  eyes: [
    { x: 176, y: 160 },
    { x: 224, y: 160 },
  ],
};

const EYE_R = 19;
const r2 = (v: number) => Math.round(v * 100) / 100;
const add = (a: Pt, b: Pt, s = 1) => ({ x: r2(a.x + b.x * s), y: r2(a.y + b.y * s) });
const p = (a: Pt) => `${r2(a.x)} ${r2(a.y)}`;

function rotate(h: Pt, a: number): Pt {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: r2(h.x * c - h.y * s), y: r2(h.x * s + h.y * c) };
}

function archPath(n: Record<Key, Node>) {
  const h = (k: Key) => n[k].h ?? { x: 0, y: 0 };
  return [
    `M${p(n.lb)}`,
    `L${p(n.l)}`,
    `C${p(add(n.l, h("l")))} ${p(add(n.t, h("t"), -1))} ${p(n.t)}`,
    `C${p(add(n.t, h("t")))} ${p(add(n.r, h("r")))} ${p(n.r)}`,
    `L${p(n.rb)}`,
    `L${p(n.irb)}`,
    `L${p(n.ir)}`,
    `C${p(add(n.ir, h("ir")))} ${p(add(n.it, h("it")))} ${p(n.it)}`,
    `C${p(add(n.it, h("it"), -1))} ${p(add(n.il, h("il")))} ${p(n.il)}`,
    `L${p(n.ilb)}Z`,
  ].join(" ");
}

type Drag =
  | { kind: "node"; key: Key; dx: number; dy: number }
  | { kind: "handle"; key: Key; sign: 1 | -1 }
  | { kind: "eye"; i: 0 | 1; dx: number; dy: number };

function Construction() {
  const svg = useRef<SVGSVGElement>(null);
  const [shape, setShape] = useState<Shape>(START);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [active, setActive] = useState<string>("t");
  const [settling, setSettling] = useState(false);
  const [sway, setSway] = useState(0);
  const touched = shape !== START;

  // The two top handles rock a few degrees, which really bends the arch a little.
  useEffect(() => {
    const el = svg.current;
    if (!el || el.closest("[data-still]")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      setSway(Math.round(Math.sin((now - t0) / 1400) * 1000) / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const swing = drag ? 0 : sway * 0.09;
  const nodes: Record<Key, Node> = {
    ...shape.nodes,
    t: { ...shape.nodes.t, h: rotate(shape.nodes.t.h as Pt, swing) },
    it: { ...shape.nodes.it, h: rotate(shape.nodes.it.h as Pt, -swing * 0.8) },
  };

  const toSvg = (e: PointerEvent): Pt => {
    const el = svg.current;
    const m = el?.getScreenCTM();
    if (!el || !m) return { x: 0, y: 0 };
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: Math.max(8, Math.min(392, pt.x)), y: Math.max(8, Math.min(222, pt.y)) };
  };

  const begin = (e: PointerEvent, d: Drag, id: string) => {
    e.preventDefault();
    svg.current?.setPointerCapture(e.pointerId);
    setSettling(false);
    setActive(id);
    setDrag(d);
  };

  const move = (e: PointerEvent) => {
    if (!drag) return;
    const pt = toSvg(e);
    setShape((s) => {
      if (drag.kind === "eye") {
        const eyes: [Pt, Pt] = [...s.eyes];
        eyes[drag.i] = { x: r2(pt.x - drag.dx), y: r2(pt.y - drag.dy) };
        return { ...s, eyes };
      }
      const n = s.nodes[drag.key];
      if (drag.kind === "node") {
        return {
          ...s,
          nodes: { ...s.nodes, [drag.key]: { ...n, x: r2(pt.x - drag.dx), y: r2(pt.y - drag.dy) } },
        };
      }
      const h = { x: r2((pt.x - n.x) * drag.sign), y: r2((pt.y - n.y) * drag.sign) };
      return { ...s, nodes: { ...s.nodes, [drag.key]: { ...n, h } } };
    });
  };

  const reset = () => {
    setSettling(true);
    setShape(START);
    setActive("t");
    setTimeout(() => setSettling(false), 600);
  };

  const keys = Object.keys(nodes) as Key[];
  const activeNode = active.startsWith("eye")
    ? shape.eyes[Number(active.slice(3))]
    : nodes[active as Key];
  const d = archPath(nodes);

  return (
    <div className="grid justify-items-center gap-3">
      <svg
        ref={svg}
        viewBox="0 0 400 230"
        className={cn(
          "w-full max-w-[30rem] touch-none select-none overflow-visible",
          drag && "bezier-grab",
          settling && "bezier-settle",
        )}
        onPointerMove={move}
        onPointerUp={() => setDrag(null)}
        onPointerCancel={() => setDrag(null)}
        role="img"
        aria-label="An arch and two circles drawn as editable vector paths"
      >
        <path
          d={d}
          style={settling ? { d: `path("${d}")` } : undefined}
          className="bezier-fill fill-foreground/[0.07] stroke-none"
        />
        <path
          d={d}
          style={settling ? { d: `path("${d}")` } : undefined}
          pathLength={1}
          strokeDasharray="1 1"
          className="bezier-draw fill-none stroke-foreground/55"
          strokeWidth={1}
          strokeLinejoin="round"
        />
        {shape.eyes.map((c, i) => (
          <g key={`eye-${i === 0 ? "a" : "b"}`}>
            <circle cx={c.x} cy={c.y} r={EYE_R} className="bezier-fill fill-foreground/[0.07]" />
            <circle
              cx={c.x}
              cy={c.y}
              r={EYE_R}
              pathLength={1}
              strokeDasharray="1 1"
              className="bezier-draw fill-none stroke-foreground/55"
              style={{ animationDelay: `${0.35 + i * 0.15}s` }}
            />
            {[
              [0, -EYE_R],
              [EYE_R, 0],
              [0, EYE_R],
              [-EYE_R, 0],
            ].map(([ox, oy]) => (
              <circle
                key={`${ox}:${oy}`}
                cx={r2(c.x + ox)}
                cy={r2(c.y + oy)}
                r={2.2}
                className="bezier-pop fill-background stroke-foreground/45"
                style={{ ["--bezier-i" as string]: 6 + i }}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <circle
              cx={c.x}
              cy={c.y}
              r={EYE_R}
              className="cursor-grab fill-transparent"
              onPointerDown={(e) => {
                const pt = toSvg(e);
                begin(e, { kind: "eye", i: i as 0 | 1, dx: pt.x - c.x, dy: pt.y - c.y }, `eye${i}`);
              }}
            />
          </g>
        ))}
        {keys.map((k, i) => {
          const n = nodes[k];
          if (!n.h) return null;
          const a = add(n, n.h);
          const b = k === "t" || k === "it" ? add(n, n.h, -1) : null;
          return (
            <g key={`h-${k}`} className="bezier-pop" style={{ ["--bezier-i" as string]: i }}>
              <line
                x1={n.x}
                y1={n.y}
                x2={a.x}
                y2={a.y}
                className="stroke-foreground/35"
                vectorEffect="non-scaling-stroke"
              />
              {b ? (
                <line
                  x1={n.x}
                  y1={n.y}
                  x2={b.x}
                  y2={b.y}
                  className="stroke-foreground/35"
                  vectorEffect="non-scaling-stroke"
                />
              ) : null}
              {[a, b].map((tip, j) =>
                tip ? (
                  <circle
                    key={j === 0 ? "out" : "in"}
                    cx={tip.x}
                    cy={tip.y}
                    r={3.5}
                    aria-hidden
                    className="bezier-knob fill-background stroke-foreground/50"
                    vectorEffect="non-scaling-stroke"
                    onPointerDown={(e) =>
                      begin(e, { kind: "handle", key: k, sign: j === 0 ? 1 : -1 }, k)
                    }
                  />
                ) : null,
              )}
            </g>
          );
        })}
        {keys.map((k, i) => {
          const n = nodes[k];
          const on = active === k;
          return (
            <rect
              key={`n-${k}`}
              x={r2(n.x - 3.5)}
              y={r2(n.y - 3.5)}
              width={7}
              height={7}
              aria-hidden
              className={cn(
                "bezier-pop bezier-knob",
                on ? "fill-[#2F6BFF] stroke-[#2F6BFF]" : "fill-background stroke-foreground/60",
              )}
              style={{ ["--bezier-i" as string]: i }}
              vectorEffect="non-scaling-stroke"
              onPointerDown={(e) => {
                const pt = toSvg(e);
                begin(e, { kind: "node", key: k, dx: pt.x - n.x, dy: pt.y - n.y }, k);
              }}
            />
          );
        })}
      </svg>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-mono text-[11px] text-muted-foreground">
        <span>
          x <span className="text-foreground tabular-nums">{Math.round(activeNode.x)}</span>
        </span>
        <span>
          y <span className="text-foreground tabular-nums">{Math.round(activeNode.y)}</span>
        </span>
        <span>{touched ? "edited" : "drag any point"}</span>
        <button
          type="button"
          onClick={reset}
          disabled={!touched}
          className="drape-press inline-flex items-center gap-1 rounded-full px-2 py-1 text-foreground underline-offset-4 hover:underline disabled:text-muted-foreground disabled:no-underline"
        >
          <RotateCcw className="size-3" />
          Reset shape
        </button>
      </div>
    </div>
  );
}

export function BezierShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="bezier-css" precedence="medium">
        {CSS}
      </style>
      <div className="flex h-full flex-col overflow-y-auto">
        <header className="drape-enter flex items-center justify-between px-5 py-4 @3xl:px-8">
          <span className="flex items-center gap-2 font-heading text-[15px] font-semibold tracking-tight">
            <svg viewBox="0 0 20 20" className="size-5" aria-hidden>
              <path
                d="M3 16 C3 6 17 6 17 16"
                className="fill-none stroke-foreground"
                strokeWidth={1.6}
              />
              <rect
                x={1.5}
                y={14.5}
                width={3}
                height={3}
                className="fill-background stroke-foreground"
              />
              <rect
                x={15.5}
                y={14.5}
                width={3}
                height={3}
                className="fill-background stroke-foreground"
              />
            </svg>
            Plotline
          </span>
          <nav className="flex items-center gap-4 text-[13px] text-muted-foreground">
            <button type="button" className="hidden hover:text-foreground @md:inline">
              Changelog
            </button>
            <button type="button" className="hover:text-foreground">
              Status
            </button>
            <button type="button" className="hover:text-foreground">
              Help
            </button>
          </nav>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center px-5 pb-8 text-center">
          <div className="drape-enter w-full" style={at(1)}>
            <Construction />
          </div>
          <p
            className="drape-enter mt-5 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase"
            style={at(2)}
          >
            404 · /library/shapes/arch-v2
          </p>
          <h1
            className="drape-enter mt-2 font-heading text-2xl font-semibold tracking-tight @xl:text-3xl"
            style={at(3)}
          >
            This page came off the grid
          </h1>
          <p
            className="drape-enter mt-2 max-w-[26rem] text-[15px] text-muted-foreground"
            style={at(4)}
          >
            Every curve in the file is where we left it. The link that brought you here points to a
            frame that was deleted on 3 December.
          </p>
          <div className="drape-enter mt-6 flex flex-wrap justify-center gap-2" style={at(5)}>
            <button
              type="button"
              onClick={() => notify("Opening your files")}
              className="drape-press inline-flex h-10 items-center gap-2 rounded-full bg-secondary px-5 text-sm font-medium text-secondary-foreground hover:bg-foreground/10"
            >
              <ArrowLeft className="size-4" />
              Back to your files
            </button>
            <button
              type="button"
              onClick={() => notify("Broken link reported. Thank you.")}
              className="drape-press inline-flex h-10 items-center rounded-full border px-5 text-sm font-medium hover:bg-secondary"
            >
              Report this link
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
