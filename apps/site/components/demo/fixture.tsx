"use client";

import { ArrowDown, ArrowUp, Bell, BellRing, RotateCcw } from "lucide-react";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Fixture: the match centre of a football live-score app. Dark slate cards under a stadium-blue
 * header with two invented clubs, a big white score and the scorers. The match plays live: the
 * clock ticks, momentum grows from the centre line, a goal flips the score and slides into the
 * events. Tabs for facts, statistics and the line-up; hover the momentum chart for a minute.
 */

const CSS = `
.fixture-live { animation: fixture-live 1.4s ease-in-out infinite; }
@keyframes fixture-live { 50% { opacity: 0.25; } }
.fixture-grow { transform-box: fill-box; animation: fixture-grow 520ms cubic-bezier(0.16, 1, 0.3, 1) both; }
.fixture-grow[data-side="home"] { transform-origin: 50% 100%; }
.fixture-grow[data-side="away"] { transform-origin: 50% 0%; }
@keyframes fixture-grow { from { transform: scaleY(0); } }
.fixture-flip { display: inline-block; animation: fixture-flip 520ms cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes fixture-flip {
  0% { transform: translateY(-60%) scale(1.25); opacity: 0; }
  60% { transform: translateY(4%) scale(1.08); opacity: 1; }
}
.fixture-banner { animation: fixture-banner 2600ms cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes fixture-banner {
  0% { transform: translate(-50%, -140%); opacity: 0; }
  14%, 82% { transform: translate(-50%, 0); opacity: 1; }
  100% { transform: translate(-50%, -140%); opacity: 0; }
}
.fixture-event { animation: fixture-event 520ms cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes fixture-event {
  from { transform: translateY(-8px); opacity: 0; background-color: rgba(124, 140, 248, 0.22); }
  to { background-color: transparent; }
}
.fixture-tab { animation: fixture-tab 280ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
@keyframes fixture-tab { from { transform: translateY(6px); opacity: 0; } }
.fixture-bar { transition: width 520ms cubic-bezier(0.16, 1, 0.3, 1), flex-basis 520ms cubic-bezier(0.16, 1, 0.3, 1); }
.fixture-pill { transition: background-color 280ms ease, color 280ms ease; }
.fixture-dot { transition: transform 140ms cubic-bezier(0.2, 0, 0, 1), box-shadow 140ms ease; }
.fixture-chart:has(input:focus-visible) { outline: 2px solid #7C8CF8; outline-offset: 3px; border-radius: 6px; }
@media (prefers-reduced-motion: reduce) {
  .fixture-live, .fixture-grow, .fixture-flip, .fixture-banner, .fixture-event, .fixture-tab { animation: none; }
  .fixture-bar, .fixture-pill, .fixture-dot { transition: none; }
}
`;

type Side = "home" | "away";
type Kind = "goal" | "yellow" | "red" | "sub";
type MatchEvent = { m: number; side: Side; kind: Kind; who: string; note?: string };

const HOME = { name: "Harbour Athletic", short: "HAR" };
const AWAY = { name: "Kestrel Rovers", short: "KES" };

const EVENTS: MatchEvent[] = [
  { m: 12, side: "away", kind: "goal", who: "L. Reyne", note: "Assist O. Pike" },
  { m: 27, side: "home", kind: "yellow", who: "D. Marsh" },
  { m: 41, side: "away", kind: "yellow", who: "C. Ferro" },
  { m: 46, side: "home", kind: "sub", who: "J. Calloway", note: "B. Hale" },
  { m: 58, side: "home", kind: "goal", who: "S. Moreau", note: "Header · assist D. Marsh" },
  { m: 63, side: "away", kind: "sub", who: "R. Ostby", note: "O. Pike" },
  { m: 71, side: "home", kind: "goal", who: "J. Calloway", note: "Left foot · assist T. Brandt" },
  { m: 78, side: "away", kind: "red", who: "C. Ferro", note: "Second yellow" },
  { m: 84, side: "away", kind: "goal", who: "L. Reyne", note: "Penalty" },
  { m: 88, side: "home", kind: "sub", who: "E. Quaye", note: "S. Moreau" },
];
const GOALS = EVENTS.filter((e) => e.kind === "goal");

