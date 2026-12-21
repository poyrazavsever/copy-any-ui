"use client";

import {
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Loader2,
  Minus,
  Plus,
  Star,
  Trees,
  Users,
} from "lucide-react";
import { type KeyboardEvent, useContext, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Lodge: the booking page of one cabin. A painted dusk scene with smoke curling from the
 * chimney, and a booking card with a two-month calendar: click a start and an end (hover
 * previews the range), booked nights are struck through, months slide, guests and prices
 * roll, and Reserve shrinks into a spinner and opens into a check.
 */

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const CSS = `
.lodge-smoke { animation: lodge-smoke 3.6s ease-out infinite both; transform-box: fill-box; transform-origin: center; opacity: 0.55; }
[data-still] .lodge-smoke-2 { transform: translate(6px, -22px) scale(1.25); opacity: 0.45; }
[data-still] .lodge-smoke-3 { transform: translate(12px, -44px) scale(1.6); opacity: 0.3; }
@keyframes lodge-smoke {
  0% { transform: translate(0, 0) scale(0.5); opacity: 0; }
  15% { opacity: 0.75; }
  100% { transform: translate(14px, -58px) scale(1.8); opacity: 0; }
}
.lodge-star { animation: lodge-star 4s ease-in-out infinite; }
@keyframes lodge-star { 50% { opacity: 0.25; } }
.lodge-window { animation: lodge-window 5s ease-in-out infinite; }
@keyframes lodge-window { 40% { opacity: 1; } 50% { opacity: 0.82; } 60% { opacity: 1; } }
.lodge-band { animation: lodge-band 360ms ${EASE} both; transform-origin: left center; }
@keyframes lodge-band { from { transform: scaleX(0); } }
.lodge-pick { animation: lodge-pick 360ms ${EASE} both; }
@keyframes lodge-pick { from { transform: scale(0.6); } }
.lodge-slide-next { animation: lodge-slide-next 360ms ${EASE} both; }
@keyframes lodge-slide-next { from { opacity: 0; transform: translateX(28px); } }
.lodge-slide-prev { animation: lodge-slide-prev 360ms ${EASE} both; }
@keyframes lodge-slide-prev { from { opacity: 0; transform: translateX(-28px); } }
.lodge-roll { transition: transform 360ms ${EASE}; }
.lodge-up { animation: lodge-up 360ms ${EASE} both; }
@keyframes lodge-up { from { opacity: 0; transform: translateY(70%); } }
.lodge-down { animation: lodge-down 360ms ${EASE} both; }
@keyframes lodge-down { from { opacity: 0; transform: translateY(-70%); } }
.lodge-shake { animation: lodge-shake 420ms ease-out both; }
@keyframes lodge-shake { 20% { transform: translateX(-4px); } 40% { transform: translateX(4px); } 60% { transform: translateX(-2px); } 80% { transform: translateX(2px); } }
.lodge-reserve { transition: width 360ms ${EASE}, border-radius 360ms ${EASE}, background-color 180ms ease; }
.lodge-fade { animation: lodge-fade 360ms ${EASE} both; }
@keyframes lodge-fade { from { opacity: 0; transform: translateY(4px); } }
.lodge-focus:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .lodge-smoke, .lodge-star, .lodge-window, .lodge-band, .lodge-pick, .lodge-slide-next,
  .lodge-slide-prev, .lodge-up, .lodge-down, .lodge-shake, .lodge-fade { animation: none; }
  .lodge-smoke-2 { transform: translate(6px, -22px) scale(1.25); opacity: 0.45; }
  .lodge-smoke-3 { transform: translate(12px, -44px) scale(1.6); opacity: 0.3; }
  .lodge-roll, .lodge-reserve { transition: none; }
}
`;

/* ------------------------------------------------------------------ dates */

const DAY = 86_400_000;
const dayNum = (y: number, m: number, d: number) => Date.UTC(y, m, d) / DAY;
const fromNum = (n: number) => new Date(n * DAY);
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const SHORT = MONTHS.map((m) => m.slice(0, 3));
const fmt = (n: number) => {
  const d = fromNum(n);
  return `${SHORT[d.getUTCMonth()]} ${d.getUTCDate()}`;
};

const TODAY = dayNum(2027, 0, 3);
const BOOKED = new Set<number>(
  [
    [0, 8],
    [0, 9],
    [0, 10],
    [0, 21],
    [0, 22],
    [1, 4],
    [1, 5],
    [1, 6],
    [1, 18],
    [2, 11],
    [2, 12],
    [2, 13],
    [2, 14],
    [3, 1],
    [3, 2],
  ].map(([m, d]) => dayNum(2027, m, d)),
);
const RATE = 148;
const EXTRA = 18;
const CLEANING = 45;
const MIN = 2;
const MAX_OFFSET = 2;

/* ----------------------------------------------------------------- scene */

const STARS = Array.from({ length: 18 }, (_, i) => ({
  x: 20 + ((i * 53) % 360),
  y: 14 + ((i * 29) % 90),
  r: i % 4 === 0 ? 1.6 : 1,
  d: (i % 6) * 0.6,
}));

function Scene() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMax slice"
      className="block size-full"
    >
      <defs>
        <linearGradient id="lodge-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="[stop-color:#C9A9B5] dark:[stop-color:#141026]" />
          <stop offset="0.55" className="[stop-color:#F2BE98] dark:[stop-color:#2B2036]" />
          <stop offset="1" className="[stop-color:#F6DDC2] dark:[stop-color:#4A3328]" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#lodge-sky)" />
      {STARS.map((s) => (
        <circle
          key={`${s.x}-${s.y}`}
          cx={s.x}
          cy={s.y}
          r={s.r}
          className="lodge-star fill-white opacity-50 dark:opacity-100"
          style={{ animationDelay: `${s.d}s` }}
        />
      ))}
      <circle cx="318" cy="62" r="18" className="fill-[#FBE7CF] dark:fill-[#F3EADF]" />
      <circle
        cx="326"
        cy="56"
        r="16"
        className="fill-[#F2BE98] opacity-0 dark:fill-[#2B2036] dark:opacity-100"
      />
      <path
        d="M0 190 Q 70 140 140 170 T 280 150 T 400 165 V300 H0 Z"
        className="fill-[#B8A07A] dark:fill-[#2C2A22]"
      />
      <path
        d="M0 220 Q 90 185 190 205 T 400 195 V300 H0 Z"
        className="fill-[#8E8A55] dark:fill-[#232619]"
      />
      {[
        [30, 214, 1],
        [58, 206, 1.3],
        [88, 214, 0.9],
        [300, 205, 1.2],
        [334, 210, 1.5],
        [368, 204, 1],
      ].map(([x, y, s]) => (
        <path
          key={x}
          d={`M${x} ${y - 52 * s} L${x + 15 * s} ${y} H${x - 15 * s} Z`}
          className="fill-[#5D6B30] dark:fill-[#1B2014]"
        />
      ))}
      {/* the cabin */}
      <g>
        <rect
          x="214"
          y="150"
          width="12"
          height="34"
          className="fill-[#5A3A28] dark:fill-[#3A2619]"
        />
        <circle
          cx="220"
          cy="140"
          r="6"
          className="lodge-smoke fill-[#F3EADF] dark:fill-[#8C7B6E]"
        />
        <circle
          cx="220"
          cy="140"
          r="6"
          className="lodge-smoke lodge-smoke-2 fill-[#F3EADF] dark:fill-[#8C7B6E]"
          style={{ animationDelay: "1.2s" }}
        />
        <circle
          cx="220"
          cy="140"
          r="6"
          className="lodge-smoke lodge-smoke-3 fill-[#F3EADF] dark:fill-[#8C7B6E]"
          style={{ animationDelay: "2.4s" }}
        />
        <rect
          x="150"
          y="196"
          width="110"
          height="62"
          className="fill-[#9A4A2B] dark:fill-[#6B3520]"
        />
        <path d="M140 200 L205 152 L270 200 Z" className="fill-[#3A2A1E] dark:fill-[#120D0A]" />
        <rect
          x="196"
          y="222"
          width="18"
          height="36"
          rx="2"
          className="fill-[#3A2A1E] dark:fill-[#120D0A]"
        />
        <rect
          x="164"
          y="212"
          width="22"
          height="18"
          rx="2"
          className="lodge-window fill-[#FFD27A]"
        />
        <rect
          x="226"
          y="212"
          width="22"
          height="18"
          rx="2"
          className="lodge-window fill-[#FFD27A]"
          style={{ animationDelay: "1.7s" }}
        />
        <path
          d="M175 212 V230 M164 221 H186 M237 212 V230 M226 221 H248"
          className="stroke-[#9A4A2B] dark:stroke-[#6B3520]"
          strokeWidth="2"
        />
      </g>
      <path
        d="M0 256 Q 120 246 220 258 T 400 252 V300 H0 Z"
        className="fill-[#6B7A3A] dark:fill-[#1A1E12]"
      />
    </svg>
  );
}

