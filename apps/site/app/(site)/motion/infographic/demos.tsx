"use client";

import { Check, ChevronDown, Circle, Trash2, Undo2 } from "lucide-react";
import { type CSSProperties, type ReactNode, useId, useState } from "react";
import { BarRace } from "@/components/motion/bar-race";
import { DonutChart } from "@/components/motion/donut-chart";
import { FlowSankey } from "@/components/motion/flow-sankey";
import { HeatGrid } from "@/components/motion/heat-grid";
import {
  type PlayState,
  ReplayButton,
  usePlayInView,
  useTween,
  VizPalette,
} from "@/components/motion/play-in-view";
import { StorageBar } from "@/components/motion/storage-bar";
import { TickDial } from "@/components/motion/tick-dial";
import { Pictogram, Waffle } from "@/components/motion/unit-chart";
import { Button } from "@/components/ui/button";

const C = (n: number) => `var(--viz-${n})`;

/** The card every chart sits in: title, a line of context, Replay, and the play state. */
function VizCard({
  title,
  sub,
  children,
  actions,
  width = "max-w-3xl",
}: {
  title: string;
  sub: string;
  children: (state: PlayState) => ReactNode;
  actions?: ReactNode;
  width?: string;
}) {
  const { ref, state, replay } = usePlayInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`drape-viz mx-auto grid w-full min-w-0 ${width} gap-6 rounded-2xl border bg-card p-5 sm:p-7`}
    >
      <VizPalette />
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h3 className="font-heading text-lg font-semibold">{title}</h3>
          <p className="text-sm text-muted-foreground">{sub}</p>
        </div>
        <div className="flex items-center gap-1">
          {actions}
          <ReplayButton onClick={replay} />
        </div>
      </div>
      {children(state)}
    </div>
  );
}

/* 1. Readiness dial ------------------------------------------------------- */

const WEEK = [
  { day: "Mon", score: 72, sleep: "7h 05m", hr: 56, load: "Moderate" },
  { day: "Tue", score: 66, sleep: "6h 20m", hr: 58, load: "High" },
  { day: "Wed", score: 79, sleep: "7h 35m", hr: 55, load: "Moderate" },
  { day: "Thu", score: 58, sleep: "5h 50m", hr: 61, load: "High" },
  { day: "Fri", score: 88, sleep: "8h 10m", hr: 52, load: "Light" },
  { day: "Sat", score: 91, sleep: "8h 25m", hr: 51, load: "Rest day" },
  { day: "Sun", score: 84, sleep: "7h 42m", hr: 53, load: "Light" },
];
const band = (n: number) => (n >= 80 ? "Ready to push" : n >= 65 ? "Steady" : "Take it easy");

export function DialDemo() {
  const [day, setDay] = useState(6);
  const d = WEEK[day] ?? WEEK[6];
  return (
    <VizCard
      title="Readiness"
      sub="Morning score from sleep, resting heart rate and recent training."
    >
      {(state) => (
        <DialBody state={state} day={day} setDay={setDay} d={d as (typeof WEEK)[number]} />
      )}
    </VizCard>
  );
}

