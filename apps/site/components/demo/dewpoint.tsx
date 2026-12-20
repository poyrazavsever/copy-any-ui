"use client";

import { ArrowRight, BadgeCheck, Check, Droplet } from "lucide-react";
import { type CSSProperties, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, type Page } from "./parts";

/*
 * Dewpoint: a habit and nutrition coaching hero. Oat paper, chocolate type, a product card
 * framed in sliding lilac stripes, then a strip of colour-blocked stat tiles.
 */

const CSS = `
.dewpoint-stripes {
  background-image: repeating-linear-gradient(135deg, #D9A8F0 0 18px, #3A2118 18px 36px);
  animation: dewpoint-slide 5s linear infinite;
}
@keyframes dewpoint-slide {
  from { background-position: 0 0; }
  to { background-position: 50.91px 0; }
}
.dewpoint-cell {
  animation: dewpoint-fill 420ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
  animation-delay: calc(300ms + var(--dewpoint-i, 0) * 45ms);
}
@keyframes dewpoint-fill {
  from { transform: scaleX(0); opacity: 0; }
}
.dewpoint-pop {
  animation: dewpoint-pop 360ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
@keyframes dewpoint-pop {
  from { transform: scale(0.6); opacity: 0.2; }
}
.dewpoint-rise {
  animation: dewpoint-rise 620ms cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: calc(var(--drape-index, 0) * 80ms);
}
@keyframes dewpoint-rise {
  from { transform: translateY(14px); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .dewpoint-stripes, .dewpoint-cell, .dewpoint-pop, .dewpoint-rise { animation: none; }
}
`;

const HABITS = [
  { key: "water", label: "Water", color: "#BFCDE0" },
  { key: "protein", label: "Protein", color: "#E8893A" },
  { key: "steps", label: "Steps", color: "#D9A8F0" },
  { key: "sleep", label: "Sleep", color: "#F2D77A" },
] as const;

type HabitKey = (typeof HABITS)[number]["key"];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

/* Mon to Thu, one row per habit. Friday is today and comes from the chips. */
const WEEK: Record<HabitKey, boolean[]> = {
  water: [true, true, false, true],
  protein: [true, false, true, true],
  steps: [false, true, true, true],
  sleep: [true, true, true, false],
};