/* -------------------------------------------------------------- numbers */

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** Rolls each digit of a formatted value into place, odometer-style. */
function Roll({ text, className }: { text: string; className?: string }) {
  const chars = text.split("");
  return (
    <span className={cn("inline-flex", className)}>
      <span className="sr-only">{text}</span>
      {chars.map((c, i) => {
        const slot = chars.length - i;
        if (!/\d/.test(c)) {
          return (
            <span key={`s${slot}`} aria-hidden>
              {c}
            </span>
          );
        }
        return (
          <span
            key={`d${slot}`}
            aria-hidden
            className="relative inline-block h-[1.25em] w-[0.6em] overflow-hidden"
          >
            <span
              className="lodge-roll absolute inset-x-0 top-0 flex flex-col"
              style={{ transform: `translateY(-${Number(c) * 10}%)` }}
            >
              {DIGITS.map((n) => (
                <span key={n} className="block h-[1.25em] text-center leading-[1.25em]">
                  {n}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}

const euro = (n: number) => `€${n.toLocaleString("en-US")}`;

/* --------------------------------------------------------------- month */

function Month({
  offset,
  start,
  end,
  hover,
  stamp,
  focusDay,
  onPick,
  onHover,
}: {
  offset: number;
  start: number | null;
  end: number | null;
  hover: number | null;
  stamp: string;
  focusDay: number;
  onPick: (n: number) => void;
  onHover: (n: number | null) => void;
}) {
  const y = 2027;
  const m = offset;
  const lead = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const last = end ?? (start !== null && hover !== null && hover > start ? hover : null);
  const preview = end === null;

  return (
    <div>
      <p className="mb-2 text-center font-heading text-[17px] font-medium">
        {MONTHS[m]} <span className="text-muted-foreground">{y}</span>
      </p>
      <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-muted-foreground">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: weekday initials repeat
          <span key={i} className="py-1">
            {d}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {Array.from({ length: lead }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: blank leading cells
          <span key={`b${i}`} />
        ))}
        {Array.from({ length: count }, (_, i) => {
          const d = i + 1;
          const n = dayNum(y, m, d);
          const booked = BOOKED.has(n);
          const past = n < TODAY;
          const off = booked || past;
          const isStart = n === start;
          const isEnd = n === last;
          const inside = start !== null && last !== null && n > start && n < last;
          const band = (isStart && last !== null) || isEnd || inside;
          const dot = isStart || (isEnd && !preview);
          return (
            <div key={n} className="relative h-10 @xl:h-9">
              {band ? (
                <span
                  key={stamp}
                  aria-hidden
                  className={cn(
                    "lodge-band absolute inset-y-1 bg-primary/[0.14]",
                    preview && "bg-primary/[0.08]",
                    inside && "inset-x-0",
                    isStart && "right-0 left-1/2",
                    isEnd && "right-1/2 left-0",
                    isEnd && preview && "right-1 left-0 rounded-r-full",
                  )}
                  style={{
                    animationDelay: `${start === null ? 0 : Math.max(0, n - start) * 22}ms`,
                  }}
                />
              ) : null}
              <button
                type="button"
                data-day={n}
                tabIndex={n === focusDay ? 0 : -1}
                aria-disabled={off || undefined}
                aria-pressed={isStart || (isEnd && !preview)}
                aria-label={`${MONTHS[m]} ${d}${booked ? ", booked" : past ? ", unavailable" : ""}`}
                onClick={() => !off && onPick(n)}
                onPointerEnter={() => onHover(off ? null : n)}
                onFocus={() => onHover(off ? null : n)}
                className={cn(
                  "lodge-focus relative z-[1] mx-auto grid size-10 place-items-center rounded-full text-[13.5px] tabular-nums transition-colors @xl:size-9",
                  off
                    ? "cursor-not-allowed text-muted-foreground/60"
                    : "font-medium hover:bg-foreground/[0.07]",
                  booked && "line-through decoration-muted-foreground/70",
                  dot &&
                    "lodge-pick bg-primary font-semibold text-primary-foreground hover:bg-primary",
                  isEnd && preview && !dot && "ring-1 ring-primary/50",
                )}
              >
                {d}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ shell */

export function LodgeShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const cal = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const [dir, setDir] = useState<"next" | "prev">("next");
  const [start, setStart] = useState<number | null>(dayNum(2027, 0, 14));
  const [end, setEnd] = useState<number | null>(dayNum(2027, 0, 17));
  const [hover, setHover] = useState<number | null>(null);
  const [guests, setGuests] = useState(2);
  const [gDir, setGDir] = useState<"up" | "down">("up");
  const [hint, setHint] = useState<{ text: string; n: number } | null>(null);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const timers = useRef<number[]>([]);
  const hints = useRef(0);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const warn = (text: string) => {
    hints.current += 1;
    const n = hints.current;
    setHint({ text, n });
    timers.current.push(window.setTimeout(() => setHint((h) => (h?.n === n ? null : h)), 2600));
  };

  const pick = (n: number) => {
    if (start === null || end !== null || n <= start) {
      setStart(n);
      setEnd(null);
      return;
    }
    for (let k = start; k < n; k++) {
      if (BOOKED.has(k)) {
        warn("Some nights in between are booked");
        return;
      }
    }
    if (n - start < MIN) {
      warn(`Stays are ${MIN} nights or more`);
      return;
    }
    setEnd(n);
    setHover(null);
  };

  const page = (d: 1 | -1) => {
    setDir(d > 0 ? "next" : "prev");
    setOffset((o) => Math.max(0, Math.min(MAX_OFFSET, o + d)));
  };

  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    const from = Number((e.target as HTMLElement).dataset.day);
    if (!step || Number.isNaN(from)) return;
    e.preventDefault();
    const next = cal.current?.querySelector<HTMLButtonElement>(`[data-day="${from + step}"]`);
    next?.focus();
  };

  const nights = start !== null && end !== null ? end - start : 0;
  const extra = Math.max(0, guests - 2) * EXTRA * nights;
  const total = nights ? nights * RATE + extra + CLEANING : 0;
  const stamp = `${start}-${end}`;
  // one day in the shown month takes Tab; arrows move from there
  const first = dayNum(2027, offset, 1);
  const focusDay = useMemo(() => {
    if (start !== null && start >= first && start < dayNum(2027, offset + 1, 1)) return start;
    let n = Math.max(first, TODAY);
    while (BOOKED.has(n)) n += 1;
    return n;
  }, [start, first, offset]);
  const range = useMemo(
    () => (start !== null && end !== null ? `${fmt(start)} – ${fmt(end)}` : null),
    [start, end],
  );

  const reserve = () => {
    if (!nights || state !== "idle") return;
    setState("busy");
    timers.current.push(
      window.setTimeout(() => {
        setState("done");
        notify(`Fernhollow is yours: ${range}, ${guests} ${guests === 1 ? "guest" : "guests"}.`);
        timers.current.push(window.setTimeout(() => setState("idle"), 2400));
      }, 1100),
    );
  };

  const changeGuests = (d: 1 | -1) => {
    setGDir(d > 0 ? "up" : "down");
    setGuests((g) => Math.max(1, Math.min(4, g + d)));
  };

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="lodge-css" precedence="medium">
        {CSS}
      </style>
      <div
        className="h-full overflow-y-auto p-4 @xl:p-6 @5xl:p-8"
        style={{ scrollbarWidth: "thin" }}
      >
        <div className="grid gap-5 @3xl:grid-cols-[17rem_1fr] @3xl:gap-6 @5xl:grid-cols-[19rem_1fr] @5xl:gap-8">
          {/* the place */}
          <div className="flex flex-col gap-4">
            <div
              className="drape-enter h-40 overflow-hidden rounded-[18px] @xl:h-52 @3xl:h-[19rem]"
              style={at(0)}
            >
              <Scene />
            </div>
            <div className="drape-enter" style={at(1)}>
              <p className="flex items-center gap-1.5 text-[12px] font-semibold text-muted-foreground">
                <Star className="size-3.5 fill-current" />
                4.96 · 212 stays · Ravel Valley
              </p>
              <h1 className="mt-1.5 font-heading text-[28px] leading-[1.12] font-medium tracking-[-0.01em] @xl:text-[32px]">
                Fernhollow Cabin
              </h1>
              <p className="mt-1.5 text-[14px] leading-snug text-muted-foreground">
                A timber cabin above a cold lake, two hours from the city and twenty minutes from
                the nearest shop.
              </p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {[
                  { icon: Users, text: "Sleeps 4" },
                  { icon: Flame, text: "Wood stove" },
                  { icon: Trees, text: "Lake 200 m" },
                ].map((f, i) => (
                  <li
                    key={f.text}
                    className="drape-enter inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-[12px] font-semibold"
                    style={at(2 + i)}
                  >
                    <f.icon className="size-3.5 text-[#6B7A3A] dark:text-[#AEBB7A]" />
                    {f.text}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* the booking card */}
          <section
            aria-label="Book Fernhollow"
            className="drape-enter self-start rounded-[18px] border bg-card p-4 shadow-[0_1px_2px_rgba(58,42,30,0.06),0_12px_32px_rgba(58,42,30,0.08)] @xl:p-5 dark:shadow-[0_1px_2px_rgba(0,0,0,0.3),0_12px_32px_rgba(0,0,0,0.3)]"
            style={at(2)}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-heading text-[24px] leading-none font-medium">
                €{RATE}
                <span className="ml-1 font-sans text-[13px] font-normal text-muted-foreground">
                  / night
                </span>
              </p>
              <span
                key={hint?.n ?? "min"}
                aria-live="polite"
                className={cn(
                  "rounded-full px-3 py-1 text-[12px] font-semibold transition-colors",
                  hint
                    ? "lodge-shake bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground",
                )}
              >
                {hint ? hint.text : `Min. ${MIN} nights · free cancellation to Jan 1`}
              </span>
            </div>

            {/* calendar */}
            <div className="mt-4 border-t pt-3">
              <div className="relative">
                <div className="absolute inset-x-0 top-0 z-[2] flex justify-between">
                  <button
                    type="button"
                    aria-label="Previous month"
                    disabled={offset === 0}
                    onClick={() => page(-1)}
                    className="lodge-focus drape-press grid size-8 place-items-center rounded-full border transition-colors hover:bg-secondary disabled:opacity-35"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next month"
                    disabled={offset === MAX_OFFSET}
                    onClick={() => page(1)}
                    className="lodge-focus drape-press grid size-8 place-items-center rounded-full border transition-colors hover:bg-secondary disabled:opacity-35"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </div>
                {/* biome-ignore lint/a11y/noStaticElementInteractions: arrow-key roving between the day buttons inside */}
                <div
                  ref={cal}
                  key={offset}
                  onKeyDown={keys}
                  onPointerLeave={() => setHover(null)}
                  className={cn(
                    "grid gap-6 @5xl:grid-cols-2",
                    dir === "next" ? "lodge-slide-next" : "lodge-slide-prev",
                  )}
                >
                  {[offset, offset + 1].map((o, i) => (
                    <div key={o} className={cn(i === 1 && "hidden @5xl:block")}>
                      <Month
                        offset={o}
                        start={start}
                        end={end}
                        hover={hover}
                        stamp={stamp}
                        focusDay={focusDay}
                        onPick={pick}
                        onHover={setHover}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* guests, price, reserve */}
            <div className="mt-4 grid gap-4 border-t pt-4 @xl:grid-cols-[auto_1fr] @xl:gap-6">
              <div className="flex flex-col gap-3">
                <div>
                  <p className="text-[12px] font-semibold text-muted-foreground">Dates</p>
                  <p key={stamp} className="lodge-fade mt-0.5 font-mono text-[12px]">
                    {range ?? (start !== null ? `${fmt(start)} – pick checkout` : "Pick check-in")}
                  </p>
                </div>
                <div>
                  <p className="text-[12px] font-semibold text-muted-foreground">Guests</p>
                  <div className="mt-1 flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Fewer guests"
                      disabled={guests <= 1}
                      onClick={() => changeGuests(-1)}
                      className="lodge-focus drape-press grid size-9 place-items-center rounded-full border transition-colors hover:bg-secondary disabled:opacity-35"
                    >
                      <Minus className="size-4" />
                    </button>
                    <span
                      aria-live="polite"
                      className="relative inline-grid h-7 w-6 overflow-hidden text-center font-heading text-[20px] leading-7"
                    >
                      <span key={guests} className={gDir === "up" ? "lodge-up" : "lodge-down"}>
                        {guests}
                      </span>
                    </span>
                    <button
                      type="button"
                      aria-label="More guests"
                      disabled={guests >= 4}
                      onClick={() => changeGuests(1)}
                      className="lodge-focus drape-press grid size-9 place-items-center rounded-full border transition-colors hover:bg-secondary disabled:opacity-35"
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-[13px]">
                  <dt className="text-muted-foreground">
                    €{RATE} × {nights} {nights === 1 ? "night" : "nights"}
                  </dt>
                  <dd className="text-right tabular-nums">
                    <Roll text={euro(nights * RATE)} />
                  </dd>
                  <dt className="text-muted-foreground">Extra guests</dt>
                  <dd className="text-right tabular-nums">
                    <Roll text={euro(extra)} />
                  </dd>
                  <dt className="text-muted-foreground">Cleaning</dt>
                  <dd className="text-right tabular-nums">{euro(nights ? CLEANING : 0)}</dd>
                  <dt className="mt-1 border-t pt-1.5 font-semibold">Total</dt>
                  <dd className="mt-1 border-t pt-1.5 text-right font-heading text-[16px] font-medium tabular-nums">
                    <Roll text={euro(total)} />
                  </dd>
                </dl>
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={reserve}
                    disabled={!nights}
                    aria-live="polite"
                    className={cn(
                      "lodge-reserve lodge-focus drape-press flex h-12 items-center justify-center overflow-hidden bg-primary text-[14px] font-semibold text-primary-foreground disabled:opacity-50",
                      state === "busy" ? "w-12 rounded-full" : "w-full rounded-[14px]",
                      state === "done" &&
                        "bg-[#6B7A3A] text-white dark:bg-[#AEBB7A] dark:text-[#1E1713]",
                    )}
                  >
                    <span
                      key={state}
                      className="lodge-fade inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      {state === "busy" ? (
                        <Loader2 className="size-5 animate-spin" aria-label="Reserving" />
                      ) : state === "done" ? (
                        <>
                          <Check className="size-4" />
                          Reserved
                        </>
                      ) : nights ? (
                        `Reserve ${nights} nights`
                      ) : (
                        "Pick your dates"
                      )}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
