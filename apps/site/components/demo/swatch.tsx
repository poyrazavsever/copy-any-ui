"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Swatch: the colour-lab hero of an invented sneaker brand, Ply. Cool off-white to a white floor,
 * a huge heavy headline, mono caps labels and one candy high-top drawn in SVG, every part
 * recolourable. Pick a part and a colour (the shoe hops), drag or use the arrows to turn it
 * between a side and a three-quarter view, pick a size, buy. The corner counter tracks progress.
 */

const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const FAST = "cubic-bezier(0.2, 0.9, 0.3, 1)";

const CSS = `
.swatch-stage { background: linear-gradient(180deg, #EEF0F2 0%, #EEF0F2 58%, #FFFFFF 100%); }
.dark .swatch-stage:not(.light *) { background: linear-gradient(180deg, #141619 0%, #141619 58%, #1C1F23 100%); }
@keyframes swatch-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-9px); } }
.swatch-float { animation: swatch-float 3.6s ease-in-out infinite; }
@keyframes swatch-shadow { 0%, 100% { transform: scaleX(1); opacity: 0.55; } 50% { transform: scaleX(0.86); opacity: 0.38; } }
.swatch-shadow { animation: swatch-shadow 3.6s ease-in-out infinite; }
.swatch-tilt { transition: transform 340ms ${SPRING}; }
.swatch-part { transition: fill 340ms ${EASE}; }
@keyframes swatch-flash { 0% { stroke-width: 7px; stroke-opacity: 1; } 100% { stroke-width: 1.5px; stroke-opacity: 0.18; } }
.swatch-flash { animation: swatch-flash 560ms ${EASE} both; }
@keyframes swatch-blink { 0%, 40% { opacity: 0.2; } 100% { opacity: 1; } }
.swatch-blink { animation: swatch-blink 560ms ${EASE} both; }
.swatch-pick { stroke-dasharray: 5 5; stroke-width: 2.5px; stroke-opacity: 0.9; }
@keyframes swatch-roll { from { transform: translateY(80%); opacity: 0; } }
.swatch-digit { display: inline-block; animation: swatch-roll 340ms ${SPRING} both; }
@keyframes swatch-line { from { transform: translateY(105%); } }
.swatch-line { display: block; animation: swatch-line 560ms ${EASE} both; }
@keyframes swatch-nudge { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(var(--d)); } }
.swatch-nudge { animation: swatch-nudge 1.8s ease-in-out infinite; }
@keyframes swatch-shake { 20%, 60% { transform: translateX(-5px); } 40%, 80% { transform: translateX(5px); } }
.swatch-shake { animation: swatch-shake 340ms ${FAST} both; }
.swatch-dot { transition: transform 150ms ${FAST}, box-shadow 150ms ${FAST}; }
.swatch-dot:hover { transform: scale(1.12); }
@media (prefers-reduced-motion: reduce) {
  .swatch-float, .swatch-shadow, .swatch-flash, .swatch-digit,
  .swatch-line, .swatch-nudge, .swatch-shake, .swatch-blink { animation: none; }
  .swatch-tilt, .swatch-part, .swatch-dot { transition: none; }
}
`;

/* ------------------------------------------------------------------ data */

type Part = "upper" | "toe" | "heel" | "collar" | "stripe" | "laces" | "sole";

const PARTS: Array<{ id: Part; label: string }> = [
  { id: "upper", label: "Upper" },
  { id: "toe", label: "Toe" },
  { id: "heel", label: "Heel" },
  { id: "collar", label: "Collar" },
  { id: "stripe", label: "Stripe" },
  { id: "laces", label: "Laces" },
  { id: "sole", label: "Sole" },
];

const COLOURS = [
  { hex: "#8FD3F0", name: "Sky" },
  { hex: "#F4707F", name: "Coral" },
  { hex: "#FFFFFF", name: "Chalk" },
  { hex: "#F6E05E", name: "Lemon" },
  { hex: "#7FDDB4", name: "Mint" },
  { hex: "#B9A4F5", name: "Lilac" },
  { hex: "#FF9A4D", name: "Tangerine" },
  { hex: "#1B1D21", name: "Ink" },
];

