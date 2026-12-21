"use client";

import {
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Heart,
  Menu,
  Search,
  Star,
  Ticket,
  X,
} from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Matinee: the seat picker of an independent cinema. A deep navy window with 24px corners on a
 * bright blue backdrop: chips and a wordmark on top, seven date tiles, the film card with a drawn
 * poster, showtimes and tickets on the left, the curved screen line over a grid of small rounded
 * seats on the right. One medium blue marks everything you pick.
 */

const CSS = `
.matinee { --mt-fast: 150ms; --mt-base: 300ms; --mt-slow: 520ms; --mt-ease: cubic-bezier(0.22, 1, 0.36, 1); }
.matinee-slide { transition: left var(--mt-base) var(--mt-ease); }
.matinee-seat { transition: background-color var(--mt-fast) ease, transform var(--mt-fast) var(--mt-ease), color var(--mt-fast) ease; }
.matinee-seat:not([aria-disabled="true"]):hover { transform: translateY(-1px); }
.matinee-pick { animation: matinee-pick var(--mt-base) cubic-bezier(0.34, 1.56, 0.64, 1) both; }
@keyframes matinee-pick { from { transform: scale(0.6); } }
.matinee-seed { animation: matinee-seed var(--mt-slow) var(--mt-ease) both; animation-delay: calc(var(--row, 0) * 28ms); }
@keyframes matinee-seed { from { opacity: 0; transform: translateY(-4px); } }
.matinee-in { animation: matinee-in var(--mt-base) var(--mt-ease) both; }
@keyframes matinee-in { from { opacity: 0; transform: translateY(6px) scale(0.97); } }
.matinee-swap { animation: matinee-swap var(--mt-base) var(--mt-ease) both; }
@keyframes matinee-swap { from { opacity: 0; transform: translateY(40%); } }
.matinee-stub { animation: matinee-stub var(--mt-slow) var(--mt-ease) both; }
@keyframes matinee-stub { from { opacity: 0; transform: translateY(18px) rotate(-1.5deg); } }
.matinee-chip { transition: border-color var(--mt-fast) ease, background-color var(--mt-fast) ease, color var(--mt-fast) ease; }
.matinee-light { animation: matinee-flicker 7s ease-in-out infinite; }
@keyframes matinee-flicker { 0%, 100% { opacity: 0.85; } 45% { opacity: 1; } 52% { opacity: 0.7; } 58% { opacity: 0.95; } }
.matinee-pay { transition: width 700ms linear; }
@media (prefers-reduced-motion: reduce) {
  .matinee-pick, .matinee-seed, .matinee-in, .matinee-swap, .matinee-stub, .matinee-light { animation: none; }
  .matinee-slide, .matinee-seat, .matinee-chip, .matinee-pay { transition: none; }
}
`;

/* ------------------------------------------------------------------ data */

const DAYS = [
  { wd: "Mon", d: 21 },
  { wd: "Tue", d: 22 },
  { wd: "Wed", d: 23 },
  { wd: "Thu", d: 24 },
  { wd: "Fri", d: 25 },
  { wd: "Sat", d: 26 },
  { wd: "Sun", d: 27 },
];
const TIMES = ["11:30 AM", "2:15 PM", "5:40 PM", "9:05 PM"];
const ROWS = ["A", "B", "C", "D", "E", "F", "G", "H"];
const COLS = 12;
const MAX = 8;
const price = (row: number) => (row < 3 ? 12 : row < 6 ? 15 : 18);

type Seat = { r: number; c: number };
const key = (s: Seat) => `${ROWS[s.r]}${s.c + 1}`;

/** Deterministic house: about a third of seats taken, busier in the middle rows. */
const isTaken = (r: number, c: number, day: number, time: number) => {
  const h = Math.imul(r * 73 + c * 151 + day * 997 + time * 7919 + 17, 2654435761) >>> 0;
  const centre = c >= 3 && c <= 8 ? 10 : 0;
  return h % 100 < 22 + centre + (r > 2 && r < 6 ? 8 : 0);
};

