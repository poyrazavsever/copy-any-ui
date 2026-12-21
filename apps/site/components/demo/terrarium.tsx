"use client";

import { Check, Droplets, Plus, ScanLine, SprayCan, Sprout, Sun } from "lucide-react";
import { type CSSProperties, type ReactNode, useContext, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Terrarium: a plant-care app as three white screens on an aqua-mint backdrop. Today's tasks
 * with a week strip, the garden with weather and drawn plants, and a scanner with corner brackets.
 * One warm orange marks what is selected.
 */

const CSS = `
.terrarium-thumb { transition: transform 340ms cubic-bezier(0.34, 1.3, 0.64, 1); }
.terrarium-fill { transition: width 640ms cubic-bezier(0.22, 1, 0.36, 1), background-color 340ms ease; }
.terrarium-pop { animation: terrarium-pop 340ms cubic-bezier(0.34, 1.3, 0.64, 1) both; }
@keyframes terrarium-pop { from { transform: scale(0.4); opacity: 0; } }
.terrarium-rise { animation: terrarium-rise 340ms cubic-bezier(0.34, 1.3, 0.64, 1) both; animation-delay: calc(var(--drape-index, 0) * 55ms); }
@keyframes terrarium-rise { from { transform: translateY(10px); opacity: 0; } }
.terrarium-sway { transform-box: fill-box; transform-origin: 50% 100%; animation: terrarium-sway 3.6s ease-in-out infinite alternate; animation-delay: var(--tr-d, 0s); }
@keyframes terrarium-sway { from { transform: rotate(-6deg); } to { transform: rotate(6deg); } }
.terrarium-sun { transform-box: fill-box; transform-origin: center; animation: terrarium-spin 24s linear infinite; }
@keyframes terrarium-spin { to { transform: rotate(360deg); } }
.terrarium-drop { animation: terrarium-drop 1.4s cubic-bezier(0.5, 0, 0.75, 0) infinite; animation-delay: var(--tr-d, 0s); }
@keyframes terrarium-drop { 0% { transform: translateY(0); opacity: 0; } 20% { opacity: 1; } 100% { transform: translateY(14px); opacity: 0; } }
.terrarium-tile { transition: transform 180ms cubic-bezier(0.3, 0.7, 0.4, 1), box-shadow 180ms ease; }
.terrarium-tile:hover { transform: translateY(-2px); }
.terrarium-corner { transition: transform 640ms cubic-bezier(0.22, 1, 0.36, 1); }
.terrarium-scanning .terrarium-corner { transform: translate(var(--tr-x), var(--tr-y)); }
.terrarium-sweep { animation: terrarium-sweep 1.1s ease-in-out infinite alternate; }
@keyframes terrarium-sweep { from { top: 6%; } to { top: 92%; } }
.terrarium-plantswap { animation: terrarium-plantswap 640ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes terrarium-plantswap { from { transform: scale(0.92) translateY(8px); opacity: 0; } }
.terrarium-card { animation: terrarium-card 340ms cubic-bezier(0.34, 1.3, 0.64, 1) both; }
@keyframes terrarium-card { from { transform: translateY(16px); opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .terrarium-pop, .terrarium-rise, .terrarium-sway, .terrarium-sun, .terrarium-drop, .terrarium-sweep,
  .terrarium-plantswap, .terrarium-card { animation: none; }
  .terrarium-thumb, .terrarium-fill, .terrarium-tile, .terrarium-corner { transition: none; }
}
`;

/* ------------------------------------------------------------ drawings */

function Flower({ x, color, h, d }: { x: string; color: string; h: number; d: number }) {
  return (
    <svg
      viewBox="0 0 20 40"
      className="absolute bottom-0"
      style={{ left: x, width: 14, height: h }}
      aria-hidden
      preserveAspectRatio="xMidYMax meet"
    >
      <g className="terrarium-sway" style={{ "--tr-d": `${-d}s` } as CSSProperties}>
        <path d="M10 40 C 10 30, 9 22, 10 12" stroke="#5DAA6E" strokeWidth="1.4" fill="none" />
        <path d="M10 30 q-5 -3 -7 -8 q5 1 7 6" fill="#7BBF7A" />
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse
            key={a}
            cx="10"
            cy="7.5"
            rx="2.6"
            ry="4"
            fill={color}
            transform={`rotate(${a} 10 11)`}
          />
        ))}
        <circle cx="10" cy="11" r="2.2" fill="#E0761F" />
      </g>
    </svg>
  );
}

