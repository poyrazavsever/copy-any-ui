"use client";

import {
  Bike,
  BookOpen,
  Check,
  Droplet,
  Flame,
  Footprints,
  Moon,
  Music,
  Plus,
  Salad,
  Sparkle,
} from "lucide-react";
import { type ComponentType, useContext, useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ActionButton, at, NotifyContext, type Page } from "./parts";

/*
 * Sorbet: a habit tracker in the manner of Streaks and Finch. Every habit is a soft pastel
 * card you tap; finishing the day is celebrated in mango. Corners are big, motion bounces.
 */

const CARD =
  "rounded-[var(--radius-lg)] bg-card shadow-[0_2px_4px_rgba(43,27,46,0.04),0_12px_32px_rgba(214,51,108,0.1)]";
const MANGO = "bg-[#F59F00] text-[#2B1B2E]";

type Tint = { bg: string; ink: string; fill: string };
const TINTS: Record<string, Tint> = {
  peach: {
    bg: "bg-[#FFE3D3] dark:bg-[#4A2C2A]",
    ink: "text-[#B4441A] dark:text-[#FFB894]",
    fill: "#FF9466",
  },
  sky: {
    bg: "bg-[#DCEBFF] dark:bg-[#24324A]",
    ink: "text-[#2B5DB8] dark:text-[#9EC2FF]",
    fill: "#6FA3F7",
  },
  mint: {
    bg: "bg-[#D7F5E6] dark:bg-[#203C31]",
    ink: "text-[#1E7A52] dark:text-[#8BE3B9]",
    fill: "#4CC38A",
  },
  lilac: {
    bg: "bg-[#EBDFFF] dark:bg-[#352A4A]",
    ink: "text-[#6B3FC2] dark:text-[#C7AEFF]",
    fill: "#A27BF0",
  },
  berry: {
    bg: "bg-[#FFDCE8] dark:bg-[#4A2333]",
    ink: "text-[#B5265A] dark:text-[#FF9EC0]",
    fill: "#F06493",
  },
};

type Habit = {
  id: string;
  name: string;
  icon: ComponentType<{ className?: string }>;
  tint: string;
  goal: number;
  unit: string;
};
const HABITS: Habit[] = [
  { id: "water", name: "Drink water", icon: Droplet, tint: "sky", goal: 8, unit: "glasses" },
  { id: "read", name: "Read", icon: BookOpen, tint: "lilac", goal: 1, unit: "20 minutes" },
  { id: "walk", name: "Walk", icon: Footprints, tint: "mint", goal: 1, unit: "8,000 steps" },
  { id: "veg", name: "Eat greens", icon: Salad, tint: "peach", goal: 3, unit: "servings" },
  { id: "sleep", name: "In bed by 11", icon: Moon, tint: "berry", goal: 1, unit: "tonight" },
];

function Ring({ value, size = 120 }: { value: number; size?: number }) {
  const r = size / 2 - 9;
  const c = 2 * Math.PI * r;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="-rotate-90"
      aria-hidden
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        strokeWidth={14}
        className="stroke-secondary"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        strokeWidth={14}
        strokeLinecap="round"
        className="stroke-primary transition-[stroke-dashoffset] duration-500 ease-[cubic-bezier(.34,1.56,.64,1)]"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value)}
      />
    </svg>
  );
}

