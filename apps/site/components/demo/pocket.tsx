"use client";

import {
  ArrowRight,
  Coffee,
  Mail,
  PiggyBank,
  Play,
  ShoppingBag,
  Smartphone,
  Star,
  TrainFront,
  Trophy,
  UtensilsCrossed,
  Wifi,
} from "lucide-react";
import {
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Pocket: the launch hero of an invented budgeting app, Tuck. Pastel lavender, a heavy plum
 * headline and a rounded phone that springs between three screens (overview ring, spending,
 * savings goal). Chips pop out around the phone and bob; the email pill morphs into "sent".
 */

const SPRING = "cubic-bezier(0.34, 1.4, 0.64, 1)";
const SPRING_FAST = "cubic-bezier(0.34, 1.56, 0.64, 1)";

const CSS = `
.pocket-track { transition: transform 720ms ${SPRING}; }
.pocket-track[data-drag="true"] { transition: none; }
.pocket-dot { transition: width 420ms ${SPRING}, background-color 180ms ease; }
@keyframes pocket-arc { from { stroke-dasharray: 0 100; } }
.pocket-arc { animation: pocket-arc 900ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes pocket-pop { from { opacity: 0; transform: translateY(10px) scale(0.9); } }
.pocket-pop { animation: pocket-pop 420ms ${SPRING} both; }
@keyframes pocket-fill { from { transform: scaleX(0); } }
.pocket-fill { transform-origin: left; animation: pocket-fill 900ms ${SPRING} 160ms both; }
@keyframes pocket-grow { from { transform: scaleY(0); } }
.pocket-grow { transform-origin: bottom; animation: pocket-grow 520ms ${SPRING} both; }
@keyframes pocket-chip {
  0% { opacity: 0; transform: scale(0.4) translateY(8px); }
  6% { opacity: 1; transform: scale(1.08) translateY(0); }
  10% { transform: scale(1); }
  84% { opacity: 1; transform: scale(1); }
  92%, 100% { opacity: 0; transform: scale(0.6) translateY(6px); }
}
.pocket-chip { animation: pocket-chip 9s ${SPRING_FAST} infinite both; }
.pocket-chip:hover, .pocket-chip:focus-within { animation-play-state: paused; }
@keyframes pocket-bob { 50% { transform: translateY(-6px) rotate(var(--pocket-tilt, 0deg)); } }
.pocket-bob { animation: pocket-bob 3.2s ease-in-out infinite; transform: rotate(var(--pocket-tilt, 0deg)); }
@keyframes pocket-shake {
  20%, 60% { transform: translateX(-7px); }
  40%, 80% { transform: translateX(7px); }
}
.pocket-shake { animation: pocket-shake 380ms ease both; }
@keyframes pocket-morph { from { opacity: 0; transform: scale(0.94); } }
.pocket-morph { animation: pocket-morph 420ms ${SPRING} both; }
@keyframes pocket-tick { from { stroke-dashoffset: 24; } to { stroke-dashoffset: 0; } }
.pocket-tick { stroke-dasharray: 24; animation: pocket-tick 420ms ease-out 140ms both; }
@keyframes pocket-float { 50% { transform: translateY(-8px); } }
.pocket-float { animation: pocket-float 6s ease-in-out infinite; }
.pocket-store { transition: transform 180ms ${SPRING_FAST}, background-color 180ms ease; }
.pocket-store:hover { transform: translateY(-3px); }
@media (prefers-reduced-motion: reduce) {
  .pocket-arc, .pocket-pop, .pocket-fill, .pocket-grow, .pocket-chip, .pocket-bob, .pocket-shake,
  .pocket-morph, .pocket-tick, .pocket-float { animation: none; }
  .pocket-track, .pocket-dot, .pocket-store { transition: none; }
}
`;

/* ---------------------------------------------------------------- screens */

const SLICES = [
  { label: "Home", pct: 42, color: "#6A3DF5", dark: "#A68BFF" },
  { label: "Food", pct: 24, color: "#F0B429", dark: "#FFD45C" },
  { label: "Travel", pct: 14, color: "#2BB3A3", dark: "#56D9C8" },
  { label: "Fun", pct: 10, color: "#F2709C", dark: "#FF9BBE" },
];

function Overview({ live }: { live: number }) {
  let start = 0;
  return (
    <div className="flex h-full flex-col px-4 pt-2 pb-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold text-muted-foreground">Good morning</p>
          <p className="text-[14px] font-extrabold tracking-[-0.02em]">Mira</p>
        </div>
        <span className="grid size-7 place-items-center rounded-full bg-[#FFE27A] text-[10px] font-extrabold text-[#1E1036]">
          MK
        </span>
      </div>
      <div key={live} className="relative mx-auto mt-3 size-[150px]">
        <svg viewBox="0 0 42 42" className="size-full -rotate-90" aria-hidden>
          <circle
            cx="21"
            cy="21"
            r="15.9"
            fill="none"
            className="stroke-foreground/[0.07]"
            strokeWidth="5"
          />
          {SLICES.map((s, i) => {
            const off = start;
            start += s.pct;
            return (
              <g key={s.label}>
                <circle
                  cx="21"
                  cy="21"
                  r="15.9"
                  fill="none"
                  pathLength={100}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={`${s.pct - 1.6} 100`}
                  strokeDashoffset={-off}
                  className="pocket-arc dark:hidden"
                  stroke={s.color}
                  style={{ animationDelay: `${i * 110}ms` }}
                />
                <circle
                  cx="21"
                  cy="21"
                  r="15.9"
                  fill="none"
                  pathLength={100}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={`${s.pct - 1.6} 100`}
                  strokeDashoffset={-off}
                  className="pocket-arc hidden dark:inline"
                  stroke={s.dark}
                  style={{ animationDelay: `${i * 110}ms` }}
                />
              </g>
            );
          })}
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          <p className="text-[9px] font-semibold text-muted-foreground">left to spend</p>
          <p className="text-[19px] font-extrabold tracking-[-0.03em]">€1,240</p>
          <p className="font-mono text-[8.5px] text-muted-foreground">of €2,000</p>
        </div>
      </div>
      <ul className="mt-auto grid grid-cols-2 gap-1.5">
        {SLICES.map((s, i) => (
          <li
            key={`${live}-${s.label}`}
            className="pocket-pop flex items-center gap-1.5 rounded-[12px] bg-foreground/[0.04] px-2 py-1.5"
            style={{ animationDelay: `${300 + i * 70}ms` }}
          >
            <span className="size-2 rounded-full" style={{ background: s.color }} aria-hidden />
            <span className="text-[10px] font-semibold">{s.label}</span>
            <span className="ml-auto font-mono text-[9px] text-muted-foreground">{s.pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const SPENDS = [
  {
    icon: Coffee,
    name: "Pilar Café",
    cat: "Food",
    amt: "3.40",
    tint: "bg-[#FFF1C2] text-[#7A5A00] dark:bg-[#3A3014] dark:text-[#FFD45C]",
  },
  {
    icon: TrainFront,
    name: "Metro top-up",
    cat: "Travel",
    amt: "20.00",
    tint: "bg-[#D5F3EF] text-[#11695F] dark:bg-[#13332F] dark:text-[#56D9C8]",
  },
  {
    icon: ShoppingBag,
    name: "Greenway Market",
    cat: "Food",
    amt: "46.15",
    tint: "bg-[#FFF1C2] text-[#7A5A00] dark:bg-[#3A3014] dark:text-[#FFD45C]",
  },
  {
    icon: Wifi,
    name: "Fibrelink",
    cat: "Home",
    amt: "29.99",
    tint: "bg-[#E6DEFF] text-[#4B23C9] dark:bg-[#2A1D52] dark:text-[#C2B0FF]",
  },
  {
    icon: UtensilsCrossed,
    name: "Nonna's Table",
    cat: "Fun",
    amt: "34.80",
    tint: "bg-[#FDE0EA] text-[#A1264F] dark:bg-[#3D1A27] dark:text-[#FF9BBE]",
  },
];

const WEEK = [38, 64, 22, 80, 46, 92, 30];

function Spending({ live }: { live: number }) {
  return (
    <div className="flex h-full flex-col px-4 pt-2 pb-3">
      <p className="text-[14px] font-extrabold tracking-[-0.02em]">This week</p>
      <div key={`w${live}`} className="mt-2 flex h-14 items-end gap-1.5">
        {WEEK.map((h, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed week of bars
            key={i}
            className={cn(
              "pocket-grow flex-1 rounded-[5px]",
              i === 5 ? "bg-primary" : "bg-primary/20",
            )}
            style={{ height: `${h}%`, animationDelay: `${i * 50}ms` }}
          />
        ))}
      </div>
      <div className="mt-1 flex justify-between font-mono text-[8px] text-muted-foreground">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: weekday initials repeat
          <span key={i} className="flex-1 text-center">
            {d}
          </span>
        ))}
      </div>
      <ul className="mt-3 flex flex-col gap-1">
        {SPENDS.map((s, i) => (
          <li
            key={`${live}-${s.name}`}
            className="pocket-pop flex items-center gap-2 rounded-[12px] py-1"
            style={{ animationDelay: `${180 + i * 70}ms` }}
          >
            <span className={cn("grid size-7 shrink-0 place-items-center rounded-[10px]", s.tint)}>
              <s.icon className="size-3.5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[11px] font-bold">{s.name}</span>
              <span className="block text-[9px] text-muted-foreground">{s.cat}</span>
            </span>
            <span className="font-mono text-[10px] font-semibold">−€{s.amt}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Goal({ live }: { live: number }) {
  return (
    <div className="flex h-full flex-col px-4 pt-2 pb-3">
      <p className="text-[14px] font-extrabold tracking-[-0.02em]">Savings</p>
      <div className="mt-3 rounded-[20px] bg-[#1E1036] p-3.5 text-[#F1ECFF] dark:bg-[#2A1D52]">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-full bg-[#FFE27A] text-[#1E1036]">
            <PiggyBank className="size-4" />
          </span>
          <div>
            <p className="text-[11px] font-bold">Porto weekend</p>
            <p className="text-[9px] text-[#C9BEEA]">by 14 March</p>
          </div>
        </div>
        <p className="mt-3 text-[22px] font-extrabold tracking-[-0.03em]">
          €640 <span className="text-[11px] font-semibold text-[#C9BEEA]">of €800</span>
        </p>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/15">
          <div key={live} className="pocket-fill h-full w-[80%] rounded-full bg-[#FFE27A]" />
        </div>
        <p className="mt-1.5 font-mono text-[9px] text-[#C9BEEA]">80% · €160 to go</p>
      </div>
      <ul className="mt-3 flex flex-col gap-2">
        {[
          { t: "Round-ups this week", v: "+€6.85" },
          { t: "Auto-save on payday", v: "+€50.00" },
          { t: "Skipped a takeaway", v: "+€14.00" },
        ].map((r, i) => (
          <li
            key={`${live}-${r.t}`}
            className="pocket-pop flex items-center justify-between border-b border-foreground/[0.07] pb-2 text-[10.5px] last:border-0"
            style={{ animationDelay: `${260 + i * 80}ms` }}
          >
            <span className="font-semibold">{r.t}</span>
            <span className="font-mono font-semibold text-[#1F8A5B] dark:text-[#5FD39A]">
              {r.v}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const SCREENS = [
  { label: "Overview", el: Overview },
  { label: "Spending", el: Spending },
  { label: "Savings goal", el: Goal },
];

/* ------------------------------------------------------------------ phone */

function Phone() {
  const ref = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [hover, setHover] = useState(false);
  const [seen, setSeen] = useState([0, 0, 0]);
  const startX = useRef<number | null>(null);
  const pointer = useRef<number | null>(null);

  const go = (n: number) => {
    const next = (n + SCREENS.length) % SCREENS.length;
    setIdx(next);
    setSeen((s) => s.map((v, i) => (i === next ? v + 1 : v)));
  };

  // the phone moves on its own until someone touches it
  // biome-ignore lint/correctness/useExhaustiveDependencies: restart the clock on every change
  useEffect(() => {
    const el = ref.current;
    if (!el || el.closest("[data-still]")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (hover || dragging) return;
    const t = setTimeout(() => go(idx + 1), 3600);
    return () => clearTimeout(t);
  }, [idx, hover, dragging]);

  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    startX.current = e.clientX;
    pointer.current = e.pointerId;
    setDragging(true);
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (startX.current === null) return;
    const dx = e.clientX - startX.current;
    if (Math.abs(dx) > 4 && !e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const edge = (idx === 0 && dx > 0) || (idx === SCREENS.length - 1 && dx < 0);
    setDrag(edge ? dx * 0.3 : dx);
  };
  const up = () => {
    if (startX.current === null) return;
    if (drag < -40) go(Math.min(idx + 1, SCREENS.length - 1));
    else if (drag > 40) go(Math.max(idx - 1, 0));
    startX.current = null;
    setDrag(0);
    setDragging(false);
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: hover only pauses the auto-advance
    <div
      ref={ref}
      className="relative w-[236px] @xl:w-[252px]"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="rounded-[44px] bg-[#1E1036] p-[9px] shadow-[0_2px_4px_rgba(30,16,54,0.18),0_30px_50px_-24px_rgba(30,16,54,0.55)] dark:bg-[#0A0614] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_30px_50px_-24px_rgba(0,0,0,0.8)]">
        <section
          aria-roledescription="carousel"
          aria-label="Tuck app screens"
          className="relative overflow-hidden rounded-[35px] bg-card"
        >
          {/* status bar */}
          <div className="flex h-9 items-center justify-between px-6 pt-1 font-mono text-[9px] font-semibold">
            <span>9:41</span>
            <span className="h-[18px] w-[62px] rounded-full bg-[#1E1036] dark:bg-black" />
            <span className="flex items-center gap-1">
              <Wifi className="size-2.5" />
              <span className="h-[7px] w-[14px] rounded-[2px] border border-current p-[1px]">
                <span className="block h-full w-2/3 rounded-[1px] bg-current" />
              </span>
            </span>
          </div>
          <div
            className="h-[392px] touch-pan-y overflow-hidden select-none @xl:h-[412px]"
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
          >
            <div
              className="pocket-track flex h-full"
              data-drag={dragging}
              style={{ transform: `translateX(calc(${-idx * 100}% + ${drag}px))` }}
            >
              {SCREENS.map((s, i) => (
                <div key={s.label} className="h-full w-full shrink-0" aria-hidden={i !== idx}>
                  <s.el live={seen[i]} />
                </div>
              ))}
            </div>
          </div>
          {/* home indicator */}
          <div className="flex justify-center pb-2">
            <span className="h-1 w-20 rounded-full bg-foreground/25" />
          </div>
        </section>
      </div>

      {/* dots, keyboard friendly */}
      <div
        role="tablist"
        aria-label="Choose a screen"
        className="mt-4 flex items-center justify-center gap-1.5"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(idx + 1);
          if (e.key === "ArrowLeft") go(idx - 1);
        }}
      >
        {SCREENS.map((s, i) => (
          <button
            key={s.label}
            type="button"
            role="tab"
            aria-selected={i === idx}
            aria-label={s.label}
            tabIndex={i === idx ? 0 : -1}
            onClick={() => go(i)}
            className="grid h-6 place-items-center rounded-full px-0.5 outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span
              className={cn(
                "pocket-dot block h-2 rounded-full",
                i === idx ? "w-6 bg-primary" : "w-2 bg-foreground/20 hover:bg-foreground/35",
              )}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ chips */

const CHIPS = [
  {
    icon: Coffee,
    label: "Coffee",
    value: "−€3.40",
    tint: "bg-[#FFF1C2] text-[#7A5A00] dark:bg-[#3A3014] dark:text-[#FFD45C]",
    pos: "left-0 top-[16%] @xl:-left-6",
    tilt: "-4deg",
    delay: 0,
  },
  {
    icon: Trophy,
    label: "Goal reached",
    value: "Porto",
    tint: "bg-[#D9F5E6] text-[#17704A] dark:bg-[#123325] dark:text-[#5FD39A]",
    pos: "right-0 top-[44%] @xl:-right-8",
    tilt: "3deg",
    delay: -3,
  },
  {
    icon: ShoppingBag,
    label: "Groceries",
    value: "−€46.15",
    tint: "bg-[#E6DEFF] text-[#4B23C9] dark:bg-[#2A1D52] dark:text-[#C2B0FF]",
    pos: "left-1 bottom-[20%] @xl:-left-10",
    tilt: "-2deg",
    delay: -6,
  },
];

function Chips() {
  return (
    <>
      {CHIPS.map((c) => (
        <div
          key={c.label}
          className={cn("pocket-chip absolute z-10", c.pos)}
          style={{ animationDelay: `${c.delay}s` }}
        >
          <div
            className="pocket-bob flex h-10 items-center gap-2 rounded-full bg-card py-1 pr-3.5 pl-1.5 shadow-[0_1px_2px_rgba(30,16,54,0.08),0_10px_24px_-10px_rgba(30,16,54,0.35)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_10px_24px_-10px_rgba(0,0,0,0.7)]"
            style={{ ["--pocket-tilt" as string]: c.tilt, animationDelay: `${c.delay * 0.4}s` }}
          >
            <span className={cn("grid size-7 place-items-center rounded-full", c.tint)}>
              <c.icon className="size-3.5" />
            </span>
            <span className="text-[12px] leading-none font-bold whitespace-nowrap">
              {c.label}
              <span className="ml-1.5 font-mono text-[11px] font-semibold text-muted-foreground">
                {c.value}
              </span>
            </span>
          </div>
        </div>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ email */

function LinkForm() {
  const notify = useContext(NotifyContext);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [shake, setShake] = useState(0);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setShake((n) => n + 1);
      return;
    }
    setState("busy");
    timers.current.push(
      window.setTimeout(() => {
        setState("sent");
        notify(`Download link sent to ${email}`);
      }, 800),
    );
  };

  if (state === "sent") {
    return (
      <div className="pocket-morph flex h-14 w-full max-w-[25rem] items-center gap-3 rounded-full bg-card pr-2 pl-2 shadow-[0_1px_2px_rgba(30,16,54,0.06)]">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#1F8A5B] text-white dark:bg-[#5FD39A] dark:text-[#0B2418]">
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
            <path
              d="M5 12.5l4.5 4.5L19 7.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pocket-tick"
            />
          </svg>
        </span>
        <p className="min-w-0 flex-1 text-[13px] leading-tight" aria-live="polite">
          <span className="block font-bold">Link on its way</span>
          <span className="block truncate text-muted-foreground">{email}</span>
        </p>
        <button
          type="button"
          onClick={() => {
            setState("idle");
            setEmail("");
          }}
          className="drape-press h-10 shrink-0 rounded-full px-4 text-[13px] font-bold text-primary transition-colors hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
        >
          Change
        </button>
      </div>
    );
  }

  return (
    <form
      key={shake}
      onSubmit={submit}
      noValidate
      className={cn(
        "flex h-14 w-full max-w-[25rem] items-center gap-1 rounded-full bg-card p-1.5 pl-4 shadow-[0_1px_2px_rgba(30,16,54,0.06)] transition-shadow focus-within:ring-2 focus-within:ring-primary",
        shake > 0 && "pocket-shake ring-2 ring-[#C8323F] dark:ring-[#FF8C96]",
      )}
    >
      <Mail className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      <label htmlFor="pocket-email" className="sr-only">
        Email address
      </label>
      <input
        id="pocket-email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@email.com"
        autoComplete="off"
        className="min-w-0 flex-1 bg-transparent px-1.5 text-[14px] font-medium outline-none placeholder:text-muted-foreground"
      />
      <button
        type="submit"
        disabled={state === "busy"}
        className="drape-press inline-flex h-full shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 text-[13px] font-bold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:outline-none @xl:px-5"
      >
        {state === "busy" ? (
          <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
        ) : (
          <>
            Get the link
            <ArrowRight className="size-4" />
          </>
        )}
      </button>
    </form>
  );
}

/* ------------------------------------------------------------------ shell */

function StoreButton({
  icon: Icon,
  small,
  big,
  onClick,
}: {
  icon: typeof Smartphone;
  small: string;
  big: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${small} ${big}`}
      className="pocket-store drape-press flex h-[52px] items-center gap-2.5 rounded-[18px] bg-[#1E1036] pr-5 pl-3.5 text-left text-[#F1ECFF] hover:bg-[#2C1A4D] focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none dark:bg-[#F1ECFF] dark:text-[#1E1036] dark:hover:bg-white"
    >
      <Icon className="size-5" />
      <span>
        <span className="block text-[10px] leading-tight font-semibold opacity-75">{small}</span>
        <span className="block text-[15px] leading-tight font-extrabold tracking-[-0.01em]">
          {big}
        </span>
      </span>
    </button>
  );
}

export function PocketShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="pocket-css" precedence="medium">
        {CSS}
      </style>
      <div className="absolute inset-0 overflow-x-hidden overflow-y-auto [scrollbar-width:thin]">
        <div className="mx-auto grid max-w-[1060px] gap-8 px-5 pt-8 pb-10 @xl:px-8 @3xl:min-h-full @3xl:grid-cols-[1.08fr_1fr] @3xl:items-center @3xl:gap-6 @3xl:px-12 @3xl:py-8">
          {/* copy */}
          <div className="min-w-0">
            <p
              className="drape-enter inline-flex h-8 items-center gap-2 rounded-full bg-card pr-3.5 pl-1 text-[12px] font-bold"
              style={at(0)}
            >
              <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] text-primary-foreground">
                New
              </span>
              Tuck 2.0 is out on phones
            </p>
            <h2
              className="drape-enter mt-5 font-heading text-[38px] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance @xl:text-[48px] @4xl:text-[54px]"
              style={at(1)}
            >
              Spend kindly.{" "}
              <span className="relative whitespace-nowrap">
                <span
                  aria-hidden
                  className="absolute inset-x-[-0.08em] bottom-[0.06em] h-[0.42em] -rotate-1 rounded-[0.12em] bg-[#FFE27A] dark:bg-[#6A3DF5]"
                />
                <span className="relative">Save</span>
              </span>{" "}
              without thinking.
            </h2>
            <p
              className="drape-enter mt-4 max-w-[27rem] text-[15px] leading-relaxed font-medium text-muted-foreground"
              style={at(2)}
            >
              Tuck sorts every tap into envelopes, rounds up the change and nudges it into the trip
              you keep putting off.
            </p>

            <div className="drape-enter mt-6 flex flex-wrap gap-2.5" style={at(3)}>
              <StoreButton
                icon={Smartphone}
                small="Download for"
                big="iPhone"
                onClick={() => notify("Opening Tuck for iPhone")}
              />
              <StoreButton
                icon={Play}
                small="Get it for"
                big="Android"
                onClick={() => notify("Opening Tuck for Android")}
              />
            </div>

            <div className="drape-enter mt-5" style={at(4)}>
              <p className="mb-2 text-[12px] font-bold text-muted-foreground">
                Or text yourself the link
              </p>
              <LinkForm />
            </div>

            <div
              className="drape-enter mt-6 flex flex-wrap items-center gap-x-3 gap-y-2"
              style={at(5)}
            >
              <div className="flex -space-x-2" aria-hidden>
                {[
                  ["AO", "bg-[#FFE27A] text-[#1E1036]"],
                  ["JR", "bg-[#6A3DF5] text-white"],
                  ["SK", "bg-[#2BB3A3] text-[#06302B]"],
                  ["LM", "bg-[#F2709C] text-[#3D0A1E]"],
                ].map(([n, c]) => (
                  <span
                    key={n}
                    className={cn(
                      "grid size-8 place-items-center rounded-full text-[10px] font-extrabold ring-[3px] ring-background",
                      c,
                    )}
                  >
                    {n}
                  </span>
                ))}
              </div>
              <div>
                <p className="flex items-center gap-0.5" role="img" aria-label="Rated 4.9 out of 5">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star
                      key={i}
                      className="size-3.5 fill-[#F0B429] text-[#F0B429] dark:fill-[#FFD45C] dark:text-[#FFD45C]"
                    />
                  ))}
                  <span className="ml-1 text-[13px] font-extrabold">4.9</span>
                </p>
                <p className="text-[12px] font-semibold text-muted-foreground">
                  from 38,200 reviews
                </p>
              </div>
            </div>
          </div>

          {/* phone */}
          <div className="drape-enter relative flex justify-center" style={at(2)}>
            <div className="relative flex w-full max-w-[360px] justify-center pt-2">
              <div aria-hidden className="absolute inset-x-0 top-[8%] flex justify-center">
                <div className="pocket-float size-[300px] rounded-full bg-[#FFE27A] @xl:size-[340px] dark:bg-[#2A1D52]" />
              </div>
              <div className="relative">
                <Phone />
              </div>
              <div aria-hidden className="contents">
                <Chips />
              </div>
              <span className="sr-only">
                Coffee minus 3.40 euro, Porto goal reached, groceries minus 46.15 euro
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
