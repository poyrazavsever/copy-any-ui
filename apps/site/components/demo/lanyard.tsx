"use client";

import { BookOpen, CalendarPlus, Check, Globe, Mail, Plus, RotateCcw } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Lanyard: a speaker profile for Outset, a design conference. A printed badge hangs from a strap
 * and swings on damped spring physics when dragged; tapping flips it in 3D to a contact code and
 * the schedule. Beside it, the profile: stats that count up, follow, sessions to add.
 */

const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";
const SPRING_SOFT = "cubic-bezier(0.34, 1.4, 0.64, 1)";

const CSS = `
.lanyard-cover {
  background:
    radial-gradient(60% 80% at 12% 18%, #FF8A3D 0%, rgba(255, 138, 61, 0) 62%),
    radial-gradient(55% 75% at 88% 26%, #FF5FA2 0%, rgba(255, 95, 162, 0) 64%),
    radial-gradient(75% 90% at 55% 105%, #3D6BFF 0%, rgba(61, 107, 255, 0) 66%),
    #FFB070;
  background-size: 150% 150%;
  background-position: 0% 30%;
  animation: lanyard-mesh 11s ease-in-out infinite alternate;
}
@keyframes lanyard-mesh {
  50% { background-position: 60% 0%; }
  100% { background-position: 100% 70%; }
}
.lanyard-drop { animation: lanyard-drop 700ms ${SPRING_SOFT} both; }
@keyframes lanyard-drop {
  from { transform: translateY(-110%); }
}
.lanyard-flipper {
  transform-style: preserve-3d;
  transition: transform 700ms ${SPRING_SOFT};
}
.lanyard-face { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.lanyard-roll { animation: lanyard-roll 320ms ${SPRING} both; }
@keyframes lanyard-roll {
  from { transform: translateY(70%); opacity: 0; }
}
.lanyard-pop { animation: lanyard-pop 320ms ${SPRING} both; }
@keyframes lanyard-pop {
  from { transform: scale(0.6); opacity: 0; }
}
.lanyard-hint { animation: lanyard-hint 2.6s ease-in-out infinite; }
@keyframes lanyard-hint {
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(3px); }
}
@media (prefers-reduced-motion: reduce) {
  .lanyard-cover, .lanyard-drop, .lanyard-roll, .lanyard-pop, .lanyard-hint { animation: none; }
  .lanyard-flipper { transition: none; }
}
`;

/* ------------------------------------------------------------------ data */

const SESSIONS = [
  {
    id: "talk",
    day: "Thu 14 May",
    time: "10:40",
    room: "Hall B",
    kind: "Talk",
    title: "Motion is a material",
    note: "35 min · with live demos",
  },
  {
    id: "workshop",
    day: "Fri 15 May",
    time: "15:00",
    room: "Studio 2",
    kind: "Workshop",
    title: "Springs, by hand",
    note: "90 min · 24 seats left",
  },
];

const STATS = [
  { label: "Talks given", value: 38 },
  { label: "Countries", value: 14 },
  { label: "Years in design", value: 11 },
];

const FOLLOWERS = 12408;

/** A small seeded generator, so the contact code is the same on server and client. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const QR = (() => {
  const n = 21;
  const rnd = mulberry32(14051);
  const finder = (x: number, y: number) => {
    for (const [fx, fy] of [
      [0, 0],
      [n - 7, 0],
      [0, n - 7],
    ]) {
      const dx = x - fx;
      const dy = y - fy;
      if (dx >= -1 && dx <= 7 && dy >= -1 && dy <= 7) {
        if (dx < 0 || dy < 0 || dx > 6 || dy > 6) return 0;
        const ring = Math.min(dx, dy, 6 - dx, 6 - dy);
        return ring === 1 ? 0 : 1;
      }
    }
    return -1;
  };
  let d = "";
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const f = finder(x, y);
      const on = f === -1 ? rnd() > 0.52 : f === 1;
      if (on) d += `M${x} ${y}h1v1h-1z`;
    }
  }
  return { n, d };
})();

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useCountUp(target: number, root: RefObject<HTMLElement | null>, delay: number) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (root.current?.closest("[data-still]") || reduced()) {
      setShown(target);
      return;
    }
    let raf = 0;
    let t0 = 0;
    const timer = setTimeout(() => {
      const step = (now: number) => {
        if (!t0) t0 = now;
        const p = Math.min(1, (now - t0) / 1100);
        setShown(Math.round(target * (1 - (1 - p) ** 4)));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [target, root, delay]);
  return shown;
}

/* ----------------------------------------------------------------- badge */

