"use client";

import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  ChefHat,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  X,
} from "lucide-react";
import { type CSSProperties, useContext, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Larder: a recipe page in the retro-bold cookbook look. Rounded panels on a dark brown frame:
 * a bottle-green title panel with a drifting doodle pattern and a steaming flatbread, yellow
 * ingredients that rescale with servings, and a cream method with a step-by-step cook mode.
 */

const DOODLE = encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140' fill='none' stroke='#ffffff' stroke-opacity='0.09' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><path d='M8 22c8-10 16 10 24 0s16 10 24 0'/><path d='M86 14c10 0 10 14 0 14s-10 14 0 14 10 14 0 14'/><path d='M20 70c0-9 13-9 13 0s-13 9-13 0z'/><path d='M60 66c6 10 18 10 24 0 6 10 18 10 24 0'/><path d='M120 96c-10-6-10-18 0-20s12 12 0 20z'/><path d='M14 112c10-14 22 6 30-6'/><path d='M66 104l8 14 8-14 8 14'/><path d='M104 40l8-6 4 10 8-4'/></svg>",
);

const CSS = `
.larder-doodle {
  background-image: url("data:image/svg+xml,${DOODLE}");
  background-size: 140px 140px;
  animation: larder-drift 90s linear infinite;
}
@keyframes larder-drift {
  to { background-position: 140px 140px; }
}
.larder-steam {
  animation: larder-steam 2800ms cubic-bezier(0.3, 0.7, 0.4, 1) infinite;
  transform-box: fill-box;
  transform-origin: bottom center;
}
@keyframes larder-steam {
  0% { transform: translateY(6px) scaleY(0.8); opacity: 0; }
  35% { opacity: 0.85; }
  100% { transform: translateY(-18px) scaleY(1.1); opacity: 0; }
}
.larder-bob { animation: larder-bob 5s ease-in-out infinite; }
@keyframes larder-bob {
  50% { transform: translateY(-4px) rotate(-1.5deg); }
}
.larder-roll { display: inline-block; animation: larder-roll 320ms cubic-bezier(0.34, 1.3, 0.64, 1) both; }
@keyframes larder-roll {
  from { transform: translateY(60%); opacity: 0; }
}
.larder-tick { transition: background-color 160ms ease, border-color 160ms ease, transform 320ms cubic-bezier(0.34, 1.3, 0.64, 1); }
.larder-tick[data-on] { transform: scale(1.08); }
.larder-tick svg { transition: stroke-dashoffset 320ms cubic-bezier(0.22, 1, 0.36, 1); stroke-dasharray: 24; stroke-dashoffset: 24; }
.larder-tick[data-on] svg { stroke-dashoffset: 0; }
.larder-strike {
  background-image: linear-gradient(currentColor, currentColor);
  background-repeat: no-repeat;
  background-position: 0 55%;
  background-size: 0% 1.5px;
  transition: background-size 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease;
}
.larder-strike[data-on] { background-size: 100% 1.5px; opacity: 0.55; }
.larder-step-next { animation: larder-step-next 620ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.larder-step-prev { animation: larder-step-prev 620ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes larder-step-next { from { transform: translateX(36px); opacity: 0; } }
@keyframes larder-step-prev { from { transform: translateX(-36px); opacity: 0; } }
.larder-seg { transition: background-color 320ms ease, transform 320ms cubic-bezier(0.34, 1.3, 0.64, 1); }
.larder-ring { transition: stroke-dashoffset 1000ms linear; }
.larder-swap { animation: larder-swap 320ms cubic-bezier(0.34, 1.3, 0.64, 1) both; }
@keyframes larder-swap { from { transform: scale(0.94); opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .larder-doodle, .larder-steam, .larder-bob, .larder-roll, .larder-step-next, .larder-step-prev, .larder-swap { animation: none; }
  .larder-steam { opacity: 0.6; }
  .larder-tick, .larder-tick svg, .larder-strike, .larder-seg, .larder-ring { transition: none; }
}
`;

/* -------------------------------------------------------------------- data */

type Unit = "g" | "ml" | "tsp" | "tbsp" | "" | "handful";

const INGREDIENTS: Array<{ name: string; qty: number; unit: Unit; note?: string }> = [
  { name: "Strong white flour", qty: 300, unit: "g" },
  { name: "Warm water", qty: 190, unit: "ml" },
  { name: "Fine sea salt", qty: 1, unit: "tsp" },
  { name: "Cherry tomatoes", qty: 400, unit: "g", note: "on the vine" },
  { name: "Garlic cloves", qty: 3, unit: "", note: "thinly sliced" },
  { name: "Olive oil", qty: 3, unit: "tbsp" },
  { name: "Chilli flakes", qty: 0.5, unit: "tsp" },
  { name: "Soft goat's cheese", qty: 125, unit: "g" },
  { name: "Basil", qty: 1, unit: "handful" },
];

