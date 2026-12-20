"use client";

import { Bike, ChevronRight, Footprints, Minus, Plus } from "lucide-react";
import { useContext, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, NotifyContext, type Page } from "./parts";

/*
 * Tidepool: a training tracker as a bento box. Every tile has the same anatomy: a title with an
 * arrow, one big number, a small chart. Cyan first, green second.
 */

const TILE = "rounded-[var(--radius-lg)] bg-card text-card-foreground";
const GREEN = "#2FB463";

function TileHead({ title, onClick }: { title: string; onClick?: () => void }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h3 className="text-[15px] font-medium text-muted-foreground">{title}</h3>
      <button
        type="button"
        aria-label={`Open ${title}`}
        onClick={onClick}
        className="grid size-7 place-items-center rounded-full bg-foreground/[0.07] text-muted-foreground transition-colors hover:bg-foreground/15 hover:text-foreground"
      >
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}

const DAYS = [
  { d: "Mon", km: 0 },
  { d: "Tue", km: 32 },
  { d: "Wed", km: 11 },
  { d: "Thu", km: 41 },
  { d: "Fri", km: 0 },
  { d: "Sat", km: 58 },
  { d: "Sun", km: 0 },
];
const ZONES = [
  { z: "Z1", pct: 18 },
  { z: "Z2", pct: 46 },
  { z: "Z3", pct: 21 },
  { z: "Z4", pct: 11 },
  { z: "Z5", pct: 4 },
];
const FITNESS = [
  41, 42, 42, 44, 43, 45, 47, 46, 48, 50, 49, 51, 53, 52, 55, 56, 55, 57, 59, 58, 60, 62,
];

