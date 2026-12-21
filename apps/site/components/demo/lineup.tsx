"use client";

import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { useContext, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Lineup: the hero of a harbour music festival, built like a screen-printed poster. Warm cream
 * paper, a giant ultra-condensed wordmark cropped by the nav, acid lime and hot magenta, square
 * black-bordered boxes, mono micro labels. A magenta duotone panel with a drawn crowd and a
 * halftone, a tilted tag and a ticking countdown. Days reshuffle the headliners; tickets end
 * in a rubber stamp.
 */

const CSS = `
.lineup-word {
  font-size: 34cqw;
  line-height: 0.86;
  letter-spacing: -0.01em;
}
.lineup-letter {
  display: inline-block;
  animation: lineup-drop 520ms cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: calc(var(--drape-index, 0) * 60ms);
}
@keyframes lineup-drop {
  0% { transform: translateY(-38%); }
  70% { transform: translateY(3%); }
}
.lineup-stampin { animation: lineup-stampin 240ms cubic-bezier(0.2, 0.9, 0.3, 1.2) both; animation-delay: calc(var(--drape-index, 0) * 70ms + 260ms); }
@keyframes lineup-stampin { from { transform: scale(1.06); opacity: 0; } }
.lineup-sway { transform-box: fill-box; transform-origin: 50% 100%; animation: lineup-sway 3.6s ease-in-out infinite alternate; }
@keyframes lineup-sway { from { transform: rotate(-5deg); } to { transform: rotate(6deg); } }
.lineup-bob { animation: lineup-bob 2.2s ease-in-out infinite alternate; }
@keyframes lineup-bob { to { transform: translateY(4px); } }
.lineup-dots { animation: lineup-dots 14s linear infinite; }
@keyframes lineup-dots { to { transform: translate(-16px, -16px); } }
.lineup-beam { transform-box: fill-box; transform-origin: 50% 0%; animation: lineup-beam 7s ease-in-out infinite alternate; }
@keyframes lineup-beam { from { transform: rotate(-9deg); } to { transform: rotate(9deg); } }
.lineup-flip { display: inline-block; animation: lineup-flip 240ms cubic-bezier(0.2, 0.9, 0.3, 1.2) both; }
@keyframes lineup-flip { from { transform: translateY(-45%); opacity: 0; } }
.lineup-row::before {
  content: ""; position: absolute; inset: 0; background: #D6F33C; transform: scaleX(0); transform-origin: left;
  transition: transform 240ms cubic-bezier(0.2, 0.9, 0.3, 1);
}
.lineup-row:hover::before, .lineup-row:focus-visible::before, .lineup-row[aria-expanded="true"]::before { transform: scaleX(1); }
.lineup-stage {
  opacity: 0; transform: translateX(14px);
  transition: opacity 120ms ease, transform 240ms cubic-bezier(0.2, 0.9, 0.3, 1.2);
}
.lineup-row:hover .lineup-stage, .lineup-row:focus-visible .lineup-stage, .lineup-row[aria-expanded="true"] .lineup-stage { opacity: 1; transform: none; }
.dark .lineup-row:not(.light *):hover, .dark .lineup-row:not(.light *):focus-visible, .dark .lineup-row:not(.light *)[aria-expanded="true"] { color: #111111; }
.lineup-in { animation: lineup-in 520ms cubic-bezier(0.16, 1, 0.3, 1) both; animation-delay: calc(var(--drape-index, 0) * 60ms); }
@keyframes lineup-in { from { transform: translateX(-18px); opacity: 0; } }
.lineup-stamp { animation: lineup-stamp 520ms cubic-bezier(0.2, 0.9, 0.3, 1.2) both; }
@keyframes lineup-stamp {
  0% { transform: rotate(-9deg) scale(2.4); opacity: 0; }
  55% { transform: rotate(-9deg) scale(0.94); opacity: 1; }
  100% { transform: rotate(-9deg) scale(1); }
}
@media (prefers-reduced-motion: reduce) {
  .lineup-letter, .lineup-stampin, .lineup-sway, .lineup-bob, .lineup-dots, .lineup-beam,
  .lineup-flip, .lineup-in, .lineup-stamp { animation: none; }
  .lineup-row::before, .lineup-stage { transition: none; }
}
`;

type Act = { name: string; stage: string; time: string };

const DAYS: Array<{ key: string; label: string; acts: Act[] }> = [
  {
    key: "FRI",
    label: "Friday 21",
    acts: [
      { name: "The Low Tide Choir", stage: "Crane Stage", time: "23:10" },
      { name: "Copperhead Static", stage: "Boathouse", time: "22:30" },
      { name: "Marisol Venn", stage: "Crane Stage", time: "21:40" },
    ],
  },
  {
    key: "SAT",
    label: "Saturday 22",
    acts: [
      { name: "Ninefold", stage: "Crane Stage", time: "23:20" },
      { name: "Juna & the Ferrymen", stage: "Slipway Tent", time: "22:00" },
      { name: "Glasshouse Riot", stage: "Boathouse", time: "20:45" },
    ],
  },
  {
    key: "SUN",
    label: "Sunday 23",
    acts: [
      { name: "Orla Brickwood", stage: "Crane Stage", time: "22:50" },
      { name: "Velvet Undertow", stage: "Slipway Tent", time: "21:30" },
      { name: "Kestrel Kids", stage: "Boathouse", time: "19:15" },
    ],
  },
];

const TIERS = [
  { key: "day", name: "Day pass", note: "Fri, Sat or Sun", price: 69 },
  { key: "weekend", name: "Weekend", note: "All three days", price: 149 },
  { key: "camp", name: "Weekend + camping", note: "Pitch on Dock 6", price: 189 },
];

const LINKS = [
  { label: "Lineup", tip: "" },
  { label: "Timetable", tip: "" },
  { label: "Getting there", tip: "Ferries every 20 min from Old Pier, last one 01:30" },
  { label: "FAQ", tip: "Bags up to A4, refillable bottles welcome" },
];
const WORD = "BRINE";
/** 243 days, 2 hours, 15 minutes and 17 seconds before the gates open. */
const START = ((243 * 24 + 2) * 60 + 15) * 60 + 17;

const pad = (n: number) => String(n).padStart(2, "0");

function Countdown() {
  const ref = useRef<HTMLDivElement>(null);
  const [left, setLeft] = useState(START);
  useEffect(() => {
    const el = ref.current;
    if (!el || el.closest("[data-still]")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  const parts = [
    { v: String(Math.floor(left / 86400)), u: "Days" },
    { v: pad(Math.floor(left / 3600) % 24), u: "Hrs" },
    { v: pad(Math.floor(left / 60) % 60), u: "Min" },
    { v: pad(left % 60), u: "Sec" },
  ];
  return (
    <div
      ref={ref}
      role="timer"
      aria-label={`Gates open in ${parts[0].v} days`}
      className="border-[1.5px] border-[#111] bg-[#111] px-3 pt-1.5 pb-2 text-[#D6F33C] dark:border-[#D6F33C] dark:bg-black"
    >
      <p className="font-mono text-[9px] tracking-[0.1em] text-[#F4F0E4]/70 uppercase">
        Gates open in
      </p>
      <div className="mt-0.5 flex items-start gap-1.5 @xl:gap-2">
        {parts.map((p, i) => (
          <div key={p.u} className="flex items-start gap-1.5 @xl:gap-2">
            {i ? (
              <span
                aria-hidden
                className="font-heading text-[26px] leading-none opacity-60 @xl:text-[34px]"
              >
                :
              </span>
            ) : null}
            <div className="text-center">
              <span className="block overflow-hidden font-heading text-[30px] leading-none tabular-nums @xl:text-[40px]">
                <span key={p.v} className="lineup-flip">
                  {p.v}
                </span>
              </span>
              <span className="mt-1 block font-mono text-[8px] tracking-[0.12em] text-[#F4F0E4]/70 uppercase">
                {p.u}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Tilt of an arm's end, from its last control point to its tip, in whole degrees. */
function armAngle(d: string) {
  const n = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  const [cx, cy, x, y] = n.slice(-4);
  return Math.round((Math.atan2(x - cx, cy - y) * 180) / Math.PI);
}

/** An open raised hand: palm, four spread fingers and a thumb, pointing up from the wrist. */
function Hand({ x, y, angle }: { x: number; y: number; angle: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d="M-8.5 4 C-9.5 -4 -8.5 -9 -6.5 -11 L6.5 -11 C8.5 -9 9.5 -4 8.5 4 Z" />
      <g stroke="#2A0418" strokeWidth="4.6" strokeLinecap="round">
        <path d="M-5.6 -10 L-7.8 -22" />
        <path d="M-1.8 -11 L-2.2 -26" />
        <path d="M2 -11 L3.2 -25" />
        <path d="M5.6 -10 L8.6 -20" />
        <path d="M-7.6 -2 L-15 -10" />
      </g>
    </g>
  );
}

/** Our own duotone crowd: stage beams, a halftone screen, raised hands. No photo. */
function CrowdArt() {
  const heads = [
    [18, 262, 26],
    [70, 252, 28],
    [128, 266, 25],
    [182, 248, 30],
    [244, 262, 26],
    [300, 250, 29],
    [356, 264, 26],
    [404, 254, 27],
  ];
  const arms = [
    { d: "M84 236 C 80 190, 74 150, 64 112", x: 64, y: 112, delay: "0s" },
    { d: "M196 230 C 200 170, 206 120, 214 70", x: 214, y: 70, delay: "-1.2s" },
    { d: "M178 232 C 166 190, 150 160, 140 126", x: 140, y: 126, delay: "-2.4s" },
    { d: "M312 234 C 318 196, 330 160, 342 128", x: 342, y: 128, delay: "-0.6s" },
    { d: "M258 244 C 258 214, 262 190, 268 168", x: 268, y: 168, delay: "-1.8s" },
  ];
  return (
    <svg
      viewBox="0 0 420 330"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full"
      aria-hidden
    >
      <defs>
        <radialGradient id="lineup-glow" cx="52%" cy="22%" r="85%">
          <stop offset="0" stopColor="#FF8CC0" />
          <stop offset="0.38" stopColor="#F0287F" />
          <stop offset="0.8" stopColor="#8E0C4A" />
          <stop offset="1" stopColor="#4A0627" />
        </radialGradient>
        <pattern id="lineup-halftone" width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="1.6" fill="#2A0418" />
        </pattern>
        <filter id="lineup-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
          <feColorMatrix values="0 0 0 0 0.1  0 0 0 0 0  0 0 0 0 0.05  0 0 0 0.55 0" />
        </filter>
      </defs>
      <rect width="420" height="330" fill="url(#lineup-glow)" />
      <g opacity="0.22">
        <path className="lineup-beam" d="M210 -10 L120 330 L300 330 Z" fill="#FFE3F0" />
        <path
          className="lineup-beam"
          style={{ animationDelay: "-3.5s" }}
          d="M80 -10 L10 330 L150 330 Z"
          fill="#FFE3F0"
        />
      </g>
      <g className="lineup-dots" opacity="0.32">
        <rect x="0" y="0" width="460" height="370" fill="url(#lineup-halftone)" />
      </g>
      <g fill="#2A0418">
        {arms.map((a) => (
          <g key={a.d} className="lineup-sway" style={{ animationDelay: a.delay }}>
            <path d={a.d} stroke="#2A0418" strokeWidth="13" strokeLinecap="round" fill="none" />
            <Hand x={a.x} y={a.y} angle={armAngle(a.d)} />
          </g>
        ))}
        {heads.map(([x, y, r]) => (
          <g key={x} className="lineup-bob" style={{ animationDelay: `${-(x % 7) * 0.3}s` }}>
            <circle cx={x} cy={y} r={r} />
            <rect x={x - r * 1.9} y={y + r * 0.7} width={r * 3.8} height="120" rx={r} />
          </g>
        ))}
      </g>
      <rect width="420" height="330" filter="url(#lineup-grain)" opacity="0.5" />
    </svg>
  );
}

type Flow = "list" | "choose" | "booked";

export function LineupShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const [day, setDay] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const [flow, setFlow] = useState<Flow>("list");
  const [tier, setTier] = useState("weekend");
  const picked = TIERS.find((t) => t.key === tier) ?? TIERS[1];
  const order = `BRN-27-${840 + TIERS.indexOf(picked) * 37}`;

  const startBooking = () => {
    setFlow("choose");
  };
  const book = () => {
    setFlow("booked");
    notify(`${picked.name} booked · ${order}`);
  };

  const focus =
    "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0287F]";

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="lineup-css" precedence="medium">
        {CSS}
      </style>
      <div className="h-full overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
        {/* nav */}
        <header
          className="drape-enter relative z-20 flex h-11 items-center gap-4 border-b-[1.5px] border-foreground bg-background px-4 @3xl:px-7"
          style={at(0)}
        >
          <span className="flex items-center gap-1.5">
            <span className="font-heading text-[19px] leading-none tracking-[0.01em]">
              BRINEWORKS
            </span>
            <span className="bg-[#F0287F] px-1 py-px font-mono text-[9px] font-bold text-white">
              ’27
            </span>
          </span>
          <nav className="mx-auto hidden items-center gap-6 @3xl:flex" aria-label="Festival">
            {LINKS.map((l) => (
              <button
                key={l.label}
                type="button"
                onClick={() => {
                  if (l.tip) notify(l.tip);
                  else if (l.label === "Timetable") setDay((d) => (d + 1) % DAYS.length);
                  setFlow("list");
                }}
                className={cn(
                  "font-mono text-[10px] font-bold tracking-[0.1em] uppercase underline-offset-4 hover:underline",
                  focus,
                )}
              >
                {l.label}
              </button>
            ))}
          </nav>
          <span className="ml-auto hidden font-mono text-[10px] tracking-[0.08em] text-muted-foreground @2xl:inline">
            21—23.08.27
          </span>
          <button
            type="button"
            onClick={startBooking}
            className={cn(
              "drape-press ml-auto inline-flex h-7 items-center gap-1 border-[1.5px] border-[#111] bg-[#D6F33C] px-2.5 font-mono text-[10px] font-bold tracking-[0.08em] text-[#111] @2xl:ml-0",
              focus,
            )}
          >
            TICKETS <ArrowUpRight className="size-3" />
          </button>
        </header>

        {/* the cropped wordmark */}
        <div aria-hidden className="relative h-[16cqw] overflow-hidden select-none">
          <p className="lineup-word absolute inset-x-0 -top-[0.47em] text-center font-heading whitespace-nowrap">
            {WORD.split("").map((c, i) => (
              <span key={c} className="lineup-letter" style={at(i)}>
                {c}
              </span>
            ))}
          </p>
        </div>

        <div className="grid gap-7 px-4 pt-3 pb-8 @3xl:grid-cols-[1fr_1fr] @3xl:gap-9 @3xl:px-7">
          {/* left column */}
          <div className="min-w-0">
            <h2
              className="drape-enter text-[22px] leading-[1.18] font-medium tracking-[-0.01em] @xl:text-[26px]"
              style={at(2)}
            >
              Two nights and a long Sunday of feedback, brass and slow dancing on the dry docks of{" "}
              <span className="bg-[#D6F33C] px-1 text-[#111]">Kelder Quay</span>.
            </h2>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              {[
                { k: "Dates", v: "21–23 AUG", s: "Friday to Sunday, 2027" },
                { k: "Where", v: "KELDER QUAY", s: "Dock 4, north gate" },
              ].map((b, i) => (
                <div
                  key={b.k}
                  className="lineup-stampin border-[1.5px] border-foreground px-3 py-2"
                  style={at(i)}
                >
                  <p className="font-mono text-[9px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                    {b.k}
                  </p>
                  <p className="mt-0.5 font-heading text-[20px] leading-tight @xl:text-[22px]">
                    {b.v}
                  </p>
                  <p className="truncate font-mono text-[9px] text-muted-foreground">{b.s}</p>
                </div>
              ))}
            </div>

            <div className="drape-enter mt-4 flex flex-wrap gap-2.5" style={at(4)}>
              <button
                type="button"
                onClick={startBooking}
                className={cn(
                  "drape-press inline-flex h-10 items-center gap-1.5 border-[1.5px] border-[#111] bg-[#D6F33C] px-4 font-mono text-[11px] font-bold tracking-[0.08em] text-[#111] dark:border-[#D6F33C]",
                  focus,
                )}
              >
                GET TICKETS <ArrowUpRight className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlow("list");
                  setDay((d) => (d + 1) % DAYS.length);
                }}
                className={cn(
                  "drape-press inline-flex h-10 items-center border-[1.5px] border-foreground bg-card px-4 font-mono text-[11px] font-bold tracking-[0.08em]",
                  focus,
                )}
              >
                NEXT DAY’S LINEUP
              </button>
            </div>

            {/* headliners / tier chooser / booked */}
            <div className="mt-6 min-h-[188px]">
              {flow === "list" ? (
                <div key="list">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-mono text-[10px] font-bold tracking-[0.1em] uppercase">
                      <span className="text-[#F0287F]">●</span> Closing the docks
                    </p>
                    <div className="flex border-[1.5px] border-foreground" role="tablist">
                      {DAYS.map((d, i) => (
                        <button
                          key={d.key}
                          type="button"
                          role="tab"
                          aria-selected={day === i}
                          aria-label={d.label}
                          onClick={() => {
                            setDay(i);
                            setOpen(null);
                          }}
                          className={cn(
                            "h-7 px-2.5 font-mono text-[10px] font-bold tracking-[0.08em] transition-colors duration-150 not-first:border-l-[1.5px] not-first:border-foreground",
                            day === i
                              ? "bg-foreground text-background"
                              : "hover:bg-[#D6F33C] hover:text-[#111]",
                            focus,
                          )}
                        >
                          {d.key}
                        </button>
                      ))}
                    </div>
                  </div>
                  <ul key={day} className="mt-2 border-t-[1.5px] border-foreground">
                    {DAYS[day].acts.map((a, i) => {
                      const id = `${day}-${a.name}`;
                      return (
                        <li key={a.name} className="lineup-in" style={at(i)}>
                          <button
                            type="button"
                            aria-expanded={open === id}
                            onClick={() => setOpen((o) => (o === id ? null : id))}
                            className={cn(
                              "lineup-row relative flex w-full items-center gap-3 border-b border-foreground py-2.5 pr-1 text-left",
                              focus,
                            )}
                          >
                            <span className="relative min-w-0 flex-1 truncate font-heading text-[19px] leading-none tracking-[0.01em] uppercase @xl:text-[22px]">
                              {a.name}
                            </span>
                            <span className="lineup-stage relative hidden font-mono text-[9px] font-bold tracking-[0.1em] uppercase @xl:inline">
                              {a.stage} ·
                            </span>
                            <span className="relative font-mono text-[10px] tracking-[0.08em]">
                              {DAYS[day].key} {a.time}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}

              {flow === "choose" ? (
                <div key="choose" className="lineup-in">
                  <p className="font-mono text-[10px] font-bold tracking-[0.1em] uppercase">
                    <span className="text-[#F0287F]">●</span> Pick a pass
                  </p>
                  <div className="mt-2 grid gap-1.5">
                    {TIERS.map((t, i) => (
                      <button
                        key={t.key}
                        type="button"
                        aria-pressed={tier === t.key}
                        onClick={() => setTier(t.key)}
                        className={cn(
                          "lineup-in drape-press flex items-center gap-3 border-[1.5px] border-foreground px-3 py-2 text-left transition-colors duration-150",
                          tier === t.key
                            ? "bg-[#D6F33C] text-[#111]"
                            : "bg-card hover:bg-[#EAE5D6] dark:hover:bg-[#26241F]",
                          focus,
                        )}
                        style={at(i)}
                      >
                        <span className="grid size-4 shrink-0 place-items-center border-[1.5px] border-current">
                          {tier === t.key ? <Check className="size-3" strokeWidth={3} /> : null}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-heading text-[17px] leading-tight uppercase">
                            {t.name}
                          </span>
                          <span className="block font-mono text-[9px] tracking-[0.06em] opacity-75">
                            {t.note}
                          </span>
                        </span>
                        <span className="font-heading text-[20px]">€{t.price}</span>
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setFlow("list")}
                      aria-label="Back to lineup"
                      className={cn(
                        "drape-press grid size-10 place-items-center border-[1.5px] border-foreground bg-card",
                        focus,
                      )}
                    >
                      <ArrowLeft className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={book}
                      className={cn(
                        "drape-press inline-flex h-10 flex-1 items-center justify-center gap-1.5 border-[1.5px] border-[#111] bg-[#111] px-4 font-mono text-[11px] font-bold tracking-[0.08em] text-[#D6F33C] dark:border-[#D6F33C]",
                        focus,
                      )}
                    >
                      BOOK {picked.name.toUpperCase()} — €{picked.price}
                    </button>
                  </div>
                </div>
              ) : null}

              {flow === "booked" ? (
                <div
                  key="booked"
                  className="lineup-in relative overflow-hidden border-[1.5px] border-foreground bg-card px-4 py-4"
                >
                  <p className="font-mono text-[9px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                    Admit one · {order}
                  </p>
                  <p className="mt-1 font-heading text-[30px] leading-none uppercase">
                    {picked.name}
                  </p>
                  <p className="mt-2 max-w-[15rem] text-[13px] leading-snug text-muted-foreground">
                    Your wristband ships in July. Bring it to Dock 4, north gate, from 14:00.
                  </p>
                  <span
                    aria-hidden
                    className="lineup-stamp absolute top-5 right-4 border-[3px] border-[#F0287F] px-2 py-0.5 font-heading text-[30px] leading-none tracking-[0.04em] text-[#F0287F] opacity-90"
                  >
                    BOOKED
                  </span>
                  <button
                    type="button"
                    onClick={() => setFlow("list")}
                    className={cn(
                      "drape-press mt-4 inline-flex h-8 items-center gap-1.5 border-[1.5px] border-foreground px-3 font-mono text-[10px] font-bold tracking-[0.08em]",
                      focus,
                    )}
                  >
                    <ArrowLeft className="size-3" /> BACK TO THE LINEUP
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          {/* right: the duotone panel */}
          <div className="drape-enter relative @3xl:-mt-[7cqw]" style={at(3)}>
            <div className="relative aspect-[4/3.3] overflow-hidden border-[1.5px] border-foreground bg-[#F0287F]">
              <CrowdArt />
            </div>
            <span className="absolute -top-3 left-3 -rotate-[4deg] border-[1.5px] border-[#111] bg-[#111] px-2 py-1 font-mono text-[10px] font-bold tracking-[0.1em] text-[#D6F33C]">
              ● LIVE ON THE DRY DOCKS
            </span>
            <div className="absolute top-4 right-3 w-[9.5rem] border-[1.5px] border-[#111] bg-white px-2.5 py-1.5 text-[#111]">
              <p className="flex justify-between font-mono text-[9px] font-bold tracking-[0.08em]">
                <span>GATES</span>
                <span>14:00</span>
              </p>
              <p className="mt-0.5 flex justify-between border-t border-dashed border-[#111] pt-0.5 font-mono text-[9px] tracking-[0.08em]">
                <span>LAST FERRY</span>
                <span>01:30</span>
              </p>
            </div>
            <div className="absolute right-3 -bottom-4">
              <Countdown />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