const DEFAULT: Record<Part, string> = {
  upper: "#8FD3F0",
  toe: "#F4707F",
  heel: "#F4707F",
  collar: "#F4707F",
  stripe: "#FFFFFF",
  laces: "#FFFFFF",
  sole: "#FFFFFF",
};

const SIZES = [38, 39, 40, 41, 42, 43, 44, 45];
const BASE = 165;

type View = "side" | "three";

/* ------------------------------------------------------------- the shoe */

type Shape = { part: Part; d: string };

// side view: toe to the right
const SIDE: Shape[] = [
  {
    part: "upper",
    d: "M48 214 L52 96 Q54 64 84 58 L168 52 Q182 52 186 66 L200 118 Q214 140 250 150 L330 166 Q384 178 392 214 Z",
  },
  { part: "toe", d: "M300 160 Q370 168 392 214 H292 Q282 186 300 160 Z" },
  { part: "heel", d: "M48 214 L50 122 Q92 112 120 132 Q140 172 130 214 Z" },
  {
    part: "collar",
    d: "M52 98 Q54 64 84 58 L168 52 Q182 52 186 66 L191 84 Q124 76 52 112 Z",
  },
  {
    part: "stripe",
    d: "M146 212 L216 122 L238 130 L172 213 Z M184 213 L250 134 L270 142 L208 214 Z",
  },
  {
    part: "sole",
    d: "M40 212 H360 Q394 212 396 230 L394 238 H40 Q32 238 32 230 V220 Q32 212 40 212 Z",
  },
];
const SIDE_LACES = [0, 1, 2, 3, 4].map((k) => ({ x: 196 + k * 13, y: 80 + k * 15 }));
const SIDE_TONGUE = "M168 52 L194 38 Q206 36 207 48 L216 118 L198 114 Z";
const SIDE_OUTSOLE = "M34 238 H394 Q398 247 388 252 H46 Q32 252 34 238 Z";

// three-quarter view: toe towards you, collar opening visible
const THREE: Shape[] = [
  {
    part: "upper",
    d: "M112 220 L110 96 Q112 70 140 64 L218 60 Q236 60 240 76 L250 126 Q262 150 298 162 Q356 182 366 220 Z",
  },
  { part: "toe", d: "M276 160 Q352 176 366 220 H262 Q254 186 276 160 Z" },
  { part: "heel", d: "M112 220 L112 132 Q144 124 162 142 Q174 182 166 220 Z" },
  {
    part: "collar",
    d: "M110 104 Q112 72 140 66 L218 62 Q236 62 240 78 L244 94 Q176 84 110 118 Z",
  },
  {
    part: "stripe",
    d: "M184 218 L236 138 L256 144 L206 219 Z M214 219 L262 150 L280 158 L236 220 Z",
  },
  {
    part: "sole",
    d: "M108 218 H330 Q368 218 372 236 L370 244 H112 Q100 244 102 234 Z",
  },
];
const THREE_LACES = [0, 1, 2, 3, 4].map((k) => ({ x: 236 + k * 9, y: 84 + k * 15 }));
const THREE_TONGUE = "M200 60 L222 44 Q236 40 240 54 L254 124 L236 120 Z";
const THREE_OUTSOLE = "M104 244 H370 Q374 254 360 258 H120 Q102 258 104 244 Z";