const STEPS: Array<{ text: string; time?: number; label?: string }> = [
  {
    text: "Stir the flour, salt and warm water into a shaggy dough. Knead for five minutes until smooth, then cover and let it rest.",
    time: 600,
    label: "Rest",
  },
  {
    text: "Heat the oven to 250°C with a tray inside. Toss the tomatoes with half the oil, the garlic and the chilli.",
  },
  {
    text: "Halve the dough and stretch each piece into a long oval on floured paper, thin in the middle and puffy at the edge.",
  },
  {
    text: "Pile on the tomatoes, slide the paper onto the hot tray and bake until the crust is blistered and the tomatoes burst.",
    time: 720,
    label: "Bake",
  },
  {
    text: "Tear over the cheese and basil, finish with the last of the oil, cut into strips and eat straight away.",
  },
];

const BASE = 4;
const FRAC: Record<number, string> = { 0.25: "¼", 0.5: "½", 0.75: "¾" };

function amount(qty: number, unit: Unit, serves: number) {
  const q = (qty * serves) / BASE;
  if (unit === "g" || unit === "ml") {
    const n = q >= 50 ? Math.round(q / 5) * 5 : Math.round(q);
    return `${n} ${unit}`;
  }
  const r = Math.max(0.25, Math.round(q * 4) / 4);
  const whole = Math.floor(r);
  const frac = FRAC[r - whole] ?? "";
  const num = `${whole || ""}${frac}` || "0";
  if (unit === "") return num;
  if (unit === "handful") return `${num} ${r > 1 ? "handfuls" : "handful"}`;
  return `${num} ${unit}`;
}

const clock = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/* --------------------------------------------------------------------- art */

function Flatbread({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 220" className={className} aria-hidden>
      {/* steam */}
      <g fill="none" stroke="#FBF6EA" strokeWidth="4" strokeLinecap="round">
        <path className="larder-steam" d="M96 58 c-10 -10 10 -18 0 -30 c-8 -10 6 -16 2 -24" />
        <path
          className="larder-steam"
          style={{ animationDelay: "900ms" }}
          d="M132 50 c-10 -10 10 -18 0 -30 c-8 -10 6 -16 2 -24"
        />
        <path
          className="larder-steam"
          style={{ animationDelay: "1800ms" }}
          d="M166 60 c-10 -10 10 -18 0 -30 c-8 -10 6 -16 2 -24"
        />
      </g>
      <g className="larder-bob" style={{ transformOrigin: "130px 150px" }}>
        <ellipse cx="134" cy="196" rx="108" ry="14" fill="#2A1E17" opacity="0.35" />
        {/* board */}
        <rect x="214" y="130" width="44" height="22" rx="11" fill="#9A5E2C" />
        <ellipse cx="128" cy="142" rx="112" ry="52" fill="#B9773E" />
        <ellipse cx="128" cy="138" rx="112" ry="52" fill="#CF8F51" />
        <path
          d="M40 126 C 80 118 170 116 214 128 M 34 146 C 90 138 180 140 220 150"
          stroke="#B9773E"
          strokeWidth="2.5"
          fill="none"
          opacity="0.7"
        />
        {/* bread */}
        <path
          d="M44 136 C 40 104 96 88 132 90 C 176 92 220 106 214 136 C 210 162 160 172 124 170 C 82 168 48 160 44 136 Z"
          fill="#E2A75C"
        />
        <path
          d="M58 134 C 56 112 100 100 132 102 C 170 104 202 114 200 136 C 198 154 158 160 126 158 C 90 156 60 152 58 134 Z"
          fill="#F3D49B"
        />
        <path
          d="M70 118 c4 -3 9 -3 12 0 M 176 116 c3 -2 8 -2 10 1 M 186 150 c3 2 8 2 10 -1"
          stroke="#B97A35"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        {/* tomatoes */}
        {[
          [84, 126],
          [112, 116],
          [146, 120],
          [176, 130],
          [98, 146],
          [132, 140],
          [162, 148],
          [120, 158],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="11" fill="#D93A22" />
            <circle cx={x} cy={y} r="6" fill="#F06A45" />
            <circle cx={x - 4} cy={y - 4} r="2.5" fill="#FFB49A" />
          </g>
        ))}
        {/* cheese */}
        {[
          [100, 130],
          [140, 130],
          [160, 116],
          [116, 150],
          [80, 140],
        ].map(([x, y]) => (
          <path
            key={`c${x}-${y}`}
            d={`M${x} ${y} c4 -6 12 -4 12 2 c2 6 -8 9 -12 5 c-4 2 -6 -4 0 -7 z`}
            fill="#FFF8E8"
          />
        ))}
        {/* basil */}
        {[
          [126, 124, -30],
          [92, 112, 20],
          [176, 144, -60],
          [146, 156, 40],
        ].map(([x, y, r]) => (
          <path
            key={`b${x}-${y}`}
            d="M0 0 C 6 -9 18 -9 22 0 C 18 7 6 7 0 0 Z"
            fill="#3E8B3A"
            transform={`translate(${x} ${y}) rotate(${r})`}
          />
        ))}
        {[
          [106, 122],
          [152, 136],
          [90, 154],
          [170, 122],
          [136, 112],
        ].map(([x, y]) => (
          <circle key={`f${x}-${y}`} cx={x} cy={y} r="1.8" fill="#9B1F10" />
        ))}
      </g>
    </svg>
  );
}