/** Signed pressure for each minute: above zero the home side, below the away side. */
const MOMENTUM = Array.from({ length: 90 }, (_, i) => {
  const m = i + 1;
  let v = Math.sin(m * 0.41) * 0.42 + Math.sin(m * 0.13 + 1.2) * 0.38 + Math.sin(m * 1.7) * 0.18;
  for (const g of GOALS) {
    if (m >= g.m - 4 && m <= g.m) v += (g.side === "home" ? 1 : -1) * (0.35 + (m - g.m + 4) * 0.1);
  }
  // Rounded so the server and the browser render the same bar heights.
  return Math.round(Math.max(-1, Math.min(1, v)) * 1000) / 1000;
});

const START = 74;
const TICK = 1100;

function statsAt(m: number) {
  const goals = (s: Side) => GOALS.filter((g) => g.side === s && g.m <= m).length;
  const f = m / 90;
  const recent = MOMENTUM.slice(0, m).reduce((s, v) => s + v, 0) / Math.max(1, m);
  const poss = Math.round(50 + recent * 18);
  return {
    possession: [poss, 100 - poss] as const,
    rows: [
      {
        label: "Expected goals",
        v: [
          (1.94 * f + goals("home") * 0.12).toFixed(2),
          (1.31 * f + goals("away") * 0.2).toFixed(2),
        ],
      },
      { label: "Total shots", v: [Math.round(14 * f) + goals("home"), Math.round(9 * f) + 1] },
      { label: "Shots on target", v: [Math.round(5 * f) + goals("home"), Math.round(3 * f) + 1] },
      { label: "Corners", v: [Math.round(7 * f), Math.round(3 * f)] },
      { label: "Passes", v: [Math.round(431 * f), Math.round(352 * f)] },
      { label: "Fouls", v: [Math.round(9 * f), Math.round(13 * f)] },
      {
        label: "Yellow cards",
        v: [
          EVENTS.filter((e) => e.kind === "yellow" && e.side === "home" && e.m <= m).length,
          EVENTS.filter((e) => e.kind === "yellow" && e.side === "away" && e.m <= m).length,
        ],
      },
    ],
  };
}

function Crest({ side, className }: { side: Side; className?: string }) {
  return side === "home" ? (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <circle cx="20" cy="20" r="19" fill="#24346B" />
      <circle cx="20" cy="20" r="15.5" fill="none" stroke="#7C8CF8" strokeWidth="1.5" />
      <path d="M12 16 L20 11 L28 16 V24 L20 29 L12 24 Z" fill="#F2F4F7" />
      <path d="M16 18.5 L20 16 L24 18.5 V22 L20 24.5 L16 22 Z" fill="#24346B" />
    </svg>
  ) : (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <circle cx="20" cy="20" r="19" fill="#0E4E78" />
      <path d="M1 22 H39 V25 H1 Z" fill="#5FB4F5" opacity="0.5" />
      <path d="M9 24 L20 10 L31 24 L20 19 Z" fill="#F2F4F7" />
      <circle cx="20" cy="20" r="18" fill="none" stroke="#5FB4F5" strokeWidth="1.5" />
    </svg>
  );
}

function EventIcon({ kind }: { kind: Kind }) {
  if (kind === "yellow")
    return <span aria-hidden className="inline-block h-3.5 w-2.5 rounded-[2px] bg-[#F5C542]" />;
  if (kind === "red")
    return <span aria-hidden className="inline-block h-3.5 w-2.5 rounded-[2px] bg-[#F0555A]" />;
  if (kind === "sub")
    return (
      <span aria-hidden className="inline-flex">
        <ArrowUp className="size-3.5 text-[#1F9D5C] dark:text-[#34C77B]" />
        <ArrowDown className="-ml-1 size-3.5 text-[#D8434A] dark:text-[#F0555A]" />
      </span>
    );
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
      <circle cx="8" cy="8" r="7" fill="currentColor" />
      <path d="M8 4.6 L11 6.8 L9.9 10.3 H6.1 L5 6.8 Z" className="fill-card" />
    </svg>
  );
}