function Shoe({
  view,
  colours,
  flash,
  picked,
}: {
  view: View;
  colours: Record<Part, string>;
  flash: { part: Part; n: number } | null;
  picked: Part;
}) {
  const shapes = view === "side" ? SIDE : THREE;
  const laces = view === "side" ? SIDE_LACES : THREE_LACES;
  const tongue = view === "side" ? SIDE_TONGUE : THREE_TONGUE;
  const outsole = view === "side" ? SIDE_OUTSOLE : THREE_OUTSOLE;
  const stroke = (p: Part) =>
    cn(
      "swatch-part",
      flash?.part === p ? "swatch-flash" : picked === p ? "swatch-pick" : undefined,
    );
  return (
    <svg viewBox="20 20 390 250" className="h-full w-full overflow-visible" aria-hidden>
      <path
        d={tongue}
        fill={colours.upper}
        className="swatch-part"
        stroke="#0E0F11"
        strokeOpacity="0.18"
        strokeWidth="1.5"
      />
      <path d={tongue} fill="#000" opacity="0.08" />
      {view === "three" ? <ellipse cx="176" cy="66" rx="58" ry="11" fill="#2A2D33" /> : null}
      {shapes.map((s) => (
        <path
          key={`${s.part}-${flash?.part === s.part ? flash.n : 0}`}
          d={s.d}
          fill={colours[s.part]}
          stroke="#0E0F11"
          strokeOpacity="0.18"
          strokeWidth="1.5"
          strokeLinejoin="round"
          className={stroke(s.part)}
        />
      ))}
      {/* a soft shade along the lower upper */}
      <path
        d={
          view === "side"
            ? "M52 190 Q200 204 300 196 L392 214 H48 Z"
            : "M112 196 Q220 206 300 198 L366 220 H112 Z"
        }
        fill="#000"
        opacity="0.06"
      />
      <g
        key={`laces-${flash?.part === "laces" ? flash.n : 0}`}
        className={flash?.part === "laces" ? "swatch-blink" : undefined}
        stroke={colours.laces}
      >
        {laces.map((l) => (
          <line
            key={l.x}
            x1={l.x - 11}
            y1={l.y + 5}
            x2={l.x + 13}
            y2={l.y - 5}
            strokeWidth="5.5"
            strokeLinecap="round"
            className="swatch-part"
          />
        ))}
      </g>
      <path d={outsole} fill="#121316" />
      {/* eyelets */}
      {laces.map((l) => (
        <circle key={`e${l.x}`} cx={l.x - 11} cy={l.y + 5} r="2.2" fill="#0E0F11" opacity="0.45" />
      ))}
    </svg>
  );
}

function Roll({ text, className }: { text: string; className?: string }) {
  return (
    <span className={cn("inline-flex overflow-hidden", className)}>
      <span className="sr-only">{text}</span>
      {text.split("").map((ch, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: a digit's place is its identity
          key={`${i}-${ch}`}
          aria-hidden
          className="swatch-digit"
        >
          {ch}
        </span>
      ))}
    </span>
  );
}

const mono = "font-mono text-[11px] font-medium tracking-[0.12em] uppercase";

/* ---------------------------------------------------------------- shell */