function BadgeFront() {
  return (
    <div className="lanyard-face absolute inset-0 flex flex-col overflow-hidden rounded-[24px] bg-card text-left">
      <div className="lanyard-cover relative h-[38%] shrink-0 @3xl:h-[42%]">
        <span className="absolute top-3 left-1/2 h-2.5 w-12 -translate-x-1/2 rounded-full bg-[#ECE8E0] shadow-[inset_0_1px_2px_rgba(0,0,0,0.25)] dark:bg-[#232325]" />
        <span className="absolute top-9 left-4 rounded-full bg-white/85 px-2 py-0.5 font-mono text-[9px] font-medium tracking-[0.12em] text-[#111]">
          SPEAKER
        </span>
        <span className="absolute top-9 right-4 font-mono text-[9px] font-medium tracking-[0.12em] text-[#111]/75">
          №014
        </span>
      </div>
      <div className="relative flex min-h-0 flex-1 flex-col px-4 pb-3.5">
        <span className="-mt-7 grid size-14 place-items-center rounded-full border-4 border-card bg-[linear-gradient(140deg,#2A2A2E,#111)] font-heading text-[17px] font-bold text-white @3xl:text-[19px]">
          NH
        </span>
        <span className="mt-1.5 font-heading text-[17px] leading-[1.05] font-bold text-foreground @3xl:text-[19px]">
          Noor Halvorsen
        </span>
        <span className="mt-1 truncate text-[11px] leading-snug text-muted-foreground @3xl:text-[12px]">
          Design engineer, Kiteframe
        </span>
        <span className="mt-auto flex items-end justify-between font-mono text-[9px] font-medium tracking-[0.12em] text-muted-foreground">
          <span>OUTSET/27 · PORTO</span>
          <span className="flex gap-[3px]">
            <span className="size-2 rounded-full bg-[#FF6B2C]" />
            <span className="size-2 rounded-full bg-[#FF5FA2]" />
            <span className="size-2 rounded-full bg-[#3D6BFF]" />
          </span>
        </span>
      </div>
    </div>
  );
}

function BadgeBack() {
  return (
    <div className="lanyard-face absolute inset-0 flex [transform:rotateY(180deg)] flex-col overflow-hidden rounded-[24px] bg-card p-4 text-left">
      <span className="mx-auto h-2.5 w-12 shrink-0 rounded-full bg-[#ECE8E0] shadow-[inset_0_1px_2px_rgba(0,0,0,0.25)] dark:bg-[#232325]" />
      <svg
        aria-hidden
        viewBox={`-1 -1 ${QR.n + 2} ${QR.n + 2}`}
        className="mx-auto mt-3 aspect-square w-[58%] rounded-[10px] bg-white p-1 text-[#111]"
        shapeRendering="crispEdges"
      >
        <path d={QR.d} fill="currentColor" />
      </svg>
      <span className="mt-2 text-center font-mono text-[9px] font-medium tracking-[0.12em] text-muted-foreground">
        SCAN TO SWAP CONTACTS
      </span>
      <span className="mt-auto grid gap-1.5 border-t pt-2.5">
        {SESSIONS.map((s) => (
          <span key={s.id} className="flex items-baseline gap-2 text-[11px] leading-tight">
            <span className="font-mono text-[9.5px] text-muted-foreground">{s.time}</span>
            <span className="truncate font-semibold text-foreground">{s.title}</span>
          </span>
        ))}
      </span>
    </div>
  );
}

function Strap({ length }: { length: number }) {
  const word = "OUTSET 27 · PORTO · ";
  return (
    <svg
      aria-hidden
      width="24"
      height={length}
      viewBox={`0 0 24 ${length}`}
      className="absolute top-0 left-1/2 -translate-x-1/2"
    >
      <rect width="24" height={length} className="fill-[#111] dark:fill-[#0B0B0C]" />
      <rect x="2" width="1" height={length} fill="#FF6B2C" />
      <rect x="21" width="1" height={length} fill="#3D6BFF" />
      <text
        transform={`translate(15.5 ${length - 6}) rotate(-90)`}
        fill="#F6F4EF"
        fontSize="8"
        letterSpacing="1.6"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        {word.repeat(4)}
      </text>
    </svg>
  );
}

