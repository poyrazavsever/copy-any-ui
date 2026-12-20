"use client";

import { useContext, useState } from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Lattice: the about/activity section of a personal site. Very dark grey, dim group headings,
 * plain rows on hairlines, and a year of work as a grid of small squares that fills in column by
 * column.
 */

const CSS = `
.lattice-violet { --lattice-1: #DCD6FF; --lattice-2: #B4A9FF; --lattice-3: #8B7CF6; --lattice-4: #5B45D6; }
.lattice-green  { --lattice-1: #C7EBCF; --lattice-2: #8BD39C; --lattice-3: #42A95F; --lattice-4: #1F7A3B; }
.lattice-amber  { --lattice-1: #F8E2B4; --lattice-2: #F1C46E; --lattice-3: #DC9A2A; --lattice-4: #A8670E; }
.dark .lattice-violet { --lattice-1: #2E2853; --lattice-2: #4A3F95; --lattice-3: #7466E0; --lattice-4: #B3A8FF; }
.dark .lattice-green  { --lattice-1: #163A22; --lattice-2: #1F6B38; --lattice-3: #2FA352; --lattice-4: #6BDB8A; }
.dark .lattice-amber  { --lattice-1: #3D2A0E; --lattice-2: #78500F; --lattice-3: #C28420; --lattice-4: #F4C267; }
.lattice-cell {
  transition: background-color 400ms cubic-bezier(0.25, 0.1, 0.25, 1), transform 150ms ease-out;
  animation: lattice-fill 500ms cubic-bezier(0.25, 0.1, 0.25, 1) backwards;
  animation-delay: calc(var(--lattice-col) * 22ms + 250ms);
}
.lattice-cell:hover { transform: scale(1.35); }
@keyframes lattice-fill {
  from { opacity: 0; transform: scale(0.3); }
}
.lattice-tip { animation: lattice-tip 150ms ease-out both; }
@keyframes lattice-tip { from { opacity: 0; transform: translate(var(--lattice-tx), 4px); } }
@media (prefers-reduced-motion: reduce) {
  .lattice-cell, .lattice-tip { animation: none; }
}
`;

/* ---------------------------------------------------------------- data */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COLS = 53;
const ROWS = 7;
const DAY = 86_400_000;
const START = Date.UTC(2025, 11, 28); // a Sunday
const TODAY = Date.UTC(2026, 11, 21);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type Cell = {
  col: number;
  row: number;
  year: number;
  date: string;
  count: number;
  level: number;
  future: boolean;
};

const CELLS: Cell[] = (() => {
  const rand = mulberry32(1017);
  const out: Cell[] = [];
  for (let col = 0; col < COLS; col++) {
    // some weeks are busy, some are holidays
    const week = rand();
    const busy = week < 0.12 ? 0.15 : week > 0.8 ? 1.6 : 1;
    for (let row = 0; row < ROWS; row++) {
      const t = START + (col * 7 + row) * DAY;
      const dt = new Date(t);
      const weekend = row === 0 || row === 6;
      const r = rand();
      let count = 0;
      if (r > (weekend ? 0.62 : 0.18)) count = Math.floor(rand() ** 2 * 11 * busy) + 1;
      const future = t > TODAY;
      if (future) count = 0;
      const level = count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 9 ? 3 : 4;
      out.push({
        col,
        row,
        year: dt.getUTCFullYear(),
        date: `${MONTHS[dt.getUTCMonth()]} ${dt.getUTCDate()}`,
        count,
        level,
        future,
      });
    }
  }
  return out;
})();

const TOTAL = CELLS.filter((c) => c.year === 2026).reduce((n, c) => n + c.count, 0);

const MONTH_LABELS = (() => {
  const out: Array<{ col: number; label: string }> = [];
  let last = -1;
  for (let col = 0; col < COLS; col++) {
    const m = new Date(START + col * 7 * DAY + 6 * DAY).getUTCMonth();
    if (m !== last && col < COLS - 3) out.push({ col, label: MONTHS[m] });
    last = m;
  }
  return out;
})();

const GROUPS: Array<{
  title: string;
  rows: Array<{ title: string; meta: string; current?: boolean }>;
}> = [
  {
    title: "Playground",
    rows: [
      { title: "Tilt the table", meta: "March 2026" },
      { title: "Paper boat physics", meta: "July 2026", current: true },
      { title: "A clock that only tells seasons", meta: "October 2026" },
    ],
  },
  {
    title: "Writing",
    rows: [
      { title: "Things I stopped optimising", meta: "8 min read" },
      { title: "Defaults are a design decision", meta: "5 min read" },
      { title: "Notes from a year of shipping weekly", meta: "12 min read" },
    ],
  },
];

const THEMES = [
  { key: "violet", swatch: "#8B7CF6" },
  { key: "green", swatch: "#2FA352" },
  { key: "amber", swatch: "#DC9A2A" },
] as const;

/* ------------------------------------------------------------------ ui */

function Row({
  title,
  meta,
  current,
  i,
}: {
  title: string;
  meta: string;
  current?: boolean;
  i: number;
}) {
  const notify = useContext(NotifyContext);
  return (
    <li className="drape-enter border-b last:border-b-0" style={at(i)}>
      <button
        type="button"
        onClick={() => notify(`Opening “${title}”`)}
        className="group flex w-full items-baseline justify-between gap-4 py-2.5 text-left"
      >
        <span
          className={cn(
            "min-w-0 truncate text-[15px] transition-colors duration-150",
            current
              ? "text-foreground underline decoration-foreground/40 underline-offset-[5px]"
              : "text-foreground/70 group-hover:text-foreground",
          )}
        >
          {title}
        </span>
        <span className="shrink-0 font-mono text-[12px] text-muted-foreground/70 tabular-nums transition-colors duration-150 group-hover:text-muted-foreground">
          {meta}
        </span>
      </button>
    </li>
  );
}

