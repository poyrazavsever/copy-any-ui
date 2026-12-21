"use client";

import {
  Bike,
  FastForward,
  House,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Receipt,
  RotateCcw,
  Star,
  TriangleAlert,
} from "lucide-react";
import { type ComponentType, useContext, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Courier: a neo-brutal delivery tracker. The arrival time rolls down like an odometer, the
 * five-step tracker fills as the order moves, a scooter rides its route on a flat street map,
 * updates drop into a live feed, and on arrival a "Delivered" stamp slams down and you rate
 * the ride. "Skip ahead" jumps to the next step; the courier card sends preset messages.
 */

const POP = "cubic-bezier(0.2, 0.9, 0.3, 1.25)";
const OUT = "cubic-bezier(0.16, 1, 0.3, 1)";

const CSS = `
.courier-roll { transition: transform 300ms ${POP}; }
.courier-fill { transition: width 560ms ${OUT}; }
.courier-dot { transition: background-color 300ms ${POP}, transform 300ms ${POP}; }
.courier-ring { animation: courier-ring 1.4s ease-out infinite; }
@keyframes courier-ring { from { transform: scale(1); opacity: 0.9; } to { transform: scale(1.7); opacity: 0; } }
.courier-march { animation: courier-march 0.9s linear infinite; }
@keyframes courier-march { to { stroke-dashoffset: -16; } }
.courier-bob { animation: courier-bob 0.5s ease-in-out infinite alternate; }
@keyframes courier-bob { to { transform: translateY(-2px); } }
.courier-pin { animation: courier-pin 1.6s ease-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes courier-pin { from { transform: scale(0.6); opacity: 0.8; } to { transform: scale(2.2); opacity: 0; } }
.courier-drop { animation: courier-drop 420ms ${POP} both; }
@keyframes courier-drop { from { opacity: 0; transform: translateY(-14px) scale(0.96); } }
.courier-stamp { animation: courier-stamp 520ms cubic-bezier(0.3, 0, 0, 1) both; }
@keyframes courier-stamp {
  0% { opacity: 0; transform: rotate(-9deg) scale(2.6); }
  55% { opacity: 1; transform: rotate(-9deg) scale(0.94); }
  70% { transform: rotate(-7deg) scale(1.03) translateX(-3px); }
  85% { transform: rotate(-10deg) scale(1) translateX(2px); }
  100% { opacity: 1; transform: rotate(-9deg) scale(1); }
}
.courier-shake { animation: courier-shake 360ms 260ms ease-out both; }
@keyframes courier-shake { 25% { transform: translate(-4px, 2px); } 50% { transform: translate(3px, -2px); } 75% { transform: translate(-2px, 1px); } }
.courier-star { transition: transform 120ms cubic-bezier(0.3, 0, 0, 1); }
.courier-star:hover { transform: scale(1.18) rotate(-6deg); }
.courier-starfill { animation: courier-starfill 300ms ${POP} both; }
@keyframes courier-starfill { from { transform: scale(0.3) rotate(-40deg); } }
.courier-alert { animation: courier-alert 420ms ${POP} both; }
@keyframes courier-alert { from { opacity: 0; transform: translateY(-8px) rotate(-2deg); } }
.courier-btn { transition: transform 120ms cubic-bezier(0.3, 0, 0, 1), box-shadow 120ms cubic-bezier(0.3, 0, 0, 1); }
.courier-btn:hover { transform: translate(-1px, -1px); box-shadow: 4px 4px 0 #0A0A0A; }
.courier-btn:active { transform: translate(3px, 3px); box-shadow: 0 0 0 #0A0A0A; }
.courier-btn:focus-visible, .courier-ring-focus:focus-visible { outline: 3px solid #FF4F3A; outline-offset: 2px; }
.courier-sheet { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 300ms ${POP}; }
.courier-sheet[data-open="true"] { grid-template-rows: 1fr; }
@media (prefers-reduced-motion: reduce) {
  .courier-ring, .courier-march, .courier-bob, .courier-pin, .courier-drop, .courier-stamp,
  .courier-shake, .courier-starfill, .courier-alert { animation: none; }
  .courier-roll, .courier-fill, .courier-dot, .courier-star, .courier-btn, .courier-sheet { transition: none; }
}
`;

const CARD =
  "rounded-[14px] border-2 border-[#0A0A0A] bg-white text-[#0A0A0A] shadow-[5px_5px_0_#0A0A0A] dark:bg-[#FFD60A] dark:shadow-[5px_5px_0_#F2EEE3]";
const BTN =
  "courier-btn inline-flex items-center justify-center gap-2 rounded-[14px] border-2 border-[#0A0A0A] font-bold shadow-[3px_3px_0_#0A0A0A]";
const MUTED = "text-[#4A4430]";

/* ------------------------------------------------------------------ data */

const STEPS: Array<{ label: string; icon: ComponentType<{ className?: string }> }> = [
  { label: "Ordered", icon: Receipt },
  { label: "Packed", icon: Package },
  { label: "Picked up", icon: Bike },
  { label: "Nearby", icon: MapPin },
  { label: "Delivered", icon: House },
];

const START = 12;
const stepOf = (eta: number) => (eta <= 0 ? 4 : eta <= 4 ? 3 : eta <= 12 ? 2 : eta <= 18 ? 1 : 0);
const NEXT = [18, 12, 4, 0, 0];

const EVENTS: Record<number, string> = {
  9: "Crossing Linden Bridge",
  6: "Two streets away, on Quay Road",
  4: "Rafa is nearby. Have the door code ready",
  0: "Delivered to your door. Enjoy!",
};

type Entry = { id: string; time: string; text: string; tone?: "alert" | "done" | "you" };

const clock = (eta: number) => {
  const m = 11 + (START - eta);
  return `18:${String(m).padStart(2, "0")}`;
};

const FEED: Entry[] = [
  { id: "e3", time: "18:11", text: "Rafa picked up your order" },
  { id: "e2", time: "18:06", text: "Packed by the Noodle Barn kitchen" },
  { id: "e1", time: "18:02", text: "Order placed · 2 items" },
];

const PRESETS = ["Leave it at the door", "Ring the bell twice", "I'm on the 3rd floor"];

/* ------------------------------------------------------------------- map */

const ROUTE =
  "M40 226 V160 Q40 150 50 150 H140 Q150 150 150 140 V90 Q150 80 160 80 H280 Q290 80 290 70 V50 Q290 40 300 40 H352";
const RX = [0, 48, 158, 298, 368];
const RW = [32, 94, 124, 54, 32];
const RY = [0, 48, 88, 158, 228];
const RH = [32, 24, 54, 54, 32];

function MapArt({ progress }: { progress: number }) {
  const route = useRef<SVGPathElement>(null);
  const done = useRef<SVGPathElement>(null);
  const rider = useRef<SVGGElement>(null);
  const shown = useRef(progress);

  useEffect(() => {
    const path = route.current;
    const solid = done.current;
    const g = rider.current;
    if (!path || !solid || !g) return;
    const len = path.getTotalLength();
    solid.style.strokeDasharray = `${len}`;
    const draw = (p: number) => {
      const at1 = path.getPointAtLength(p * len);
      const at2 = path.getPointAtLength(Math.min(len, p * len + 2));
      const flip = at2.x < at1.x;
      g.setAttribute("transform", `translate(${at1.x} ${at1.y})${flip ? " scale(-1 1)" : ""}`);
      solid.style.strokeDashoffset = `${len * (1 - p)}`;
    };
    const instant =
      g.closest("[data-still]") !== null ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = shown.current;
    if (instant || from === progress) {
      shown.current = progress;
      draw(progress);
      return;
    }
    const t0 = performance.now();
    const dur = 1100;
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = 1 - (1 - k) ** 3;
      shown.current = from + (progress - from) * e;
      draw(shown.current);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [progress]);

  return (
    <svg
      viewBox="0 0 400 260"
      role="img"
      aria-label={`Map: the courier is ${Math.round(progress * 100)} percent of the way`}
      className="block h-full w-full"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="400" height="260" fill="#FFFBEA" />
      {RX.flatMap((x, i) =>
        RY.map((y, j) => {
          const park = (i === 2 && j === 3) || (i === 0 && j === 1);
          const water = i === 3 && j === 2;
          return (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={RW[i]}
              height={RH[j]}
              rx="6"
              fill={park ? "#9BE08A" : water ? "#7CC8FF" : "#FFE873"}
              stroke="#0A0A0A"
              strokeWidth="1.5"
            />
          );
        }),
      )}
      <text x="56" y="144" className="fill-[#0A0A0A] font-mono text-[8px] uppercase">
        Linden St
      </text>
      <text x="168" y="74" className="fill-[#0A0A0A] font-mono text-[8px] uppercase">
        Quay Rd
      </text>
      <path
        d={ROUTE}
        fill="none"
        stroke="#0A0A0A"
        strokeOpacity="0.45"
        strokeWidth="4"
        strokeDasharray="8 8"
        strokeLinecap="round"
        className="courier-march"
      />
      <path ref={route} d={ROUTE} fill="none" stroke="none" />
      <path
        ref={done}
        d={ROUTE}
        fill="none"
        stroke="#0A0A0A"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* store */}
      <rect x="28" y="222" width="24" height="24" rx="6" fill="#0A0A0A" />
      <Package x="33" y="227" width="14" height="14" color="#FFD60A" />
      {/* home */}
      <circle cx="356" cy="40" r="12" fill="#FF4F3A" className="courier-pin" />
      <circle cx="356" cy="40" r="13" fill="#FF4F3A" stroke="#0A0A0A" strokeWidth="2" />
      <House x="348" y="32" width="16" height="16" color="#0A0A0A" />
      {/* the rider */}
      <g ref={rider} transform="translate(40 226)">
        <g className="courier-bob">
          <circle r="14" fill="#FFFFFF" stroke="#0A0A0A" strokeWidth="2.5" />
          <Bike x="-9" y="-9" width="18" height="18" color="#0A0A0A" strokeWidth={2.4} />
        </g>
      </g>
    </svg>
  );
}

/* -------------------------------------------------------------- pieces */

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function Roll({ value }: { value: number }) {
  const digits = String(Math.max(0, value)).split("");
  return (
    <span className="inline-flex" aria-hidden>
      {digits.map((d, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: digit slots are positional
          key={`${digits.length}-${i}`}
          className="relative inline-block h-[0.9em] w-[0.6em] overflow-hidden"
        >
          <span
            className="courier-roll absolute inset-x-0 top-0 flex flex-col"
            style={{ transform: `translateY(-${Number(d) * 10}%)` }}
          >
            {DIGITS.map((n) => (
              <span key={n} className="block h-[0.9em] text-center leading-[0.9em]">
                {n}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

function Tracker({ step }: { step: number }) {
  return (
    <ol className="relative grid grid-cols-5" aria-label="Order progress">
      <span
        aria-hidden
        className="absolute top-[19px] right-[10%] left-[10%] h-[3px] bg-[#0A0A0A]/15"
      >
        <span
          className="courier-fill absolute inset-y-0 left-0 bg-[#0A0A0A]"
          style={{ width: `${(step / 4) * 100}%` }}
        />
      </span>
      {STEPS.map((s, i) => {
        const state = i < step ? "done" : i === step ? "now" : "next";
        return (
          <li
            key={s.label}
            className="relative flex flex-col items-center gap-1.5"
            aria-current={state === "now" ? "step" : undefined}
          >
            <span className="relative">
              {state === "now" && step < 4 ? (
                <span
                  aria-hidden
                  className="courier-ring absolute inset-0 rounded-full border-2 border-[#FF4F3A]"
                />
              ) : null}
              <span
                className={cn(
                  "courier-dot relative grid size-10 place-items-center rounded-full border-2 border-[#0A0A0A]",
                  state === "done" && "bg-[#0A0A0A] text-[#FFD60A]",
                  state === "now" && "scale-110 bg-[#FF4F3A] text-[#0A0A0A]",
                  state === "next" && "bg-white text-[#0A0A0A]/40 dark:bg-[#FFE873]",
                )}
              >
                <s.icon className="size-[17px]" />
              </span>
            </span>
            <span
              className={cn(
                "text-center text-[11px] leading-tight font-bold @xl:text-[12px]",
                state === "next" && MUTED,
              )}
            >
              {s.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/* ------------------------------------------------------------------ shell */

export function CourierShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const root = useRef<HTMLDivElement>(null);
  const [still, setStill] = useState(true);
  const [eta, setEta] = useState(START);
  const [feed, setFeed] = useState<Entry[]>(FEED);
  const [rated, setRated] = useState(0);
  const [hover, setHover] = useState(0);
  const [sheet, setSheet] = useState(false);
  const [run, setRun] = useState(0);
  const sent = useRef(0);

  const step = stepOf(eta);
  const progress = Math.max(0, Math.min(1, (START + 2 - eta) / (START + 2)));

  useEffect(() => {
    const el = root.current;
    setStill(!el || el.closest("[data-still]") !== null);
  }, []);

  // the clock: one minute off the arrival every second and a half
  useEffect(() => {
    if (still || eta <= 0) return;
    const id = window.setTimeout(() => setEta((e) => Math.max(0, e - 1)), 1500);
    return () => clearTimeout(id);
  }, [still, eta]);

  // updates arrive as the arrival time crosses them
  useEffect(() => {
    const text = EVENTS[eta];
    if (!text || eta === START) return;
    setFeed((f) =>
      f.some((e) => e.id === `ev-${run}-${eta}`)
        ? f
        : [
            {
              id: `ev-${run}-${eta}`,
              time: clock(eta),
              text,
              tone: eta === 0 ? "done" : eta === 4 ? "alert" : undefined,
            },
            ...f,
          ],
    );
  }, [eta, run]);

  const skip = () => setEta((e) => NEXT[stepOf(e)]);
  const replay = () => {
    setEta(START);
    setFeed(FEED);
    setRated(0);
    setHover(0);
    setRun((r) => r + 1);
  };
  const message = (text: string) => {
    sent.current += 1;
    setFeed((f) => [
      { id: `you-${sent.current}`, time: clock(eta), text: `You: ${text}`, tone: "you" },
      ...f,
    ]);
    setSheet(false);
    notify(`Sent to Rafa: “${text}”`);
  };
  const rate = (n: number) => {
    setRated(n);
    notify(`Thanks! ${n} ${n === 1 ? "star" : "stars"} sent to Rafa.`);
  };

  const lit = hover || rated;

  return (
    <div ref={root} className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="courier-css" precedence="medium">
        {CSS}
      </style>
      <div
        className="h-full overflow-x-hidden overflow-y-auto px-4 pt-4 pb-7 @xl:px-6 @3xl:px-8"
        style={{ scrollbarWidth: "thin" }}
      >
        <header className="drape-enter flex items-center gap-3" style={at(0)}>
          <span className="grid size-9 place-items-center rounded-[10px] border-2 border-foreground bg-foreground font-heading text-[18px] font-extrabold text-background">
            Z
          </span>
          <div className="min-w-0">
            <p className="font-heading text-[18px] leading-none font-extrabold tracking-[-0.02em]">
              Zippa
            </p>
            <p className="mt-1 font-mono text-[10px] text-muted-foreground uppercase">
              Order ZP-48213 · Noodle Barn
            </p>
          </div>
          <button
            type="button"
            onClick={step < 4 ? skip : replay}
            className={cn(
              BTN,
              "ml-auto h-10 bg-[#0A0A0A] px-3.5 text-[13px] text-[#FFD60A] dark:border-[#FFD60A] dark:bg-[#FFD60A] dark:text-[#0A0A0A] dark:shadow-[3px_3px_0_#F2EEE3]",
            )}
          >
            {step < 4 ? <FastForward className="size-4" /> : <RotateCcw className="size-4" />}
            <span className="hidden @md:inline">{step < 4 ? "Skip ahead" : "Track again"}</span>
            <span className="sr-only @md:hidden">{step < 4 ? "Skip ahead" : "Track again"}</span>
          </button>
        </header>

        <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 @3xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] @3xl:gap-6">
          <div className="contents @3xl:flex @3xl:flex-col @3xl:gap-6">
            {/* arrival */}
            <section
              aria-label="Arrival"
              className={cn(
                CARD,
                "drape-enter relative order-1 overflow-hidden p-4 @xl:p-5 @3xl:order-none",
                step === 4 && "courier-shake",
              )}
              style={at(1)}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className={cn("font-mono text-[11px] uppercase", MUTED)}>
                    {step === 4 ? "Arrived at 18:23" : "Arriving in"}
                  </p>
                  <p
                    className="mt-1 flex items-end gap-2 font-heading leading-[0.9] font-extrabold tracking-[-0.04em]"
                    aria-live="polite"
                  >
                    {step === 4 ? (
                      <span key="here" className="courier-drop text-[72px] @xl:text-[88px]">
                        Here!
                      </span>
                    ) : (
                      <>
                        <span className="sr-only">{eta} minutes</span>
                        <span className="text-[80px] @xl:text-[96px]">
                          <Roll value={eta} />
                        </span>
                        <span className="pb-2 text-[26px] tracking-[-0.02em] @xl:text-[30px]">
                          min
                        </span>
                      </>
                    )}
                  </p>
                  <p className={cn("mt-2 text-[13px] font-medium", MUTED)}>
                    To 14 Quay Road, flat 3 · 2 items
                  </p>
                </div>
                {step === 3 ? (
                  <span className="courier-alert inline-flex shrink-0 items-center gap-1.5 rounded-full border-2 border-[#0A0A0A] bg-[#FF4F3A] px-2.5 py-1 text-[12px] font-bold">
                    <TriangleAlert className="size-3.5" />
                    Nearby
                  </span>
                ) : null}
              </div>

              <div className="mt-5">
                <Tracker step={step} />
              </div>

              {step === 4 ? (
                <div className="drape-enter mt-5 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-[#0A0A0A]/30 pt-4">
                  <p className="text-[14px] font-bold">
                    {rated ? "Thanks for rating!" : "How was the ride?"}
                  </p>
                  <div className="flex gap-1" onPointerLeave={() => setHover(0)}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        aria-label={`${n} ${n === 1 ? "star" : "stars"}`}
                        aria-pressed={rated === n}
                        onPointerEnter={() => setHover(n)}
                        onFocus={() => setHover(n)}
                        onBlur={() => setHover(0)}
                        onClick={() => rate(n)}
                        className="courier-star courier-ring-focus grid size-10 place-items-center rounded-[10px]"
                      >
                        <Star
                          key={`${n}-${rated}`}
                          className={cn(
                            "size-7 stroke-[#0A0A0A] stroke-[2.2]",
                            n <= lit ? "fill-[#FF4F3A]" : "fill-transparent",
                            rated && n <= rated && !hover && "courier-starfill",
                          )}
                          style={{ animationDelay: `${(n - 1) * 70}ms` }}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {step === 4 ? (
                <span
                  aria-hidden
                  className="courier-stamp pointer-events-none absolute top-5 right-3 rounded-[10px] border-[3px] border-[#FF4F3A] px-3 py-1 font-heading text-[24px] font-extrabold tracking-[0.04em] text-[#FF4F3A] uppercase @xl:right-6 @xl:text-[30px]"
                >
                  Delivered
                </span>
              ) : null}
            </section>

            {/* courier */}
            <section
              aria-label="Your courier"
              className={cn(CARD, "drape-enter p-4", "order-3 @3xl:order-none")}
              style={at(3)}
            >
              <div className="flex items-center gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-full border-2 border-[#0A0A0A] bg-[#FF4F3A] font-heading text-[16px] font-extrabold">
                  RD
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-extrabold">Rafa Duarte</p>
                  <p className={cn("truncate font-mono text-[10px] uppercase", MUTED)}>
                    Red scooter · ZP 21 · ★ 4.9
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Call Rafa"
                  onClick={() => notify("Calling Rafa…")}
                  className={cn(BTN, "size-11 shrink-0 bg-white dark:bg-[#FFE873]")}
                >
                  <Phone className="size-[18px]" />
                </button>
                <button
                  type="button"
                  aria-label="Message Rafa"
                  aria-expanded={sheet}
                  onClick={() => setSheet((s) => !s)}
                  className={cn(
                    BTN,
                    "size-11 shrink-0",
                    sheet ? "bg-[#0A0A0A] text-[#FFD60A]" : "bg-white dark:bg-[#FFE873]",
                  )}
                >
                  <MessageCircle className="size-[18px]" />
                </button>
              </div>
              <div className="courier-sheet" data-open={sheet}>
                <div className="min-h-0 overflow-hidden">
                  <div className="flex flex-wrap gap-2 pt-3.5">
                    {PRESETS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        tabIndex={sheet ? 0 : -1}
                        onClick={() => message(p)}
                        className="courier-ring-focus h-9 rounded-full border-2 border-[#0A0A0A] bg-[#FFF3B0] px-3 text-[12.5px] font-bold transition-colors hover:bg-[#0A0A0A] hover:text-[#FFD60A] dark:bg-white"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="contents @3xl:flex @3xl:flex-col @3xl:gap-6">
            {/* map */}
            <section
              aria-label="Map"
              className={cn(CARD, "drape-enter order-2 overflow-hidden p-0 @3xl:order-none")}
              style={at(2)}
            >
              <div className="flex items-center justify-between border-b-2 border-[#0A0A0A] px-4 py-2.5">
                <p className="text-[13px] font-extrabold">Live map</p>
                <p className={cn("font-mono text-[10px] uppercase", MUTED)}>
                  {step === 4 ? "Arrived" : `${(eta * 0.18).toFixed(1)} km to go`}
                </p>
              </div>
              <div className="h-[13rem] @xl:h-[14.5rem]">
                <MapArt progress={progress} />
              </div>
            </section>

            {/* feed */}
            <section
              aria-label="Updates"
              className={cn(CARD, "drape-enter order-4 p-4 @3xl:order-none")}
              style={at(4)}
            >
              <p className="mb-3 flex items-center gap-2 text-[13px] font-extrabold">
                <span className="relative flex size-2.5">
                  {step < 4 ? (
                    <span className="courier-ring absolute inset-0 rounded-full bg-[#FF4F3A]" />
                  ) : null}
                  <span className="relative size-2.5 rounded-full border border-[#0A0A0A] bg-[#FF4F3A]" />
                </span>
                Updates
              </p>
              <ol
                aria-live="polite"
                className="flex max-h-[11.5rem] flex-col gap-2 overflow-hidden"
              >
                {feed.slice(0, 5).map((e) => (
                  <li
                    key={e.id}
                    className={cn(
                      "courier-drop flex items-baseline gap-3 rounded-[10px] px-2.5 py-1.5",
                      e.tone === "alert" && "border-2 border-[#0A0A0A] bg-[#FF4F3A]",
                      e.tone === "done" && "bg-[#0A0A0A] text-[#FFD60A]",
                      e.tone === "you" && "bg-[#FFF3B0] dark:bg-white",
                    )}
                  >
                    <span
                      className={cn(
                        "shrink-0 font-mono text-[10px] tabular-nums",
                        e.tone ? "" : MUTED,
                      )}
                    >
                      {e.time}
                    </span>
                    <span className="min-w-0 text-[13px] font-semibold">{e.text}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