function Week() {
  const notify = useContext(NotifyContext);
  const [day, setDay] = useState<number | null>(null);
  const total = DAYS.reduce((n, x) => n + x.km, 0);
  const max = Math.max(...DAYS.map((x) => x.km));
  const shown = day === null ? total : DAYS[day].km;

  const fmin = Math.min(...FITNESS) - 2;
  const fmax = Math.max(...FITNESS) + 2;
  const pts = FITNESS.map(
    (v, i) => `${(i / (FITNESS.length - 1)) * 300},${80 - ((v - fmin) / (fmax - fmin)) * 80}`,
  );

  let acc = 0;
  const arcs = ZONES.map((z) => {
    const start = acc;
    acc += z.pct;
    return { ...z, start };
  });
  const zoneColor = ["#2E5560", "var(--cyan)", GREEN, "#F2B84B", "#F2705B"];

  return (
    <div className="grid gap-3 @3xl:grid-cols-3">
      <section
        className={cn(TILE, "drape-enter flex flex-col gap-3 p-[18px] @3xl:col-span-2")}
        style={at(0)}
      >
        <TileHead title={day === null ? "Distance this week" : `Distance on ${DAYS[day].d}`} />
        <div className="flex items-baseline gap-3">
          <p
            key={shown}
            className="drape-swap font-heading text-5xl font-semibold tracking-tight tabular-nums"
          >
            {shown} <span className="text-xl text-muted-foreground">km</span>
          </p>
          {day === null ? (
            <span className="text-sm font-medium" style={{ color: GREEN }}>
              +18 km on last week
            </span>
          ) : null}
        </div>
        {/* biome-ignore lint/a11y/noStaticElementInteractions: leaving the chart only resets the readout */}
        <div className="mt-auto grid grid-cols-7 items-end gap-2" onMouseLeave={() => setDay(null)}>
          {DAYS.map((x, i) => (
            <button
              key={x.d}
              type="button"
              onMouseEnter={() => setDay(i)}
              onFocus={() => setDay(i)}
              onBlur={() => setDay(null)}
              className="group grid gap-1.5 text-center"
              aria-label={`${x.d}: ${x.km} km`}
            >
              <span className="flex h-24 items-end">
                <span
                  className={cn(
                    "drape-grow w-full origin-bottom rounded-md transition-colors",
                    x.km === 0
                      ? "h-1.5 bg-foreground/10"
                      : day === i || (day === null && i === 5)
                        ? "bg-[var(--cyan)]"
                        : "bg-[var(--cyan)]/35 group-hover:bg-[var(--cyan)]/60",
                  )}
                  style={
                    x.km
                      ? { height: `${(x.km / max) * 100}%`, animationDelay: `${i * 40}ms` }
                      : undefined
                  }
                />
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">{x.d}</span>
            </button>
          ))}
        </div>
      </section>

      <section className={cn(TILE, "drape-enter flex flex-col gap-3 p-[18px]")} style={at(1)}>
        <TileHead title="Recovery" />
        <p className="font-heading text-5xl font-semibold tracking-tight">
          78<span className="text-xl text-muted-foreground">%</span>
        </p>
        <p className="text-sm text-muted-foreground">Ready for intervals tomorrow.</p>
        <div className="mt-auto flex h-12 items-end gap-1">
          {[52, 61, 70, 48, 66, 74, 78].map((v, i) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: a day of the week
              key={i}
              className="drape-grow flex-1 origin-bottom rounded-sm"
              style={{
                height: `${v}%`,
                background: i === 6 ? GREEN : `color-mix(in oklab, ${GREEN} 35%, transparent)`,
                animationDelay: `${i * 40}ms`,
              }}
            />
          ))}
        </div>
      </section>

      <section className={cn(TILE, "drape-enter flex flex-col gap-3 p-[18px]")} style={at(2)}>
        <TileHead title="Heart rate zones" />
        <div className="flex items-center gap-4">
          <svg viewBox="0 0 42 42" className="size-28 -rotate-90" aria-hidden>
            {arcs.map((a, i) => (
              <circle
                key={a.z}
                cx="21"
                cy="21"
                r="15.9"
                fill="none"
                strokeWidth="6"
                pathLength={100}
                stroke={zoneColor[i]}
                strokeDasharray={`${Math.max(a.pct - 1, 0.5)} ${100 - a.pct + 1}`}
                strokeDashoffset={-a.start}
              />
            ))}
          </svg>
          <ul className="grid gap-1 font-mono text-xs">
            {ZONES.map((z, i) => (
              <li key={z.z} className="flex items-center gap-2">
                <span className="size-2 rounded-full" style={{ background: zoneColor[i] }} />
                <span className="w-6 text-muted-foreground">{z.z}</span>
                <span className="tabular-nums">{z.pct}%</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className={cn(TILE, "drape-enter flex flex-col gap-3 p-[18px] @3xl:col-span-2")}
        style={at(3)}
      >
        <TileHead title="Fitness" />
        <div className="flex items-baseline gap-3">
          <p className="font-heading text-5xl font-semibold tracking-tight">62</p>
          <span className="text-sm text-muted-foreground">up 21 since January</span>
        </div>
        <svg
          viewBox="0 0 300 80"
          preserveAspectRatio="none"
          className="mt-auto h-20 w-full"
          aria-hidden
        >
          <defs>
            <linearGradient id="tide-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--cyan)" stopOpacity="0.35" />
              <stop offset="1" stopColor="var(--cyan)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon
            points={`0,80 ${pts.join(" ")} 300,80`}
            fill="url(#tide-fill)"
            className="drape-fade"
          />
          <polyline
            points={pts.join(" ")}
            fill="none"
            stroke="var(--cyan)"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            className="drape-draw"
          />
        </svg>
      </section>

      <section
        className={cn(
          TILE,
          "drape-enter flex flex-col gap-3 p-[18px] @3xl:col-span-3 @3xl:flex-row @3xl:items-center",
        )}
        style={at(4)}
      >
        <div className="flex-1">
          <p className="text-[15px] font-medium text-muted-foreground">Tomorrow</p>
          <p className="font-heading text-2xl font-semibold tracking-tight">
            Intervals · 6 × 3 min in zone 4
          </p>
          <p className="text-sm text-muted-foreground">
            1 h 10 min on the bike, easy spin to finish.
          </p>
        </div>
        <ActionButton
          toast="Workout sent to your bike computer"
          done="Sent"
          className="rounded-full"
        >
          Send to device
        </ActionButton>
        <button
          type="button"
          onClick={() => notify("Moved to Saturday")}
          className="drape-press h-10 rounded-full bg-secondary px-4 text-sm font-medium text-secondary-foreground"
        >
          Move it
        </button>
      </section>
    </div>
  );
}

type Act = {
  id: number;
  kind: "ride" | "run";
  name: string;
  date: string;
  km: number;
  time: string;
  hr: number;
  up: number;
};
const ACTS: Act[] = [
  {
    id: 1,
    kind: "ride",
    name: "Saturday long ride",
    date: "Sat 6 Mar",
    km: 58.2,
    time: "2:14:05",
    hr: 138,
    up: 720,
  },
  {
    id: 2,
    kind: "run",
    name: "Tempo by the river",
    date: "Thu 4 Mar",
    km: 9.6,
    time: "44:12",
    hr: 162,
    up: 40,
  },
  {
    id: 3,
    kind: "ride",
    name: "Hill repeats",
    date: "Thu 4 Mar",
    km: 31.4,
    time: "1:21:40",
    hr: 151,
    up: 610,
  },
  {
    id: 4,
    kind: "run",
    name: "Easy jog",
    date: "Wed 3 Mar",
    km: 11.0,
    time: "1:02:30",
    hr: 128,
    up: 35,
  },
  {
    id: 5,
    kind: "ride",
    name: "Commute home",
    date: "Tue 2 Mar",
    km: 16.1,
    time: "38:50",
    hr: 121,
    up: 90,
  },
  {
    id: 6,
    kind: "ride",
    name: "Commute in",
    date: "Tue 2 Mar",
    km: 15.9,
    time: "36:20",
    hr: 125,
    up: 85,
  },
  {
    id: 7,
    kind: "run",
    name: "Parkrun",
    date: "Sat 27 Feb",
    km: 5.0,
    time: "21:48",
    hr: 171,
    up: 22,
  },
  {
    id: 8,
    kind: "ride",
    name: "Coffee ride",
    date: "Sun 28 Feb",
    km: 42.7,
    time: "1:41:10",
    hr: 132,
    up: 410,
  },
];

function Activities() {
  const [kind, setKind] = useState<"all" | "ride" | "run">("all");
  const [open, setOpen] = useState<number | null>(1);
  const rows = useMemo(() => ACTS.filter((a) => kind === "all" || a.kind === kind), [kind]);
  const km = rows.reduce((n, a) => n + a.km, 0);
  return (
    <div className="grid gap-3">
      <div className="drape-enter flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-3xl font-semibold tracking-tight">Activities</h2>
        <div className="flex gap-1 rounded-full bg-card p-1">
          {(["all", "ride", "run"] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
              className={cn(
                "drape-press rounded-full px-4 py-1.5 text-sm font-medium capitalize transition-colors",
                kind === k
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {k === "all" ? "All" : `${k}s`}
            </button>
          ))}
        </div>
      </div>
      <section className={cn(TILE, "drape-enter overflow-x-auto")} style={at(1)}>
        <table className="w-full min-w-[38rem] text-sm">
          <thead>
            <tr className="text-left text-xs text-muted-foreground">
              <th className="px-[18px] pt-4 pb-2 font-medium">Activity</th>
              <th className="px-3 pt-4 pb-2 font-medium">Date</th>
              <th className="px-3 pt-4 pb-2 text-right font-medium">Distance</th>
              <th className="px-3 pt-4 pb-2 text-right font-medium">Time</th>
              <th className="px-3 pt-4 pb-2 text-right font-medium">Avg HR</th>
              <th className="px-[18px] pt-4 pb-2 text-right font-medium">Climb</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => {
              const Icon = a.kind === "ride" ? Bike : Footprints;
              const sel = open === a.id;
              return (
                <tr
                  key={a.id}
                  onClick={() => setOpen(sel ? null : a.id)}
                  className={cn(
                    "cursor-pointer border-t border-foreground/[0.06] transition-colors",
                    sel ? "bg-[var(--cyan)]/10" : "hover:bg-foreground/[0.04]",
                  )}
                >
                  <td className="px-[18px] py-3">
                    <span className="flex items-center gap-3">
                      <span
                        className={cn(
                          "grid size-8 shrink-0 place-items-center rounded-full",
                          a.kind === "ride"
                            ? "bg-[var(--cyan)]/15 text-[var(--cyan)]"
                            : "text-[#2FB463]",
                        )}
                        style={
                          a.kind === "run"
                            ? { background: `color-mix(in oklab, ${GREEN} 15%, transparent)` }
                            : undefined
                        }
                      >
                        <Icon className="size-4" />
                      </span>
                      <span className="font-medium">{a.name}</span>
                    </span>
                  </td>
                  <td className="px-3 py-3 text-muted-foreground">{a.date}</td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums">
                    {a.km.toFixed(1)} km
                  </td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums">{a.time}</td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums">{a.hr}</td>
                  <td className="px-[18px] py-3 text-right font-mono tabular-nums">{a.up} m</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t border-foreground/10 text-muted-foreground">
              <td className="px-[18px] py-3 text-xs" colSpan={2}>
                {rows.length} activities
              </td>
              <td className="px-3 py-3 text-right font-mono font-medium text-foreground tabular-nums">
                {km.toFixed(1)} km
              </td>
              <td colSpan={3} />
            </tr>
          </tfoot>
        </table>
      </section>
    </div>
  );
}

const REST = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function Goals() {
  const [goal, setGoal] = useState(150);
  const [rest, setRest] = useState<Set<string>>(new Set(["Mon", "Fri"]));
  const [units, setUnits] = useState<"km" | "mi">("km");
  const done = 142;
  const k = units === "km" ? 1 : 0.621;
  return (
    <div className="grid gap-3 @3xl:grid-cols-2">
      <section
        className={cn(TILE, "drape-enter grid content-start gap-4 p-[18px] @3xl:col-span-2")}
      >
        <TileHead title="Weekly distance goal" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p
            key={`${goal}${units}`}
            className="drape-swap font-heading text-5xl font-semibold tracking-tight tabular-nums"
          >
            {Math.round(goal * k)} <span className="text-xl text-muted-foreground">{units}</span>
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Lower goal"
              onClick={() => setGoal((g) => Math.max(20, g - 10))}
              className="drape-press grid size-10 place-items-center rounded-full bg-secondary text-secondary-foreground"
            >
              <Minus className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Raise goal"
              onClick={() => setGoal((g) => g + 10)}
              className="drape-press grid size-10 place-items-center rounded-full bg-secondary text-secondary-foreground"
            >
              <Plus className="size-4" />
            </button>
          </div>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-foreground/10">
          <div
            className="h-full rounded-full transition-[width] duration-300"
            style={{
              width: `${Math.min(100, (done / goal) * 100)}%`,
              background: done >= goal ? GREEN : "var(--cyan)",
            }}
          />
        </div>
        <p className="font-mono text-xs text-muted-foreground">
          {Math.round(done * k)} of {Math.round(goal * k)} {units} this week
          {done >= goal ? " · goal reached" : ` · ${Math.round((goal - done) * k)} to go`}
        </p>
      </section>

      <section className={cn(TILE, "drape-enter grid content-start gap-3 p-[18px]")} style={at(1)}>
        <TileHead title="Rest days" />
        <div className="flex flex-wrap gap-1.5">
          {REST.map((d) => {
            const on = rest.has(d);
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                onClick={() =>
                  setRest((s) => {
                    const n = new Set(s);
                    n.has(d) ? n.delete(d) : n.add(d);
                    return n;
                  })
                }
                className={cn(
                  "drape-press h-9 w-12 rounded-full text-sm font-medium transition-colors",
                  on
                    ? "bg-primary text-primary-foreground"
                    : "bg-foreground/[0.07] text-muted-foreground hover:text-foreground",
                )}
              >
                {d}
              </button>
            );
          })}
        </div>
        <p className="text-sm text-muted-foreground">
          {rest.size} rest {rest.size === 1 ? "day" : "days"}; plans fit around them.
        </p>
      </section>

      <section className={cn(TILE, "drape-enter grid content-start gap-3 p-[18px]")} style={at(2)}>
        <TileHead title="Units" />
        <div className="flex w-fit gap-1 rounded-full bg-foreground/[0.07] p-1">
          {(["km", "mi"] as const).map((u) => (
            <button
              key={u}
              type="button"
              aria-pressed={units === u}
              onClick={() => setUnits(u)}
              className={cn(
                "drape-press rounded-full px-5 py-1.5 text-sm font-medium transition-colors",
                units === u ? "bg-primary text-primary-foreground" : "text-muted-foreground",
              )}
            >
              {u === "km" ? "Kilometres" : "Miles"}
            </button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">Used for every distance and pace.</p>
      </section>

      <div className="flex justify-end @3xl:col-span-2">
        <ActionButton toast="Goals saved" done="Saved" className="rounded-full">
          Save goals
        </ActionButton>
      </div>
    </div>
  );
}

const NAV: Array<{ key: Page; label: string }> = [
  { key: "overview", label: "Week" },
  { key: "customers", label: "Activities" },
  { key: "settings", label: "Goals" },
];

export function TidepoolShell({ page, onPage }: { page: Page; onPage: (p: Page) => void }) {
  return (
    <div className="grid h-[38rem] grid-rows-[auto_1fr] [--cyan:#1E9CC6] dark:[--cyan:#55D8FC]">
      <header className="flex items-center gap-4 px-4 pt-4 pb-3 @3xl:px-6">
        <span className="font-heading text-xl font-semibold tracking-tight">cadence</span>
        <nav className="ml-auto flex gap-1 rounded-full bg-card p-1" aria-label="Main">
          {NAV.map((n) => (
            <button
              key={n.key}
              type="button"
              onClick={() => onPage(n.key)}
              aria-current={n.key === page ? "page" : undefined}
              className={cn(
                "drape-press rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                n.key === page
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {n.label}
            </button>
          ))}
        </nav>
      </header>
      <main
        className="min-h-0 overflow-y-auto px-4 pb-6 @3xl:px-6"
        style={{ scrollbarWidth: "thin" }}
      >
        <div key={page} className="drape-page">
          {page === "overview" ? <Week /> : page === "customers" ? <Activities /> : <Goals />}
        </div>
      </main>
    </div>
  );
}
