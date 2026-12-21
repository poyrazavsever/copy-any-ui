"use client";

import { ArrowLeftRight, Check, Loader2, Minus, Plus, Search } from "lucide-react";
import { type ReactNode, useContext, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Atlas: the hero of a flight search product. Warm grey page, a black boarding pass with huge
 * airport codes that roll letter by letter, a dashed arc with a plane flying along it, a search
 * pill, and fare results that slide up and stamp the pass when chosen.
 */

const CSS = `
.atlas-flip {
  display: inline-block;
  animation: atlas-flip 120ms cubic-bezier(0.3, 0.7, 0.2, 1) both;
  transform-origin: 50% 55%;
}
@keyframes atlas-flip {
  from { transform: perspective(300px) rotateX(-75deg); opacity: 0.35; }
}
.atlas-pass-in {
  animation: atlas-pass 760ms cubic-bezier(0.2, 0.8, 0.2, 1) 160ms both;
}
.atlas-pass {
  transition: transform 280ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.atlas-pass:hover { transform: rotate(-0.8deg) translateY(-3px); }
@keyframes atlas-pass {
  from { transform: translateY(28px) rotate(2.5deg); opacity: 0; }
}
.atlas-draw {
  animation: atlas-draw 900ms cubic-bezier(0.2, 0.8, 0.2, 1) 200ms both;
}
@keyframes atlas-draw {
  from { stroke-dashoffset: 1; }
}
.atlas-plane {
  offset-rotate: auto;
  offset-distance: 56%;
  animation: atlas-fly 4.8s cubic-bezier(0.45, 0, 0.55, 1) 1.1s infinite;
}
@keyframes atlas-fly {
  0% { offset-distance: 0%; opacity: 0; }
  10% { opacity: 1; }
  88% { opacity: 1; }
  100% { offset-distance: 100%; opacity: 0; }
}
.atlas-swap { transition: transform 420ms cubic-bezier(0.2, 0.8, 0.2, 1); }
.atlas-spin { animation: atlas-spin 700ms linear infinite; }
@keyframes atlas-spin { to { transform: rotate(360deg); } }
.atlas-rise {
  animation: atlas-rise 520ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
  animation-delay: calc(var(--drape-index, 0) * 90ms);
}
@keyframes atlas-rise {
  from { transform: translateY(18px); opacity: 0; }
}
.atlas-stamp {
  animation: atlas-stamp 420ms cubic-bezier(0.3, 1.5, 0.5, 1) both;
}
@keyframes atlas-stamp {
  from { transform: rotate(-24deg) scale(1.9); opacity: 0; }
}
.atlas-pop { animation: atlas-pop 280ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
@keyframes atlas-pop {
  from { transform: translateY(5px); opacity: 0; }
}
.atlas-pulse { animation: atlas-pulse 1.6s ease-in-out infinite; }
@keyframes atlas-pulse { 50% { opacity: 0.25; } }
@media (prefers-reduced-motion: reduce) {
  .atlas-flip, .atlas-pass-in, .atlas-draw, .atlas-plane, .atlas-spin, .atlas-rise,
  .atlas-stamp, .atlas-pop, .atlas-pulse { animation: none; }
  .atlas-pass, .atlas-swap { transition: none; }
  .atlas-pass:hover { transform: none; }
}
`;

/* ------------------------------------------------------------------ data */

type Fare = {
  id: string;
  carrier: string;
  flight: string;
  dep: string;
  arr: string;
  dur: string;
  stops: string;
  price: number;
  tag?: string;
};

type Route = {
  key: string;
  a: string;
  aCity: string;
  b: string;
  bCity: string;
  gate: string;
  seat: string;
  fares: Fare[];
};

const ROUTES: Route[] = [
  {
    key: "lis-osl",
    a: "LIS",
    aCity: "Lisbon",
    b: "OSL",
    bCity: "Oslo",
    gate: "B14",
    seat: "14A",
    fares: [
      {
        id: "a",
        carrier: "Longhaul Air",
        flight: "LH 0417",
        dep: "07:40",
        arr: "12:15",
        dur: "4h 35m",
        stops: "Direct",
        price: 212,
        tag: "Fastest",
      },
      {
        id: "b",
        carrier: "Nordwind",
        flight: "NW 2280",
        dep: "10:05",
        arr: "16:20",
        dur: "6h 15m",
        stops: "1 stop · AMS",
        price: 168,
        tag: "Cheapest",
      },
      {
        id: "c",
        carrier: "Longhaul Air",
        flight: "LH 0421",
        dep: "18:30",
        arr: "23:05",
        dur: "4h 35m",
        stops: "Direct",
        price: 236,
      },
    ],
  },
  {
    key: "mex-yvr",
    a: "MEX",
    aCity: "Mexico City",
    b: "YVR",
    bCity: "Vancouver",
    gate: "C03",
    seat: "22F",
    fares: [
      {
        id: "a",
        carrier: "Pacific Arc",
        flight: "PA 0662",
        dep: "06:55",
        arr: "10:40",
        dur: "5h 45m",
        stops: "Direct",
        price: 284,
        tag: "Fastest",
      },
      {
        id: "b",
        carrier: "Longhaul Air",
        flight: "LH 1903",
        dep: "09:20",
        arr: "15:55",
        dur: "8h 35m",
        stops: "1 stop · LAX",
        price: 219,
        tag: "Cheapest",
      },
      {
        id: "c",
        carrier: "Pacific Arc",
        flight: "PA 0670",
        dep: "21:10",
        arr: "00:55",
        dur: "5h 45m",
        stops: "Direct",
        price: 301,
      },
    ],
  },
  {
    key: "hnd-hel",
    a: "HND",
    aCity: "Tokyo",
    b: "HEL",
    bCity: "Helsinki",
    gate: "112",
    seat: "31K",
    fares: [
      {
        id: "a",
        carrier: "Meridian",
        flight: "MD 0074",
        dep: "01:30",
        arr: "05:45",
        dur: "13h 15m",
        stops: "Direct",
        price: 744,
        tag: "Fastest",
      },
      {
        id: "b",
        carrier: "Longhaul Air",
        flight: "LH 3310",
        dep: "11:00",
        arr: "19:35",
        dur: "15h 35m",
        stops: "1 stop · DOH",
        price: 612,
        tag: "Cheapest",
      },
      {
        id: "c",
        carrier: "Meridian",
        flight: "MD 0078",
        dep: "22:50",
        arr: "03:05",
        dur: "13h 15m",
        stops: "Direct",
        price: 781,
      },
    ],
  },
  {
    key: "cpt-kef",
    a: "CPT",
    aCity: "Cape Town",
    b: "KEF",
    bCity: "Reykjavík",
    gate: "A07",
    seat: "09C",
    fares: [
      {
        id: "a",
        carrier: "Longhaul Air",
        flight: "LH 5502",
        dep: "08:15",
        arr: "21:50",
        dur: "15h 35m",
        stops: "1 stop · LHR",
        price: 689,
        tag: "Fastest",
      },
      {
        id: "b",
        carrier: "Nordwind",
        flight: "NW 4471",
        dep: "13:40",
        arr: "09:10",
        dur: "21h 30m",
        stops: "2 stops",
        price: 538,
        tag: "Cheapest",
      },
      {
        id: "c",
        carrier: "Meridian",
        flight: "MD 2215",
        dep: "19:05",
        arr: "10:25",
        dur: "17h 20m",
        stops: "1 stop · FRA",
        price: 702,
      },
    ],
  },
];

const DATES = ["12 – 19 Mar", "3 – 17 Apr", "28 May – 4 Jun"];

/* ---------------------------------------------------- rolling airport codes */

const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const MAX_STEPS = 9;
const LAG = 3;

/** Steps each letter forward through the alphabet to its target, left to right. */
function useRoll(target: string) {
  const [shown, setShown] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    const from = current.current;
    if (from === target) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      current.current = target;
      setShown(target);
      return;
    }
    const seqs = target.split("").map((t, i) => {
      const f = from[i] ?? t;
      const a = ABC.indexOf(f);
      const b = ABC.indexOf(t);
      if (a < 0 || b < 0 || a === b) return [t];
      const dist = (b - a + 26) % 26;
      const start = dist > MAX_STEPS ? (b - MAX_STEPS + 26) % 26 : a;
      const steps = Math.min(dist, MAX_STEPS);
      return Array.from({ length: steps + 1 }, (_, k) => ABC[(start + k) % 26]);
    });
    let n = 0;
    const id = setInterval(() => {
      n += 1;
      let done = true;
      const next = seqs
        .map((seq, i) => {
          const k = Math.max(0, Math.min(seq.length - 1, n - i * LAG));
          if (k < seq.length - 1) done = false;
          return seq[k];
        })
        .join("");
      current.current = next;
      setShown(next);
      if (done) clearInterval(id);
    }, 55);
    return () => clearInterval(id);
  }, [target]);
  return shown;
}