function Lanyard({ root }: { root: RefObject<HTMLElement | null> }) {
  const stage = useRef<HTMLDivElement>(null);
  const swing = useRef<HTMLDivElement>(null);
  const hinge = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  const [held, setHeld] = useState(false);
  const sim = useRef({ theta: 0, omega: 0, raf: 0, last: 0, still: false });
  const drag = useRef<{
    id: number;
    start: number;
    theta0: number;
    x: number;
    y: number;
    moved: boolean;
    lastT: number;
    lastTheta: number;
  } | null>(null);
  const dragged = useRef(false);

  const [STRAP, setStrap] = useState(140); // px of strap, from a pivot above the stage
  const PIVOT_Y = -50;

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const fit = () =>
      setStrap(Math.round(Math.max(110, Math.min(220, el.clientHeight * 0.5 - 70))));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const paint = useCallback(() => {
    const { theta, omega } = sim.current;
    if (swing.current) swing.current.style.transform = `rotate(${theta}rad)`;
    if (hinge.current) {
      const lag = Math.max(-0.35, Math.min(0.35, -omega * 0.06));
      hinge.current.style.transform = `translateX(-50%) rotate(${lag}rad)`;
    }
  }, []);

  const run = useCallback(() => {
    const s = sim.current;
    if (s.still || s.raf) return;
    s.last = 0;
    const step = (now: number) => {
      const dt = s.last ? Math.min(0.032, (now - s.last) / 1000) : 1 / 60;
      s.last = now;
      // two half steps keep the spring stable on slow frames
      for (let i = 0; i < 2; i++) {
        const h = dt / 2;
        const alpha = -34 * Math.sin(s.theta) - 2.1 * s.omega;
        s.omega += alpha * h;
        s.theta += s.omega * h;
      }
      paint();
      if (Math.abs(s.theta) < 0.0015 && Math.abs(s.omega) < 0.004) {
        s.theta = 0;
        s.omega = 0;
        paint();
        s.raf = 0;
        return;
      }
      s.raf = requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
  }, [paint]);

  const stop = () => {
    cancelAnimationFrame(sim.current.raf);
    sim.current.raf = 0;
  };

  useEffect(() => {
    const s = sim.current;
    s.still = Boolean(root.current?.closest("[data-still]")) || reduced();
    if (s.still) {
      s.theta = -0.06;
      paint();
      return;
    }
    // drop in from above and swing to rest
    s.theta = 0.42;
    s.omega = 0;
    paint();
    const t = setTimeout(run, 380);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, [paint, run, root]);

  const pivot = () => {
    const r = stage.current?.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + PIVOT_Y } : { x: 0, y: 0 };
  };
  const angleOf = (x: number, y: number) => {
    const p = pivot();
    return Math.atan2(-(x - p.x), y - p.y);
  };

  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (sim.current.still || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    stop();
    drag.current = {
      id: e.pointerId,
      start: angleOf(e.clientX, e.clientY),
      theta0: sim.current.theta,
      x: e.clientX,
      y: e.clientY,
      moved: false,
      lastT: performance.now(),
      lastTheta: sim.current.theta,
    };
    dragged.current = false;
  };
  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
    if (!d.moved) setHeld(true);
    d.moved = true;
    // rotate(θ) turns clockwise, which moves the hanging badge left; angleOf is signed to match
    const theta = Math.max(
      -1.1,
      Math.min(1.1, d.theta0 + (angleOf(e.clientX, e.clientY) - d.start)),
    );
    const now = performance.now();
    const dt = Math.max(1, now - d.lastT) / 1000;
    sim.current.omega = sim.current.omega * 0.4 + ((theta - d.lastTheta) / dt) * 0.6;
    d.lastT = now;
    d.lastTheta = theta;
    sim.current.theta = theta;
    paint();
  };
  const onUp = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setHeld(false);
    if (d.moved) {
      dragged.current = true;
      if (performance.now() - d.lastT > 80) sim.current.omega = 0;
      sim.current.omega = Math.max(-9, Math.min(9, sim.current.omega));
      run();
    }
  };

  const flip = () => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    setFlipped((f) => !f);
    if (!sim.current.still) {
      sim.current.omega += flipped ? -1.2 : 1.2;
      run();
    }
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    if (sim.current.still) return;
    sim.current.omega += e.key === "ArrowLeft" ? 3.2 : -3.2;
    run();
  };

  return (
    <div className="flex h-full flex-col">
      <div
        ref={stage}
        className="relative flex-1 overflow-hidden rounded-[24px] bg-[#ECE8E0] dark:bg-[#232325]"
        style={{
          backgroundImage: "radial-gradient(rgba(17,17,17,0.07) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      >
        <span className="absolute top-4 left-5 font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground">
          BADGE · 014
        </span>
        <div className="lanyard-drop absolute inset-x-0 top-0 h-full">
          <div
            ref={swing}
            className="absolute left-1/2 w-0"
            style={{ top: PIVOT_Y, height: STRAP, transformOrigin: "0 0" }}
          >
            <Strap length={STRAP} />
            <span
              aria-hidden
              className="absolute left-1/2 h-5 w-9 -translate-x-1/2 rounded-[6px] border-2 border-[#9A968F] bg-[#D9D5CD] dark:border-[#6E6B66] dark:bg-[#48464A]"
              style={{ top: STRAP - 6 }}
            />
            <span
              aria-hidden
              className="absolute left-1/2 h-4 w-2 -translate-x-1/2 rounded-b-full border-2 border-t-0 border-[#9A968F] dark:border-[#6E6B66]"
              style={{ top: STRAP + 12 }}
            />
            <div
              ref={hinge}
              className="absolute left-1/2 [perspective:900px]"
              style={{ top: STRAP + 22, transformOrigin: "50% 0", transform: "translateX(-50%)" }}
            >
              <button
                type="button"
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
                onClick={flip}
                onKeyDown={onKey}
                aria-pressed={flipped}
                aria-label={`Speaker badge for Noor Halvorsen, showing the ${flipped ? "back" : "front"}. Press to flip, arrow keys to swing.`}
                className={cn(
                  "block h-[248px] w-[176px] touch-none rounded-[24px] outline-none select-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-4 focus-visible:ring-offset-[#ECE8E0] dark:focus-visible:ring-offset-[#232325] @3xl:h-[286px] @3xl:w-[204px]",
                  held ? "cursor-grabbing" : "cursor-grab",
                )}
              >
                <span
                  className="lanyard-flipper relative block size-full rounded-[24px] shadow-[0_1px_2px_rgba(17,17,17,0.08),0_22px_40px_-14px_rgba(17,17,17,0.35)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_22px_40px_-14px_rgba(0,0,0,0.7)]"
                  style={{ transform: flipped ? "rotateY(180deg)" : "none" }}
                >
                  <BadgeFront />
                  <BadgeBack />
                </span>
              </button>
            </div>
          </div>
        </div>
        <span className="absolute right-5 bottom-4 left-5 flex items-center justify-between font-mono text-[10px] font-medium tracking-[0.1em] text-muted-foreground">
          <span className="lanyard-hint">DRAG TO SWING →</span>
          <button
            type="button"
            onClick={() => {
              dragged.current = false;
              flip();
            }}
            className="drape-press inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 tracking-[0.1em] text-foreground transition-colors outline-none hover:bg-black/5 focus-visible:ring-2 focus-visible:ring-foreground dark:hover:bg-white/10"
          >
            <RotateCcw className="size-3.5" />
            FLIP
          </button>
        </span>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- profile */

function Stat({
  label,
  value,
  delay,
  root,
}: {
  label: string;
  value: number;
  delay: number;
  root: RefObject<HTMLElement | null>;
}) {
  const n = useCountUp(value, root, delay);
  return (
    <div>
      <p className="font-heading text-[30px] leading-none font-bold tabular-nums @3xl:text-[34px]">
        {n}
      </p>
      <p className="mt-1.5 text-[12px] text-muted-foreground">{label}</p>
    </div>
  );
}

function SessionRow({ s, i }: { s: (typeof SESSIONS)[number]; i: number }) {
  const notify = useContext(NotifyContext);
  const [added, setAdded] = useState(false);
  return (
    <li className="drape-enter flex items-center gap-4 border-t py-3.5" style={at(8 + i)}>
      <div className="w-[4.5rem] shrink-0 font-mono text-[10.5px] leading-[1.5] font-medium tracking-[0.06em] text-muted-foreground uppercase">
        {s.day.split(" ")[0]} {s.time}
        <br />
        {s.room}
      </div>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-heading text-[16px] leading-tight font-bold">{s.title}</span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[10.5px] font-semibold text-foreground">
            {s.kind}
          </span>
        </p>
        <p className="mt-1 text-[12.5px] text-muted-foreground">
          {s.day} · {s.note}
        </p>
      </div>
      <button
        type="button"
        aria-label={added ? `${s.title} is in your calendar` : `Add ${s.title} to calendar`}
        onClick={() => {
          if (added) return;
          setAdded(true);
          notify(`Added "${s.title}" to your calendar`);
        }}
        className={cn(
          "drape-press inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          added
            ? "border-transparent bg-muted text-foreground"
            : "bg-card text-foreground hover:border-foreground/40",
        )}
      >
        <span key={String(added)} className="lanyard-pop inline-flex items-center gap-1.5">
          {added ? <Check className="size-4" /> : <CalendarPlus className="size-4" />}
          <span className="hidden @xl:inline">{added ? "Added" : "Add to calendar"}</span>
        </span>
      </button>
    </li>
  );
}

const LINKS = [
  { label: "noor.studio", icon: Globe },
  { label: "Newsletter", icon: Mail },
  { label: "Talk notes", icon: BookOpen },
];

export function LanyardShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const root = useRef<HTMLDivElement>(null);
  const [following, setFollowing] = useState(false);
  const followers = FOLLOWERS + (following ? 1 : 0);

  return (
    <div ref={root} className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="lanyard-css" precedence="medium">
        {CSS}
      </style>
      <div className="h-full overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
        <div className="grid gap-6 p-4 @3xl:min-h-full @3xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] @3xl:gap-10 @3xl:p-5 @3xl:pr-10">
          <div className="drape-enter h-[25rem] @3xl:h-auto @3xl:min-h-[34rem]" style={at(0)}>
            <Lanyard root={root} />
          </div>

          <div className="flex min-w-0 flex-col px-1 pb-4 @3xl:px-0 @3xl:py-4">
            <div className="@3xl:my-auto">
              <p
                className="drape-enter font-mono text-[10.5px] font-medium tracking-[0.12em] text-muted-foreground"
                style={at(1)}
              >
                SPEAKER · OUTSET 2027, PORTO
              </p>
              <h2
                className="drape-enter mt-3 font-heading text-[36px] leading-[0.98] font-bold tracking-[-0.01em] @xl:text-[44px]"
                style={at(2)}
              >
                Noor
                <br className="@3xl:hidden" /> Halvorsen
              </h2>
              <p
                className="drape-enter mt-3 max-w-[30rem] text-[15px] leading-[1.5] text-muted-foreground"
                style={at(3)}
              >
                Design engineer at Kiteframe. Builds motion systems for tools people use all day,
                and teaches springs to anyone who will sit still.
              </p>

              <div className="drape-enter mt-4 flex flex-wrap gap-1.5" style={at(4)}>
                {LINKS.map((l) => (
                  <button
                    key={l.label}
                    type="button"
                    onClick={() => notify(`Copied link to ${l.label}`)}
                    className="drape-press inline-flex h-8 items-center gap-1.5 rounded-full bg-muted px-3 text-[12.5px] font-medium text-foreground transition-colors outline-none hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-foreground"
                  >
                    <l.icon className="size-3.5" />
                    {l.label}
                  </button>
                ))}
              </div>

              <div className="drape-enter mt-5 flex items-center gap-4" style={at(5)}>
                <button
                  type="button"
                  aria-pressed={following}
                  onClick={() => {
                    setFollowing((f) => !f);
                    if (!following) notify("Following Noor. Session reminders are on.");
                  }}
                  className={cn(
                    "drape-press inline-flex h-10 items-center gap-1.5 rounded-full px-[18px] text-[13px] font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    following
                      ? "border bg-card text-foreground hover:border-foreground/40"
                      : "bg-primary text-primary-foreground hover:bg-primary/85",
                  )}
                >
                  <span
                    key={String(following)}
                    className="lanyard-pop inline-flex items-center gap-1.5"
                  >
                    {following ? <Check className="size-4" /> : <Plus className="size-4" />}
                    {following ? "Following" : "Follow"}
                  </span>
                </button>
                <p className="text-[13px] text-muted-foreground">
                  <span className="inline-flex overflow-hidden align-bottom font-semibold text-foreground tabular-nums">
                    <span key={followers} className="lanyard-roll">
                      {followers.toLocaleString("en-US")}
                    </span>
                  </span>{" "}
                  followers
                </p>
              </div>

              <div className="drape-enter mt-6 grid grid-cols-3 gap-4 border-t pt-5" style={at(6)}>
                {STATS.map((s, i) => (
                  <Stat key={s.label} {...s} delay={500 + i * 120} root={root} />
                ))}
              </div>

              <p
                className="drape-enter mt-7 font-mono text-[10.5px] font-medium tracking-[0.12em] text-muted-foreground"
                style={at(7)}
              >
                SESSIONS
              </p>
              <ul className="mt-2">
                {SESSIONS.map((s, i) => (
                  <SessionRow key={s.id} s={s} i={i} />
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