function DialBody({
  state,
  day,
  setDay,
  d,
}: {
  state: PlayState;
  day: number;
  setDay: (n: number) => void;
  d: (typeof WEEK)[number];
}) {
  const n = useTween(state === "pending" ? 0 : d.score, {
    duration: 900,
    snap: state === "pending",
  });
  return (
    <div className="grid gap-6">
      <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
        <TickDial value={d.score} state={state} className="mx-auto max-w-60">
          <span className="font-heading text-5xl font-semibold tabular-nums">{Math.round(n)}</span>
          <span className="text-xs text-muted-foreground">{band(d.score)}</span>
        </TickDial>
        <dl className="grid gap-3 text-sm">
          {[
            ["Sleep", d.sleep],
            ["Resting heart rate", `${d.hr} bpm`],
            ["Training load", d.load],
          ].map(([k, v]) => (
            <div
              key={k}
              className="flex items-baseline justify-between gap-3 border-b pb-2 last:border-0"
            >
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="font-medium tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      {/* biome-ignore lint/a11y/useSemanticElements: a toggle group, not a form */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2" role="group" aria-label="Day of the week">
        {WEEK.map((w, i) => (
          <button
            key={w.day}
            type="button"
            aria-pressed={day === i}
            aria-label={`${w.day}, score ${w.score}`}
            onClick={() => setDay(i)}
            className="grid justify-items-center gap-1 rounded-lg px-0.5 py-1.5 text-xs outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-muted"
          >
            <TickDial value={w.score} ticks={20} weight={6} instant className="max-w-9">
              <span className="text-[10px] font-medium tabular-nums">{w.score}</span>
            </TickDial>
            <span className={day === i ? "font-medium" : "text-muted-foreground"}>{w.day}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* 2. Donut --------------------------------------------------------------- */

export function DonutDemo() {
  return (
    <VizCard
      title="Where March went"
      sub="Logged hours at a four-person design studio, 164 in all."
    >
      {(state) => (
        <DonutChart
          state={state}
          format={(n) => `${n}h`}
          totalLabel="Logged"
          segments={[
            { label: "Client work", value: 86, color: C(1) },
            { label: "Internal projects", value: 34, color: C(2) },
            { label: "Meetings", value: 22, color: C(3) },
            { label: "Admin", value: 14, color: C(4) },
            { label: "Learning", value: 8, color: C(5) },
          ]}
        />
      )}
    </VizCard>
  );
}

/* 3. Waffle -------------------------------------------------------------- */

export function WaffleDemo() {
  return (
    <VizCard
      title="How orders found us"
      sub="Every square is one in a hundred orders from the spring sale."
    >
      {(state) => (
        <Waffle
          state={state}
          groups={[
            { label: "Search", value: 38, color: C(1) },
            { label: "Came straight to the shop", value: 24, color: C(2) },
            { label: "Newsletter", value: 17, color: C(3) },
            { label: "Social posts", value: 13, color: C(4) },
            { label: "A friend's link", value: 8, color: C(5) },
          ]}
        />
      )}
    </VizCard>
  );
}

/* 4. Pictogram ----------------------------------------------------------- */

const COMMUTE = {
  before: [12, 3, 11, 14],
  after: [14, 9, 11, 6],
};
const MODES = ["Walk", "Bike", "Bus or tram", "Car"];

export function PictogramDemo() {
  const [when, setWhen] = useState<"before" | "after">("after");
  return (
    <VizCard
      title="How 40 neighbours get to work"
      sub="Residents of one block on Linden Street, surveyed before and a year after the bike lane opened."
      actions={
        // biome-ignore lint/a11y/useSemanticElements: a toggle group, not a form
        <div className="flex rounded-lg border p-0.5" role="group" aria-label="Survey">
          {(["before", "after"] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={when === k}
              onClick={() => setWhen(k)}
              className="rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-muted aria-pressed:text-foreground"
            >
              {k === "before" ? "Before" : "After"}
            </button>
          ))}
        </div>
      }
    >
      {(state) => (
        <Pictogram
          state={state}
          total={40}
          groups={MODES.map((label, i) => ({
            label,
            value: COMMUTE[when][i] ?? 0,
            color: C(i + 1),
          }))}
        />
      )}
    </VizCard>
  );
}

/* 5. Storage ------------------------------------------------------------- */

const DISK = [
  { label: "Photos", size: 148.2 },
  { label: "Apps", size: 96.4 },
  { label: "Documents", size: 61.8 },
  { label: "System", size: 42 },
  { label: "Cache", size: 23.6 },
  { label: "Mail", size: 18.5 },
  { label: "Downloads", size: 14.9 },
];
const CLEANED: Record<string, number> = { Cache: 3.1, Downloads: 2.4, Mail: 11.2 };

export function StorageDemo() {
  const [clean, setClean] = useState(false);
  const items = DISK.map((d, i) => ({
    ...d,
    size: clean ? (CLEANED[d.label] ?? d.size) : d.size,
    color: C(i + 1),
  }));
  const freed = DISK.reduce((s, d) => s + d.size - (CLEANED[d.label] ?? d.size), 0);
  return (
    <VizCard
      title="Studio laptop"
      sub={
        clean
          ? `Cleared old cache, downloads and mail attachments: ${freed.toFixed(1)} GB back.`
          : "Cache, downloads and mail attachments can go."
      }
      actions={
        <Button variant={clean ? "ghost" : "default"} size="sm" onClick={() => setClean((c) => !c)}>
          {clean ? <Undo2 aria-hidden /> : <Trash2 aria-hidden />}
          {clean ? "Undo" : "Clean up"}
        </Button>
      }
    >
      {(state) => <StorageBar capacity={512} items={items} state={state} />}
    </VizCard>
  );
}

/* 6. Bar race ------------------------------------------------------------ */

const GENRES = ["Mystery", "Fantasy", "Biography", "Cookbooks", "Graphic novels", "Travel"];
const LOANS = [
  [42, 30, 36, 18, 12, 28],
  [44, 34, 35, 20, 16, 27],
  [45, 39, 33, 23, 21, 25],
  [47, 52, 31, 41, 27, 8],
  [46, 58, 30, 38, 34, 14],
  [48, 61, 29, 33, 42, 22],
  [49, 63, 30, 30, 51, 27],
  [50, 66, 31, 28, 57, 30],
];

export function RaceDemo() {
  return (
    <VizCard
      title="What the Harbor Lane library lent"
      sub="Loans per year by shelf, in thousands, 2017 to 2024."
    >
      {(state) => (
        <BarRace
          state={state}
          series={GENRES.map((name, i) => ({ name, color: C(i + 1) }))}
          frames={LOANS.map((values, i) => ({ label: String(2017 + i), values }))}
          format={(n) => `${Math.round(n)}k`}
        />
      )}
    </VizCard>
  );
}

/* 7. Heatmap ------------------------------------------------------------- */

/** Minutes practised per day for 26 weeks, made up but steady: a seeded generator. */
const PRACTICE = (() => {
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  return Array.from({ length: 26 * 7 }, (_, i) => {
    const weekday = i % 7;
    const week = Math.floor(i / 7);
    const r = rand();
    // A two-week break in August, more practice on weekends and before the December recital.
    if (week >= 6 && week < 8) return r > 0.85 ? 15 : 0;
    if (r < (weekday === 2 ? 0.45 : 0.18)) return 0;
    const base = weekday >= 5 ? 50 : 25;
    const push = week >= 21 ? 25 : 0;
    return Math.round((base + push + r * 45) / 5) * 5;
  });
})();

function practiceStats() {
  const total = PRACTICE.reduce((s, v) => s + v, 0);
  let streak = 0;
  let best = 0;
  for (const v of PRACTICE) {
    streak = v > 0 ? streak + 1 : 0;
    best = Math.max(best, streak);
  }
  return { hours: Math.round(total / 60), best, top: Math.max(...PRACTICE) };
}
const mins = (v: number) =>
  v >= 60 ? `${Math.floor(v / 60)}h ${String(v % 60).padStart(2, "0")}m` : `${v} min`;

export function HeatDemo() {
  const stats = practiceStats();
  return (
    <VizCard title="Cello practice" sub="Minutes a day, July to December. Darker is longer.">
      {(state) => (
        <div className="grid gap-5">
          <HeatGrid
            state={state}
            start="2026-06-29"
            values={PRACTICE}
            thresholds={[30, 50, 70]}
            label="Minutes of cello practice per day, July to December 2026"
            describe={(v, d) => (v ? `${mins(v)} · ${d}` : `No practice · ${d}`)}
          />
          <dl className="grid grid-cols-3 gap-3 border-t pt-4 text-sm">
            {[
              ["In total", `${stats.hours} h`],
              ["Longest streak", `${stats.best} days`],
              ["Longest day", mins(stats.top)],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="font-medium tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </VizCard>
  );
}

/* 8. Timeline ------------------------------------------------------------ */

const MILESTONES = [
  {
    date: "Jan 2025",
    title: "Petition handed in",
    note: "412 neighbours signed for the empty lot on Ferro Street.",
    done: true,
  },
  {
    date: "Apr 2025",
    title: "Lot leased from the city",
    note: "Five years at a token rent, renewable, with water hook-up included.",
    done: true,
  },
  {
    date: "Jun 2025",
    title: "First 24 beds built",
    note: "Two weekends, reclaimed scaffold boards, 31 volunteers.",
    done: true,
  },
  {
    date: "Sep 2025",
    title: "First harvest",
    note: "180 kg of vegetables, a third of it given to the food bank on Mill Road.",
    done: true,
  },
  {
    date: "Mar 2026",
    title: "Greenhouse raised",
    note: "Seedlings now start in February; the school uses it on Thursdays.",
    done: true,
  },
  {
    date: "Aug 2026",
    title: "Rainwater tanks",
    note: "Planned: four 1,000-litre tanks off the shed roof. Funding is two-thirds raised.",
    done: false,
  },
];

const timelineCss = `
@keyframes drape-tl-line { from { transform: scaleY(0); } }
@keyframes drape-tl-dot { from { transform: scale(0); } }
@keyframes drape-tl-in { from { opacity: 0; transform: translateX(-8px); } }
.drape-tl [data-seg] { transform-origin: top; }
.drape-tl[data-viz="pending"] [data-seg], .drape-tl[data-viz="pending"] [data-dot] { transform: scale(0); }
.drape-tl[data-viz="pending"] [data-item] { opacity: 0; }
.drape-tl[data-viz="play"] [data-seg] { animation: drape-tl-line var(--step) linear calc(var(--i) * var(--step) + 120ms) both; }
.drape-tl[data-viz="play"] [data-dot] { animation: drape-tl-dot var(--dui-duration-slow, 360ms) var(--dui-ease-spring, cubic-bezier(0.34, 1.56, 0.64, 1)) calc(var(--i) * var(--step)) both; }
.drape-tl[data-viz="play"] [data-item] { animation: drape-tl-in var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out) calc(var(--i) * var(--step) + 60ms) both; }
.drape-tl [data-note] { display: grid; grid-template-rows: 0fr; transition: grid-template-rows var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out), opacity var(--dui-duration-base, 200ms) ease-out; opacity: 0; }
.drape-tl [data-note][data-open] { grid-template-rows: 1fr; opacity: 1; }
@media (prefers-reduced-motion: reduce) { .drape-tl * { animation: none !important; transition: none !important; } }
`;

export function TimelineDemo() {
  const [open, setOpen] = useState(3);
  const id = useId();
  return (
    <VizCard
      title="The Ferro Street garden"
      sub="From an empty lot to 61 members. Open a milestone for the story."
      width="max-w-2xl"
    >
      {(state) => (
        <ol
          className="drape-tl grid"
          data-viz={state}
          style={{ "--step": "260ms" } as CSSProperties}
        >
          <style href="drapeui-infographic-timeline" precedence="drapeui">
            {timelineCss}
          </style>
          {MILESTONES.map((m, i) => {
            const last = i === MILESTONES.length - 1;
            const nextDone = MILESTONES[i + 1]?.done;
            return (
              <li
                key={m.title}
                className="relative grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3"
                style={{ "--i": i } as CSSProperties}
              >
                {!last && (
                  <span
                    aria-hidden
                    data-seg=""
                    className={`absolute top-6 -bottom-1 left-[11px] w-0.5 ${nextDone ? "bg-primary" : "border-l-2 border-dashed border-muted-foreground/40"}`}
                  />
                )}
                <span
                  aria-hidden
                  data-dot=""
                  className={`relative z-[1] mt-1.5 grid size-6 place-items-center rounded-full ${m.done ? "bg-primary text-primary-foreground" : "border-2 border-dashed border-muted-foreground/60 bg-card text-muted-foreground"}`}
                >
                  {m.done ? (
                    <Check className="size-3.5" strokeWidth={3} />
                  ) : (
                    <Circle className="size-2" />
                  )}
                </span>
                <div data-item="" className="min-w-0 pb-4">
                  <button
                    type="button"
                    aria-expanded={open === i}
                    aria-controls={`${id}-${i}`}
                    onClick={() => setOpen(open === i ? -1 : i)}
                    className="flex w-full items-start justify-between gap-3 rounded-md px-2 py-1.5 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="min-w-0">
                      <span className="block text-xs text-muted-foreground tabular-nums">
                        {m.date}
                        {!m.done && " · planned"}
                      </span>
                      <span className="block font-medium">{m.title}</span>
                    </span>
                    <ChevronDown
                      aria-hidden
                      className={`mt-2 size-4 shrink-0 text-muted-foreground transition-transform duration-200 ${open === i ? "rotate-180" : ""}`}
                    />
                  </button>
                  <div id={`${id}-${i}`} data-note="" data-open={open === i ? "" : undefined}>
                    <p className="overflow-hidden px-2 text-sm text-muted-foreground">
                      <span className="block pt-1 pb-1">{m.note}</span>
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </VizCard>
  );
}

/* 9. Sankey -------------------------------------------------------------- */

export function FlowDemo() {
  return (
    <VizCard
      title="A month's money"
      sub="A two-person household in October: what came in, and where it went."
    >
      {(state) => (
        <FlowSankey
          state={state}
          middle="Budget"
          format={(n) => `$${n.toLocaleString("en-US")}`}
          sources={[
            { label: "Salary", value: 5200 },
            { label: "Freelance", value: 1200 },
          ]}
          targets={[
            { label: "Rent", value: 2100, color: C(1) },
            { label: "Savings", value: 1500, color: C(2) },
            { label: "Groceries", value: 900, color: C(3) },
            { label: "Going out", value: 840, color: C(4) },
            { label: "Bills", value: 640, color: C(5) },
            { label: "Transport", value: 420, color: C(6) },
          ]}
        />
      )}
    </VizCard>
  );
}

/* 10. Then vs now -------------------------------------------------------- */

const FERRY = [
  {
    label: "Riders a day",
    was: 1840,
    now: 4620,
    fmt: (n: number) => Math.round(n).toLocaleString("en-US"),
  },
  {
    label: "Average wait",
    was: 22,
    now: 9,
    fmt: (n: number) => `${Math.round(n)} min`,
    lower: true,
  },
  {
    label: "Single fare",
    was: 3.5,
    now: 2.75,
    fmt: (n: number) => `$${n.toFixed(2)}`,
    lower: true,
  },
  { label: "Boats in service", was: 3, now: 7, fmt: (n: number) => String(Math.round(n)) },
];

const compareCss = `
@keyframes drape-cmp-grow { from { clip-path: inset(0 100% 0 0 round 4px); } }
.drape-cmp[data-viz="pending"] [data-bar] { clip-path: inset(0 100% 0 0 round 4px) !important; }
.drape-cmp[data-viz="play"] [data-bar] { animation: drape-cmp-grow 1100ms var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)) var(--delay) both; }
@media (prefers-reduced-motion: reduce) { .drape-cmp * { animation: none !important; } }
`;

function CompareRow({
  row,
  state,
  index,
}: {
  row: (typeof FERRY)[number];
  state: PlayState;
  index: number;
}) {
  const pending = state === "pending";
  const delay = index * 140;
  const then = useTween(pending ? 0 : row.was, { duration: 1100, delay, snap: pending });
  const now = useTween(pending ? 0 : row.now, {
    duration: 1100,
    delay: delay + 200,
    snap: pending,
  });
  const max = Math.max(row.was, row.now);
  const bars = [
    { year: "2016", v: row.was, shown: then, cls: "bg-muted-foreground/35", d: delay },
    { year: "2026", v: row.now, shown: now, cls: "bg-[var(--viz-1)]", d: delay + 200 },
  ];
  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium">{row.label}</span>
        <span className="text-xs text-muted-foreground">
          {row.lower ? "Lower is better" : "Higher is better"}
        </span>
      </div>
      {bars.map((b) => (
        <div
          key={b.year}
          className="grid grid-cols-[2.75rem_minmax(0,1fr)_4.5rem] items-center gap-2 text-sm"
        >
          <span className="text-xs text-muted-foreground tabular-nums">{b.year}</span>
          <span className="relative h-5">
            <span
              data-bar=""
              className={`absolute inset-y-0 left-0 rounded ${b.cls}`}
              style={
                {
                  width: `${Math.round((b.v / max) * 1000) / 10}%`,
                  "--delay": `${b.d}ms`,
                } as CSSProperties
              }
            />
          </span>
          <span className="text-right font-medium tabular-nums">{row.fmt(b.shown)}</span>
        </div>
      ))}
    </div>
  );
}

export function CompareDemo() {
  return (
    <VizCard
      title="The Ash Bay ferry, ten years on"
      sub="2016 against 2026, after the second pier and the new timetable."
      width="max-w-2xl"
    >
      {(state) => (
        <div className="drape-cmp grid gap-6" data-viz={state}>
          <style href="drapeui-infographic-compare" precedence="drapeui">
            {compareCss}
          </style>
          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="size-2.5 rounded-sm bg-muted-foreground/35" />
              2016
            </span>
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="size-2.5 rounded-sm bg-[var(--viz-1)]" />
              2026
            </span>
          </div>
          {FERRY.map((row, i) => (
            <CompareRow key={row.label} row={row} state={state} index={i} />
          ))}
        </div>
      )}
    </VizCard>
  );
}