function Momentum({ minute }: { minute: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const w = 360;
  const h = 120;
  const mid = h / 2;
  const slot = w / 90;
  const shown = hover !== null && hover < minute ? hover : null;
  const v = shown !== null ? MOMENTUM[shown] : 0;
  return (
    <section className="rounded-[12px] border bg-card p-3.5" aria-label="Momentum">
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-[14px] font-semibold">Momentum</h3>
        <div className="flex gap-3 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#7C8CF8]" /> {HOME.short}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#5FB4F5]" /> {AWAY.short}
          </span>
        </div>
      </div>
      <div
        className="fixture-chart relative mt-3"
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          setHover(Math.floor(((e.clientX - box.left) / box.width) * 90));
        }}
        onPointerLeave={() => setHover(null)}
      >
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="block h-[120px] w-full"
          preserveAspectRatio="none"
          aria-hidden
        >
          {[15, 30, 45, 60, 75].map((t) => (
            <line
              key={t}
              x1={t * slot}
              x2={t * slot}
              y1={4}
              y2={h - 4}
              className="stroke-border"
              strokeDasharray={t === 45 ? undefined : "2 3"}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {MOMENTUM.slice(0, minute).map((val, i) => {
            const side: Side = val >= 0 ? "home" : "away";
            const bh = Math.max(1.5, Math.abs(val) * (mid - 8));
            return (
              <rect
                // biome-ignore lint/suspicious/noArrayIndexKey: one bar per match minute
                key={i}
                data-side={side}
                className="fixture-grow"
                x={i * slot + 0.5}
                y={side === "home" ? mid - bh : mid}
                width={slot - 1}
                height={bh}
                rx={1}
                fill={side === "home" ? "#7C8CF8" : "#5FB4F5"}
                opacity={shown === null || shown === i ? 1 : 0.45}
              />
            );
          })}
          <line
            x1={0}
            x2={w}
            y1={mid}
            y2={mid}
            className="stroke-muted-foreground/50"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {GOALS.filter((g) => g.m <= minute).map((g) => (
          <span
            key={g.m}
            className={cn(
              "absolute -translate-x-1/2 text-foreground",
              g.side === "home" ? "-top-1.5" : "-bottom-1.5",
            )}
            style={{ left: `${((g.m - 0.5) / 90) * 100}%` }}
          >
            <EventIcon kind="goal" />
          </span>
        ))}
        {shown !== null ? (
          <span
            className="pointer-events-none absolute -top-8 z-10 -translate-x-1/2 rounded-full border bg-background px-2.5 py-1 text-[11px] whitespace-nowrap"
            style={{ left: `${Math.min(86, Math.max(14, ((shown + 0.5) / 90) * 100))}%` }}
          >
            <span className="font-mono">{shown + 1}'</span>{" "}
            <span className="text-muted-foreground">
              {Math.abs(v) < 0.15 ? "Even" : `${v > 0 ? HOME.short : AWAY.short} pressing`}
            </span>
          </span>
        ) : null}
        <input
          type="range"
          min={0}
          max={Math.max(0, minute - 1)}
          value={Math.min(hover ?? minute - 1, minute - 1)}
          aria-label="Momentum by minute"
          aria-valuetext={`${(hover ?? minute - 1) + 1} minutes`}
          onChange={(e) => setHover(Number(e.target.value))}
          onBlur={() => setHover(null)}
          className="absolute inset-0 h-full w-full cursor-crosshair opacity-0"
        />
      </div>
      <div className="mt-1.5 flex justify-between font-mono text-[10px] text-muted-foreground">
        <span>0'</span>
        <span>HT</span>
        <span>90'</span>
      </div>
    </section>
  );
}

function Possession({ value }: { value: readonly [number, number] }) {
  return (
    <div>
      <p className="text-center text-[12px] text-muted-foreground">Ball possession</p>
      <div className="mt-2 flex h-7 gap-1 text-[12px] font-semibold">
        <span
          className="fixture-bar flex items-center rounded-full bg-[#E3E8F0] pl-3 text-[#2A2F37] dark:bg-[#3A404B] dark:text-[#F2F4F7]"
          style={{ flexBasis: `${value[0]}%` }}
        >
          {value[0]}%
        </span>
        <span
          className="fixture-bar flex items-center justify-end rounded-full bg-[#5FB4F5] pr-3 text-[#06263D]"
          style={{ flexBasis: `${value[1]}%` }}
        >
          {value[1]}%
        </span>
      </div>
    </div>
  );
}

function StatRow({ label, v }: { label: string; v: Array<string | number> }) {
  const a = Number(v[0]);
  const b = Number(v[1]);
  const pill = (lead: boolean, side: Side) =>
    cn(
      "fixture-pill min-w-10 rounded-full px-2 py-0.5 text-center font-mono text-[12px] tabular-nums",
      lead
        ? side === "home"
          ? "bg-[#7C8CF8] text-[#0E1230]"
          : "bg-[#5FB4F5] text-[#06263D]"
        : "text-foreground",
    );
  return (
    <div className="flex items-center justify-between gap-2 py-1.5">
      <span className={pill(a > b, "home")}>{v[0]}</span>
      <span className="truncate text-[12px] text-muted-foreground">{label}</span>
      <span className={pill(b > a, "away")}>{v[1]}</span>
    </div>
  );
}

function Events({ minute }: { minute: number }) {
  const list = EVENTS.filter((e) => e.m <= minute).reverse();
  return (
    <section className="rounded-[12px] border bg-card p-3.5" aria-label="Events">
      <h3 className="font-heading text-[14px] font-semibold">Events</h3>
      <ol className="mt-2" aria-live="polite">
        {list.map((e) => (
          <li
            key={`${e.m}-${e.who}`}
            className="fixture-event grid grid-cols-[1fr_44px_1fr] items-center gap-2 rounded-[6px] border-t py-2 first:border-t-0"
          >
            {e.side === "home" ? <EventText e={e} align="right" /> : <span />}
            <span className="mx-auto rounded-full bg-secondary px-2 py-0.5 font-mono text-[11px] tabular-nums">
              {e.m}'
            </span>
            {e.side === "away" ? <EventText e={e} align="left" /> : <span />}
          </li>
        ))}
      </ol>
    </section>
  );
}

function EventText({ e, align }: { e: MatchEvent; align: "left" | "right" }) {
  return (
    <span
      className={cn(
        "flex min-w-0 items-center gap-2",
        align === "right" ? "flex-row-reverse text-right" : "text-left",
      )}
    >
      <span className="shrink-0">
        <EventIcon kind={e.kind} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[12px] font-medium">{e.who}</span>
        {e.note ? (
          <span className="block truncate text-[11px] text-muted-foreground">
            {e.kind === "sub" ? `Off: ${e.note}` : e.note}
          </span>
        ) : null}
      </span>
    </span>
  );
}

type Player = { n: number; name: string; x: number; y: number; r: number; pos: string };

const HOME_XI: Player[] = [
  { n: 1, name: "K. Varga", x: 6, y: 50, r: 6.9, pos: "Goalkeeper" },
  { n: 2, name: "A. Rook", x: 18, y: 14, r: 6.8, pos: "Right back" },
  { n: 5, name: "M. Laine", x: 16, y: 38, r: 7.2, pos: "Centre back" },
  { n: 4, name: "P. Osei", x: 16, y: 62, r: 7.0, pos: "Centre back" },
  { n: 3, name: "F. Duarte", x: 18, y: 86, r: 6.6, pos: "Left back" },
  { n: 6, name: "D. Marsh", x: 28, y: 38, r: 7.4, pos: "Holding midfield" },
  { n: 8, name: "T. Brandt", x: 28, y: 62, r: 7.7, pos: "Central midfield" },
  { n: 7, name: "J. Calloway", x: 38, y: 16, r: 8.1, pos: "Right wing" },
  { n: 10, name: "N. Ilves", x: 38, y: 50, r: 7.1, pos: "Attacking midfield" },
  { n: 11, name: "R. Abbot", x: 38, y: 84, r: 6.5, pos: "Left wing" },
  { n: 9, name: "S. Moreau", x: 46, y: 50, r: 7.8, pos: "Striker" },
];
const AWAY_XI: Player[] = [
  { n: 1, name: "G. Holm", x: 92, y: 50, r: 6.4, pos: "Goalkeeper" },
  { n: 2, name: "B. Kerr", x: 82, y: 86, r: 6.3, pos: "Right back" },
  { n: 4, name: "C. Ferro", x: 84, y: 62, r: 5.8, pos: "Centre back" },
  { n: 5, name: "I. Nyberg", x: 84, y: 38, r: 6.7, pos: "Centre back" },
  { n: 3, name: "W. Achebe", x: 82, y: 14, r: 6.9, pos: "Left back" },
  { n: 6, name: "H. Sato", x: 72, y: 50, r: 7.0, pos: "Holding midfield" },
  { n: 8, name: "O. Pike", x: 70, y: 74, r: 7.3, pos: "Central midfield" },
  { n: 14, name: "R. Ostby", x: 70, y: 26, r: 6.8, pos: "Central midfield" },
  { n: 7, name: "A. Lund", x: 58, y: 84, r: 6.6, pos: "Right wing" },
  { n: 9, name: "L. Reyne", x: 56, y: 50, r: 8.3, pos: "Striker" },
  { n: 11, name: "E. Moss", x: 58, y: 16, r: 6.2, pos: "Left wing" },
];

function Lineups() {
  const [pick, setPick] = useState<{ side: Side; n: number }>({ side: "home", n: 9 });
  const p = (pick.side === "home" ? HOME_XI : AWAY_XI).find((x) => x.n === pick.n) ?? HOME_XI[10];
  return (
    <section className="rounded-[12px] border bg-card p-3.5" aria-label="Line-ups">
      <div className="flex items-center justify-between text-[12px]">
        <span className="font-medium">
          {HOME.short} <span className="text-muted-foreground">4-2-3-1</span>
        </span>
        <span className="font-medium">
          <span className="text-muted-foreground">4-3-3</span> {AWAY.short}
        </span>
      </div>
      <div className="relative mt-3 aspect-[16/10] overflow-hidden rounded-[8px] border bg-[#E9EEF4] dark:bg-[#181C22]">
        <svg
          viewBox="0 0 160 100"
          className="absolute inset-0 size-full"
          preserveAspectRatio="none"
          aria-hidden
        >
          <g
            fill="none"
            className="stroke-border"
            strokeWidth="0.8"
            vectorEffect="non-scaling-stroke"
          >
            <rect x="2" y="2" width="156" height="96" />
            <line x1="80" y1="2" x2="80" y2="98" />
            <circle cx="80" cy="50" r="12" />
            <rect x="2" y="28" width="20" height="44" />
            <rect x="138" y="28" width="20" height="44" />
          </g>
        </svg>
        {(["home", "away"] as const).flatMap((side) =>
          (side === "home" ? HOME_XI : AWAY_XI).map((pl) => {
            const on = pick.side === side && pick.n === pl.n;
            return (
              <button
                key={`${side}-${pl.n}`}
                type="button"
                aria-pressed={on}
                aria-label={`${pl.name}, number ${pl.n}, rating ${pl.r.toFixed(1)}`}
                onClick={() => setPick({ side, n: pl.n })}
                className={cn(
                  "fixture-dot absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full font-mono text-[10px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-foreground @xl:size-7",
                  side === "home" ? "bg-[#7C8CF8] text-[#0E1230]" : "bg-[#5FB4F5] text-[#06263D]",
                  on && "scale-125 ring-2 ring-foreground",
                )}
                style={{ left: `${pl.x}%`, top: `${pl.y}%` }}
              >
                {pl.n}
                <span
                  className={cn(
                    "absolute -top-1.5 -right-3 rounded-[4px] px-1 text-[8px] leading-[13px] font-bold text-[#14171C]",
                    pl.r >= 7 ? "bg-[#34C77B]" : "bg-[#F59E3A]",
                  )}
                >
                  {pl.r.toFixed(1)}
                </span>
              </button>
            );
          }),
        )}
      </div>
      <div key={`${pick.side}${pick.n}`} className="fixture-tab mt-3 flex items-center gap-3">
        <Crest side={pick.side} className="size-7 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium">
            #{p.n} {p.name}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">
            {p.pos} · {pick.side === "home" ? HOME.name : AWAY.name}
          </p>
        </div>
        <span
          className={cn(
            "rounded-[6px] px-2 py-1 font-mono text-[12px] font-bold text-[#14171C]",
            p.r >= 7 ? "bg-[#34C77B]" : "bg-[#F59E3A]",
          )}
        >
          {p.r.toFixed(1)}
        </span>
      </div>
    </section>
  );
}

const TABS = ["Facts", "Statistics", "Line-up"] as const;
type Tab = (typeof TABS)[number];

export function FixtureShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const root = useRef<HTMLDivElement>(null);
  const [minute, setMinute] = useState(START);
  const [running, setRunning] = useState(false);
  const [run, setRun] = useState(0);
  const [tab, setTab] = useState<Tab>("Facts");
  const [follow, setFollow] = useState(false);
  const [banner, setBanner] = useState<MatchEvent | null>(null);

  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const last = useRef(START);

  // the match clock: one minute per tick until full time
  // biome-ignore lint/correctness/useExhaustiveDependencies: `run` restarts the clock on replay
  useEffect(() => {
    const el = root.current;
    if (!el || el.closest("[data-still]")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setRunning(true);
    timer.current = setInterval(() => setMinute((m) => Math.min(90, m + 1)), TICK);
    return () => clearInterval(timer.current);
  }, [run]);

  // full time stops the clock; a new goal minute raises the banner
  useEffect(() => {
    const prev = last.current;
    last.current = minute;
    if (minute >= 90) {
      clearInterval(timer.current);
      setRunning(false);
    }
    if (minute === prev + 1) {
      const goal = GOALS.find((g) => g.m === minute);
      if (goal) setBanner(goal);
    }
  }, [minute]);

  useEffect(() => {
    if (!banner) return;
    const t = setTimeout(() => setBanner(null), 2600);
    return () => clearTimeout(t);
  }, [banner]);

  const stats = useMemo(() => statsAt(minute), [minute]);
  const score = (s: Side) => GOALS.filter((g) => g.side === s && g.m <= minute).length;
  const scorers = (s: Side) =>
    GOALS.filter((g) => g.side === s && g.m <= minute)
      .map((g) => `${g.who.split(" ").at(-1)} ${g.m}'`)
      .join(", ");
  const full = minute >= 90 && !running;

  return (
    <div ref={root} className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="fixture-css" precedence="medium">
        {CSS}
      </style>
      <div className="flex h-full flex-col">
        {/* header */}
        <header className="relative shrink-0 bg-[linear-gradient(180deg,#D7E1F2_0%,#EEF1F5_100%)] px-4 pt-3 pb-3 dark:bg-[linear-gradient(180deg,#1B2B47_0%,#14171C_100%)] @3xl:px-6">
          {banner ? (
            <div
              key={`${banner.m}`}
              role="status"
              className="fixture-banner absolute top-2 left-1/2 z-20 flex items-center gap-2 rounded-full bg-[#7C8CF8] py-1.5 pr-3.5 pl-2 text-[12px] font-semibold whitespace-nowrap text-[#0E1230]"
            >
              <Crest side={banner.side} className="size-5" />
              Goal · {banner.who} {banner.m}'
            </div>
          ) : null}
          <div
            className="drape-enter flex items-center gap-2 text-[11px] text-muted-foreground"
            style={at(0)}
          >
            <span className="truncate">
              <span className="font-medium text-foreground">Northern League</span> · Round 32
            </span>
            <span className="hidden @xl:inline">· Sat 21 Dec · Saltbridge Park</span>
            <button
              type="button"
              aria-pressed={follow}
              onClick={() => {
                const next = !follow;
                setFollow(next);
                notify(
                  next
                    ? `Following ${HOME.short} v ${AWAY.short}: goals and cards`
                    : "Match alerts off",
                );
              }}
              className={cn(
                "drape-press ml-auto inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-[#7C8CF8]",
                follow
                  ? "bg-[#4152D6] text-white dark:bg-[#7C8CF8] dark:text-[#0E1230]"
                  : "bg-card/80 text-foreground hover:bg-card dark:bg-white/10 dark:hover:bg-white/15",
              )}
            >
              {follow ? <BellRing className="size-3.5" /> : <Bell className="size-3.5" />}
              {follow ? "Following" : "Follow"}
            </button>
          </div>

          <div
            className="drape-enter mt-2 grid grid-cols-[1fr_auto_1fr] items-start gap-2 @xl:gap-6"
            style={at(1)}
          >
            {(["home", "away"] as const).map((s) => (
              <div
                key={s}
                className={cn(
                  "flex min-w-0 flex-col items-center gap-1.5 @xl:flex-row @xl:gap-3",
                  s === "home"
                    ? "order-1 @xl:justify-end"
                    : "order-3 @xl:flex-row-reverse @xl:justify-end",
                )}
              >
                <div
                  className={cn(
                    "min-w-0 text-center",
                    s === "home" ? "@xl:order-1 @xl:text-right" : "@xl:text-left",
                  )}
                >
                  <p className="truncate font-heading text-[13px] font-semibold @xl:text-[15px]">
                    {s === "home" ? HOME.name : AWAY.name}
                  </p>
                  <p className="min-h-4 truncate text-[11px] text-muted-foreground">{scorers(s)}</p>
                </div>
                <Crest
                  side={s}
                  className={cn(
                    "-order-1 size-9 shrink-0 @xl:size-11",
                    s === "home" ? "@xl:order-2" : "@xl:order-none",
                  )}
                />
              </div>
            ))}
            <div className="order-2 text-center">
              <p className="font-heading text-[34px] leading-none font-semibold tracking-[-0.02em] tabular-nums @xl:text-[40px]">
                <span key={`h${score("home")}`} className="fixture-flip">
                  {score("home")}
                </span>
                <span className="px-2 text-muted-foreground">–</span>
                <span key={`a${score("away")}`} className="fixture-flip">
                  {score("away")}
                </span>
              </p>
              <p className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-[11px]">
                {full ? (
                  <span className="text-muted-foreground">Full time</span>
                ) : (
                  <>
                    <span className="fixture-live size-1.5 rounded-full bg-[#F0555A]" />
                    <span className="text-[#C9343A] dark:text-[#FF8A8E]">LIVE</span>
                    <span>{minute}'</span>
                  </>
                )}
              </p>
            </div>
          </div>
        </header>

        {/* tabs */}
        <div
          className="drape-enter flex shrink-0 items-center gap-1 border-b px-4 py-2 @3xl:px-6"
          style={at(2)}
          role="tablist"
        >
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn(
                "drape-press h-7 rounded-full px-3 text-[12px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-[#7C8CF8]",
                tab === t
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t}
            </button>
          ))}
          {full ? (
            <button
              type="button"
              onClick={() => {
                setMinute(46);
                setRun((r) => r + 1);
              }}
              className="drape-press ml-auto inline-flex h-7 items-center gap-1.5 rounded-full bg-secondary px-3 text-[12px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-[#7C8CF8]"
            >
              <RotateCcw className="size-3.5" /> Replay 2nd half
            </button>
          ) : null}
        </div>

        {/* content */}
        <div
          className="min-h-0 flex-1 overflow-y-auto px-4 py-3 @3xl:px-6"
          style={{ scrollbarWidth: "thin" }}
        >
          <div className="grid gap-3 @3xl:grid-cols-[1fr_272px]">
            <div key={tab} className="fixture-tab grid min-w-0 content-start gap-3">
              {tab === "Facts" ? (
                <>
                  <Momentum minute={minute} />
                  <Events minute={minute} />
                </>
              ) : null}
              {tab === "Statistics" ? (
                <section className="rounded-[12px] border bg-card p-3.5" aria-label="Statistics">
                  <h3 className="font-heading text-[14px] font-semibold">All stats</h3>
                  <div className="mt-3">
                    <Possession value={stats.possession} />
                  </div>
                  <div className="mt-2 divide-y">
                    {stats.rows.map((r) => (
                      <StatRow key={r.label} label={r.label} v={r.v} />
                    ))}
                  </div>
                </section>
              ) : null}
              {tab === "Line-up" ? <Lineups /> : null}
            </div>
            <aside
              className="drape-enter hidden content-start rounded-[12px] border bg-card p-3.5 @3xl:grid"
              style={at(3)}
              aria-label="Top stats"
            >
              <h3 className="font-heading text-[14px] font-semibold">Top stats</h3>
              <div className="mt-3">
                <Possession value={stats.possession} />
              </div>
              <div className="mt-2">
                {stats.rows.slice(0, 4).map((r) => (
                  <StatRow key={r.label} label={r.label} v={r.v} />
                ))}
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
