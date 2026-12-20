"use client";

import { ChevronLeft, ChevronRight, LayoutGrid, Orbit, X } from "lucide-react";
import { type CSSProperties, type PointerEvent, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, type Page } from "./parts";

/*
 * Scatter: the gallery section of a photo-print service. Thirty small square prints with white
 * borders hang on the inside of a sphere, so the wall bends towards you at the edges. It drifts,
 * tilts with the pointer, lifts a print to the centre when clicked, and folds into a tidy grid.
 */

const COLS = 6;
const ROWS = 5;
const R = 520;
const STEP_X = 15;
const STEP_Y = 14;
const PITCH = 84;

const PALETTES: Array<[string, string, string]> = [
  ["#8EB8D8", "#C9A66B", "#F4E3B5"],
  ["#2B2D33", "#E9E4DA", "#B8B2A6"],
  ["#E07B39", "#5E3A22", "#F6D7A8"],
  ["#2E6F73", "#F1C9A0", "#14363A"],
  ["#D9D4CC", "#3C3A36", "#8C8780"],
  ["#F2A1C2", "#7C3F8C", "#FFE2EC"],
  ["#1F3B5C", "#E2B44B", "#6A93B8"],
  ["#A8C686", "#3D5A2A", "#EEF3D8"],
  ["#C44536", "#1B1B1B", "#F3D9C4"],
];

const ART: Array<(a: string, b: string, c: string) => string> = [
  // horizon and sun
  (a, b, c) =>
    `radial-gradient(circle at 68% 36%, ${c} 0 11%, transparent 12%), linear-gradient(to bottom, ${a} 0 58%, ${b} 58% 100%)`,
  // window in a wall
  (a, b, c) =>
    `linear-gradient(${c}, ${c}) 34% 36% / 42% 46% no-repeat, linear-gradient(${b}, ${b}) 30% 32% / 50% 54% no-repeat, linear-gradient(to bottom, ${a}, ${b})`,
  // a figure
  (a, b, c) =>
    `radial-gradient(circle at 50% 30%, ${b} 0 8%, transparent 8.5%), radial-gradient(ellipse 15% 32% at 50% 68%, ${b} 0 97%, transparent 100%), linear-gradient(160deg, ${a}, ${c})`,
  // pool lanes
  (a, b, c) =>
    `linear-gradient(to bottom, transparent 72%, ${b} 72%), repeating-linear-gradient(90deg, ${a} 0 15%, ${c} 15% 17%)`,
  // archway
  (a, b, c) =>
    `radial-gradient(ellipse 26% 44% at 50% 100%, ${c} 0 98%, transparent 100%), linear-gradient(to bottom, ${a}, ${b})`,
  // stairs and a moon
  (a, b, c) =>
    `radial-gradient(circle at 76% 24%, ${c} 0 9%, transparent 10%), repeating-linear-gradient(135deg, ${a} 0 9px, ${b} 9px 18px)`,
  // a plant
  (a, b, c) =>
    `radial-gradient(circle at 32% 38%, ${c} 0 8%, transparent 9%), radial-gradient(circle at 56% 28%, ${c} 0 9%, transparent 10%), radial-gradient(circle at 70% 46%, ${c} 0 7%, transparent 8%), linear-gradient(${b}, ${b}) 50% 100% / 3% 52% no-repeat, linear-gradient(to bottom, ${a} 0 78%, ${b} 78%)`,
  // grain and light
  (a, b) => `conic-gradient(from 200deg at 62% 58%, ${a}, ${b}, ${a} 70%, ${b})`,
  // a wheel
  (a, b, c) =>
    `radial-gradient(circle at 46% 56%, transparent 0 20%, ${c} 21% 25%, transparent 26%), radial-gradient(circle at 46% 56%, ${c} 0 4%, transparent 5%), linear-gradient(to bottom, ${a}, ${b})`,
  // a corridor
  (a, b, c) =>
    `linear-gradient(to right, ${b} 0 22%, transparent 22% 78%, ${b} 78%), linear-gradient(to bottom, ${a} 0 30%, ${c} 30% 70%, ${a} 70%)`,
];

const PLACES = [
  "Porto, morning ferry",
  "Marseille, lido",
  "Lisbon, 06:12",
  "Hamburg, stairwell",
  "Tbilisi, balcony",
  "Oaxaca, courtyard",
  "Naples, window",
  "Kyoto, bike rack",
  "Antwerp, corridor",
  "Seville, arches",
  "Bergen, late sun",
  "Trieste, swimmers",
  "Valencia, cacti",
  "Ghent, concrete",
  "Palermo, wall",
];
const MONTHS = ["March", "July", "October"];

type Print = {
  i: number;
  bg: string;
  rz: number;
  sphere: string;
  grid: string;
  caption: string;
  frame: string;
};

const round = (v: number) => Math.round(v * 100) / 100;

