"use client";

import { ArrowRight, RotateCcw } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, type Page } from "./parts";

/*
 * Kern: the hero of a type rasteriser. Near-black, a fine pixel grid, red metric guides, mono
 * readouts in the corners, and a huge headline that renders left to right behind a red scan line.
 */

const LINES = ["Type, hinted", "to the pixel."];
const LONGEST = Math.max(...LINES.map((l) => l.length));
const SCAN_MS = 1100;
const START_MS = 350;

const CSS = `
.kern-grid {
  background-image:
    linear-gradient(to right, color-mix(in oklab, var(--foreground) 5%, transparent) 1px, transparent 1px),
    linear-gradient(to bottom, color-mix(in oklab, var(--foreground) 5%, transparent) 1px, transparent 1px);
  background-size: 8px 8px;
}
.kern-ch {
  position: relative;
  display: inline-block;
  white-space: pre;
  animation: kern-resolve 520ms steps(1, end) both;
  animation-delay: var(--kern-d);
}
.kern-ch::after {
  content: "";
  position: absolute;
  inset: 0.14em 0.02em 0.16em;
  background: repeating-conic-gradient(currentColor 0 25%, transparent 0 50%) 0 0 / 0.12em 0.12em;
  opacity: 0;
  pointer-events: none;
  animation: kern-block 520ms steps(1, end) both;
  animation-delay: var(--kern-d);
}
.kern-sp::after { display: none; }
@keyframes kern-resolve {
  0% { opacity: 0; }
  1% { opacity: 0.35; filter: blur(0.06em); }
  35% { opacity: 0.6; filter: blur(0.035em); }
  65% { opacity: 0.9; filter: blur(0.012em); }
  100% { opacity: 1; filter: none; }
}
@keyframes kern-block {
  0% { opacity: 0; }
  1% { opacity: 0.85; background-size: 0.2em 0.2em; }
  35% { opacity: 0.55; background-size: 0.12em 0.12em; }
  65% { opacity: 0.25; background-size: 0.06em 0.06em; }
  100% { opacity: 0; }
}
.kern-scan {
  opacity: 0;
  animation: kern-scan ${SCAN_MS + 200}ms linear both;
  animation-delay: ${START_MS - 100}ms;
}
@keyframes kern-scan {
  0% { left: 0%; opacity: 1; }
  92% { left: 100%; opacity: 1; }
  100% { left: 100%; opacity: 0; }
}
.kern-draw-x { transform-origin: left; animation: kern-draw-x 900ms cubic-bezier(0.2, 0, 0, 1) both; animation-delay: var(--kern-d, 0ms); }
.kern-draw-y { transform-origin: top; animation: kern-draw-y 900ms cubic-bezier(0.2, 0, 0, 1) both; animation-delay: var(--kern-d, 0ms); }
@keyframes kern-draw-x { from { transform: scaleX(0); } }
@keyframes kern-draw-y { from { transform: scaleY(0); } }
.kern-fade { animation: kern-fade 400ms steps(4, end) both; animation-delay: var(--kern-d, 0ms); }
@keyframes kern-fade { from { opacity: 0; } }
.kern-blink { animation: kern-blink 1s steps(1, end) infinite; }
@keyframes kern-blink { 50% { opacity: 0; } }
.kern-guides { transition: opacity 200ms steps(3, end); }
@media (prefers-reduced-motion: reduce) {
  .kern-ch, .kern-ch::after, .kern-scan, .kern-draw-x, .kern-draw-y, .kern-fade, .kern-blink { animation: none; }
}
`;

const RED = "bg-[#D7261C] dark:bg-[#FF3B2F]";
const MONO =
  "font-mono text-[10px] leading-[1.45] tracking-[0.04em] text-muted-foreground tabular-nums";

const d = (ms: number) => ({ "--kern-d": `${ms}ms` }) as CSSProperties;

/* Approximate metrics for Geist with line-height 1, in em from the top of the line box. */
const GUIDES = [
  { key: "cap", top: 0.14, label: "cap 700" },
  { key: "x", top: 0.31, label: "x 530" },
  { key: "base", top: 0.86, label: "base 0" },
];

type Hover = { ch: string; left: number; width: number; top: number; height: number; em: number };

function pad(n: number, w = 4) {
  return String(Math.max(0, Math.round(n))).padStart(w, "0");
}