const STRIP = [
  { x: "3%", c: "#F7B27A", h: 30, d: 0.2 },
  { x: "11%", c: "#F6D46B", h: 22, d: 1.1 },
  { x: "19%", c: "#F59A3B", h: 34, d: 2.3 },
  { x: "30%", c: "#F7B27A", h: 24, d: 0.7 },
  { x: "42%", c: "#F6D46B", h: 30, d: 1.8 },
  { x: "55%", c: "#F59A3B", h: 22, d: 2.9 },
  { x: "64%", c: "#F7B27A", h: 32, d: 0.4 },
  { x: "75%", c: "#F6D46B", h: 26, d: 1.5 },
  { x: "86%", c: "#F59A3B", h: 30, d: 2.6 },
  { x: "94%", c: "#F7B27A", h: 20, d: 0.9 },
];

function FlowerStrip({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("relative h-10 overflow-hidden", className)}>
      <svg
        viewBox="0 0 300 12"
        preserveAspectRatio="none"
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-3 w-full"
      >
        <path
          d="M0 12 L0 7 Q 10 2 16 7 Q 24 1 32 6 Q 44 0 52 7 Q 66 2 74 6 Q 88 1 96 7 Q 110 3 120 6 Q 134 0 142 7 Q 156 2 166 6 Q 180 1 190 7 Q 204 2 214 6 Q 228 0 236 7 Q 252 2 262 6 Q 276 1 286 7 Q 294 3 300 6 L300 12 Z"
          fill="#A8D99A"
          opacity="0.8"
        />
      </svg>
      {STRIP.map((f) => (
        <Flower key={f.x} x={f.x} color={f.c} h={f.h} d={f.d} />
      ))}
    </div>
  );
}

type PlantKind = "monstera" | "fern" | "snake" | "coin" | "spike" | "tree" | "pothos";

function Pot({ wide = false }: { wide?: boolean }) {
  const w = wide ? 30 : 24;
  return (
    <g>
      <path d={`M${40 - w / 2} 60 h${w} l-3 18 h${-(w - 6)} z`} fill="#E9E4DA" />
      <rect x={40 - w / 2 - 2} y="58" width={w + 4} height="5" rx="2" fill="#D9D1C2" />
    </g>
  );
}