export function SwatchShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const [colours, setColours] = useState<Record<Part, string>>(DEFAULT);
  const [part, setPart] = useState<Part>("upper");
  const [view, setView] = useState<View>("side");
  const hopRef = useRef<HTMLSpanElement>(null);
  const turnRef = useRef<HTMLSpanElement>(null);
  const flashN = useRef(0);
  const [flash, setFlash] = useState<{ part: Part; n: number } | null>(null);
  const [size, setSize] = useState<number | null>(null);
  const [shake, setShake] = useState(0);
  const [tilt, setTilt] = useState(0);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (flashTimer.current) clearTimeout(flashTimer.current);
    },
    [],
  );

  const play = (el: HTMLElement | null, frames: Keyframe[], duration: number) => {
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate(frames, { duration, easing: EASE });
  };
  const hop = () =>
    play(
      hopRef.current,
      [
        { transform: "translateY(0) scale(1, 1)" },
        { transform: "translateY(-22px) scale(0.97, 1.04)", offset: 0.3 },
        { transform: "translateY(0) scale(1.04, 0.95)", offset: 0.62 },
        { transform: "translateY(0) scale(1, 1)" },
      ],
      560,
    );

  const changed = PARTS.filter((p) => colours[p.id] !== DEFAULT[p.id]).length;
  const progress = Math.min(100, Math.round((Math.min(changed, 4) / 4) * 80) + (size ? 20 : 0));
  const price = BASE + changed * 5;

  const paint = (hex: string) => {
    if (colours[part] === hex) return;
    setColours((c) => ({ ...c, [part]: hex }));
    hop();
    flashN.current += 1;
    setFlash({ part, n: flashN.current });
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(null), 600);
  };

  const rotate = (to?: View) => {
    const next = to ?? (view === "side" ? "three" : "side");
    if (next === view) return;
    setView(next);
    const from = next === "three" ? 70 : -70;
    play(
      turnRef.current,
      [
        { transform: `perspective(900px) rotateY(${from}deg)`, opacity: 0.2 },
        { transform: "perspective(900px) rotateY(0deg)", opacity: 1 },
      ],
      560,
    );
  };

  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    drag.current = { x: e.clientX, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 4) drag.current.moved = true;
    setTilt(Math.max(-38, Math.min(38, dx / 3)));
  };
  const onUp = (e: PointerEvent<HTMLButtonElement>) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    const moved = drag.current.moved;
    drag.current = null;
    setTilt(0);
    if (!moved) rotate();
    else if (Math.abs(dx) > 50) rotate(dx < 0 ? "three" : "side");
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      rotate("three");
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      rotate("side");
    }
  };

  const buy = () => {
    if (!size) {
      setShake((s) => s + 1);
      notify("Pick a size first");
      return;
    }
    notify(
      `Pair started: EU ${size}, ${changed} custom ${changed === 1 ? "part" : "parts"}, $${price}. Ships in 9 days`,
    );
  };

  const colourName = (hex: string) => COLOURS.find((c) => c.hex === hex)?.name ?? hex;

  return (
    <div className="swatch-stage relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="swatch-css" precedence="medium">
        {CSS}
      </style>
      <div
        className="flex h-full flex-col overflow-y-auto @4xl:overflow-hidden"
        style={{ scrollbarWidth: "thin" }}
      >
        <header className="drape-enter flex shrink-0 items-center justify-between px-5 py-3.5 @3xl:px-10">
          <span className="text-[15px] font-black tracking-[0.02em]">PLY</span>
          <span className={cn(mono, "text-[10px] text-muted-foreground")}>
            Ply studio · colour lab
          </span>
        </header>

        <div className="grid flex-1 gap-y-5 px-5 pb-5 @3xl:px-10 @4xl:min-h-0 @4xl:grid-cols-[0.9fr_1.1fr] @4xl:gap-x-6 @4xl:pb-6">
          {/* copy, size, buy */}
          <div className="flex min-w-0 flex-col @4xl:pt-6">
            <p className={cn(mono, "drape-enter text-[#0F7D3C] dark:text-[#1DB45A]")} style={at(1)}>
              Custom · #07
            </p>
            <h2 className="mt-3 font-heading text-[52px] leading-[0.9] font-black tracking-[-0.045em] @xl:text-[68px] @4xl:text-[84px]">
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="swatch-line" style={{ animationDelay: "80ms" }}>
                  Lace it
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="swatch-line" style={{ animationDelay: "180ms" }}>
                  loud.
                </span>
              </span>
            </h2>
            <p
              className="drape-enter mt-4 max-w-[22rem] text-[15px] leading-[1.45] text-muted-foreground"
              style={at(3)}
            >
              Drag to turn it. Pick a part, pick a colour. Built to order in nine days.
            </p>

            <div
              key={shake}
              className={cn("drape-enter mt-6", shake > 0 && "swatch-shake")}
              style={at(4)}
            >
              <p className={cn(mono, "text-muted-foreground")}>
                Size · EU {size ? <span className="text-foreground">{size}</span> : null}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SIZES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={size === s}
                    onClick={() => setSize(s)}
                    className={cn(
                      "drape-press h-[30px] w-[38px] rounded-[3px] border font-mono text-[12px] tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                      size === s
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-card hover:border-foreground/50",
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="drape-enter mt-5 flex items-center gap-4" style={at(5)}>
              <button
                type="button"
                onClick={buy}
                className={cn(
                  mono,
                  "drape-press inline-flex h-[42px] items-center gap-1 rounded-[3px] bg-primary px-[18px] text-[12px] text-primary-foreground hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                )}
              >
                Buy · $<Roll text={String(price)} />
              </button>
              <span
                className={cn(
                  mono,
                  "text-[10.5px] text-muted-foreground normal-case tracking-[0.06em]",
                )}
              >
                Free returns
              </span>
            </div>

            <p
              className={cn(mono, "drape-enter mt-6 text-muted-foreground @4xl:mt-auto")}
              style={at(6)}
              aria-live="polite"
            >
              Custom <Roll className="text-foreground" text={String(progress).padStart(2, "0")} /> /
              100
            </p>
          </div>

          {/* stage + pickers */}
          <div className="flex min-w-0 flex-col @4xl:min-h-0">
            <div
              className="drape-enter relative h-60 shrink-0 @xl:h-72 @4xl:h-auto @4xl:min-h-0 @4xl:flex-1"
              style={at(2)}
            >
              <button
                type="button"
                aria-label={`Turn the shoe. Showing the ${view === "side" ? "side" : "three-quarter"} view. Drag, click or use the arrow keys`}
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={() => {
                  drag.current = null;
                  setTilt(0);
                }}
                onKeyDown={onKey}
                onClick={(e) => {
                  if (e.detail === 0) rotate();
                }}
                className="absolute inset-0 cursor-grab touch-pan-y rounded-[12px] select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground active:cursor-grabbing"
              >
                <span
                  aria-hidden
                  className="swatch-shadow absolute bottom-[9%] left-1/2 -ml-[34%] h-[8%] w-[68%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(14,15,17,0.5),rgba(14,15,17,0))] dark:bg-[radial-gradient(closest-side,rgba(0,0,0,0.85),rgba(0,0,0,0))]"
                />
                <span className="swatch-float absolute inset-x-[4%] top-[4%] bottom-[12%] block">
                  <span
                    className="swatch-tilt block size-full"
                    style={{ transform: `perspective(900px) rotateY(${tilt}deg)` }}
                  >
                    <span ref={hopRef} className="block size-full origin-[50%_90%]">
                      <span ref={turnRef} className="block size-full">
                        <Shoe view={view} colours={colours} flash={flash} picked={part} />
                      </span>
                    </span>
                  </span>
                </span>
              </button>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center gap-2">
                <ChevronLeft
                  className="swatch-nudge size-3.5 text-muted-foreground"
                  style={{ "--d": "-3px" } as CSSProperties}
                />
                <span className={cn(mono, "text-[10px] text-muted-foreground")}>
                  {view === "side" ? "Side" : "Three-quarter"} · drag to turn
                </span>
                <ChevronRight
                  className="swatch-nudge size-3.5 text-muted-foreground"
                  style={{ "--d": "3px" } as CSSProperties}
                />
              </div>
            </div>

            <div className="drape-enter mt-4 shrink-0" style={at(7)}>
              <div className="flex items-baseline justify-between gap-3">
                <p className={cn(mono, "text-muted-foreground")}>Part</p>
                <p className={cn(mono, "truncate text-[10px] text-muted-foreground")}>
                  {PARTS.find((p) => p.id === part)?.label} · {colourName(colours[part])}
                </p>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {PARTS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={part === p.id}
                    onClick={() => setPart(p.id)}
                    className={cn(
                      mono,
                      "drape-press flex h-[30px] items-center gap-1.5 rounded-[3px] border px-2.5 text-[10.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                      part === p.id
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-card hover:border-foreground/50",
                    )}
                  >
                    <span
                      aria-hidden
                      className="size-2.5 rounded-full ring-1 ring-black/15"
                      style={{ background: colours[p.id] }}
                    />
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                {COLOURS.map((c) => {
                  const on = colours[part] === c.hex;
                  return (
                    <button
                      key={c.hex}
                      type="button"
                      aria-pressed={on}
                      aria-label={`${c.name} ${part}`}
                      onClick={() => paint(c.hex)}
                      className={cn(
                        "swatch-dot size-[26px] rounded-full ring-1 ring-black/15 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-foreground",
                        on && "shadow-[0_0_0_3px_var(--background),0_0_0_5px_var(--foreground)]",
                      )}
                      style={{ background: c.hex }}
                    />
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setColours(DEFAULT);
                    hop();
                    notify("Back to the original colourway");
                  }}
                  disabled={changed === 0}
                  className={cn(
                    mono,
                    "ml-auto h-[26px] rounded-[3px] px-2 text-[10px] text-muted-foreground underline decoration-foreground/25 underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground disabled:opacity-40",
                  )}
                >
                  Reset
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
