"use client";

import {
  BedDouble,
  Bus,
  Check,
  ChevronDown,
  Footprints,
  Loader2,
  type LucideIcon,
  Share2,
  Ship,
  TrainFront,
  UtensilsCrossed,
} from "lucide-react";
import {
  type KeyboardEvent,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Waypoint: a four-day itinerary along an invented coast. Cream paper, forest ink, terracotta
 * for "now". Day tabs redraw the route on a hand-drawn coastline; legs open in place and light
 * up their segment on the map; a small boat crosses the strait on today's ferry.
 */

const CSS = `
@keyframes waypoint-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
.waypoint-draw { stroke-dasharray: 1; animation: waypoint-draw 1100ms cubic-bezier(0.65, 0, 0.35, 1) both; }
@keyframes waypoint-fade { from { opacity: 0; } }
.waypoint-fade { animation: waypoint-fade 420ms ease both; }
@keyframes waypoint-stop { from { transform: scale(0); } 70% { transform: scale(1.15); } }
.waypoint-stop { transform-box: fill-box; transform-origin: center; animation: waypoint-stop 420ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes waypoint-rise { from { opacity: 0; transform: translateY(10px); } }
.waypoint-rise { animation: waypoint-rise 420ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes waypoint-pulse { 0% { transform: scale(1); opacity: 0.55; } 100% { transform: scale(2.6); opacity: 0; } }
.waypoint-pulse { animation: waypoint-pulse 1.8s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.waypoint-pulse-svg { transform-box: fill-box; transform-origin: center; animation: waypoint-pulse 1.8s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
@keyframes waypoint-waves { to { stroke-dashoffset: -40; } }
.waypoint-waves { animation: waypoint-waves 7s linear infinite; }
.waypoint-seg { transition: stroke 200ms ease, stroke-width 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease; }
.waypoint-fill { transition: height 1100ms cubic-bezier(0.65, 0, 0.35, 1); }
.waypoint-open { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 420ms cubic-bezier(0.22, 1, 0.36, 1); }
.waypoint-open[data-open="true"] { grid-template-rows: 1fr; }
.waypoint-tab { transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1), width 420ms cubic-bezier(0.22, 1, 0.36, 1); }
.waypoint-chev { transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1); }
@media (prefers-reduced-motion: reduce) {
  .waypoint-draw, .waypoint-fade, .waypoint-stop, .waypoint-rise, .waypoint-pulse,
  .waypoint-pulse-svg, .waypoint-waves { animation: none; }
  .waypoint-seg, .waypoint-fill, .waypoint-open, .waypoint-tab, .waypoint-chev { transition: none; }
}
`;

/* ------------------------------------------------------------------ data */

type Stop = { name: string; x: number; y: number; lx: number; ly: number; anchor?: "end" };

const STOPS = {
  velmar: { name: "Velmar", x: 70, y: 46, lx: -8, ly: -9, anchor: "end" },
  doro: { name: "Cala Doro", x: 120, y: 104, lx: 9, ly: -6 },
  serra: { name: "Punta Serra", x: 132, y: 174, lx: -9, ly: 4, anchor: "end" },
  pietra: { name: "Isola Pietra", x: 262, y: 120, lx: 0, ly: -14 },
  lume: { name: "Santa Lume", x: 208, y: 238, lx: -8, ly: 15, anchor: "end" },
  brava: { name: "Ostra Brava", x: 322, y: 266, lx: 0, ly: 18 },
} satisfies Record<string, Stop>;

type StopKey = keyof typeof STOPS;
type Mode = "train" | "ferry" | "walk" | "bus" | "food" | "stay";

const MODE: Record<Mode, { icon: LucideIcon; label: string }> = {
  train: { icon: TrainFront, label: "Train" },
  ferry: { icon: Ship, label: "Ferry" },
  walk: { icon: Footprints, label: "Walk" },
  bus: { icon: Bus, label: "Bus" },
  food: { icon: UtensilsCrossed, label: "Lunch" },
  stay: { icon: BedDouble, label: "Stay" },
};

type Leg = {
  mode: Mode;
  time: string;
  title: string;
  from: StopKey;
  to: StopKey;
  dur: string;
  bend?: [number, number];
  details: Array<[string, string]>;
};

type Day = { tab: string; date: string; title: string; legs: Leg[] };

const DAYS: Day[] = [
  {
    tab: "Fri",
    date: "12",
    title: "Velmar to the cliffs",
    legs: [
      {
        mode: "train",
        time: "08:40",
        title: "Coast line to Cala Doro",
        from: "velmar",
        to: "doro",
        dur: "52 min",
        details: [
          ["Booking", "VR-2281"],
          ["Platform", "4, coach 3"],
          ["Seat", "41, sea side"],
        ],
      },
      {
        mode: "walk",
        time: "10:05",
        title: "Cliff path to Punta Serra",
        from: "doro",
        to: "serra",
        dur: "2 h 30",
        bend: [96, 140],
        details: [
          ["Distance", "7.2 km"],
          ["Climb", "220 m"],
          ["Water", "chapel, km 4"],
        ],
      },
      {
        mode: "food",
        time: "13:10",
        title: "Grilled bream at Osteria Faro",
        from: "serra",
        to: "serra",
        dur: "1 h 15",
        details: [
          ["Table", "for two, terrace"],
          ["Ref", "OF-118"],
          ["Pay", "at the table"],
        ],
      },
      {
        mode: "stay",
        time: "17:00",
        title: "Locanda Serra, room 6",
        from: "serra",
        to: "serra",
        dur: "1 night",
        details: [
          ["Booking", "LS-0193"],
          ["Check-in", "from 15:00"],
          ["Breakfast", "07:30 to 10:00"],
        ],
      },
    ],
  },
  {
    tab: "Sat",
    date: "13",
    title: "Over to the island",
    legs: [
      {
        mode: "bus",
        time: "08:15",
        title: "Line 12 back to the harbour",
        from: "serra",
        to: "doro",
        dur: "25 min",
        bend: [150, 142],
        details: [
          ["Stop", "Serra church"],
          ["Ticket", "on board, €2.40"],
          ["Next", "08:45"],
        ],
      },
      {
        mode: "ferry",
        time: "09:30",
        title: "Ferry across to Isola Pietra",
        from: "doro",
        to: "pietra",
        dur: "1 h 20",
        bend: [196, 84],
        details: [
          ["Booking", "NV-7720"],
          ["Pier", "B, gate closes 09:15"],
          ["Deck", "upper, port side"],
        ],
      },
      {
        mode: "walk",
        time: "12:00",
        title: "Lighthouse loop and the old quarry",
        from: "pietra",
        to: "pietra",
        dur: "3 h",
        details: [
          ["Distance", "8.5 km"],
          ["Climb", "310 m"],
          ["Swim", "Cala Grigia"],
        ],
      },
      {
        mode: "stay",
        time: "19:30",
        title: "Casa del Faro",
        from: "pietra",
        to: "pietra",
        dur: "1 night",
        details: [
          ["Booking", "CF-5520"],
          ["Key", "lockbox 1846"],
          ["Dinner", "20:30, booked"],
        ],
      },
    ],
  },
  {
    tab: "Sun",
    date: "14",
    title: "South to Santa Lume",
    legs: [
      {
        mode: "ferry",
        time: "10:10",
        title: "Morning boat to Santa Lume",
        from: "pietra",
        to: "lume",
        dur: "55 min",
        bend: [262, 196],
        details: [
          ["Booking", "NV-7794"],
          ["Pier", "Pietra main quay"],
          ["Bags", "one each, free"],
        ],
      },
      {
        mode: "food",
        time: "12:30",
        title: "Trattoria Ostrica",
        from: "lume",
        to: "lume",
        dur: "1 h 30",
        details: [
          ["Table", "12:30, inside"],
          ["Ref", "TO-332"],
          ["Try", "salt-baked fish"],
        ],
      },
      {
        mode: "walk",
        time: "15:00",
        title: "Old town and the salt pans",
        from: "lume",
        to: "lume",
        dur: "2 h",
        details: [
          ["Distance", "4.1 km"],
          ["Flat", "boardwalk"],
          ["Sunset", "19:52"],
        ],
      },
      {
        mode: "stay",
        time: "18:00",
        title: "Albergo Lume",
        from: "lume",
        to: "lume",
        dur: "1 night",
        details: [
          ["Booking", "AL-0408"],
          ["Room", "sea view, 3rd floor"],
          ["Checkout", "11:00"],
        ],
      },
    ],
  },
  {
    tab: "Mon",
    date: "15",
    title: "Ostra Brava and home",
    legs: [
      {
        mode: "walk",
        time: "09:00",
        title: "Shore walk to Ostra Brava",
        from: "lume",
        to: "brava",
        dur: "3 h 20",
        bend: [262, 280],
        details: [
          ["Distance", "9.1 km"],
          ["Climb", "140 m"],
          ["Tide", "low at 10:40"],
        ],
      },
      {
        mode: "food",
        time: "13:30",
        title: "Oysters on the harbour wall",
        from: "brava",
        to: "brava",
        dur: "1 h",
        details: [
          ["Where", "Banco 7"],
          ["Ref", "walk-in"],
          ["Pay", "cash only"],
        ],
      },
      {
        mode: "train",
        time: "16:42",
        title: "Inland line back to Velmar",
        from: "brava",
        to: "velmar",
        dur: "2 h 05",
        bend: [70, 250],
        details: [
          ["Booking", "VR-3019"],
          ["Platform", "1, coach 5"],
          ["Arrive", "18:47"],
        ],
      },
    ],
  },
];

// Saturday's ferry is under way
const TODAY = 1;
const NOW = 1;

const curve = (leg: Leg) => {
  const a = STOPS[leg.from];
  const b = STOPS[leg.to];
  const [cx, cy] = leg.bend ?? [(a.x + b.x) / 2, (a.y + b.y) / 2];
  return { d: `M${a.x} ${a.y} Q${cx} ${cy} ${b.x} ${b.y}`, a, b, c: { x: cx, y: cy } };
};

const moving = (leg: Leg) => leg.from !== leg.to;

/* ------------------------------------------------------------------- map */

const LAND =
  "M0 0 H48 C62 28 84 44 96 70 C108 92 132 96 128 126 C124 150 112 160 120 182 C130 206 168 214 196 236 C226 258 268 250 300 262 C330 274 364 276 400 284 V300 H0 Z";
const ISLAND =
  "M236 112 C246 96 272 94 286 104 C298 114 292 134 276 140 C262 146 244 142 238 132 C234 126 232 118 236 112 Z";

function Boat({ leg, run }: { leg: Leg; run: boolean }) {
  const ref = useRef<SVGGElement>(null);
  useEffect(() => {
    const { a, b, c } = curve(leg);
    const place = (t: number) => {
      const u = 1 - t;
      const x = u * u * a.x + 2 * u * t * c.x + t * t * b.x;
      const y = u * u * a.y + 2 * u * t * c.y + t * t * b.y;
      const bob = Math.sin(t * 40) * 0.8;
      ref.current?.setAttribute("transform", `translate(${x.toFixed(2)} ${(y + bob).toFixed(2)})`);
    };
    place(0.55);
    if (!run) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      // drift forward from 35% to 75% of the crossing and back, slowly
      const p = ((now - start) / 9000) % 2;
      const t = 0.35 + 0.4 * (p < 1 ? p : 2 - p);
      place(t);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [leg, run]);
  return (
    <g ref={ref}>
      <circle r="9" className="waypoint-pulse-svg fill-[#C8553D]/40" />
      <circle r="7" className="fill-[#C8553D] dark:fill-[#E07A5F]" />
      <path
        d="M-3.6 0.6h7.2l-1.4 2.2h-4.4z M0 -3.4v3.6 M0 -3.4l2.6 2.8h-2.6"
        fill="none"
        stroke="#FBF8F1"
        strokeWidth="1.1"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </g>
  );
}

function RouteMap({
  day,
  sel,
  hover,
  run,
}: {
  day: number;
  sel: number | null;
  hover: number | null;
  run: boolean;
}) {
  const legs = DAYS[day].legs;
  const focus = hover ?? sel;
  const focusLeg = focus !== null ? legs[focus] : null;
  const stops: StopKey[] = [];
  for (const l of legs) {
    if (!stops.includes(l.from)) stops.push(l.from);
    if (!stops.includes(l.to)) stops.push(l.to);
  }
  const segs = legs.map((l, i) => ({ l, i })).filter(({ l }) => moving(l));
  const allSegs = DAYS.flatMap((d) => d.legs).filter(moving);

  return (
    <svg
      viewBox="0 0 400 300"
      className="block h-auto w-full"
      role="img"
      aria-label={`Map of ${DAYS[day].title}`}
    >
      <rect width="400" height="300" className="fill-[#D6E2D6] dark:fill-[#122A1D]" />
      {/* sea lines */}
      <g
        className="stroke-[#1F3D2B]/[0.16] dark:stroke-[#B9D6C1]/[0.14]"
        fill="none"
        strokeWidth="0.8"
      >
        {[30, 52, 74, 160, 186].map((y, i) => (
          <path
            key={y}
            d={`M${150 + i * 18} ${y} q10 -4 20 0 t20 0 t20 0 t20 0 t20 0 t20 0`}
            strokeDasharray="14 6"
            className="waypoint-waves"
            style={{ animationDelay: `${i * -1.3}s` }}
          />
        ))}
      </g>
      <path d={LAND} className="fill-[#EDE5D3] dark:fill-[#1B3326]" />
      <path
        d={LAND}
        fill="none"
        className="stroke-[#1F3D2B]/45 dark:stroke-[#B9D6C1]/40"
        strokeWidth="1.1"
      />
      <path
        d={LAND}
        fill="none"
        className="stroke-[#1F3D2B]/12 dark:stroke-[#B9D6C1]/12"
        strokeWidth="5"
        transform="translate(4 3)"
      />
      <path
        d={ISLAND}
        className="fill-[#EDE5D3] stroke-[#1F3D2B]/45 dark:fill-[#1B3326] dark:stroke-[#B9D6C1]/40"
        strokeWidth="1.1"
      />
      {/* hills */}
      <g
        className="stroke-[#1F3D2B]/25 dark:stroke-[#B9D6C1]/20"
        fill="none"
        strokeWidth="0.9"
        strokeLinecap="round"
      >
        <path d="M30 150 l8 -8 l8 8 M44 160 l7 -7 l7 7" />
        <path d="M60 222 l8 -8 l8 8 M150 262 l6 -6 l6 6 M168 270 l6 -6 l6 6" />
        <path d="M30 96 l6 -6 l6 6" />
      </g>
      {/* compass */}
      <g transform="translate(366 34)" className="fill-[#1F3D2B] dark:fill-[#B9D6C1]">
        <path d="M0 -14 L3 0 L0 14 L-3 0 Z" opacity="0.85" />
        <text y="-18" textAnchor="middle" fontSize="8" className="font-mono">
          N
        </text>
      </g>
      <text
        x="300"
        y="70"
        fontSize="10"
        className="fill-[#1F3D2B]/45 font-heading italic dark:fill-[#B9D6C1]/45"
      >
        Mar Calmo
      </text>

      {/* the whole trip, faint */}
      {allSegs.map((l) => (
        <path
          key={`${l.from}-${l.to}`}
          d={curve(l).d}
          fill="none"
          className="stroke-[#1F3D2B]/25 dark:stroke-[#B9D6C1]/25"
          strokeWidth="1"
          strokeDasharray="2 3"
        />
      ))}

      {/* the day */}
      <g key={day}>
        {segs.map(({ l, i }, n) => {
          const on = focus === i;
          const dim = focus !== null && !on;
          return (
            <g key={i}>
              <path
                d={curve(l).d}
                fill="none"
                pathLength={1}
                strokeLinecap="round"
                className={cn(
                  "waypoint-draw waypoint-seg",
                  on
                    ? "stroke-[#C8553D] dark:stroke-[#E07A5F]"
                    : "stroke-[#1F3D2B] dark:stroke-[#B9D6C1]",
                )}
                strokeWidth={on ? 4.5 : 2.6}
                opacity={dim ? 0.3 : 1}
                style={{ animationDelay: `${n * 500}ms` }}
              />
              {l.mode === "ferry" ? (
                <path
                  d={curve(l).d}
                  fill="none"
                  stroke="#D6E2D6"
                  className="waypoint-fade dark:stroke-[#122A1D]"
                  strokeWidth="1.2"
                  strokeDasharray="3 4"
                  style={{ animationDelay: `${n * 500 + 900}ms` }}
                />
              ) : null}
            </g>
          );
        })}
        {stops.map((k, n) => {
          const s: Stop = STOPS[k];
          const active = focusLeg && (focusLeg.from === k || focusLeg.to === k);
          return (
            <g key={k}>
              <circle
                cx={s.x}
                cy={s.y}
                r={active ? 6 : 4.5}
                strokeWidth="2"
                className={cn(
                  "waypoint-stop transition-[r] duration-300",
                  active
                    ? "fill-[#FBF8F1] stroke-[#C8553D] dark:fill-[#0F1D15] dark:stroke-[#E07A5F]"
                    : "fill-[#FBF8F1] stroke-[#1F3D2B] dark:fill-[#0F1D15] dark:stroke-[#B9D6C1]",
                )}
                style={{ animationDelay: `${200 + n * 380}ms` }}
              />
              <text
                x={s.x + s.lx}
                y={s.y + s.ly}
                textAnchor={s.anchor ?? (s.lx === 0 ? "middle" : "start")}
                fontSize="11"
                className="waypoint-fade fill-[#1F3D2B] font-heading italic dark:fill-[#EDE6D6]"
                style={{ animationDelay: `${300 + n * 380}ms` }}
              >
                {s.name}
              </text>
            </g>
          );
        })}
      </g>
      {day === TODAY ? <Boat leg={DAYS[TODAY].legs[NOW]} run={run} /> : null}
    </svg>
  );
}

/* --------------------------------------------------------------- timeline */

function Timeline({
  day,
  sel,
  onSel,
  onHover,
}: {
  day: number;
  sel: number | null;
  onSel: (i: number | null) => void;
  onHover: (i: number | null) => void;
}) {
  const legs = DAYS[day].legs;
  const list = useRef<HTMLOListElement>(null);
  const [fill, setFill] = useState(0);
  const status = (i: number) =>
    day < TODAY || (day === TODAY && i < NOW)
      ? "done"
      : day === TODAY && i === NOW
        ? "now"
        : "next";

  // measure how far the line fills: to the centre of the current leg's icon
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    const measure = () => {
      // offsets ignore the rows' entrance transforms, so the line lands where they settle
      const icons = el.querySelectorAll<HTMLElement>("[data-icon]");
      const last = icons[icons.length - 1];
      const now = day === TODAY ? icons[NOW] : day < TODAY ? last : null;
      const row = now?.closest("li");
      if (!now || !row) return setFill(0);
      setFill(row.offsetTop + now.offsetTop + now.offsetHeight / 2);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [day]);

  return (
    <ol ref={list} key={day} className="relative">
      <span
        aria-hidden
        className="absolute top-5 bottom-5 left-[19px] w-px bg-[#1F3D2B]/20 dark:bg-[#B9D6C1]/20"
      />
      <span
        aria-hidden
        className="waypoint-fill absolute top-5 left-[18px] w-[3px] rounded-full bg-primary"
        style={{ height: Math.max(0, fill - 20) }}
      />
      {legs.map((l, i) => {
        const st = status(i);
        const open = sel === i;
        const M = MODE[l.mode];
        return (
          <li
            key={`${day}-${l.time}`}
            className="waypoint-rise relative"
            style={{ animationDelay: `${120 + i * 90}ms` }}
          >
            <button
              type="button"
              aria-expanded={open}
              onClick={() => onSel(open ? null : i)}
              onMouseEnter={() => onHover(i)}
              onMouseLeave={() => onHover(null)}
              onFocus={() => onHover(i)}
              onBlur={() => onHover(null)}
              className={cn(
                "group flex w-full items-start gap-3.5 rounded-[6px] py-2.5 pr-2 text-left transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none",
                open ? "bg-card" : "hover:bg-card/70",
              )}
            >
              <span data-icon className="relative grid size-10 shrink-0 place-items-center">
                {st === "now" ? (
                  <span
                    aria-hidden
                    className="waypoint-pulse absolute inset-0 rounded-full bg-[#C8553D]/45"
                  />
                ) : null}
                <span
                  className={cn(
                    "relative grid size-10 place-items-center rounded-full border transition-colors",
                    st === "done" && "border-primary bg-primary text-primary-foreground",
                    st === "now" &&
                      "border-[#C8553D] bg-[#C8553D] text-[#FBF8F1] dark:border-[#E07A5F] dark:bg-[#E07A5F] dark:text-[#0F1D15]",
                    st === "next" && "border-[#1F3D2B]/30 bg-background dark:border-[#B9D6C1]/30",
                  )}
                >
                  <M.icon className="size-[18px]" />
                </span>
              </span>
              <span className="min-w-0 flex-1 pt-0.5">
                <span className="flex items-center gap-2 font-mono text-[11.5px] text-muted-foreground">
                  <span className="text-foreground tabular-nums">{l.time}</span>
                  <span aria-hidden>·</span>
                  {M.label}
                  {st === "now" ? (
                    <span className="rounded-full bg-[#C8553D]/12 px-2 py-px font-sans text-[11px] font-bold text-[#A8432E] dark:bg-[#E07A5F]/15 dark:text-[#F0A08A]">
                      Now
                    </span>
                  ) : null}
                </span>
                <span className="mt-0.5 block text-[14.5px] leading-snug font-bold">{l.title}</span>
                <span className="mt-0.5 block text-[12.5px] text-muted-foreground">
                  {moving(l) ? `${STOPS[l.from].name} → ${STOPS[l.to].name}` : STOPS[l.from].name}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1.5 pt-0.5">
                <span className="hidden rounded-full bg-[#EAE3D3] px-2.5 py-0.5 font-mono text-[11px] whitespace-nowrap @md:inline dark:bg-[#1B3326]">
                  {l.dur}
                </span>
                <ChevronDown
                  className={cn("waypoint-chev size-4 text-muted-foreground", open && "rotate-180")}
                />
              </span>
            </button>
            <div className="waypoint-open" data-open={open}>
              <div className="overflow-hidden">
                <dl className="mt-1 mb-2 ml-[54px] grid grid-cols-3 gap-3 border-t border-[#DCD3C0] pt-2.5 pr-2 dark:border-[#2A4434]">
                  {l.details.map(([k, v]) => (
                    <div key={k} className="min-w-0">
                      <dt className="text-[11px] font-bold tracking-[0.06em] text-muted-foreground uppercase">
                        {k}
                      </dt>
                      <dd className="mt-0.5 truncate font-mono text-[12px]">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ------------------------------------------------------------------ shell */

function ShareButton() {
  const notify = useContext(NotifyContext);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return (
    <button
      type="button"
      disabled={state === "busy"}
      onClick={() => {
        if (state !== "idle") return;
        setState("busy");
        timers.current.push(
          window.setTimeout(() => {
            setState("done");
            notify("Itinerary link copied. Anyone with it can view the trip.");
            timers.current.push(window.setTimeout(() => setState("idle"), 1800));
          }, 700),
        );
      }}
      className="drape-press inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-primary px-4 text-[13px] font-bold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
    >
      <span key={state} className="drape-swap inline-flex items-center gap-2">
        {state === "busy" ? (
          <Loader2 className="size-4 animate-spin" />
        ) : state === "done" ? (
          <Check className="size-4" />
        ) : (
          <Share2 className="size-4" />
        )}
        {state === "done" ? "Link copied" : "Share itinerary"}
      </span>
    </button>
  );
}

export function WaypointShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [day, setDay] = useState(TODAY);
  const [sel, setSel] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [run, setRun] = useState(false);

  useEffect(() => {
    const still =
      root.current?.closest("[data-still]") !== null ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setRun(!still);
  }, []);

  const pick = (d: number) => {
    const n = (d + DAYS.length) % DAYS.length;
    setDay(n);
    setSel(null);
    setHover(null);
  };
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const n = (day + (e.key === "ArrowRight" ? 1 : -1) + DAYS.length) % DAYS.length;
      pick(n);
      e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=tab]")[n]?.focus();
    }
  };

  return (
    <div ref={root} className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="waypoint-css" precedence="medium">
        {CSS}
      </style>
      <div className="absolute inset-0 overflow-x-hidden overflow-y-auto [scrollbar-width:thin]">
        <div className="mx-auto max-w-[1080px] px-5 pt-7 pb-8 @xl:px-8 @3xl:px-10">
          {/* header */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <p
                className="drape-enter font-mono text-[11.5px] text-muted-foreground"
                style={at(0)}
              >
                12 – 15 May · 4 days · 6 towns · 71 km
              </p>
              <h2
                className="drape-enter mt-2 font-heading text-[32px] leading-[1.05] font-medium tracking-[-0.02em] @xl:text-[40px]"
                style={at(1)}
              >
                The Salt Coast,{" "}
                <span className="text-[#A8432E] italic dark:text-[#F0A08A]">slowly</span>
              </h2>
            </div>
            <div className="drape-enter" style={at(2)}>
              <ShareButton />
            </div>
          </div>

          {/* day tabs */}
          <div
            role="tablist"
            aria-label="Trip days"
            onKeyDown={onTabKey}
            className="drape-enter relative mt-5 grid grid-cols-4 rounded-full border border-[#DCD3C0] bg-card p-1 dark:border-[#2A4434]"
            style={at(3)}
          >
            <span
              aria-hidden
              className="waypoint-tab absolute top-1 bottom-1 left-1 rounded-full bg-primary"
              style={{ width: "calc((100% - 8px) / 4)", transform: `translateX(${day * 100}%)` }}
            />
            {DAYS.map((d, i) => (
              <button
                key={d.tab}
                type="button"
                role="tab"
                aria-selected={i === day}
                tabIndex={i === day ? 0 : -1}
                onClick={() => pick(i)}
                className={cn(
                  "relative z-10 flex h-11 flex-col items-center justify-center rounded-full leading-tight transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none @xl:flex-row @xl:gap-2",
                  i === day
                    ? "text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="font-mono text-[11px] tracking-[0.06em] uppercase">
                  {d.tab} {d.date}
                </span>
                <span className="hidden text-[13px] font-bold @3xl:inline">
                  {i === TODAY ? "Today" : `Day ${i + 1}`}
                </span>
              </button>
            ))}
          </div>

          {/* body */}
          <div className="mt-5 grid gap-5 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] @3xl:gap-8">
            <div className="drape-enter min-w-0 @3xl:order-2" style={at(4)}>
              <div className="overflow-hidden rounded-[6px] border border-[#DCD3C0] dark:border-[#2A4434]">
                <RouteMap day={day} sel={sel} hover={hover} run={run} />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-[3px] w-5 rounded-full bg-primary" /> route
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-[3px] w-5 rounded-full bg-[#C8553D] dark:bg-[#E07A5F]" />{" "}
                  selected
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-5 border-t border-dashed border-current" /> rest of trip
                </span>
              </div>
            </div>
            <div className="drape-enter min-w-0 @3xl:order-1" style={at(5)}>
              <h3 key={day} className="waypoint-rise font-heading text-[20px] font-medium">
                {DAYS[day].title}
              </h3>
              <div className="mt-2">
                <Timeline day={day} sel={sel} onSel={setSel} onHover={setHover} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