function Today() {
  const notify = useContext(NotifyContext);
  const [count, setCount] = useState<Record<string, number>>({
    water: 5,
    read: 1,
    walk: 0,
    veg: 2,
    sleep: 0,
  });
  const done = HABITS.filter((h) => (count[h.id] ?? 0) >= h.goal).length;
  const all = done === HABITS.length;

  const tap = (h: Habit) => {
    const now = count[h.id] ?? 0;
    const next = now >= h.goal ? 0 : now + 1;
    setCount((c) => ({ ...c, [h.id]: next }));
    if (next === h.goal) {
      const left = HABITS.length - done - 1;
      notify(left ? `${h.name} done! ${left} to go` : "Perfect day! 13-day streak");
    }
  };

  return (
    <div className="grid gap-6">
      <section className="drape-enter flex flex-wrap items-center gap-6" style={at(0)}>
        <div className="relative grid place-items-center">
          <Ring value={done / HABITS.length} />
          <span className="absolute text-center">
            <span key={done} className="sorbet-bounce block font-heading text-3xl font-bold">
              {done}/{HABITS.length}
            </span>
            <span className="text-xs font-bold text-muted-foreground">today</span>
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-muted-foreground">Thursday</p>
          <h2 className="font-heading text-3xl font-bold tracking-tight">
            {all
              ? "You did it all!"
              : HABITS.length - done === 1
                ? "Just one thing left"
                : `${HABITS.length - done} little things left`}
          </h2>
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-sm font-bold text-secondary-foreground">
            <Flame className="size-4 text-primary" /> {all ? 13 : 12}-day streak
          </p>
        </div>
      </section>

      {all ? (
        <div
          className={cn(
            MANGO,
            "sorbet-bounce flex items-center gap-3 rounded-[var(--radius-lg)] px-5 py-4 font-bold",
          )}
        >
          <Sparkle className="size-5 fill-current" />
          Perfect day. Your streak just grew to 13!
        </div>
      ) : null}

      <ul className="grid gap-3 @2xl:grid-cols-2">
        {HABITS.map((h, i) => {
          const t = TINTS[h.tint];
          const n = count[h.id] ?? 0;
          const ok = n >= h.goal;
          const Icon = h.icon;
          return (
            <li key={h.id} className="drape-enter" style={at(i + 1)}>
              <button
                type="button"
                aria-pressed={ok}
                onClick={() => tap(h)}
                className={cn(
                  "group flex w-full items-center gap-4 rounded-[var(--radius-lg)] p-4 text-left transition-transform duration-200 ease-[cubic-bezier(.34,1.56,.64,1)] active:scale-[0.96]",
                  t.bg,
                )}
              >
                <span
                  className={cn(
                    "grid size-12 shrink-0 place-items-center rounded-[var(--radius-md)] bg-white/70 dark:bg-black/20",
                    t.ink,
                  )}
                >
                  <Icon className="size-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-heading text-lg font-bold">{h.name}</span>
                  <span className={cn("block text-sm font-bold", t.ink)}>
                    {h.goal > 1 ? `${n} of ${h.goal} ${h.unit}` : h.unit}
                  </span>
                  {h.goal > 1 ? (
                    <span className="mt-2 flex gap-1">
                      {Array.from({ length: h.goal }, (_, k) => (
                        <span
                          // biome-ignore lint/suspicious/noArrayIndexKey: fixed pips
                          key={k}
                          className="h-1.5 flex-1 rounded-full bg-white/70 transition-colors dark:bg-black/25"
                          style={k < n ? { background: t.fill } : undefined}
                        />
                      ))}
                    </span>
                  ) : null}
                </span>
                <span
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-full border-2 transition-colors",
                    ok
                      ? "border-transparent text-white"
                      : "border-current/30 bg-white/50 dark:bg-black/10",
                    t.ink,
                  )}
                  style={ok ? { background: t.fill } : undefined}
                >
                  {ok ? (
                    <Check key="ok" className="sorbet-bounce size-5 text-white" strokeWidth={3} />
                  ) : (
                    <Plus className="size-5" />
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** A month of days: how many habits were done each day, as a deterministic pattern. */
const MONTH = Array.from({ length: 31 }, (_, d) =>
  d > 10 ? -1 : d === 10 ? 4 : ([5, 4, 5, 3, 5, 5, 2, 5, 4, 5][d] ?? 0),
);
const MONTH_FULL = Array.from(
  { length: 28 },
  (_, d) => [5, 3, 4, 5, 1, 0, 2, 4, 5, 5, 5, 3, 4, 5, 5, 2, 4, 5, 5, 5, 5, 4, 3, 5, 5, 5, 5, 5][d],
);

function Progress() {
  const [month, setMonth] = useState<"feb" | "mar">("mar");
  const days = month === "mar" ? MONTH : MONTH_FULL;
  const lead = 0; // March and February 2027 both start on a Monday
  const perfect = days.filter((d) => d === 5).length;
  return (
    <div className="grid gap-6 @3xl:grid-cols-[1.2fr_1fr]">
      <section className={cn(CARD, "drape-enter p-6")}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-2xl font-bold">
            {month === "mar" ? "March" : "February"}
          </h2>
          <div className="flex gap-1 rounded-full bg-secondary p-1">
            {(["feb", "mar"] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={month === m}
                onClick={() => setMonth(m)}
                className={cn(
                  "drape-press rounded-full px-3 py-1 text-sm font-bold capitalize transition-colors",
                  month === m ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
                )}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-5 grid grid-cols-7 gap-2 text-center">
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: weekday initials repeat
            <span key={i} className="text-xs font-bold text-muted-foreground">
              {d}
            </span>
          ))}
          {Array.from({ length: lead }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: blank leading days
            <span key={`b${i}`} />
          ))}
          {days.map((v, i) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: a day of the month
              key={`${month}${i}`}
              title={v < 0 ? undefined : `${v} of 5 done`}
              className={cn(
                "sorbet-bounce grid aspect-square place-items-center rounded-[var(--radius-sm)] text-xs font-bold",
                v < 0 && "text-muted-foreground/50",
                v === 5 && "bg-primary text-primary-foreground",
                v > 0 && v < 5 && "text-foreground",
                v === 0 && "bg-muted text-muted-foreground",
                month === "mar" && i === 10 && "ring-2 ring-primary ring-offset-2 ring-offset-card",
              )}
              style={{
                animationDelay: `${i * 14}ms`,
                ...(v > 0 && v < 5
                  ? { background: `color-mix(in oklab, var(--primary) ${v * 14}%, var(--card))` }
                  : {}),
              }}
            >
              {i + 1}
            </span>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          <span className="font-bold text-foreground">{perfect} perfect days</span> · darker means
          more done
        </p>
      </section>

      <section className="grid content-start gap-4">
        <div className={cn(CARD, "drape-enter flex items-center gap-4 p-5")} style={at(1)}>
          <span
            className={cn(
              MANGO,
              "grid size-14 shrink-0 place-items-center rounded-[var(--radius-md)]",
            )}
          >
            <Flame className="size-7" />
          </span>
          <div>
            <p className="font-heading text-3xl font-bold leading-none">12 days</p>
            <p className="text-sm text-muted-foreground">Current streak · best is 19</p>
          </div>
        </div>
        <div className={cn(CARD, "drape-enter grid gap-3 p-5")} style={at(2)}>
          <h3 className="font-heading text-lg font-bold">Most kept</h3>
          {HABITS.map((h, i) => {
            const pct = [92, 74, 81, 58, 66][i];
            const t = TINTS[h.tint];
            return (
              <div key={h.id} className="grid gap-1">
                <span className="flex justify-between text-sm font-bold">
                  {h.name}
                  <span className={t.ink}>{pct}%</span>
                </span>
                <span className={cn("block h-2.5 overflow-hidden rounded-full", t.bg)}>
                  <span
                    className="drape-grow block h-full origin-left rounded-full"
                    style={{ width: `${pct}%`, background: t.fill, animationDelay: `${i * 60}ms` }}
                  />
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

const ICONS: Array<{ key: string; icon: ComponentType<{ className?: string }> }> = [
  { key: "bike", icon: Bike },
  { key: "music", icon: Music },
  { key: "book", icon: BookOpen },
  { key: "walk", icon: Footprints },
  { key: "water", icon: Droplet },
  { key: "moon", icon: Moon },
];
const WEEK = ["M", "T", "W", "T", "F", "S", "S"];

function NewHabit() {
  const id = useId();
  const [name, setName] = useState("Practise guitar");
  const [icon, setIcon] = useState("music");
  const [tint, setTint] = useState("lilac");
  const [days, setDays] = useState<Set<number>>(new Set([0, 2, 4, 5]));
  const Icon = ICONS.find((x) => x.key === icon)?.icon ?? Music;
  const t = TINTS[tint];
  const freq =
    days.size === 7 ? "Every day" : days.size === 0 ? "Pick some days" : `${days.size} days a week`;

  return (
    <div className="grid gap-8 @3xl:grid-cols-[1fr_17rem]">
      <div className="drape-enter grid content-start gap-6">
        <h2 className="font-heading text-3xl font-bold tracking-tight">New habit</h2>
        <div className="grid gap-2">
          <span id={`${id}-name`} className="text-sm font-bold">
            Name it
          </span>
          <Input
            aria-labelledby={`${id}-name`}
            value={name}
            maxLength={24}
            onChange={(e) => setName(e.target.value)}
            className="h-12 text-base"
          />
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-bold">Pick an icon</legend>
          <div className="flex flex-wrap gap-2">
            {ICONS.map(({ key, icon: I }) => (
              <button
                key={key}
                type="button"
                aria-label={key}
                aria-pressed={icon === key}
                onClick={() => setIcon(key)}
                className={cn(
                  "drape-press grid size-12 place-items-center rounded-[var(--radius-md)] transition-colors",
                  icon === key
                    ? cn(t.bg, t.ink, "ring-2 ring-current")
                    : "bg-muted text-muted-foreground hover:text-foreground",
                )}
              >
                <I className="size-5" />
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm font-bold">And a colour</legend>
          <div className="flex gap-3">
            {Object.entries(TINTS).map(([k, v]) => (
              <button
                key={k}
                type="button"
                aria-label={k}
                aria-pressed={tint === k}
                onClick={() => setTint(k)}
                className={cn(
                  "drape-press size-10 rounded-full transition-transform",
                  tint === k &&
                    "scale-110 ring-3 ring-foreground/80 ring-offset-2 ring-offset-background",
                )}
                style={{ background: v.fill }}
              />
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm font-bold">Which days?</legend>
          <div className="flex gap-1.5">
            {WEEK.map((d, i) => {
              const on = days.has(i);
              return (
                <button
                  // biome-ignore lint/suspicious/noArrayIndexKey: weekday initials repeat
                  key={i}
                  type="button"
                  aria-pressed={on}
                  aria-label={
                    ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][
                      i
                    ]
                  }
                  onClick={() =>
                    setDays((s) => {
                      const n = new Set(s);
                      n.has(i) ? n.delete(i) : n.add(i);
                      return n;
                    })
                  }
                  className={cn(
                    "drape-press grid size-10 place-items-center rounded-full text-sm font-bold transition-colors",
                    on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                  )}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </fieldset>
        <div>
          <ActionButton toast={`${name || "New habit"} added. Good luck!`} done="Added">
            Add habit
          </ActionButton>
        </div>
      </div>

      <figure className="drape-enter grid content-start gap-2" style={at(1)}>
        <figcaption className="text-sm font-bold text-muted-foreground">How it'll look</figcaption>
        <div
          className={cn(
            "flex items-center gap-4 rounded-[var(--radius-lg)] p-4 transition-colors",
            t.bg,
          )}
        >
          <span
            key={icon}
            className={cn(
              "sorbet-bounce grid size-12 shrink-0 place-items-center rounded-[var(--radius-md)] bg-white/70 dark:bg-black/20",
              t.ink,
            )}
          >
            <Icon className="size-6" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-heading text-lg font-bold">
              {name || "Untitled"}
            </span>
            <span className={cn("block text-sm font-bold", t.ink)}>{freq}</span>
          </span>
          <span
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-full border-2 border-current/30 bg-white/50 dark:bg-black/10",
              t.ink,
            )}
          >
            <Plus className="size-5" />
          </span>
        </div>
      </figure>
    </div>
  );
}

const NAV: Array<{ key: Page; label: string }> = [
  { key: "overview", label: "Today" },
  { key: "customers", label: "Progress" },
  { key: "settings", label: "New habit" },
];

export function SorbetShell({ page, onPage }: { page: Page; onPage: (p: Page) => void }) {
  return (
    <div className="grid h-[38rem] grid-rows-[1fr_auto]">
      <main
        className="min-h-0 overflow-y-auto px-6 pt-6 pb-6 @3xl:px-10"
        style={{ scrollbarWidth: "thin" }}
      >
        <div key={page} className="drape-page mx-auto max-w-3xl">
          {page === "overview" ? <Today /> : page === "customers" ? <Progress /> : <NewHabit />}
        </div>
      </main>
      <nav className="flex justify-center px-4 pb-4" aria-label="Main">
        <div className={cn(CARD, "flex gap-1 rounded-full p-1.5")}>
          {NAV.map((n) => (
            <button
              key={n.key}
              type="button"
              onClick={() => onPage(n.key)}
              aria-current={n.key === page ? "page" : undefined}
              className={cn(
                "drape-press rounded-full px-5 py-2 text-sm font-bold transition-colors",
                n.key === page
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {n.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