function Plant({ kind, tint = "#B07FD8" }: { kind: PlantKind; tint?: string }) {
  const dark = "#2E7D4F";
  const mid = "#3E9F64";
  const light = "#7CC48A";
  let art: ReactNode = null;
  if (kind === "monstera") {
    art = (
      <>
        <path d="M40 60 C 38 48, 30 40, 24 34" stroke={dark} strokeWidth="1.6" fill="none" />
        <path d="M40 60 C 42 46, 50 36, 56 30" stroke={dark} strokeWidth="1.6" fill="none" />
        <path d="M24 36 C 8 34, 6 14, 22 10 C 34 8, 40 24, 24 36 Z" fill={mid} />
        <path d="M56 32 C 74 30, 76 8, 58 6 C 44 6, 40 22, 56 32 Z" fill={dark} />
        <path
          d="M22 14 L20 22 M28 14 L24 24 M14 22 L20 26"
          style={{ stroke: "var(--tr-bg)" }}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M58 10 L60 18 M52 10 L56 20 M66 16 L60 22"
          style={{ stroke: "var(--tr-bg)" }}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </>
    );
  } else if (kind === "fern") {
    art = [-38, -14, 12, 36].map((r, i) => (
      <g key={r} transform={`rotate(${r} 40 60)`}>
        <path d="M40 60 Q 40 34 44 12" stroke={i % 2 ? mid : dark} strokeWidth="1.2" fill="none" />
        {[0, 1, 2, 3, 4, 5].map((k) => {
          const y = 54 - k * 7;
          const s = 1 - k * 0.12;
          return (
            <g key={k}>
              <ellipse
                cx={36 - s * 2}
                cy={y}
                rx={5 * s}
                ry={1.8 * s}
                fill={i % 2 ? mid : dark}
                transform={`rotate(-25 ${36} ${y})`}
              />
              <ellipse
                cx={44 + s * 2}
                cy={y - 1}
                rx={5 * s}
                ry={1.8 * s}
                fill={i % 2 ? light : mid}
                transform={`rotate(25 ${44} ${y})`}
              />
            </g>
          );
        })}
      </g>
    ));
  } else if (kind === "snake") {
    art = (
      <>
        {[
          { d: "M30 60 C 26 40, 22 22, 26 4 C 32 20, 36 40, 36 60 Z", f: dark },
          { d: "M38 60 C 36 38, 38 18, 42 0 C 46 18, 46 40, 44 60 Z", f: mid },
          { d: "M44 60 C 46 42, 52 24, 58 10 C 58 28, 54 44, 50 60 Z", f: dark },
          { d: "M34 60 C 30 46, 22 36, 14 28 C 24 32, 34 42, 40 60 Z", f: mid },
        ].map((b) => (
          <g key={b.d}>
            <path d={b.d} fill={b.f} stroke="#C8D46A" strokeWidth="1.1" />
          </g>
        ))}
        <path
          d="M27 20 l6 2 M28 32 l7 2 M40 14 l5 1 M40 28 l5 1 M40 42 l5 1 M50 30 l5 2"
          stroke={light}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </>
    );
  } else if (kind === "coin") {
    art = [
      [24, 30, 8],
      [40, 18, 9],
      [56, 28, 8],
      [32, 44, 7],
      [50, 44, 7],
    ].map(([x, y, r]) => (
      <g key={`${x}-${y}`}>
        <path
          d={`M40 60 Q ${(40 + x) / 2} ${y + 14} ${x} ${y}`}
          stroke={dark}
          strokeWidth="1.1"
          fill="none"
        />
        <circle cx={x} cy={y} r={r} fill={y < 25 ? dark : mid} />
        <circle cx={x} cy={y} r="1.3" fill={light} />
      </g>
    ));
  } else if (kind === "pothos") {
    art = (
      <>
        <path d="M30 60 C 18 62, 14 70, 12 78" stroke={dark} strokeWidth="1.2" fill="none" />
        <path d="M50 60 C 62 62, 66 70, 68 76" stroke={dark} strokeWidth="1.2" fill="none" />
        {[
          [26, 40, -20, mid],
          [40, 30, 0, dark],
          [54, 40, 20, mid],
          [14, 70, -40, light],
          [66, 70, 40, mid],
          [34, 50, -10, light],
          [48, 50, 10, dark],
        ].map(([x, y, r, f]) => (
          <path
            key={`${x}-${y}`}
            d="M0 6 C -7 0, -6 -8, 0 -10 C 6 -8, 7 0, 0 6 Z"
            fill={f as string}
            transform={`translate(${x} ${y}) rotate(${r})`}
          />
        ))}
      </>
    );
  } else if (kind === "spike") {
    art = [-24, -10, 4, 18].map((r, i) => (
      <g key={r} transform={`rotate(${r} 40 60)`}>
        <path d="M40 60 L40 14" stroke={mid} strokeWidth="1.4" />
        {[0, 1, 2, 3, 4].map((k) => (
          <ellipse
            key={k}
            cx="40"
            cy={16 + k * 5}
            rx="2.6"
            ry="2.2"
            fill={i % 2 ? tint : `${tint}CC`}
          />
        ))}
        <path
          d="M40 50 q-6 -2 -8 -8 M40 46 q6 -2 8 -8"
          stroke={light}
          strokeWidth="1.4"
          fill="none"
        />
      </g>
    ));
  } else {
    art = (
      <>
        <path d="M40 60 C 40 50, 38 42, 40 34" stroke="#8A6B4A" strokeWidth="2.4" fill="none" />
        <circle cx="30" cy="26" r="13" fill={mid} />
        <circle cx="50" cy="24" r="14" fill={dark} />
        <circle cx="40" cy="14" r="12" fill={light} />
        {[
          [28, 22],
          [46, 18],
          [52, 30],
          [36, 30],
        ].map(([x, y]) => (
          <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="2" ry="1.4" fill="#6E7A3A" />
        ))}
      </>
    );
  }
  return (
    <svg viewBox="0 0 80 80" className="size-full" aria-hidden>
      {art}
      <Pot wide={kind === "snake" || kind === "tree"} />
    </svg>
  );
}