const PRINTS: Print[] = Array.from({ length: COLS * ROWS }, (_, i) => {
  const col = i % COLS;
  const row = Math.floor(i / COLS);
  const u = col - (COLS - 1) / 2;
  const v = row - (ROWS - 1) / 2;
  const [a, b, c] = PALETTES[(i * 5 + row) % PALETTES.length];
  const rz = round((((i * 37) % 11) - 5) * 0.9);
  const ay = round(-u * STEP_X + (row % 2 ? 2 : -2));
  const ax = round(v * STEP_Y);
  return {
    i,
    bg: ART[(i * 7) % ART.length](a, b, c),
    rz,
    sphere: `translate3d(0px, 0px, 0px) rotateY(${ay}deg) rotateX(${ax}deg) translateZ(${-R}px) rotateZ(${rz}deg)`,
    grid: `translate3d(${round(u * PITCH)}px, ${round(v * PITCH + 30)}px, ${-R}px) rotateY(0deg) rotateX(0deg) translateZ(0px) rotateZ(0deg)`,
    caption: PLACES[i % PLACES.length],
    frame: `Frame ${String(i + 1).padStart(2, "0")} · ${MONTHS[i % MONTHS.length]} 2025`,
  };
});

const CSS = `
.scatter-stage { perspective: 900px; perspective-origin: 50% 50%; }
.scatter-world {
  transform-style: preserve-3d;
  transform: translateZ(${R}px) rotateX(var(--scatter-tx, 0deg)) rotateY(var(--scatter-ty, 0deg));
  transition: transform 700ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.scatter-drift { transform-style: preserve-3d; animation: scatter-drift 18s ease-in-out infinite alternate; }
@keyframes scatter-drift {
  0% { transform: rotateY(-6deg) rotateX(1.5deg); }
  100% { transform: rotateY(6deg) rotateX(-1.5deg); }
}
.scatter-grid .scatter-drift { animation: none; }
.scatter-print {
  transform-style: preserve-3d;
  transition: transform 900ms cubic-bezier(0.65, 0, 0.2, 1), opacity 300ms ease;
  transition-delay: calc(var(--scatter-i) * 14ms);
}
.scatter-card {
  box-shadow: 0 1px 2px rgba(0,0,0,0.18), 0 8px 18px -8px rgba(0,0,0,0.45);
  transition: transform 220ms ease-out;
  animation: scatter-in 900ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards;
  animation-delay: calc(var(--scatter-i) * 22ms + 150ms);
}
.scatter-print:hover .scatter-card, .scatter-print:focus-visible .scatter-card { transform: scale(1.08); }
@keyframes scatter-in { from { opacity: 0; transform: scale(0.55); } }
.scatter-lift { animation: scatter-lift 520ms cubic-bezier(0.2, 1.1, 0.3, 1) both; }
@keyframes scatter-lift { from { opacity: 0; transform: scale(0.35) rotate(var(--scatter-rz, 0deg)); } }
.scatter-dim { animation: scatter-dim 300ms ease both; }
@keyframes scatter-dim { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .scatter-drift, .scatter-card, .scatter-lift, .scatter-dim { animation: none; }
  .scatter-world, .scatter-print, .scatter-card { transition: none; }
}
`;