function Code({ code, label }: { code: string; label: string }) {
  const shown = useRoll(code);
  return (
    <span
      role="img"
      aria-label={label}
      className="flex font-heading text-[46px] leading-none font-extrabold tracking-[-0.02em] @xl:text-[60px] @4xl:text-[64px]"
    >
      {shown.split("").map((ch, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed three-letter cells
          key={i}
          className="relative inline-flex w-[0.68em] justify-center overflow-hidden"
        >
          <span key={ch} className="atlas-flip">
            {ch}
          </span>
          <span
            aria-hidden
            className="absolute inset-x-0 top-[52%] h-px bg-[#161513] dark:bg-[#EDE9E1]"
          />
        </span>
      ))}
    </span>
  );
}

/* ------------------------------------------------------------- the arc */

function Arc({ routeKey }: { routeKey: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(120);
  const mask = `atlas-arc-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(40, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const h = 40;
  const d = `M 6 ${h - 4} Q ${w / 2} ${-h * 0.55} ${w - 6} ${h - 4}`;
  return (
    <div ref={box} aria-hidden className="relative mx-2 h-10 min-w-0 flex-1 self-center @xl:mx-4">
      <svg
        key={routeKey}
        aria-hidden
        width={w}
        height={h}
        className="absolute inset-0 overflow-visible"
      >
        <defs>
          <mask id={mask} maskUnits="userSpaceOnUse">
            <path
              d={d}
              pathLength={1}
              fill="none"
              stroke="#fff"
              strokeWidth={4}
              strokeDasharray="1 1"
              className="atlas-draw"
            />
          </mask>
        </defs>
        <path
          d={d}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.4}
          strokeWidth={1.5}
          strokeDasharray="3 5"
          strokeLinecap="round"
          mask={`url(#${mask})`}
        />
        <circle cx={6} cy={h - 4} r={3} fill="currentColor" />
        <circle cx={w - 6} cy={h - 4} r={3} fill="none" stroke="currentColor" strokeWidth={1.5} />
      </svg>
      <span
        key={`p-${routeKey}`}
        className="atlas-plane absolute top-0 left-0 block size-4 text-[#FF5A1F] dark:text-[#E0430B]"
        style={{ offsetPath: `path("${d}")`, offsetAnchor: "center" }}
      >
        <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
          <path
            fill="currentColor"
            d="M15.5 8c0-.6-.6-1-1.3-1H10L6.4 1.2H4.8L6.6 7H3.2L2 5.2H.8L1.6 8 .8 10.8H2L3.2 9h3.4l-1.8 5.8h1.6L10 9h4.2c.7 0 1.3-.4 1.3-1Z"
          />
        </svg>
      </span>
    </div>
  );
}

/* ----------------------------------------------------------- the barcode */

function Barcode({ seed }: { seed: string }) {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const bars: Array<{ x: number; w: number }> = [];
  let x = 0;
  for (let i = 0; i < 54; i++) {
    h = (h * 1103515245 + 12345) >>> 0;
    const w = 1 + ((h >>> 16) % 3);
    const gap = 1 + ((h >>> 20) % 2);
    bars.push({ x, w });
    x += w + gap;
  }
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${x} 30`}
      preserveAspectRatio="none"
      className="h-8 w-full text-current"
    >
      {bars.map((b) => (
        <rect key={b.x} x={b.x} y={0} width={b.w} height={30} fill="currentColor" />
      ))}
    </svg>
  );
}

/* ---------------------------------------------------------- boarding pass */

function Field({ label, value, align }: { label: string; value: string; align?: "end" }) {
  return (
    <div className={cn("min-w-0", align === "end" && "text-right")}>
      <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#9C978D] uppercase dark:text-[#6B665D]">
        {label}
      </p>
      <p className="mt-1 truncate font-mono text-[13px] font-medium tabular-nums @xl:text-[14px]">
        <span key={value} className="atlas-pop inline-block">
          {value}
        </span>
      </p>
    </div>
  );
}

function Pass({
  route,
  flipped,
  fare,
  booked,
}: {
  route: Route;
  flipped: boolean;
  fare: Fare;
  booked: boolean;
}) {
  const from = flipped ? route.b : route.a;
  const to = flipped ? route.a : route.b;
  const fromCity = flipped ? route.bCity : route.aCity;
  const toCity = flipped ? route.aCity : route.bCity;
  return (
    <article
      aria-label={`Boarding pass, ${fromCity} to ${toCity}`}
      className="atlas-pass relative rounded-[20px] bg-[#161513] text-[#F4F1EA] dark:bg-[#EDE9E1] dark:text-[#161513]"
    >
      <div className="flex items-center justify-between gap-3 px-5 pt-4 @xl:px-6 @xl:pt-5">
        <p className="font-mono text-[10px] tracking-[0.18em] uppercase">
          Longhaul · Boarding pass
        </p>
        <p className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-[#FF7A45] uppercase dark:text-[#B8360A]">
          <span className="atlas-pulse size-1.5 rounded-full bg-current" />
          On time
        </p>
      </div>

      <div className="flex items-end px-5 pt-5 @xl:px-6">
        <div className="shrink-0">
          <Code code={from} label={`From ${from}, ${fromCity}`} />
          <p className="mt-2 font-mono text-[11px] text-[#A8A398] dark:text-[#5F5A52]">
            {fromCity}
          </p>
        </div>
        <div className="flex min-w-0 flex-1 pb-8">
          <Arc routeKey={`${from}-${to}`} />
        </div>
        <div className="shrink-0 text-right">
          <Code code={to} label={`To ${to}, ${toCity}`} />
          <p className="mt-2 font-mono text-[11px] text-[#A8A398] dark:text-[#5F5A52]">{toCity}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 px-5 pt-5 @xl:px-6">
        <Field label="Departs" value={fare.dep} />
        <Field label="Flight" value={fare.flight} />
        <Field label="Arrives" value={fare.arr} align="end" />
      </div>

      {/* perforation with notches cut in the page colour */}
      <div aria-hidden className="relative mx-5 my-4 @xl:mx-6">
        <div className="border-t-2 border-dashed border-[#F4F1EA]/20 dark:border-[#161513]/20" />
        <span className="absolute top-1/2 -left-8 size-6 -translate-y-1/2 rounded-full bg-background @xl:-left-9" />
        <span className="absolute top-1/2 -right-8 size-6 -translate-y-1/2 rounded-full bg-background @xl:-right-9" />
      </div>

      <div className="relative grid grid-cols-4 gap-3 px-5 @xl:px-6">
        <Field label="Gate" value={route.gate} />
        <Field label="Seat" value={route.seat} />
        <Field label="Group" value="2" />
        <Field label="Boards" value={boards(fare.dep)} align="end" />
        {booked ? (
          <span
            key={fare.id}
            className="atlas-stamp pointer-events-none absolute -top-12 right-5 rotate-[-12deg] rounded-[8px] border-2 border-[#FF5A1F] px-2.5 py-1 font-mono text-[12px] font-semibold tracking-[0.16em] text-[#FF7A45] uppercase dark:border-[#C2400F] dark:text-[#B8360A]"
          >
            Booked · {fare.price}€
          </span>
        ) : null}
      </div>
      <div className="px-5 pt-4 pb-5 opacity-90 @xl:px-6">
        <Barcode seed={`${from}${to}${fare.id}`} />
      </div>
    </article>
  );
}

function boards(dep: string) {
  const [h, m] = dep.split(":").map(Number);
  const t = (h * 60 + m - 35 + 1440) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

/* ------------------------------------------------------------------ shell */

const focus =
  "outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function AtlasShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const [ri, setRi] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [turns, setTurns] = useState(0);
  const [dates, setDates] = useState(0);
  const [people, setPeople] = useState(1);
  const [phase, setPhase] = useState<"idle" | "searching" | "results">("idle");
  const [chosen, setChosen] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const route = ROUTES[ri];
  const fare = route.fares.find((f) => f.id === chosen) ?? route.fares[0];
  const from = flipped ? route.b : route.a;
  const to = flipped ? route.a : route.b;
  const fromCity = flipped ? route.bCity : route.aCity;
  const toCity = flipped ? route.aCity : route.bCity;

  const reset = () => {
    clearTimeout(timer.current);
    setPhase("idle");
    setChosen(null);
  };

  const pickRoute = (i: number) => {
    if (i === ri) return;
    setRi(i);
    setFlipped(false);
    reset();
  };

  const swap = () => {
    setFlipped((f) => !f);
    setTurns((t) => t + 1);
    reset();
  };

  const search = () => {
    if (phase === "searching") return;
    setChosen(null);
    setPhase("searching");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setPhase("results");
      requestAnimationFrame(() => {
        const s = scroller.current;
        const r = results.current;
        if (!s || !r) return;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        s.scrollTo({ top: r.offsetTop - 24, behavior: reduce ? "auto" : "smooth" });
      });
    }, 950);
  };

  const choose = (f: Fare) => {
    setChosen(f.id);
    notify(`Saved to trip · ${from} → ${to}, ${f.dep}`);
  };

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="atlas-css" precedence="medium">
        {CSS}
      </style>
      <div
        ref={scroller}
        className="relative h-full overflow-y-auto px-5 pt-5 pb-8 @3xl:px-10 @3xl:pt-6"
        style={{ scrollbarWidth: "thin" }}
      >
        {/* top bar */}
        <header className="drape-enter flex items-center justify-between" style={at(0)}>
          <span className="flex items-center gap-2 font-heading text-[17px] font-extrabold tracking-[-0.03em]">
            <span aria-hidden className="grid size-6 place-items-center rounded-full bg-foreground">
              <span className="size-2 rounded-full bg-[#FF5A1F]" />
            </span>
            longhaul
          </span>
          <nav aria-label="Main" className="flex items-center gap-5 text-[13px]">
            <span className="hidden font-semibold @xl:inline">Flights</span>
            <span className="hidden text-muted-foreground @xl:inline">Stays</span>
            <span className="hidden text-muted-foreground @xl:inline">My trips</span>
            <button
              type="button"
              onClick={() => notify("Sign-in link sent")}
              className={cn(
                "drape-press h-9 rounded-full border bg-card px-4 text-[13px] font-semibold transition-colors hover:bg-secondary",
                focus,
              )}
            >
              Sign in
            </button>
          </nav>
        </header>

        {/* hero */}
        <div className="mt-7 grid gap-8 @3xl:mt-9 @3xl:grid-cols-[1fr_1.08fr] @3xl:items-center @3xl:gap-10">
          <div>
            <p
              className="drape-enter font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase"
              style={at(1)}
            >
              Fares from 212 cities · updated hourly
            </p>
            <h2
              className="drape-enter mt-3 font-heading text-[40px] leading-[0.98] font-extrabold tracking-[-0.035em] @xl:text-[48px] @4xl:text-[54px]"
              style={at(2)}
            >
              Take the long way
              <br />
              round<span className="text-[#FF5A1F]">.</span>
            </h2>
            <p
              className="drape-enter mt-4 max-w-[26rem] text-[15px] leading-relaxed text-muted-foreground"
              style={at(3)}
            >
              Stopovers you would actually choose, fares you can hold for 48 hours, and a pass that
              lives in your pocket from search to seat.
            </p>
            <div className="drape-enter mt-5" style={at(4)}>
              <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                Popular this week
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {ROUTES.map((r, i) => (
                  <button
                    key={r.key}
                    type="button"
                    aria-pressed={ri === i}
                    onClick={() => pickRoute(i)}
                    className={cn(
                      "drape-press h-9 rounded-full border px-3.5 font-mono text-[12px] font-medium transition-colors",
                      ri === i
                        ? "border-foreground bg-foreground text-background"
                        : "bg-card text-foreground hover:border-foreground/40",
                      focus,
                    )}
                  >
                    {r.a} → {r.b}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="atlas-pass-in">
            <Pass route={route} flipped={flipped} fare={fare} booked={chosen !== null} />
          </div>
        </div>

        {/* search pill */}
        <form
          aria-label="Search flights"
          onSubmit={(e) => {
            e.preventDefault();
            search();
          }}
          className="drape-enter mt-7 grid grid-cols-2 gap-x-3 gap-y-3 rounded-[20px] border bg-card p-3 @3xl:mt-8 @3xl:flex @3xl:items-center @3xl:gap-0 @3xl:rounded-full @3xl:p-2 @3xl:pl-6"
          style={at(5)}
        >
          <div className="relative col-span-2 flex items-center gap-2 @3xl:contents">
            <Slot label="From" className="flex-1 @3xl:flex-[1.2]">
              <span key={from} className="atlas-pop inline-block">
                <b className="font-semibold">{from}</b>{" "}
                <span className="text-muted-foreground">{fromCity}</span>
              </span>
            </Slot>
            <button
              type="button"
              aria-label="Swap origin and destination"
              onClick={swap}
              className={cn(
                "drape-press grid size-10 shrink-0 place-items-center rounded-full border bg-background transition-colors hover:border-foreground/40 @3xl:mx-2",
                focus,
              )}
            >
              <ArrowLeftRight
                className="atlas-swap size-4"
                style={{ transform: `rotate(${turns * 180}deg)` }}
              />
            </button>
            <Slot label="To" className="flex-1 @3xl:flex-[1.2]">
              <span key={to} className="atlas-pop inline-block">
                <b className="font-semibold">{to}</b>{" "}
                <span className="text-muted-foreground">{toCity}</span>
              </span>
            </Slot>
          </div>
          <Divider />
          <button
            type="button"
            onClick={() => {
              setDates((d) => (d + 1) % DATES.length);
              reset();
            }}
            className={cn(
              "drape-press rounded-[14px] px-3 py-1.5 text-left transition-colors hover:bg-secondary @3xl:flex-1 @3xl:rounded-full @3xl:px-4",
              focus,
            )}
          >
            <span className="block font-mono text-[9.5px] tracking-[0.14em] text-muted-foreground uppercase">
              Dates
            </span>
            <span key={dates} className="atlas-pop block truncate text-[14px] font-semibold">
              {DATES[dates]}
            </span>
          </button>
          <Divider />
          <div className="flex items-center justify-between gap-2 rounded-[14px] px-3 py-1.5 @3xl:flex-1 @3xl:px-4">
            <div className="min-w-0">
              <span className="block font-mono text-[9.5px] tracking-[0.14em] text-muted-foreground uppercase">
                Travellers
              </span>
              <span className="block text-[14px] font-semibold tabular-nums" aria-live="polite">
                <span key={people} className="atlas-pop inline-block">
                  {people}
                </span>{" "}
                {people === 1 ? "adult" : "adults"}
              </span>
            </div>
            <div className="flex gap-1">
              <button
                type="button"
                aria-label="One traveller fewer"
                disabled={people <= 1}
                onClick={() => setPeople((p) => Math.max(1, p - 1))}
                className={cn(
                  "drape-press grid size-8 place-items-center rounded-full border transition-colors hover:border-foreground/40 disabled:opacity-40",
                  focus,
                )}
              >
                <Minus className="size-3.5" />
              </button>
              <button
                type="button"
                aria-label="One traveller more"
                disabled={people >= 6}
                onClick={() => setPeople((p) => Math.min(6, p + 1))}
                className={cn(
                  "drape-press grid size-8 place-items-center rounded-full border transition-colors hover:border-foreground/40 disabled:opacity-40",
                  focus,
                )}
              >
                <Plus className="size-3.5" />
              </button>
            </div>
          </div>
          <button
            type="submit"
            aria-busy={phase === "searching"}
            className={cn(
              "drape-press col-span-2 flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-[14px] font-semibold text-primary-foreground transition-[filter] hover:brightness-95 @3xl:ml-2",
              focus,
            )}
          >
            {phase === "searching" ? (
              <Loader2 className="atlas-spin size-4" />
            ) : (
              <Search className="size-4" />
            )}
            {phase === "searching" ? "Searching" : "Search"}
          </button>
        </form>

        {/* results */}
        <div ref={results} aria-live="polite">
          {phase === "results" ? (
            <section aria-label="Fares" className="mt-6">
              <div className="atlas-rise flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-heading text-[18px] font-extrabold tracking-[-0.02em]">
                  {route.fares.length} fares, {from} → {to}
                </h3>
                <p className="font-mono text-[11px] text-muted-foreground">
                  {DATES[dates]} · {people} {people === 1 ? "adult" : "adults"} · per person
                </p>
              </div>
              <ul className="mt-3 divide-y rounded-[20px] border bg-card">
                {route.fares.map((f, i) => {
                  const on = chosen === f.id;
                  return (
                    <li
                      key={`${route.key}-${f.id}`}
                      className="atlas-rise relative grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-3.5 @2xl:grid-cols-[9rem_1fr_auto_auto] @2xl:px-5"
                      style={at(i + 1)}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "absolute top-3 bottom-3 left-0 w-[3px] rounded-r-full bg-[#FF5A1F] transition-transform duration-300",
                          on ? "scale-y-100" : "scale-y-0",
                        )}
                      />
                      <div className="font-mono text-[14px] font-medium tabular-nums">
                        {f.dep} <span className="text-muted-foreground">→</span> {f.arr}
                        <p className="mt-0.5 text-[11px] text-muted-foreground">{f.dur}</p>
                      </div>
                      <div className="order-3 col-span-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] @2xl:order-none @2xl:col-span-1">
                        <span className="font-semibold">{f.carrier}</span>
                        <span className="text-muted-foreground">
                          {f.flight} · {f.stops}
                        </span>
                        {f.tag ? (
                          <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] uppercase">
                            {f.tag}
                          </span>
                        ) : null}
                      </div>
                      <p className="text-right font-heading text-[22px] font-extrabold tabular-nums">
                        {f.price * people}€
                      </p>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => choose(f)}
                        className={cn(
                          "drape-press order-4 col-span-2 flex h-10 items-center justify-center gap-1.5 rounded-full px-4 text-[13px] font-semibold transition-colors @2xl:order-none @2xl:col-span-1",
                          on
                            ? "bg-primary text-primary-foreground"
                            : "border bg-background hover:border-foreground/40",
                          focus,
                        )}
                      >
                        {on ? <Check className="size-4" /> : null}
                        {on ? "Chosen" : "Choose"}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function Slot({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("min-w-0 px-3 py-1.5 @3xl:px-0", className)}>
      <span className="block font-mono text-[9.5px] tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </span>
      <span className="block truncate text-[14px]">{children}</span>
    </div>
  );
}

function Divider() {
  return <span aria-hidden className="hidden h-8 w-px bg-border @3xl:mx-2 @3xl:block" />;
}