function Tool({ kind }: { kind: TaskKind }) {
  if (kind === "water")
    return (
      <svg viewBox="0 0 64 56" className="h-14 w-16" aria-hidden>
        <path d="M14 22 h26 l-3 26 h-20 z" fill="#7CC8E8" />
        <path d="M40 30 L58 14 l3 3 L44 36 z" fill="#5BB3DA" />
        <path d="M18 22 a9 9 0 0 1 18 0" stroke="#5BB3DA" strokeWidth="3" fill="none" />
        <rect x="12" y="20" width="30" height="4" rx="2" fill="#A7DDF1" />
        {[0, 0.45, 0.9].map((d, i) => (
          <circle
            key={d}
            cx={56 + i * 3}
            cy={22 + i * 2}
            r="1.6"
            fill="#7CC8E8"
            className="terrarium-drop"
            style={{ "--tr-d": `${d}s` } as CSSProperties}
          />
        ))}
      </svg>
    );
  if (kind === "mist")
    return (
      <svg viewBox="0 0 64 56" className="h-14 w-16" aria-hidden>
        <rect x="20" y="22" width="20" height="28" rx="6" fill="#9ED9C0" />
        <rect x="24" y="14" width="12" height="9" rx="2" fill="#6FBF9E" />
        <path d="M36 15 h12 v5 h-12 z" fill="#4E9F80" />
        <rect x="23" y="32" width="14" height="10" rx="2" fill="#E8F7F0" />
        {[0, 0.35, 0.7].map((d, i) => (
          <circle
            key={d}
            cx={52 + i * 3}
            cy={14 + i * 3}
            r="1.4"
            fill="#9ED9C0"
            className="terrarium-drop"
            style={{ "--tr-d": `${d}s` } as CSSProperties}
          />
        ))}
      </svg>
    );
  return (
    <svg viewBox="0 0 64 56" className="h-14 w-16" aria-hidden>
      <path d="M18 18 h28 l4 32 h-36 z" fill="#F2C98A" />
      <path d="M18 18 l4 -6 h20 l4 6 z" fill="#E4AE62" />
      <rect x="23" y="28" width="18" height="12" rx="3" fill="#FBF3E2" />
      <path d="M32 38 c-4 -3 -4 -7 0 -8 c4 1 4 5 0 8" fill="#3E9F64" />
    </svg>
  );
}

/* ------------------------------------------------------------------ data */

type TaskKind = "water" | "mist" | "feed";
type Task = { id: string; kind: TaskKind; title: string; sub: string; progress: number };

const DAYS = [
  { short: "Mon", n: "01", long: "Monday" },
  { short: "Tue", n: "02", long: "Tuesday" },
  { short: "Wed", n: "03", long: "Wednesday" },
  { short: "Thu", n: "04", long: "Thursday" },
  { short: "Fri", n: "05", long: "Friday" },
  { short: "Sat", n: "06", long: "Saturday" },
];

const W = (id: string, sub: string, progress: number): Task => ({
  id,
  kind: "water",
  title: "Plant watering",
  sub,
  progress,
});
const M = (id: string, sub: string, progress: number): Task => ({
  id,
  kind: "mist",
  title: "Leaf misting",
  sub,
  progress,
});
const F = (id: string, sub: string, progress: number): Task => ({
  id,
  kind: "feed",
  title: "Liquid feed",
  sub,
  progress,
});

const TASKS: Task[][] = [
  [W("w0", "3 plants need water", 60), M("m0", "Fern and calathea", 40)],
  [F("f1", "Monthly feed for 2 plants", 20), W("w1", "2 plants need water", 50)],
  [
    W("w2", "4 plants need water", 80),
    M("m2", "2 plants need misting", 50),
    F("f2", "Pothos and coin plant", 0),
  ],
  [M("m3", "Fern needs misting", 30)],
  [W("w4", "Monstera and olive", 40), F("f4", "Lavender, half dose", 10)],
  [W("w5", "5 plants need water", 20), M("m5", "Snake plant leaves", 60)],
];

const FILTERS: Array<{ key: "all" | TaskKind; label: string; Icon?: typeof Droplets }> = [
  { key: "all", label: "All" },
  { key: "water", label: "Watering", Icon: Droplets },
  { key: "mist", label: "Misting", Icon: SprayCan },
  { key: "feed", label: "Feeding", Icon: Sprout },
];