export function KernShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const [run, setRun] = useState(0);
  const [metrics, setMetrics] = useState(true);
  const [frame, setFrame] = useState(0);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [hover, setHover] = useState<Hover | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(() => setFrame((f) => f + 1), 100);
    return () => clearInterval(t);
  }, []);

  const fps = (59.4 + ((frame * 37) % 11) / 10).toFixed(1);
  const total = LINES.join("").replace(/ /g, "").length;
  const elapsed = frame * 100;
  const resolved = Math.min(
    total,
    Math.max(0, Math.round(((elapsed - START_MS) / SCAN_MS) * total)),
  );

  function move(e: React.MouseEvent) {
    const r = root.current?.getBoundingClientRect();
    if (!r) return;
    setCursor({ x: e.clientX - r.left, y: e.clientY - r.top });
  }

  function enterChar(e: React.MouseEvent<HTMLSpanElement>, ch: string) {
    const h = head.current?.getBoundingClientRect();
    const c = e.currentTarget.getBoundingClientRect();
    if (!h || ch === " ") return setHover(null);
    const em = Number.parseFloat(getComputedStyle(e.currentTarget).fontSize) || 1;
    setHover({
      ch,
      left: c.left - h.left,
      width: c.width,
      top: c.top - h.top,
      height: c.height,
      em,
    });
  }

  return (
    <div
      ref={root}
      className="kern-grid relative h-[38rem] overflow-hidden bg-background text-foreground"
    >
      <style href="kern-css" precedence="medium">
        {CSS}
      </style>

      {/* corner readouts */}
      <div key={`tl${run}`} className={cn(MONO, "kern-fade absolute top-4 left-4")} style={d(100)}>
        <p className="text-foreground">HINTER/RASTER 4.2.0</p>
        <p>grid 8 × 8 px · ppem 96</p>
        <p>aa grayscale · gamma 1.8</p>
      </div>
      <div
        key={`tr${run}`}
        className={cn(MONO, "kern-fade absolute top-4 right-4 hidden text-right @xl:block")}
        style={d(200)}
      >
        <p className="text-foreground">f {pad(frame, 5)}</p>
        <p>{fps} fps</p>
        <p>
          glyphs {pad(resolved, 2)}/{total}
        </p>
      </div>
      <div className={cn(MONO, "absolute bottom-4 left-4")}>
        {cursor && hover ? (
          <>
            <p className="text-foreground">
              glyph “{hover.ch}” U+
              {hover.ch.codePointAt(0)?.toString(16).toUpperCase().padStart(4, "0")}
            </p>
            <p>adv {(hover.width / hover.em).toFixed(3)} em</p>
          </>
        ) : (
          <>
            <p className="text-foreground">
              glyph — <span className="kern-blink">▍</span>
            </p>
            <p>hover the headline</p>
          </>
        )}
        <p>
          x {cursor ? cursor.x.toFixed(1) : "———"} · y {cursor ? cursor.y.toFixed(1) : "———"}
        </p>
      </div>
      <div className={cn(MONO, "absolute right-4 bottom-4 hidden text-right @xl:block")}>
        <p>build 2026.12 · arm64</p>
        <p>subpixel off · lcd off</p>
        <p className="text-foreground">mem 3.1 MB</p>
      </div>

      {/* full-height sidebearing rails */}
      <div
        aria-hidden
        className={cn(
          "kern-guides pointer-events-none absolute inset-y-0 left-6 w-px @2xl:left-14",
          metrics ? "opacity-60" : "opacity-0",
        )}
      >
        <span key={`r${run}`} className={cn("kern-draw-y block h-full w-px", RED)} style={d(150)} />
      </div>

      <div className="relative flex h-full flex-col justify-center px-6 @2xl:px-14">
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={metrics}
            onClick={() => setMetrics((m) => !m)}
            className={cn(
              "drape-press flex h-7 items-center gap-2 rounded-[var(--radius-sm)] border px-2.5 font-mono text-[11px] tracking-[0.04em] transition-colors",
              metrics ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span
              className={cn(
                "size-2 rounded-[1px] border",
                metrics && cn(RED, "border-transparent"),
              )}
            />
            show metrics
          </button>
          <button
            type="button"
            onClick={() => {
              setRun((r) => r + 1);
              setFrame(0);
            }}
            className="drape-press flex h-7 items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 font-mono text-[11px] tracking-[0.04em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <RotateCcw className="size-3" />
            re-render
          </button>
        </div>

        {/* headline */}
        {/* biome-ignore lint/a11y/noStaticElementInteractions: hovering only moves the crosshair readout */}
        <div
          ref={head}
          key={`h${run}`}
          onMouseMove={move}
          onMouseLeave={() => {
            setCursor(null);
            setHover(null);
          }}
          className="relative w-fit cursor-none font-heading text-[42px] leading-none font-medium tracking-[-0.045em] @xl:text-[58px] @2xl:text-[80px] @3xl:text-[100px]"
        >
          <h1 className="relative">
            {LINES.map((line, li) => (
              <span key={line} className="relative block h-[1em] whitespace-nowrap">
                <span
                  aria-hidden
                  className={cn(
                    "kern-guides pointer-events-none absolute inset-0",
                    metrics ? "opacity-100" : "opacity-0",
                  )}
                >
                  {GUIDES.map((g, gi) => (
                    <span
                      key={g.key}
                      className="absolute -right-[0.3em] -left-[0.15em] flex items-center"
                      style={{ top: `${g.top}em` }}
                    >
                      <span
                        className={cn(
                          "kern-draw-x block h-px flex-1",
                          RED,
                          g.key === "base" ? "opacity-90" : "opacity-45",
                        )}
                        style={d(200 + li * 120 + gi * 90)}
                      />
                      <span
                        className="kern-fade absolute -top-[13px] right-0 font-mono text-[9px] tracking-normal text-[#D7261C] dark:text-[#FF3B2F]"
                        style={d(700 + gi * 90)}
                      >
                        {g.label}
                      </span>
                    </span>
                  ))}
                </span>
                <span className="relative">
                  {Array.from(line).map((ch, ci) => (
                    // biome-ignore lint/a11y/noStaticElementInteractions: hovering a glyph only fills the readout
                    <span
                      // biome-ignore lint/suspicious/noArrayIndexKey: fixed glyphs
                      key={ci}
                      onMouseEnter={(e) => enterChar(e, ch)}
                      className={ch === " " ? "kern-ch kern-sp" : "kern-ch"}
                      style={d(START_MS + Math.round((ci / LONGEST) * SCAN_MS))}
                    >
                      {ch}
                    </span>
                  ))}
                </span>
              </span>
            ))}
          </h1>

          {/* scan line */}
          <span
            aria-hidden
            className={cn("kern-scan pointer-events-none absolute -top-4 -bottom-4 w-px", RED)}
          >
            <span className="absolute top-0 left-1 font-mono text-[9px] tracking-normal whitespace-nowrap text-[#D7261C] dark:text-[#FF3B2F]">
              scan
            </span>
          </span>

          {/* hovered glyph box */}
          {hover && (
            <span
              aria-hidden
              className="pointer-events-none absolute border-x border-[#D7261C] bg-[#D7261C]/[0.06] dark:border-[#FF3B2F] dark:bg-[#FF3B2F]/[0.07]"
              style={{ left: hover.left, top: hover.top, width: hover.width, height: hover.height }}
            />
          )}
        </div>

        <div
          key={`c${run}`}
          className="kern-fade mt-8 flex max-w-xl flex-col gap-5 @2xl:flex-row @2xl:items-end @2xl:justify-between @2xl:gap-10"
          style={d(1300)}
        >
          <p className="max-w-sm text-[15px] leading-relaxed text-muted-foreground">
            Hinter rasterises every glyph against the pixel grid it lands on, so 11px labels stay as
            sharp as 96px headlines. 4.2 renders a full UI font in 3.8 ms.
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <ActionButton
              toast="Hinter 4.2 for macOS is downloading"
              done="Downloading"
              className="h-10 rounded-[var(--radius-sm)] font-mono text-[12px] tracking-[0.04em]"
            >
              Download 4.2
            </ActionButton>
            <button
              type="button"
              className="drape-press flex h-10 items-center gap-1.5 rounded-[var(--radius-sm)] border px-3.5 font-mono text-[12px] tracking-[0.04em] transition-colors hover:bg-foreground/[0.05]"
            >
              Changelog <ArrowRight className="size-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* crosshair */}
      {cursor && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <span
            className={cn("absolute inset-x-0 h-px opacity-70", RED)}
            style={{ top: Math.round(cursor.y) }}
          />
          <span
            className={cn("absolute inset-y-0 w-px opacity-70", RED)}
            style={{ left: Math.round(cursor.x) }}
          />
          <span
            className="absolute font-mono text-[10px] text-[#D7261C] tabular-nums dark:text-[#FF3B2F]"
            style={{ left: Math.round(cursor.x) + 6, top: Math.round(cursor.y) + 4 }}
          >
            {pad(cursor.x)},{pad(cursor.y)}
          </span>
        </div>
      )}
    </div>
  );
}