const quiet = (el: Element | null) =>
  !el ||
  el.closest("[data-still]") !== null ||
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Roll({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const start = from.current;
    if (start === value) return;
    if (quiet(ref.current)) {
      from.current = value;
      setShown(value);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 480);
      const v = Math.round(start + (value - start) * (1 - (1 - p) ** 3));
      from.current = v;
      setShown(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <span ref={ref} className="tabular-nums">
      {shown}
    </span>
  );
}

/* ---------------------------------------------------------------- poster */

function Poster({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 150 200"
      role="img"
      aria-label="Poster: a lighthouse under a large pale moon over layered waves"
      className={cn("shrink-0 rounded-[12px]", className)}
    >
      <rect width="150" height="200" fill="#16386E" />
      <rect width="150" height="110" fill="#1D4A8C" />
      <circle cx="96" cy="58" r="34" fill="#B9D2FF" />
      <circle cx="108" cy="50" r="30" fill="#1D4A8C" opacity="0.18" />
      <path d="M40 118 L46 62 L56 62 L62 118z" fill="#EEF3FF" />
      <path d="M43 92 L59 92 L60 102 L42 102z" fill="#2F6FED" />
      <path d="M45 74 L57 74 L58 82 L44 82z" fill="#2F6FED" />
      <rect x="44" y="54" width="14" height="8" rx="1.5" fill="#0B1A33" />
      <path d="M41 54 L51 46 L61 54z" fill="#EEF3FF" />
      <path d="M0 120 C30 108 50 128 80 116 S130 104 150 114 V200 H0z" fill="#2F6FED" />
      <path d="M0 140 C34 128 60 150 96 136 S136 128 150 134 V200 H0z" fill="#1B4EA8" />
      <path d="M0 166 C28 154 58 172 92 160 S134 152 150 158 V200 H0z" fill="#0E2B5C" />
      <path d="M86 132 l14 0 l-3 5 l-9 0z" fill="#EEF3FF" />
      <path d="M93 118 l0 14 l7 -2z" fill="#EEF3FF" />
      <text
        x="12"
        y="186"
        fill="#EEF3FF"
        fontFamily="inherit"
        fontSize="13"
        fontWeight="700"
        letterSpacing="0.5"
      >
        THE QUIET TIDE
      </text>
    </svg>
  );
}

/* ------------------------------------------------------------------ shell */

export function MatineeShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const [day, setDay] = useState(4);
  const [time, setTime] = useState(2);
  const [picked, setPicked] = useState<Seat[]>([
    { r: 3, c: 5 },
    { r: 3, c: 6 },
  ]);
  const [focus, setFocus] = useState<Seat>({ r: 3, c: 5 });
  const [stage, setStage] = useState<"pick" | "paying" | "booked">("pick");
  const [code, setCode] = useState("");
  const seatRefs = useRef(new Map<string, HTMLButtonElement>());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const pickedKeys = new Set(picked.map(key));
  const taken = (r: number, c: number) =>
    !pickedKeys.has(key({ r, c })) && isTaken(r, c, day, time);
  const sorted = [...picked].sort((a, b) => a.r - b.r || a.c - b.c);
  const total = picked.reduce((sum, s) => sum + price(s.r), 0);
  const locked = stage !== "pick";

  const changeShow = (nextDay: number, nextTime: number) => {
    if (locked) return;
    setDay(nextDay);
    setTime(nextTime);
    setPicked([]);
  };

  const toggle = (s: Seat) => {
    if (locked) return;
    const k = key(s);
    if (taken(s.r, s.c)) {
      const el = seatRefs.current.get(k);
      if (el && !quiet(el)) {
        el.animate(
          [
            { transform: "translateX(0)" },
            { transform: "translateX(-3px)" },
            { transform: "translateX(3px)" },
            { transform: "translateX(-2px)" },
            { transform: "translateX(0)" },
          ],
          { duration: 320, easing: "ease-out" },
        );
      }
      return;
    }
    if (pickedKeys.has(k)) {
      setPicked((list) => list.filter((x) => key(x) !== k));
      return;
    }
    if (picked.length >= MAX) {
      notify(`Up to ${MAX} seats per booking`);
      return;
    }
    setPicked((list) => [...list, s]);
  };

  const move = (s: Seat) => {
    const n = {
      r: Math.max(0, Math.min(ROWS.length - 1, s.r)),
      c: Math.max(0, Math.min(COLS - 1, s.c)),
    };
    setFocus(n);
    seatRefs.current.get(key(n))?.focus();
  };

  const onSeatKey = (e: KeyboardEvent, s: Seat) => {
    const step: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };
    if (step[e.key]) {
      e.preventDefault();
      move({ r: s.r + step[e.key][0], c: s.c + step[e.key][1] });
    } else if (e.key === "Home") {
      e.preventDefault();
      move({ r: s.r, c: 0 });
    } else if (e.key === "End") {
      e.preventDefault();
      move({ r: s.r, c: COLS - 1 });
    }
  };

  const buy = () => {
    if (!picked.length || locked) return;
    setStage("paying");
    timer.current = setTimeout(() => {
      setCode(
        `RH-${DAYS[day].d}${ROWS[sorted[0].r]}-${String(1000 + total * 7 + day * 31).slice(-4)}`,
      );
      setStage("booked");
      notify(
        `${picked.length} ${picked.length === 1 ? "ticket" : "tickets"} booked for ${DAYS[day].wd} ${DAYS[day].d}, ${TIMES[time]}`,
      );
    }, 750);
  };

  const again = () => {
    setStage("pick");
    setPicked([]);
  };

  const seatCols =
    "grid grid-cols-[14px_repeat(3,minmax(0,1fr))_8px_repeat(6,minmax(0,1fr))_8px_repeat(3,minmax(0,1fr))_14px] gap-[3px] @xl:grid-cols-[18px_repeat(3,minmax(0,1fr))_14px_repeat(6,minmax(0,1fr))_14px_repeat(3,minmax(0,1fr))_18px] @xl:gap-[5px]";

  return (
    <div className="matinee relative h-[38rem] overflow-hidden bg-[#2D6BE0] font-sans text-[#EEF3FF] dark:bg-[#06101F]">
      <style href="matinee-css" precedence="medium">
        {CSS}
      </style>
      <div
        className="h-full overflow-y-auto p-2 @xl:p-4 @3xl:p-6"
        style={{ scrollbarWidth: "thin" }}
      >
        <div className="drape-enter min-h-full rounded-[20px] bg-[linear-gradient(180deg,#0B1A33,#0E2344)] p-3 ring-1 ring-white/10 @xl:rounded-[24px] @xl:p-5">
          {/* top bar */}
          <header className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Menu"
              className="drape-press grid size-8 shrink-0 place-items-center rounded-full border border-[#22395E] text-[#C4D2EC] hover:bg-[#13284A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6FA0FF]"
            >
              <Menu className="size-4" />
            </button>
            <div className="hidden items-center gap-1.5 @3xl:flex">
              {["New", "From $12", "Drama"].map((c, i) => (
                <span
                  key={c}
                  className="flex h-8 items-center gap-1 rounded-full border border-[#22395E] px-3 text-[12px] font-medium text-[#C4D2EC]"
                >
                  {c}
                  {i === 0 ? <ChevronDown className="size-3.5" /> : null}
                </span>
              ))}
            </div>
            <p className="flex-1 text-left font-heading text-[16px] font-semibold tracking-[-0.01em] @3xl:text-center">
              Reelhouse
            </p>
            <div className="flex items-center gap-1.5">
              {[
                { icon: Ticket, label: "My tickets" },
                { icon: Search, label: "Search films" },
                { icon: Heart, label: "Watchlist" },
              ].map(({ icon: Icon, label }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  className="drape-press hidden size-8 place-items-center rounded-full border border-[#22395E] text-[#C4D2EC] hover:bg-[#13284A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6FA0FF] @xl:grid"
                >
                  <Icon className="size-4" />
                </button>
              ))}
              <span className="grid size-8 place-items-center rounded-full bg-[#2F6FED] text-[11px] font-semibold text-white">
                NA
              </span>
            </div>
          </header>

          {/* date tiles */}
          <div className="mt-4 flex gap-1.5" style={at(1)}>
            <span className="hidden w-11 shrink-0 place-items-center rounded-[10px] border border-[#22395E] bg-[#13284A] text-[#93A6C8] @3xl:grid">
              <CalendarDays className="size-4" />
            </span>
            <div
              role="radiogroup"
              aria-label="Date"
              className="relative grid flex-1 grid-cols-7 gap-1.5"
            >
              <span
                aria-hidden
                className="matinee-slide absolute inset-y-0 rounded-[10px] bg-[#2F6FED]"
                style={{
                  width: "calc((100% - 36px) / 7)",
                  left: `calc(${day} * ((100% - 36px) / 7 + 6px))`,
                }}
              />
              {DAYS.map((d, i) => (
                // biome-ignore lint/a11y/useSemanticElements: styled date tile acting as a radio
                <button
                  key={d.d}
                  type="button"
                  role="radio"
                  aria-checked={day === i}
                  aria-label={`${d.wd} ${d.d} December`}
                  disabled={locked}
                  onClick={() => changeShow(i, time)}
                  className={cn(
                    "matinee-chip relative flex h-14 flex-col items-center justify-center rounded-[10px] border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6FA0FF] disabled:cursor-not-allowed @3xl:h-16",
                    day === i
                      ? "border-transparent text-white"
                      : "border-[#22395E] bg-[#13284A] text-[#EEF3FF] hover:border-[#35558A]",
                  )}
                >
                  <span
                    className={cn(
                      "text-[10px] @xl:text-[11px]",
                      day === i ? "text-white/85" : "text-[#93A6C8]",
                    )}
                  >
                    {d.wd}
                  </span>
                  <span className="text-[15px] leading-tight font-semibold tabular-nums @xl:text-[19px]">
                    {d.d}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-4 @3xl:mt-5 @3xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] @3xl:gap-x-7">
            {/* film card */}
            <section
              aria-label="Film"
              className="drape-enter flex gap-3.5 @3xl:col-start-1 @3xl:row-start-1 @3xl:gap-4"
              style={at(2)}
            >
              <Poster className="w-[78px] @xl:w-[110px] @3xl:w-[132px]" />
              <div className="min-w-0 flex-1">
                <h2 className="font-heading text-[20px] leading-tight font-bold @xl:text-[24px]">
                  The Quiet Tide
                </h2>
                <p className="mt-1 text-[12px] text-[#93A6C8]">2026 · 1h 52m · PG-13</p>
                <p className="mt-2 hidden text-[12.5px] leading-relaxed text-[#B5C3DD] @xl:line-clamp-3 @xl:block">
                  A keeper on a far northern rock counts the ships that never arrive, until one
                  winter a small boat does, carrying a letter addressed to her mother.
                </p>
                <dl className="mt-2.5 grid max-w-[260px] grid-cols-3 gap-2">
                  {[
                    ["Critics", "8.1/10"],
                    ["Audience", "4.4/5"],
                    ["Fresh", "92%"],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-[10.5px] text-[#93A6C8]">{k}</dt>
                      <dd className="flex items-center gap-1 text-[13px] font-semibold tabular-nums">
                        {k === "Critics" ? (
                          <Star className="size-3 fill-[#6FA0FF] text-[#6FA0FF]" />
                        ) : null}
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </section>

            {/* showtimes */}
            <section
              aria-label="Showtime"
              className="drape-enter @3xl:col-start-1 @3xl:row-start-2"
              style={at(3)}
            >
              <p className="flex items-center gap-1.5 text-[11.5px] text-[#93A6C8]">
                <Clock3 className="size-3.5" /> Selected time
              </p>
              <div
                role="radiogroup"
                aria-label="Showtime"
                className="mt-2 grid grid-cols-4 gap-1.5"
              >
                {TIMES.map((t, i) => (
                  // biome-ignore lint/a11y/useSemanticElements: styled showtime chip acting as a radio
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={time === i}
                    disabled={locked}
                    onClick={() => changeShow(day, i)}
                    className={cn(
                      "matinee-chip drape-press h-9 rounded-[10px] border text-[11.5px] font-medium tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6FA0FF] disabled:cursor-not-allowed @xl:text-[12.5px]",
                      time === i
                        ? "border-[#2F6FED] bg-[#13284A] text-white"
                        : "border-[#22395E] bg-[#13284A]/60 text-[#B5C3DD] hover:border-[#35558A] hover:text-white",
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </section>

            {/* seat map */}
            <section
              aria-label="Seat map"
              className="drape-enter @3xl:col-start-2 @3xl:row-span-3 @3xl:row-start-1"
              style={at(4)}
            >
              <div className="relative mx-auto max-w-[460px]">
                <svg aria-hidden viewBox="0 0 400 54" className="w-full">
                  <defs>
                    <linearGradient id="matinee-throw" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#4C86FF" stopOpacity="0.32" />
                      <stop offset="1" stopColor="#4C86FF" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    className="matinee-light"
                    d="M14 22 Q200 -4 386 22 L360 54 Q200 30 40 54z"
                    fill="url(#matinee-throw)"
                  />
                  <path
                    d="M14 22 Q200 -4 386 22"
                    fill="none"
                    stroke="#7EA8FF"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
                <p className="-mt-6 text-center font-mono text-[9.5px] tracking-[0.6em] text-[#93A6C8]">
                  SCREEN
                </p>

                <fieldset
                  key={`${day}-${time}`}
                  className="mt-4 flex flex-col gap-[3px] @xl:gap-[5px] min-w-0 border-0 p-0"
                >
                  <legend className="sr-only">{`Seats for ${DAYS[day].wd} ${DAYS[day].d}, ${TIMES[time]}`}</legend>
                  {ROWS.map((row, r) => (
                    <div key={row} className={seatCols} style={{ "--row": r } as CSSProperties}>
                      <span
                        aria-hidden
                        className="self-center text-center font-mono text-[9.5px] text-[#6F84AA]"
                      >
                        {row}
                      </span>
                      {Array.from({ length: COLS }, (_, c) => {
                        const s = { r, c };
                        const k = key(s);
                        const isPicked = pickedKeys.has(k);
                        const isOff = taken(r, c);
                        const cell = (
                          <span key={k} className="matinee-seed min-w-0">
                            <button
                              ref={(el) => {
                                if (el) seatRefs.current.set(k, el);
                                else seatRefs.current.delete(k);
                              }}
                              type="button"
                              tabIndex={focus.r === r && focus.c === c ? 0 : -1}
                              aria-pressed={isPicked}
                              aria-disabled={isOff || locked}
                              aria-label={`Row ${row}, seat ${c + 1}, $${price(r)}${isOff ? ", taken" : ""}`}
                              onFocus={() => setFocus(s)}
                              onClick={() => toggle(s)}
                              onKeyDown={(e) => onSeatKey(e, s)}
                              className={cn(
                                "matinee-seat grid aspect-square w-full place-items-center rounded-[4px] font-mono text-[8px] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-1 focus-visible:ring-offset-[#0B1A33] @xl:rounded-[5px] @xl:text-[9px]",
                                isPicked
                                  ? "matinee-pick bg-[#2F6FED] text-white"
                                  : isOff
                                    ? "cursor-not-allowed bg-[#0F2140] bg-[repeating-linear-gradient(135deg,rgba(147,166,200,0.14)_0_1.5px,transparent_1.5px_4px)] text-transparent"
                                    : "bg-[#203A63] text-transparent hover:bg-[#2A4A7D] @3xl:text-[#7F95BD]",
                              )}
                            >
                              {c + 1}
                            </button>
                          </span>
                        );
                        if (c === 3 || c === 9)
                          return [<span key={`${k}-aisle`} aria-hidden />, cell];
                        return cell;
                      })}
                      <span
                        aria-hidden
                        className="self-center text-center font-mono text-[9.5px] text-[#6F84AA]"
                      >
                        {row}
                      </span>
                    </div>
                  ))}
                </fieldset>

                <ul className="mt-4 flex items-center justify-center gap-4 text-[11px] text-[#93A6C8]">
                  <li className="flex items-center gap-1.5">
                    <span className="size-3 rounded-[3px] bg-[#2F6FED]" /> Selected
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="size-3 rounded-[3px] bg-[#203A63]" /> Available
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="size-3 rounded-[3px] bg-[#0F2140] bg-[repeating-linear-gradient(135deg,rgba(147,166,200,0.25)_0_1.5px,transparent_1.5px_4px)] ring-1 ring-[#22395E]" />{" "}
                    Reserved
                  </li>
                </ul>
                <p className="mt-2 text-center text-[10.5px] text-[#6F84AA]">
                  Rows A–C $12 · D–F $15 · G–H recliners $18 · arrows and space to pick
                </p>
              </div>
            </section>

            {/* tickets and checkout */}
            <section
              aria-label="Checkout"
              className="drape-enter flex flex-col @3xl:col-start-1 @3xl:row-start-3"
              style={at(5)}
            >
              {stage === "booked" ? (
                <div className="matinee-stub relative overflow-hidden rounded-[14px] bg-[#EEF3FF] text-[#0B1A33]">
                  <div className="flex items-center gap-2 px-4 pt-3.5">
                    <span className="grid size-6 place-items-center rounded-full bg-[#2F6FED] text-white">
                      <Check className="size-3.5" />
                    </span>
                    <p className="text-[14px] font-semibold">You're booked</p>
                    <span className="ml-auto font-mono text-[11px] text-[#4A5D80]">{code}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 px-4 pt-2.5 pb-3.5 text-[12px]">
                    <div>
                      <p className="text-[10.5px] text-[#4A5D80]">Date</p>
                      <p className="font-semibold">
                        {DAYS[day].wd} {DAYS[day].d} Dec
                      </p>
                    </div>
                    <div>
                      <p className="text-[10.5px] text-[#4A5D80]">Time · Hall 2</p>
                      <p className="font-semibold">{TIMES[time]}</p>
                    </div>
                    <div>
                      <p className="text-[10.5px] text-[#4A5D80]">Seats</p>
                      <p className="truncate font-semibold">{sorted.map(key).join(", ")}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-dashed border-[#B9C6DE] px-4 py-2.5">
                    <p className="text-[12px] text-[#4A5D80]">
                      Paid{" "}
                      <span className="font-semibold text-[#0B1A33] tabular-nums">${total}</span>
                    </p>
                    <button
                      type="button"
                      onClick={again}
                      className="drape-press h-8 rounded-full border border-[#B9C6DE] px-3.5 text-[12px] font-medium text-[#0B1A33] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6FED]"
                    >
                      Book another
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="flex items-center gap-1.5 text-[11.5px] text-[#93A6C8]">
                    <Ticket className="size-3.5" /> Selected tickets
                  </p>
                  <ul className="mt-2 grid gap-1.5 @xl:grid-cols-2">
                    {sorted.length === 0 ? (
                      <li className="flex h-10 items-center justify-center rounded-[10px] border border-dashed border-[#22395E] text-[12px] text-[#93A6C8] @xl:col-span-2">
                        Pick seats on the map
                      </li>
                    ) : (
                      sorted.map((s) => (
                        <li
                          key={key(s)}
                          className="matinee-in flex h-10 items-center gap-2.5 rounded-[10px] bg-[#13284A] pr-1 pl-3"
                        >
                          <span className="text-[14px] font-semibold">{ROWS[s.r]}</span>
                          <span className="-ml-1.5 text-[10px] text-[#93A6C8]">row</span>
                          <span className="text-[14px] font-semibold tabular-nums">
                            {String(s.c + 1).padStart(2, "0")}
                          </span>
                          <span className="-ml-1.5 text-[10px] text-[#93A6C8]">seat</span>
                          <span className="ml-auto text-[12.5px] text-[#C4D2EC] tabular-nums">
                            ${price(s.r)}
                          </span>
                          <button
                            type="button"
                            aria-label={`Remove ${key(s)}`}
                            disabled={locked}
                            onClick={() => toggle(s)}
                            className="drape-press grid size-8 place-items-center rounded-full text-[#93A6C8] hover:bg-[#1A3258] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6FA0FF]"
                          >
                            <X className="size-3.5" />
                          </button>
                        </li>
                      ))
                    )}
                  </ul>
                  <div className="mt-4 flex items-end justify-between gap-3 @3xl:mt-auto @3xl:pt-4">
                    <p className="flex items-baseline gap-2">
                      <span className="text-[12px] text-[#93A6C8]">Total –</span>
                      <span className="font-heading text-[30px] leading-none font-bold">
                        $<Roll value={total} />
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={buy}
                      disabled={!picked.length || locked}
                      aria-busy={stage === "paying"}
                      className="drape-press relative h-10 w-[140px] overflow-hidden rounded-full bg-[#2F6FED] text-[13px] font-medium text-white hover:bg-[#3A7BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0E2344] disabled:cursor-not-allowed disabled:bg-[#22395E] disabled:text-[#93A6C8]"
                    >
                      <span
                        aria-hidden
                        className="matinee-pay absolute inset-y-0 left-0 bg-white/20"
                        style={{ width: stage === "paying" ? "100%" : "0%" }}
                      />
                      <span key={stage} className="matinee-swap relative">
                        {stage === "paying" ? "Paying…" : "Buy"}
                      </span>
                    </button>
                  </div>
                </>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