type Plantish = {
  name: string;
  latin: string;
  kind: PlantKind;
  where: "indoor" | "outdoor";
  care: string;
  tint?: string;
};

const PLANTS: Plantish[] = [
  {
    name: "Monstera",
    latin: "Monstera deliciosa",
    kind: "monstera",
    where: "indoor",
    care: "Water every 7 days · bright shade",
  },
  {
    name: "Ferns",
    latin: "Nephrolepis exaltata",
    kind: "fern",
    where: "indoor",
    care: "Keep moist · mist twice a week",
  },
  {
    name: "Snake plant",
    latin: "Dracaena trifasciata",
    kind: "snake",
    where: "indoor",
    care: "Water every 14 days · any light",
  },
  {
    name: "Coin plant",
    latin: "Pilea peperomioides",
    kind: "coin",
    where: "indoor",
    care: "Water every 7 days · turn weekly",
  },
  {
    name: "Pothos",
    latin: "Epipremnum aureum",
    kind: "pothos",
    where: "indoor",
    care: "Water when dry · low light is fine",
  },
  {
    name: "Lavender",
    latin: "Lavandula angustifolia",
    kind: "spike",
    where: "outdoor",
    care: "Water every 10 days · full sun",
    tint: "#A57AD6",
  },
  {
    name: "Rosemary",
    latin: "Salvia rosmarinus",
    kind: "spike",
    where: "outdoor",
    care: "Let soil dry · full sun",
    tint: "#7FA0D8",
  },
  {
    name: "Olive tree",
    latin: "Olea europaea",
    kind: "tree",
    where: "outdoor",
    care: "Water every 10 days · shelter from frost",
  },
];

const TINTS = [
  "bg-[#EAF7F2] dark:bg-[#1B322E] [--tr-bg:#EAF7F2] dark:[--tr-bg:#1B322E]",
  "bg-[#FBF3E2] dark:bg-[#2B2A20] [--tr-bg:#FBF3E2] dark:[--tr-bg:#2B2A20]",
];

/* ------------------------------------------------------------------ shell */

const screen =
  "drape-enter flex flex-col overflow-hidden rounded-[28px] text-card-foreground shadow-[0_24px_48px_-28px_rgba(40,120,100,0.45)] dark:shadow-[0_24px_48px_-28px_rgba(0,0,0,0.7)] @4xl:h-full @4xl:min-h-0";
const wash =
  "bg-[linear-gradient(180deg,#D6F3EC_0%,transparent_100%)] dark:bg-[linear-gradient(180deg,#1A3834_0%,transparent_100%)]";