function useCountUp(target: number, duration = 1400) {
  const [value, setValue] = useState(target);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setValue(target * (1 - (1 - t) ** 3));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

function AppCard() {
  const [today, setToday] = useState<Record<HabitKey, boolean>>({
    water: true,
    protein: true,
    steps: false,
    sleep: false,
  });
  const done = HABITS.filter((h) => today[h.key]).length;
  let i = 0;

  return (
    <div className="w-full rounded-[12px] bg-[#FFFDF9] p-4 text-[#24160F] shadow-[0_2px_0_rgba(36,22,15,0.25)] dark:bg-[#221812] dark:text-[#F3E9DF]">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[13px] font-semibold">
          <Droplet className="size-3.5 fill-current" />
          Dewpoint
        </span>
        <span className="rounded-full bg-[#F2D77A] px-2 py-0.5 text-[11px] font-semibold text-[#24160F]">
          Day 18
        </span>
      </div>
      <p className="mt-3 w-fit max-w-full rounded-[14px] bg-[#2B1A13] px-3 py-1.5 text-[12px] leading-snug text-[#FBF5EE] dark:bg-[#F3E9DF] dark:text-[#24160F]">
        Swap lunch for the lentil bowl: +14 g protein
      </p>
      <div className="mt-4 flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-semibold">Your week</span>
        <span className="font-mono text-[11px] text-[#6B5A4E] dark:text-[#C9B8A9]">
          streak · 5 days
        </span>
      </div>
      <div className="mt-2 grid grid-cols-5 gap-x-2 gap-y-1.5">
        {DAYS.map((d) => (
          <span
            key={d}
            className={cn(
              "text-center text-[11px]",
              d === "Fri" ? "font-semibold" : "text-[#6B5A4E] dark:text-[#C9B8A9]",
            )}
          >
            {d}
          </span>
        ))}
        {HABITS.map((h) =>
          [...WEEK[h.key], today[h.key]].map((on, d) => {
            const isToday = d === 4;
            const idx = i++;
            return (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed grid
                key={`${h.key}-${d}-${isToday ? String(on) : ""}`}
                className={cn(
                  "h-3 origin-left rounded-[3px]",
                  on ? (isToday ? "dewpoint-pop" : "dewpoint-cell") : "",
                  !on && "bg-[#24160F]/[0.07] dark:bg-white/[0.09]",
                  isToday &&
                    !on &&
                    "outline outline-1 outline-dashed outline-[#24160F]/25 dark:outline-white/25",
                )}
                style={
                  on ? ({ background: h.color, "--dewpoint-i": idx } as CSSProperties) : undefined
                }
              />
            );
          }),
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {HABITS.map((h) => (
          <button
            key={h.key}
            type="button"
            aria-pressed={today[h.key]}
            onClick={() => setToday((t) => ({ ...t, [h.key]: !t[h.key] }))}
            className={cn(
              "drape-press flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors",
              today[h.key]
                ? "border-[#24160F] bg-[#24160F] text-[#FBF5EE] dark:border-[#F3E9DF] dark:bg-[#F3E9DF] dark:text-[#24160F]"
                : "border-[#24160F]/25 text-[#24160F] hover:border-[#24160F]/60 dark:border-white/25 dark:text-[#F3E9DF]",
            )}
          >
            {today[h.key] ? (
              <Check key="c" className="dewpoint-pop size-3" />
            ) : (
              <span className="size-2 rounded-full" style={{ background: h.color }} />
            )}
            {h.label}
          </button>
        ))}
        <span className="ml-auto font-mono text-[11px] text-[#6B5A4E] dark:text-[#C9B8A9]">
          {done}/4 today
        </span>
      </div>
    </div>
  );
}

const TILES = [
  {
    target: 52000,
    format: (v: number) => `${Math.round(v).toLocaleString("en-US")}+`,
    label: "Members eating a little better",
    bg: "#BFCDE0",
    pattern: "radial-gradient(circle, #7F95B6 2.5px, transparent 3px) 0 0 / 14px 14px",
  },
  {
    target: 79,
    format: (v: number) => `${Math.round(v)}%`,
    label: "Still logging after 12 weeks",
    bg: "#D9A8F0",
    pattern: "repeating-linear-gradient(135deg, #3A2118 0 9px, transparent 9px 24px)",
  },
  {
    target: 1,
    format: (v: number) => `1:${Math.max(1, Math.round(v))}`,
    label: "A dietitian for every member",
    bg: "#B39A86",
    pattern:
      "conic-gradient(#8A6E59 25%, transparent 0 50%, #8A6E59 0 75%, transparent 0) 0 0 / 22px 22px",
  },
  {
    target: 4.8,
    format: (v: number) => v.toFixed(1),
    label: "Average rating, 9,400 reviews",
    bg: "#E8893A",
    pattern:
      "linear-gradient(135deg, #B85F1C 25%, transparent 25%) -13px 0 / 26px 26px, linear-gradient(225deg, #B85F1C 25%, transparent 25%) -13px 0 / 26px 26px, linear-gradient(315deg, #F4B77F 25%, transparent 25%) 0 0 / 26px 26px, linear-gradient(45deg, #F4B77F 25%, transparent 25%) 0 0 / 26px 26px",
  },
];

function StatTile({ tile, index }: { tile: (typeof TILES)[number]; index: number }) {
  const value = useCountUp(tile.target);
  return (
    <div
      className="dewpoint-rise relative overflow-hidden p-4 text-[#24160F] @3xl:p-5"
      style={{ background: tile.bg, ...at(index) }}
    >
      <div
        aria-hidden
        className="absolute inset-y-0 right-0 w-[38%] [mask-image:linear-gradient(to_right,transparent,black_45%)]"
        style={{ background: tile.pattern }}
      />
      <p className="relative font-heading text-[28px] leading-none font-bold tabular-nums tracking-tight @3xl:text-[34px]">
        {tile.format(value)}
      </p>
      <p className="relative mt-6 max-w-[11rem] text-[12px] leading-snug font-medium @3xl:mt-8">
        {tile.label}
      </p>
    </div>
  );
}

const NAV = ["Coaching", "Pricing", "Results", "Recipes", "Journal"];

export function DewpointShell(_props: { page: Page; onPage: (p: Page) => void }) {
  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="dewpoint-css" precedence="medium">
        {CSS}
      </style>
      <div className="h-full overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
        <header className="flex items-center gap-6 px-5 py-4 @3xl:px-10">
          <span className="flex items-center gap-1.5 font-heading text-lg font-bold tracking-tight">
            <Droplet className="size-4 fill-current" />
            Dewpoint
          </span>
          <nav aria-label="Main" className="ml-auto hidden items-center gap-5 @2xl:flex">
            {NAV.map((n) => (
              <button
                key={n}
                type="button"
                className="text-[13px] text-muted-foreground transition-colors hover:text-foreground"
              >
                {n}
              </button>
            ))}
          </nav>
          <button
            type="button"
            className="drape-press ml-auto flex h-8 items-center gap-1 rounded-full border-[1.5px] border-foreground px-3.5 text-[12px] font-semibold @2xl:ml-0"
          >
            Start free <ArrowRight className="size-3.5" />
          </button>
        </header>

        <section className="grid items-center gap-8 px-5 pt-4 pb-8 @3xl:grid-cols-[1.05fr_1fr] @3xl:px-10 @3xl:pt-6">
          <div className="drape-enter">
            <h1 className="font-heading text-[30px] leading-[1.05] font-bold tracking-[-0.02em] @xl:text-4xl @3xl:text-[44px]">
              Eat well on busy weeks.
              <br />
              Habits that outlast the plan.
            </h1>
            <p className="mt-4 max-w-[26rem] text-[14px] leading-relaxed text-muted-foreground @xl:text-[15px]">
              Wren, your Dewpoint coach, builds a plan around work, kids and late trains. A
              registered dietitian checks it every Sunday.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
              <ActionButton
                toast="Trial started. Wren will text you tomorrow at 8:00."
                done="You're in"
                className="h-10 rounded-full px-5 text-[13px] font-semibold"
              >
                Start 14 days free <ArrowRight />
              </ActionButton>
              <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                <BadgeCheck className="size-4 text-[#C58A45]" />
                Every plan signed off by a dietitian
              </span>
            </div>
          </div>

          <div
            className="drape-enter relative rounded-[4px] border-[6px] border-[#C58A45]"
            style={at(2)}
          >
            <div className="dewpoint-stripes absolute inset-0" aria-hidden />
            <div className="relative px-4 py-6 @xl:px-8 @xl:py-7">
              <AppCard />
            </div>
          </div>
        </section>

        <section className="grid grid-cols-2 px-5 @3xl:grid-cols-4 @3xl:px-10" aria-label="Results">
          {TILES.map((t, i) => (
            <StatTile key={t.label} tile={t} index={i} />
          ))}
        </section>

        <section className="px-5 pt-10 pb-12 @3xl:px-10">
          <h2 className="max-w-[34rem] font-heading text-[24px] leading-[1.1] font-bold tracking-[-0.02em] @xl:text-[30px]">
            Most diet apps get you to week three. We&apos;re built for week thirty.
          </h2>
          <p className="mt-3 max-w-[30rem] text-[14px] text-muted-foreground">
            For people who have tried the trackers, the shakes and the strict plans, and want
            something that survives a birthday dinner.
          </p>
        </section>
      </div>
    </div>
  );
}