function Heading({ children, i }: { children: string; i: number }) {
  return (
    <h3 className="drape-enter mb-1 text-[15px] text-muted-foreground/60" style={at(i)}>
      {children}
    </h3>
  );
}

function Contributions({ theme }: { theme: string }) {
  const [hover, setHover] = useState<Cell | null>(null);
  const tx = hover ? (hover.col < 6 ? "0%" : hover.col > COLS - 7 ? "-100%" : "-50%") : "-50%";
  const levelBg = (l: number) => (l === 0 ? undefined : `var(--lattice-${l})`);
  return (
    <div className={`lattice-${theme}`}>
      <div className="mb-1.5 hidden grid-cols-[repeat(53,minmax(0,1fr))] gap-[3px] @xl:grid">
        {MONTH_LABELS.map((m) => (
          <span
            key={m.col}
            className="font-mono text-[10px] text-muted-foreground/60"
            style={{ gridColumn: `${m.col + 1} / span 3` }}
          >
            {m.label}
          </span>
        ))}
      </div>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: leaving the grid only hides the tooltip */}
      <div className="relative" onMouseLeave={() => setHover(null)}>
        <div
          role="img"
          aria-label={`${TOTAL} contributions in 2026`}
          className="grid grid-flow-col grid-cols-[repeat(53,minmax(0,1fr))] grid-rows-7 gap-[2px] @xl:gap-[3px]"
        >
          {CELLS.map((c) => (
            // biome-ignore lint/a11y/noStaticElementInteractions: hovering a square only shows its tooltip
            <span
              key={`${c.col}-${c.row}`}
              onMouseEnter={() => setHover(c.future ? null : c)}
              className={cn(
                "lattice-cell aspect-square rounded-[2px] @2xl:rounded-[3px]",
                c.future
                  ? "border border-foreground/[0.06]"
                  : c.level === 0 && "bg-foreground/[0.07]",
              )}
              style={
                {
                  "--lattice-col": c.col,
                  backgroundColor: levelBg(c.level),
                } as React.CSSProperties
              }
            />
          ))}
        </div>
        {hover && (
          <div
            key={`${hover.col}-${hover.row}`}
            className="lattice-tip pointer-events-none absolute z-10 rounded-[var(--radius-md)] bg-foreground px-2.5 py-1.5 text-background"
            style={
              {
                left: `${((hover.col + (tx === "0%" ? 0 : tx === "-100%" ? 1 : 0.5)) / COLS) * 100}%`,
                bottom: `calc(${((ROWS - hover.row) / ROWS) * 100}% + 6px)`,
                transform: `translateX(${tx})`,
                "--lattice-tx": tx,
              } as React.CSSProperties
            }
          >
            <p className="text-[12px] leading-tight font-medium whitespace-nowrap">{hover.date}</p>
            <p className="font-mono text-[11px] leading-tight whitespace-nowrap opacity-70">
              {hover.count === 0
                ? "No contributions"
                : `${hover.count} contribution${hover.count === 1 ? "" : "s"}`}
            </p>
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[14px] text-muted-foreground">
          <span className="font-mono text-foreground tabular-nums">
            {TOTAL.toLocaleString("en-US")}
          </span>{" "}
          contributions this year
        </p>
        <div className="flex items-center gap-1 font-mono text-[10px] text-muted-foreground/70">
          Less
          {[0, 1, 2, 3, 4].map((l) => (
            <span
              key={l}
              className={cn("size-2.5 rounded-[2px]", l === 0 && "bg-foreground/[0.07]")}
              style={{ backgroundColor: levelBg(l) }}
            />
          ))}
          More
        </div>
      </div>
    </div>
  );
}

export function LatticeShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const [theme, setTheme] = useState<(typeof THEMES)[number]["key"]>("violet");
  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="lattice-css" precedence="medium">
        {CSS}
      </style>
      <div className="h-full overflow-y-auto">
        <div className="mx-auto grid max-w-3xl gap-10 px-5 py-10 @2xl:px-10">
          <header className="drape-enter flex items-start justify-between gap-4">
            <div>
              <h2 className="font-heading text-[15px] font-medium">Noor Halvorsen</h2>
              <p className="text-[15px] text-muted-foreground">
                Designs and builds small, odd tools. Oslo.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 rounded-full border p-1">
              {THEMES.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  aria-pressed={theme === t.key}
                  aria-label={t.key}
                  onClick={() => setTheme(t.key)}
                  className={cn(
                    "drape-press grid size-5 place-items-center rounded-full transition-shadow",
                    theme === t.key && "ring-1 ring-foreground/50",
                  )}
                >
                  <span className="size-3 rounded-full" style={{ backgroundColor: t.swatch }} />
                </button>
              ))}
            </div>
          </header>

          <section>
            <Heading i={1}>{GROUPS[0].title}</Heading>
            <ul>
              {GROUPS[0].rows.map((r, i) => (
                <Row key={r.title} {...r} i={i + 2} />
              ))}
            </ul>
          </section>

          <section className="border-t pt-8">
            <Heading i={4}>Building</Heading>
            <div className="mt-3">
              <Contributions theme={theme} />
            </div>
            <ul className="mt-4">
              <Row title="Ledgerline, a plain-text budget app" meta="since 2025" i={5} />
            </ul>
          </section>

          <section className="border-t pt-8">
            <Heading i={6}>{GROUPS[1].title}</Heading>
            <ul>
              {GROUPS[1].rows.map((r, i) => (
                <Row key={r.title} {...r} i={i + 7} />
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