export function TerrariumShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const [day, setDay] = useState(2);
  const [filter, setFilter] = useState<"all" | TaskKind>("all");
  const [done, setDone] = useState<string[]>([]);
  const [where, setWhere] = useState<"all" | "indoor" | "outdoor">("all");
  const [scan, setScan] = useState({ plant: 2, phase: "done" as "scan" | "done" });
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const tasks = TASKS[day].filter((t) => filter === "all" || t.kind === filter);
  const open = TASKS[day].filter((t) => !done.includes(t.id)).length;
  const plants = PLANTS.map((p, i) => ({ ...p, i })).filter(
    (p) => where === "all" || p.where === where,
  );

  const toggle = (t: Task) => {
    const isDone = done.includes(t.id);
    setDone((d) => (isDone ? d.filter((x) => x !== t.id) : [...d, t.id]));
    if (!isDone) notify(`${t.title} done · ${t.sub.toLowerCase()}`);
  };

  const startScan = (plant: number) => {
    clearTimeout(timer.current);
    setScan({ plant, phase: "scan" });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = window.setTimeout(() => setScan({ plant, phase: "done" }), reduce ? 200 : 1700);
  };

  const subject = PLANTS[scan.plant];

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="terrarium-css" precedence="medium">
        {CSS}
      </style>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#BFEDE6_0%,transparent_60%)] dark:bg-[linear-gradient(180deg,#123330_0%,transparent_60%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 opacity-60 blur-[18px] dark:opacity-25"
      >
        <span className="absolute bottom-[-20px] left-[6%] size-20 rounded-full bg-[#F7B27A]" />
        <span className="absolute bottom-[-30px] left-[28%] size-16 rounded-full bg-[#F6D46B]" />
        <span className="absolute bottom-[-24px] left-[52%] size-24 rounded-full bg-[#F59A3B]/70" />
        <span className="absolute bottom-[-30px] left-[78%] size-20 rounded-full bg-[#F7B27A]" />
      </div>

      <div className="relative h-full overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
        <div className="mx-auto grid max-w-[26rem] gap-5 p-4 @xl:p-6 @4xl:h-full @4xl:max-w-none @4xl:grid-cols-[1fr_1.08fr_0.86fr] @4xl:gap-6 @4xl:p-7">
          {/* ------------------------------------------------ today */}
          <section aria-label="Today's tasks" className={cn(screen, "bg-card")} style={at(0)}>
            <div className={cn("px-5 pt-5", wash)}>
              <p className="font-mono text-[11px] text-muted-foreground">Mar {DAYS[day].n}, 2027</p>
              <h2
                key={day}
                className="terrarium-rise font-heading text-[21px] leading-tight font-bold"
              >
                {DAYS[day].long}
              </h2>
              <div role="radiogroup" aria-label="Day" className="relative mt-3.5 grid grid-cols-6">
                <span
                  aria-hidden
                  className="terrarium-thumb absolute inset-y-0 left-0 w-[calc(100%/6)] px-[3px]"
                  style={{ transform: `translateX(${day * 100}%)` }}
                >
                  <span className="block h-full rounded-full bg-primary" />
                </span>
                {DAYS.map((d, i) => (
                  // biome-ignore lint/a11y/useSemanticElements: day pills act as a radio group
                  <button
                    key={d.n}
                    type="button"
                    role="radio"
                    aria-checked={day === i}
                    aria-label={`${d.long} ${d.n}`}
                    onClick={() => setDay(i)}
                    className={cn(
                      "relative z-[1] flex h-[54px] flex-col items-center justify-center rounded-full text-[12px] font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-foreground/60",
                      day === i
                        ? "text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {d.short}
                    <span className="font-mono text-[11px]">{d.n}</span>
                  </button>
                ))}
              </div>
              <FlowerStrip className="mt-1" />
            </div>

            <div className="flex min-h-0 flex-1 flex-col px-5 pt-3 pb-5">
              <p className="font-heading text-[19px] leading-tight font-bold">
                You have {open} {open === 1 ? "task" : "tasks"}
              </p>
              <p className="text-[12px] text-muted-foreground">Today&rsquo;s reminders</p>
              <div
                className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1"
                style={{ scrollbarWidth: "none" }}
              >
                {FILTERS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    aria-pressed={filter === f.key}
                    onClick={() => setFilter(f.key)}
                    className={cn(
                      "drape-press inline-flex h-[34px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                      filter === f.key
                        ? "bg-primary text-primary-foreground"
                        : "border bg-background text-foreground hover:bg-muted",
                    )}
                  >
                    {f.Icon ? <f.Icon className="size-3.5" /> : null}
                    {f.label}
                  </button>
                ))}
              </div>
              <ul
                key={`${day}-${filter}`}
                className="mt-3 grid gap-2.5 @4xl:min-h-0 @4xl:overflow-y-auto"
              >
                {tasks.length === 0 ? (
                  <li className="terrarium-rise rounded-[16px] border border-dashed p-4 text-center text-[13px] text-muted-foreground">
                    Nothing to do here today.
                  </li>
                ) : null}
                {tasks.map((t, i) => {
                  const isDone = done.includes(t.id);
                  const pct = isDone ? 100 : t.progress;
                  return (
                    <li
                      key={t.id}
                      className={cn(
                        "terrarium-rise relative flex items-center gap-2 rounded-[16px] p-3.5 pr-2",
                        TINTS[i % 2],
                      )}
                      style={at(i)}
                    >
                      <button
                        type="button"
                        aria-pressed={isDone}
                        aria-label={`${t.title}: ${isDone ? "mark as not done" : "mark as done"}`}
                        onClick={() => toggle(t)}
                        className={cn(
                          "drape-press grid size-7 shrink-0 place-items-center self-start rounded-full border-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                          isDone
                            ? "border-[#3E9F64] bg-[#3E9F64] text-white"
                            : "border-[#9CC9B5] bg-background hover:border-[#3E9F64] dark:border-[#3F6A5D]",
                        )}
                      >
                        {isDone ? (
                          <Check key="c" className="terrarium-pop size-4" strokeWidth={3} />
                        ) : null}
                      </button>
                      <div className="min-w-0 flex-1">
                        <p
                          className={cn(
                            "text-[14px] leading-tight font-bold",
                            isDone && "text-muted-foreground line-through decoration-2",
                          )}
                        >
                          {t.title}
                        </p>
                        <p className="mt-0.5 truncate text-[12px] text-muted-foreground">{t.sub}</p>
                        <div className="mt-2.5 flex items-center gap-2">
                          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/80 dark:bg-white/10">
                            <span
                              className={cn(
                                "terrarium-fill block h-full rounded-full",
                                isDone ? "bg-[#3E9F64]" : "bg-primary",
                              )}
                              style={{ width: `${pct}%` }}
                            />
                          </span>
                          <span className="w-8 font-mono text-[11px] text-muted-foreground tabular-nums">
                            {pct}%
                          </span>
                        </div>
                      </div>
                      <Tool kind={t.kind} />
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          {/* ------------------------------------------------ garden */}
          <section aria-label="My garden" className={cn(screen, "bg-card")} style={at(1)}>
            <div className={cn("relative px-5 pt-5", wash)}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[13px] font-semibold text-muted-foreground">
                    It&rsquo;s sunny out
                  </p>
                  <p className="font-heading text-[52px] leading-none font-bold tracking-[-0.02em] @xl:text-[56px]">
                    20<span className="align-top text-[22px] font-semibold">°C</span>
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                    ↑ 24° · ↓ 16° · humidity 48%
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => notify("Add a plant: scan it or search by name")}
                  className="drape-press inline-flex h-9 items-center gap-1 rounded-full bg-[#2F8A55] px-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#287A4B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F8A55]"
                >
                  <Plus className="size-3.5" strokeWidth={3} />
                  Add
                </button>
              </div>
              <svg
                viewBox="0 0 300 70"
                preserveAspectRatio="none"
                className="mt-1 h-14 w-full"
                aria-hidden
              >
                <g className="terrarium-sun">
                  <circle cx="250" cy="22" r="11" fill="#F6D46B" />
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                    <rect
                      key={a}
                      x="249"
                      y="4"
                      width="2"
                      height="5"
                      rx="1"
                      fill="#F6D46B"
                      transform={`rotate(${a} 250 22)`}
                    />
                  ))}
                </g>
                <path d="M0 50 Q 60 26 120 44 T 230 40 T 300 46 V70 H0 Z" fill="#A9DDB5" />
                <path d="M0 60 Q 80 42 160 56 T 300 54 V70 H0 Z" fill="#7CC48A" />
              </svg>
              <FlowerStrip className="-mt-6" />
            </div>

            <div className="flex min-h-0 flex-1 flex-col px-5 pt-3 pb-5">
              <div
                className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1"
                style={{ scrollbarWidth: "none" }}
              >
                {(
                  [
                    ["all", "My garden", 8],
                    ["indoor", "Indoor", 5],
                    ["outdoor", "Outdoor", 3],
                  ] as const
                ).map(([k, label, n]) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={where === k}
                    onClick={() => setWhere(k)}
                    className={cn(
                      "drape-press flex h-[38px] shrink-0 items-center gap-2 rounded-full pr-3.5 pl-1.5 text-left text-[12px] leading-none font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                      where === k
                        ? "bg-primary text-primary-foreground"
                        : "border bg-background hover:bg-muted",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-[26px] place-items-center rounded-full",
                        where === k ? "bg-white/35" : "bg-muted",
                      )}
                    >
                      {k === "outdoor" ? (
                        <Sun className="size-3.5" />
                      ) : (
                        <Sprout className="size-3.5" />
                      )}
                    </span>
                    <span>
                      {label}
                      <span className="block pt-0.5 text-[10.5px] font-medium opacity-80">
                        {n} plants
                      </span>
                    </span>
                  </button>
                ))}
              </div>
              <ul
                key={where}
                aria-label="Plants"
                className="mt-3 grid grid-cols-2 gap-2.5 @4xl:min-h-0 @4xl:overflow-y-auto @4xl:pb-1"
                style={{ scrollbarWidth: "thin" }}
              >
                {plants.map((p, i) => {
                  const on = scan.plant === p.i;
                  return (
                    <li key={p.name} className="terrarium-rise" style={at(i)}>
                      <button
                        type="button"
                        aria-pressed={on}
                        aria-label={`${p.name}, ${p.latin}. Check in scanner`}
                        onClick={() => startScan(p.i)}
                        className={cn(
                          "terrarium-tile w-full rounded-[16px] p-2.5 pb-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary",
                          TINTS[(i + (i >> 1)) % 2],
                          on && "shadow-[0_0_0_2px_var(--primary)]",
                        )}
                      >
                        <span className="block h-[72px]">
                          <Plant kind={p.kind} tint={p.tint} />
                        </span>
                        <span className="mt-1.5 block truncate text-[13px] leading-tight font-bold">
                          {p.name}
                        </span>
                        <span className="block truncate text-[11px] text-muted-foreground italic">
                          {p.latin}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          {/* ------------------------------------------------ scanner */}
          <section
            aria-label="Plant scanner"
            className={cn(screen, "bg-[#D3F1E9] dark:bg-[#15302C]")}
            style={at(2)}
          >
            <div className="flex items-center justify-between px-5 pt-5">
              <p className="font-heading text-[17px] font-bold">Identify</p>
              <span className="font-mono text-[11px] text-muted-foreground">
                {scan.phase === "scan" ? "scanning…" : "match 96%"}
              </span>
            </div>
            <div className="relative mx-5 mt-4 flex min-h-[240px] flex-1 items-center justify-center">
              <div
                className={cn(
                  "relative h-[210px] w-[190px]",
                  scan.phase === "scan" && "terrarium-scanning",
                )}
              >
                {(
                  [
                    ["left-0 top-0 border-t-[3px] border-l-[3px] rounded-tl-[14px]", "8px", "8px"],
                    [
                      "right-0 top-0 border-t-[3px] border-r-[3px] rounded-tr-[14px]",
                      "-8px",
                      "8px",
                    ],
                    [
                      "left-0 bottom-0 border-b-[3px] border-l-[3px] rounded-bl-[14px]",
                      "8px",
                      "-8px",
                    ],
                    [
                      "right-0 bottom-0 border-b-[3px] border-r-[3px] rounded-br-[14px]",
                      "-8px",
                      "-8px",
                    ],
                  ] as const
                ).map(([c, x, y]) => (
                  <span
                    key={c}
                    aria-hidden
                    className={cn(
                      "terrarium-corner absolute size-9 border-[#22313A] dark:border-[#E5F2EE]",
                      c,
                    )}
                    style={{ "--tr-x": x, "--tr-y": y } as CSSProperties}
                  />
                ))}
                <div
                  key={scan.plant}
                  className="terrarium-plantswap absolute inset-3 [--tr-bg:#D3F1E9] dark:[--tr-bg:#15302C]"
                >
                  <Plant kind={subject.kind} tint={subject.tint} />
                </div>
                {scan.phase === "scan" ? (
                  <span
                    aria-hidden
                    className="terrarium-sweep absolute inset-x-2 h-[3px] rounded-full bg-primary"
                  />
                ) : null}
              </div>
            </div>
            <div className="px-4 pt-2 pb-4" aria-live="polite">
              {scan.phase === "done" ? (
                <div
                  key={scan.plant}
                  className="terrarium-card flex items-center gap-3 rounded-[16px] bg-card p-2.5 pr-3"
                >
                  <span className={cn("size-12 shrink-0 rounded-[12px] p-0.5", TINTS[0])}>
                    <Plant kind={subject.kind} tint={subject.tint} />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] leading-tight font-bold">
                      {subject.name}
                    </span>
                    <span className="block truncate text-[11px] text-muted-foreground italic">
                      {subject.latin}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] font-semibold text-[#2F8A55] dark:text-[#7FD3A0]">
                      {subject.care}
                    </span>
                  </span>
                </div>
              ) : (
                <div className="flex h-[68px] items-center justify-center rounded-[16px] border border-dashed border-[#22313A]/25 text-[12px] text-muted-foreground dark:border-white/20">
                  Hold still, reading the leaves…
                </div>
              )}
              <button
                type="button"
                onClick={() => startScan((scan.plant + 1) % PLANTS.length)}
                disabled={scan.phase === "scan"}
                className="drape-press mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-primary text-[13px] font-semibold text-primary-foreground transition-opacity disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                <ScanLine className="size-4" />
                {scan.phase === "scan" ? "Scanning" : "Scan another plant"}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