function Chilli({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 40" className={className} aria-hidden>
      <path d="M8 30 C 20 34 40 30 50 14 C 44 20 26 24 10 22 Z" fill="#E5502A" />
      <path d="M48 16 C 50 10 54 8 56 8" stroke="#3E8B3A" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------- parts */

function Roll({ value }: { value: string }) {
  return (
    <span className="inline-flex overflow-hidden align-bottom">
      <span key={value} className="larder-roll">
        {value}
      </span>
    </span>
  );
}

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5502A]";

/* ------------------------------------------------------------------- shell */

export function LarderShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const [serves, setServes] = useState(BASE);
  const [got, setGot] = useState<Set<number>>(() => new Set([0, 2]));
  const [saved, setSaved] = useState(false);
  const [cook, setCook] = useState(false);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<"next" | "prev">("next");
  const [left, setLeft] = useState<Record<number, number>>({});
  const [running, setRunning] = useState<number | null>(null);

  // one kitchen timer at a time
  useEffect(() => {
    if (running === null) return;
    const t = setInterval(() => {
      setLeft((m) => ({
        ...m,
        [running]: Math.max(0, (m[running] ?? STEPS[running].time ?? 0) - 1),
      }));
    }, 1000);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => {
    if (running !== null && left[running] === 0) {
      setRunning(null);
      notify(`${STEPS[running].label} timer is done`);
    }
  }, [left, running, notify]);

  const go = (to: number) => {
    if (to < 0 || to >= STEPS.length) return;
    setDir(to > step ? "next" : "prev");
    setStep(to);
  };

  // arrows step through cook mode, Escape leaves it
  const goRef = useRef(go);
  goRef.current = go;
  useEffect(() => {
    if (!cook) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea")) return;
      if (e.key === "ArrowRight") goRef.current(step + 1);
      else if (e.key === "ArrowLeft") goRef.current(step - 1);
      else if (e.key === "Escape") setCook(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cook, step]);

  const toggle = (i: number) =>
    setGot((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });

  const cur = STEPS[step];
  const curLeft = cur.time ? (left[step] ?? cur.time) : 0;
  const last = step === STEPS.length - 1;

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="larder-css" precedence="medium">
        {CSS}
      </style>
      <div
        className="h-full overflow-y-auto bg-[#3A2A22] p-2 dark:bg-[#0F0B09] @3xl:overflow-hidden"
        style={{ scrollbarWidth: "thin" }}
      >
        <div className="grid grid-cols-1 gap-2 @3xl:h-full @3xl:grid-cols-[1fr_1.2fr] @3xl:grid-rows-[15rem_minmax(0,1fr)]">
          {/* title panel */}
          <section className="drape-enter relative isolate z-10 rounded-[18px] bg-[#1F5A45] text-[#FBF6EA] dark:bg-[#184A39] @3xl:col-span-2">
            <div
              aria-hidden
              className="larder-doodle absolute inset-0 -z-10 overflow-hidden rounded-[18px]"
            />
            <div className="flex h-full flex-col p-5 @3xl:px-7 @3xl:py-5">
              <div className="flex items-center gap-5 text-[12px]">
                <span className="font-heading text-[19px] font-bold tracking-[-0.01em]">
                  Larder<span className="text-[#F6D23C]">.</span>
                </span>
                <nav aria-label="Site" className="hidden gap-4 text-[#FBF6EA]/80 @xl:flex">
                  <span>Recipes</span>
                  <span>Pantry</span>
                  <span>Journal</span>
                </nav>
                <span className="ml-auto rounded-full bg-[#F6D23C] px-2.5 py-1 text-[11px] font-semibold text-[#3A2A22]">
                  Weeknight
                </span>
              </div>

              <h2 className="mt-4 max-w-[17ch] font-heading text-[30px] leading-[1.02] font-bold tracking-[-0.02em] @xl:text-[36px] @3xl:mt-3 @3xl:max-w-[20ch] @3xl:text-[42px]">
                Tomato flatbread worth{" "}
                <em className="font-heading font-semibold text-[#F6D23C]">staying in</em> for
              </h2>

              <div className="mt-auto flex flex-wrap items-end gap-x-8 gap-y-4 pt-5">
                <dl className="grid grid-cols-3 gap-x-6 text-[12px]">
                  {[
                    ["Prep", "15 min"],
                    ["Bake", "12 min"],
                    ["Serves", `${serves}`],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-[10px] font-semibold tracking-[0.08em] text-[#FBF6EA]/70 uppercase">
                        {k}
                      </dt>
                      <dd className="mt-0.5 font-semibold">
                        {k === "Serves" ? <Roll value={v} /> : v}
                      </dd>
                    </div>
                  ))}
                </dl>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCook(true);
                      setDir("next");
                    }}
                    className={cn(
                      "drape-press inline-flex h-10 items-center gap-2 rounded-full bg-[#FBF6EA] pr-4 pl-3.5 text-[13px] font-semibold text-[#1F5A45] transition-colors hover:bg-white",
                      focus,
                    )}
                  >
                    <ChefHat className="size-4" /> Start cooking
                  </button>
                  <button
                    type="button"
                    aria-pressed={saved}
                    aria-label={saved ? "Remove from saved" : "Save recipe"}
                    onClick={() => {
                      setSaved((s) => !s);
                      notify(saved ? "Removed from your cookbook" : "Saved to your cookbook");
                    }}
                    className={cn(
                      "drape-press grid size-10 place-items-center rounded-full bg-[#E5502A] text-white transition-transform hover:scale-105",
                      focus,
                    )}
                  >
                    <Bookmark
                      key={String(saved)}
                      className={cn("larder-swap size-4", saved && "fill-current")}
                    />
                  </button>
                </div>
              </div>
            </div>
            <div className="pointer-events-none -mt-2 -mb-3 flex justify-center @3xl:hidden">
              <Flatbread className="w-[230px]" />
            </div>
            <div className="pointer-events-none absolute right-6 -bottom-5 hidden w-[290px] @3xl:block">
              <Flatbread className="w-full" />
            </div>
            <Chilli className="pointer-events-none absolute top-14 right-[38%] hidden w-10 rotate-12 @3xl:block" />
          </section>

          {/* ingredients */}
          <section
            aria-label="Ingredients"
            className="drape-enter flex min-h-0 flex-col rounded-[18px] bg-[#F6D23C] text-[#3A2A22] dark:bg-[#D9B52C]"
            style={at(1)}
          >
            <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3">
              <h3 className="font-heading text-[22px] leading-none font-bold">Ingredients</h3>
              <div className="flex h-9 items-center rounded-full border-2 border-[#3A2A22]">
                <button
                  type="button"
                  aria-label="Fewer servings"
                  disabled={serves <= 1}
                  onClick={() => setServes((s) => Math.max(1, s - 1))}
                  className={cn(
                    "drape-press grid size-8 place-items-center rounded-full transition-colors hover:bg-[#3A2A22]/10 disabled:opacity-40",
                    focus,
                  )}
                >
                  <Minus className="size-3.5" strokeWidth={2.5} />
                </button>
                <span
                  className="min-w-[4.5rem] text-center text-[12px] font-semibold"
                  aria-live="polite"
                >
                  <Roll value={String(serves)} /> {serves === 1 ? "serving" : "servings"}
                </span>
                <button
                  type="button"
                  aria-label="More servings"
                  disabled={serves >= 12}
                  onClick={() => setServes((s) => Math.min(12, s + 1))}
                  className={cn(
                    "drape-press grid size-8 place-items-center rounded-full transition-colors hover:bg-[#3A2A22]/10 disabled:opacity-40",
                    focus,
                  )}
                >
                  <Plus className="size-3.5" strokeWidth={2.5} />
                </button>
              </div>
            </div>
            <ul
              className="min-h-0 flex-1 overflow-y-auto px-3 pb-3"
              style={{ scrollbarWidth: "thin" }}
            >
              {INGREDIENTS.map((g, i) => {
                const on = got.has(i);
                return (
                  <li
                    key={g.name}
                    className="drape-enter border-b border-[#3A2A22]/15 last:border-0"
                    style={at(2 + i) as CSSProperties}
                  >
                    <label className="flex cursor-pointer items-center gap-3 rounded-[10px] px-2 py-2 transition-colors hover:bg-[#3A2A22]/[0.06]">
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => toggle(i)}
                        className="peer sr-only"
                      />
                      <span
                        data-on={on || undefined}
                        className="larder-tick grid size-5 shrink-0 place-items-center rounded-full border-2 border-[#3A2A22] text-[#F6D23C] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#1F5A45] data-on:border-[#1F5A45] data-on:bg-[#1F5A45]"
                      >
                        <svg viewBox="0 0 16 16" className="size-3" aria-hidden>
                          <path
                            d="M3.5 8.5 L6.5 11.5 L12.5 4.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                      <span
                        data-on={on || undefined}
                        className="larder-strike min-w-0 flex-1 text-[14px]"
                      >
                        {g.name}
                        {g.note ? (
                          <span className="text-[12px] text-[#3A2A22]/70">, {g.note}</span>
                        ) : null}
                      </span>
                      <span className="shrink-0 text-right text-[14px] font-bold tabular-nums">
                        <Roll value={amount(g.qty, g.unit, serves)} />
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
            <p className="border-t border-[#3A2A22]/15 px-5 py-2.5 text-[12px] font-semibold">
              {got.size} of {INGREDIENTS.length} on the counter
            </p>
          </section>

          {/* method */}
          <section
            aria-label="Method"
            className="drape-enter flex min-h-[22rem] flex-col rounded-[18px] bg-[#FBF6EA] text-[#3A2A22] dark:bg-[#221A15] dark:text-[#F3EADA] @3xl:min-h-0"
            style={at(2)}
          >
            <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3">
              <h3 className="font-heading text-[22px] leading-none font-bold">
                {cook ? (
                  <>
                    Cook <em className="text-[#E5502A] dark:text-[#FF8B6B]">mode</em>
                  </>
                ) : (
                  "Method"
                )}
              </h3>
              <button
                type="button"
                aria-pressed={cook}
                onClick={() => {
                  setCook((c) => !c);
                  setDir("next");
                }}
                className={cn(
                  "drape-press inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-semibold transition-colors",
                  cook
                    ? "border-2 border-[#3A2A22]/25 hover:bg-[#3A2A22]/5 dark:border-[#F3EADA]/25 dark:hover:bg-white/5"
                    : "bg-[#1F5A45] text-[#FBF6EA] hover:bg-[#184A39] dark:bg-[#F6D23C] dark:text-[#2A1E17]",
                  focus,
                )}
              >
                {cook ? <X className="size-3.5" /> : <ChefHat className="size-3.5" />}
                {cook ? "Exit" : "Cook mode"}
              </button>
            </div>

            {!cook ? (
              <ol
                key="list"
                className="larder-swap min-h-0 flex-1 overflow-y-auto px-5 pb-4"
                style={{ scrollbarWidth: "thin" }}
              >
                {STEPS.map((s, i) => (
                  <li
                    key={s.text}
                    className="flex gap-4 border-b border-[#3A2A22]/12 py-3 last:border-0 dark:border-white/10"
                  >
                    <span className="w-6 shrink-0 font-heading text-[22px] leading-none font-bold text-[#E5502A] italic dark:text-[#FF8B6B]">
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[14px] leading-[1.5]">{s.text}</p>
                      {s.time ? (
                        <button
                          type="button"
                          onClick={() => {
                            setCook(true);
                            setDir("next");
                            setStep(i);
                          }}
                          className={cn(
                            "drape-press mt-2 inline-flex h-6 items-center gap-1 rounded-full bg-[#F6D23C] px-2.5 text-[11px] font-semibold text-[#3A2A22] transition-transform hover:-translate-y-px",
                            focus,
                          )}
                        >
                          <Timer className="size-3" /> {s.label} {s.time / 60} min
                        </button>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <div key="cook" className="larder-swap flex min-h-0 flex-1 flex-col px-5 pb-5">
                <div className="flex gap-1.5" aria-hidden>
                  {STEPS.map((s, i) => (
                    <span
                      key={s.text}
                      className={cn(
                        "larder-seg h-1.5 flex-1 rounded-full",
                        i <= step ? "bg-[#E5502A]" : "bg-[#3A2A22]/12 dark:bg-white/12",
                      )}
                    />
                  ))}
                </div>
                <div
                  key={step}
                  className={cn(
                    "mt-4 flex min-h-0 flex-1 flex-col",
                    dir === "next" ? "larder-step-next" : "larder-step-prev",
                  )}
                  aria-live="polite"
                >
                  <p className="text-[11px] font-semibold tracking-[0.08em] uppercase opacity-70">
                    Step {step + 1} of {STEPS.length}
                  </p>
                  <p className="mt-2 font-heading text-[19px] leading-[1.3] font-semibold @xl:text-[21px]">
                    {cur.text}
                  </p>
                  {cur.time ? (
                    <div className="mt-auto flex items-center gap-4 pt-4">
                      <span className="relative grid size-16 shrink-0 place-items-center">
                        <svg
                          viewBox="0 0 40 40"
                          className="absolute inset-0 -rotate-90"
                          aria-hidden
                        >
                          <circle
                            cx="20"
                            cy="20"
                            r="17"
                            fill="none"
                            strokeWidth="3.5"
                            className="stroke-[#3A2A22]/12 dark:stroke-white/12"
                          />
                          <circle
                            cx="20"
                            cy="20"
                            r="17"
                            fill="none"
                            stroke="#E5502A"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            pathLength={100}
                            strokeDasharray="100"
                            strokeDashoffset={100 - (curLeft / cur.time) * 100}
                            className="larder-ring"
                          />
                        </svg>
                        <Timer className="size-5 text-[#E5502A] dark:text-[#FF8B6B]" />
                      </span>
                      <div className="min-w-0">
                        <p
                          role="timer"
                          className="font-heading text-[28px] leading-none font-bold tabular-nums"
                        >
                          {clock(curLeft)}
                        </p>
                        <p className="mt-1 font-mono text-[11px] opacity-70">{cur.label} timer</p>
                      </div>
                      <div className="ml-auto flex gap-1.5">
                        <button
                          type="button"
                          aria-label={running === step ? "Pause timer" : "Start timer"}
                          onClick={() => setRunning((r) => (r === step ? null : step))}
                          className={cn(
                            "drape-press grid size-10 place-items-center rounded-full bg-[#E5502A] text-white transition-transform hover:scale-105",
                            focus,
                          )}
                        >
                          {running === step ? (
                            <Pause className="size-4 fill-current" />
                          ) : (
                            <Play className="size-4 fill-current" />
                          )}
                        </button>
                        <button
                          type="button"
                          aria-label="Reset timer"
                          onClick={() => {
                            if (running === step) setRunning(null);
                            setLeft((m) => ({ ...m, [step]: cur.time ?? 0 }));
                          }}
                          className={cn(
                            "drape-press grid size-10 place-items-center rounded-full border-2 border-[#3A2A22]/25 transition-colors hover:bg-[#3A2A22]/5 dark:border-white/25",
                            focus,
                          )}
                        >
                          <RotateCcw className="size-4" />
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={step === 0}
                    onClick={() => go(step - 1)}
                    className={cn(
                      "drape-press inline-flex h-10 items-center gap-1.5 rounded-full border-2 border-[#3A2A22]/25 px-4 text-[13px] font-semibold transition-colors hover:bg-[#3A2A22]/5 disabled:opacity-40 dark:border-white/25",
                      focus,
                    )}
                  >
                    <ArrowLeft className="size-4" /> Back
                  </button>
                  <span className="hidden text-[11px] opacity-60 @xl:inline">← → to step</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (last) {
                        setCook(false);
                        setStep(0);
                        setRunning(null);
                        notify("Dinner's ready. Enjoy it hot.");
                      } else go(step + 1);
                    }}
                    className={cn(
                      "drape-press ml-auto inline-flex h-10 items-center gap-1.5 rounded-full bg-[#1F5A45] px-4 text-[13px] font-semibold text-[#FBF6EA] transition-colors hover:bg-[#184A39] dark:bg-[#F6D23C] dark:text-[#2A1E17]",
                      focus,
                    )}
                  >
                    {last ? (
                      <>
                        <Check className="size-4" /> Done
                      </>
                    ) : (
                      <>
                        Next step <ArrowRight className="size-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