export function ScatterShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const [mode, setMode] = useState<"scatter" | "grid">("scatter");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [lifted, setLifted] = useState<number | null>(null);
  const grid = mode === "grid";
  const sel = lifted === null ? null : PRINTS[lifted];

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || grid) return;
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({
      x: round(((e.clientX - r.left) / r.width) * 2 - 1),
      y: round(((e.clientY - r.top) / r.height) * 2 - 1),
    });
  };

  const shift = (d: number) =>
    setLifted((l) => (l === null ? l : (l + d + PRINTS.length) % PRINTS.length));

  const open = lifted !== null;
  // biome-ignore lint/correctness/useExhaustiveDependencies: shift only touches state setters
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLifted(null);
      if (e.key === "ArrowRight") shift(1);
      if (e.key === "ArrowLeft") shift(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div
      className={cn(
        "relative h-[38rem] overflow-hidden bg-background text-foreground",
        grid && "scatter-grid",
      )}
    >
      <style href="scatter-css" precedence="medium">
        {CSS}
      </style>

      {/* the wall */}
      <div
        className="absolute inset-0"
        onPointerMove={onMove}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      >
        <div className="scatter-stage absolute inset-x-0 top-24 bottom-0 scale-[0.6] @xl:scale-[0.82] @3xl:scale-100">
          <div
            className="scatter-world absolute top-1/2 left-1/2"
            style={
              {
                "--scatter-tx": grid ? "0deg" : `${round(-tilt.y * 7)}deg`,
                "--scatter-ty": grid ? "0deg" : `${round(tilt.x * 12)}deg`,
              } as CSSProperties
            }
          >
            <div className="scatter-drift">
              {PRINTS.map((p) => (
                <button
                  key={p.i}
                  type="button"
                  aria-label={`Open ${p.caption}`}
                  onClick={() => setLifted(p.i)}
                  className={cn(
                    "scatter-print absolute -top-[40px] -left-[40px] block size-[80px] outline-none",
                    lifted === p.i && "opacity-20",
                  )}
                  style={
                    {
                      transform: grid ? p.grid : p.sphere,
                      "--scatter-i": p.i,
                    } as CSSProperties
                  }
                >
                  <span className="scatter-card block size-full rounded-[2px] bg-[#FAF8F4] p-[6px] dark:bg-[#E9E6DF]">
                    <span className="block size-full" style={{ background: p.bg }} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* vignette and scrims */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_70%_at_50%_50%,transparent_55%,color-mix(in_oklab,var(--background)_92%,transparent)_100%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-background from-45% via-background/90 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background via-background/85 to-transparent"
      />

      {/* heading */}
      <div className="pointer-events-none absolute top-0 left-0 max-w-md px-4 pt-5 @xl:px-8 @xl:pt-7">
        <p
          className="drape-enter font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase"
          style={at(0)}
        >
          Twelve Frames · prints from your roll
        </p>
        <h2
          className="drape-enter mt-2 font-heading text-[26px] leading-[1.05] @xl:text-[34px] @3xl:text-[38px]"
          style={at(1)}
        >
          Every roll deserves a wall.
        </h2>
        <p
          className="drape-enter mt-2 hidden text-sm text-muted-foreground @xl:block"
          style={at(2)}
        >
          Thirty squares on matte cotton stock, white borders, in a linen box. From €24.
        </p>
      </div>

      {/* controls */}
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 px-4 pb-5 @xl:gap-3">
        <div className="drape-enter relative flex rounded-full border bg-card p-1" style={at(3)}>
          <span
            aria-hidden
            className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-foreground transition-transform duration-300 ease-out"
            style={{ transform: grid ? "translateX(100%)" : "none" }}
          />
          {(["scatter", "grid"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => {
                setMode(m);
                setTilt({ x: 0, y: 0 });
              }}
              className={cn(
                "relative z-10 inline-flex h-8 w-[4.75rem] @xl:w-[5.5rem] items-center justify-center gap-1.5 rounded-full text-[13px] capitalize transition-colors",
                mode === m ? "text-background" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {m === "scatter" ? (
                <Orbit className="size-3.5" />
              ) : (
                <LayoutGrid className="size-3.5" />
              )}
              {m}
            </button>
          ))}
        </div>
        <div className="drape-enter" style={at(4)}>
          <ActionButton
            className="h-10 rounded-full px-4"
            done="Reserved"
            toast="Set of 30 reserved, upload your roll within 7 days"
          >
            Order a set
          </ActionButton>
        </div>
      </div>

      {/* lifted print */}
      {sel ? (
        <div className="absolute inset-0 z-20 grid place-items-center px-4">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setLifted(null)}
            className="scatter-dim absolute inset-0 bg-background/75 backdrop-blur-[2px]"
          />
          <figure
            key={sel.i}
            role="dialog"
            aria-label={sel.caption}
            className="scatter-lift relative w-[min(17rem,78%)] rounded-[3px] bg-[#FAF8F4] p-3 pb-4 text-[#1A1917] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.55)] dark:bg-[#E9E6DF]"
            style={{ "--scatter-rz": `${sel.rz}deg` } as CSSProperties}
          >
            <div className="aspect-square w-full" style={{ background: sel.bg }} />
            <figcaption className="mt-3 flex items-end justify-between gap-2">
              <span>
                <span className="block font-heading text-[18px] leading-tight">{sel.caption}</span>
                <span className="mt-0.5 block font-mono text-[11px] text-[#5A5751]">
                  {sel.frame}
                </span>
              </span>
              <span className="flex shrink-0 gap-1">
                <button
                  type="button"
                  aria-label="Previous print"
                  onClick={() => shift(-1)}
                  className="grid size-7 place-items-center rounded-full border border-[#1A1917]/25 hover:bg-[#1A1917]/10"
                >
                  <ChevronLeft className="size-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Next print"
                  onClick={() => shift(1)}
                  className="grid size-7 place-items-center rounded-full border border-[#1A1917]/25 hover:bg-[#1A1917]/10"
                >
                  <ChevronRight className="size-3.5" />
                </button>
              </span>
            </figcaption>
            <button
              type="button"
              aria-label="Close"
              onClick={() => setLifted(null)}
              className="absolute -top-3 -right-3 grid size-8 place-items-center rounded-full bg-foreground text-background shadow"
            >
              <X className="size-4" />
            </button>
          </figure>
        </div>
      ) : null}
    </div>
  );
}
