"use client";

import { BellOff, CalendarCheck, Check, MoveVertical, Pause, Play, RotateCcw } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Tumbler: the focus-timer section of a productivity app. The centrepiece is a home-screen
 * widget: a wheel of minutes that rolls under a scroll, a drag or the arrow keys and snaps
 * to the nearest minute, then a green Start that turns into a draining countdown ring.
 */

const MIN = 1;
const MAX = 90;
const ROW = 46;
const clamp = (v: number, lo = MIN, hi = MAX) => Math.min(hi, Math.max(lo, v));
const pad = (n: number) => String(n).padStart(2, "0");
const r2 = (v: number) => Math.round(v * 100) / 100;

function Wheel({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(value);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ y: number; from: number; moved: boolean } | null>(null);
  const acc = useRef(0);
  const live = useRef(value);
  live.current = value;

  // Follow outside changes (log chips, reset) when not mid-drag.
  useEffect(() => {
    if (!drag.current) setPos(value);
  }, [value]);

  // A non-passive wheel listener, so scrolling the wheel doesn't scroll the page.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      acc.current += e.deltaY;
      let v = live.current;
      while (Math.abs(acc.current) >= 40) {
        v = clamp(v + Math.sign(acc.current));
        acc.current -= Math.sign(acc.current) * 40;
      }
      if (v !== live.current) onChange(v);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [onChange]);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, from: pos, moved: false };
    setDragging(true);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dy = e.clientY - d.y;
    if (Math.abs(dy) > 3) d.moved = true;
    setPos(clamp(d.from - dy / ROW, MIN - 0.45, MAX + 0.45));
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    setDragging(false);
    let next = clamp(Math.round(pos));
    if (!d.moved) {
      // A tap on a neighbour picks it.
      const box = e.currentTarget.getBoundingClientRect();
      next = clamp(Math.round(pos + (e.clientY - (box.top + box.height / 2)) / ROW));
    }
    setPos(next);
    onChange(next);
  };
  const onKey = (e: KeyboardEvent) => {
    const step: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: 5, PageDown: -5 };
    if (e.key in step) onChange(clamp(value + step[e.key]));
    else if (e.key === "Home") onChange(MIN);
    else if (e.key === "End") onChange(MAX);
    else return;
    e.preventDefault();
  };

  const centre = Math.round(pos);
  const items: number[] = [];
  for (let i = centre - 4; i <= centre + 4; i++) if (i >= MIN && i <= MAX) items.push(i);

  return (
    <div
      ref={ref}
      role="spinbutton"
      tabIndex={0}
      aria-label="Session length in minutes"
      aria-valuemin={MIN}
      aria-valuemax={MAX}
      aria-valuenow={value}
      aria-valuetext={`${value} minutes`}
      onKeyDown={onKey}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      data-dragging={dragging || undefined}
      className="tumbler-wheel relative h-[14.5rem] w-[4.6rem] cursor-grab touch-none rounded-2xl outline-none select-none focus-visible:ring-2 focus-visible:ring-[#7BEA6C]/70 active:cursor-grabbing"
    >
      {items.map((i) => {
        const d = i - pos;
        const a = Math.min(Math.abs(d), 4);
        return (
          <span
            key={i}
            aria-hidden
            className={cn(
              "tumbler-item absolute inset-x-0 top-1/2 -mt-[23px] h-[46px] text-right font-heading text-[40px] leading-[46px] tabular-nums",
              a < 0.5 ? "font-medium text-white" : "text-white/80",
            )}
            style={{
              transform: `translateY(${r2(d * ROW)}px) scale(${r2(1 - a * 0.07)})`,
              opacity: r2(Math.max(0, 1 - a * 0.26)),
              filter: a < 0.15 ? "none" : `blur(${r2(a * 1.5)}px)`,
            }}
          >
            {i}
          </span>
        );
      })}
    </div>
  );
}

function Ring({ remaining, total }: { remaining: number; total: number }) {
  const R = 80;
  const C = r2(2 * Math.PI * R);
  const p = total ? remaining / total : 0;
  const sec = Math.floor(remaining) % 60;
  const lit = (60 - sec) % 60;
  return (
    <svg viewBox="0 0 200 200" className="size-[13.5rem]" aria-hidden>
      <circle cx="100" cy="100" r={R} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="10" />
      <circle
        cx="100"
        cy="100"
        r={R}
        fill="none"
        stroke="#7BEA6C"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={C}
        strokeDashoffset={r2(C * (1 - p))}
        transform="rotate(-90 100 100)"
        className="tumbler-arc"
      />
      {Array.from({ length: 60 }, (_, i) => {
        const t = (i / 60) * Math.PI * 2 - Math.PI / 2;
        return (
          <circle
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed second marks
            key={i}
            cx={r2(100 + 95 * Math.cos(t))}
            cy={r2(100 + 95 * Math.sin(t))}
            r={i % 5 === 0 ? 1.8 : 1.1}
            fill={i < lit || lit === 0 ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.18)"}
          />
        );
      })}
    </svg>
  );
}

type Status = "idle" | "running" | "paused" | "done";

const PILL =
  "drape-press inline-flex h-11 items-center gap-2 rounded-full bg-[#1E4A1F] px-6 text-[17px] font-semibold text-[#7BEA6C] transition-colors hover:bg-[#245A25]";
const ROUND =
  "drape-press grid size-11 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20";

function Widget({
  minutes,
  setMinutes,
  onDone,
}: {
  minutes: number;
  setMinutes: (v: number) => void;
  onDone: (m: number) => void;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [total, setTotal] = useState(minutes * 60);
  const [left, setLeft] = useState(minutes * 60);
  const end = useRef(0);

  useEffect(() => {
    if (status !== "running") return;
    const id = setInterval(() => {
      const r = Math.max(0, (end.current - Date.now()) / 1000);
      setLeft(r);
      if (r <= 0) {
        setStatus("done");
        onDone(Math.round(total / 60));
      }
    }, 200);
    return () => clearInterval(id);
  }, [status, total, onDone]);

  const start = () => {
    setTotal(minutes * 60);
    setLeft(minutes * 60);
    end.current = Date.now() + minutes * 60 * 1000;
    setStatus("running");
  };
  const toggle = () => {
    if (status === "running") setStatus("paused");
    else {
      end.current = Date.now() + left * 1000;
      setStatus("running");
    }
  };
  const reset = () => {
    setStatus("idle");
    setLeft(minutes * 60);
  };

  const shown = Math.ceil(left);
  const view = status === "idle" ? "pick" : status === "done" ? "done" : "ring";

  return (
    <div className="relative h-[19rem] w-full max-w-[22rem] overflow-hidden rounded-[36px] bg-[#2D2D2C] text-white shadow-[0_20px_50px_-20px_rgba(0,0,0,0.45)] dark:bg-[#222221] dark:ring-1 dark:ring-white/10">
      <div key={view} className="tumbler-pop absolute inset-0">
        {view === "pick" ? (
          <>
            <div className="tumbler-mask absolute top-[17px] left-7">
              <Wheel value={minutes} onChange={setMinutes} />
            </div>
            <span className="pointer-events-none absolute top-[133px] left-[7rem] -translate-y-1/2 text-[28px] font-medium">
              mins
            </span>
            <div className="absolute right-4 bottom-4">
              <button type="button" onClick={start} className={PILL}>
                Start
              </button>
            </div>
            <span className="absolute top-5 right-6 font-mono text-[11px] text-white/60">
              scroll · drag · ↑↓
            </span>
          </>
        ) : view === "ring" ? (
          <>
            <div className="absolute top-3 left-1/2 -translate-x-1/2 @xl:left-4 @xl:translate-x-0">
              <Ring remaining={left} total={total} />
              <div className="absolute inset-0 grid place-content-center text-center">
                <span className="font-heading text-[40px] leading-none font-medium tabular-nums">
                  {pad(Math.floor(shown / 60))}:{pad(shown % 60)}
                </span>
                <span className="mt-1.5 text-xs text-white/65">
                  {status === "paused" ? "Paused" : `of ${Math.round(total / 60)} min`}
                </span>
              </div>
            </div>
            <div className="absolute inset-x-4 bottom-4 flex items-center justify-between @xl:inset-x-auto @xl:right-4 @xl:flex-col @xl:items-end @xl:gap-3">
              <button type="button" onClick={reset} aria-label="Reset timer" className={ROUND}>
                <RotateCcw className="size-[18px]" />
              </button>
              <button type="button" onClick={toggle} className={PILL}>
                {status === "running" ? <Pause className="size-4" /> : <Play className="size-4" />}
                {status === "running" ? "Pause" : "Resume"}
              </button>
            </div>
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-[#1E4A1F] text-[#7BEA6C]">
              <Check className="size-7" />
            </span>
            <p className="text-[22px] font-medium">{Math.round(total / 60)} min done</p>
            <p className="text-sm text-white/65">Logged. Notifications are back on.</p>
            <button type="button" onClick={reset} className={cn(PILL, "mt-1")}>
              Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const POINTS = [
  {
    icon: MoveVertical,
    title: "Roll to any length",
    text: "Scroll, drag or use the arrow keys. Anywhere from 1 to 90 minutes, snapped to the minute.",
  },
  {
    icon: BellOff,
    title: "Quiet while it runs",
    text: "Notifications wait until the ring closes, then arrive in one short batch.",
  },
  {
    icon: CalendarCheck,
    title: "Every session counts",
    text: "Sessions land in your weekly log. Most people settle around 3 a day.",
  },
];

const CSS = `
.tumbler-item { transition: transform 420ms cubic-bezier(0.34, 1.4, 0.64, 1), opacity 300ms ease-out, filter 300ms ease-out; will-change: transform; }
.tumbler-wheel[data-dragging] .tumbler-item { transition: none; }
.tumbler-mask { -webkit-mask-image: linear-gradient(to bottom, transparent, #000 28%, #000 72%, transparent); mask-image: linear-gradient(to bottom, transparent, #000 28%, #000 72%, transparent); }
.tumbler-arc { transition: stroke-dashoffset 220ms linear; }
.tumbler-pop { animation: tumbler-pop 520ms cubic-bezier(0.34, 1.4, 0.64, 1) both; }
@keyframes tumbler-pop { from { opacity: 0; transform: scale(0.92); } }
.tumbler-chip { animation: tumbler-pop 420ms cubic-bezier(0.34, 1.4, 0.64, 1) both; }
@media (prefers-reduced-motion: reduce) {
  .tumbler-item, .tumbler-arc { transition: none; }
  .tumbler-pop, .tumbler-chip { animation: none; }
}
`;

export function TumblerShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const [minutes, setMinutes] = useState(25);
  const [log, setLog] = useState([50, 25, 40]);
  const done = useCallback(
    (m: number) => {
      setLog((l) => [m, ...l].slice(0, 5));
      notify(`Session logged: ${m} min of focus`);
    },
    [notify],
  );
  const total = log.reduce((a, b) => a + b, 0);

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="tumbler-css" precedence="medium">
        {CSS}
      </style>
      <div className="h-full overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
        <section className="grid min-h-full items-center gap-8 px-5 py-8 @xl:px-8 @3xl:grid-cols-[1fr_auto] @3xl:gap-14 @3xl:px-14">
          <div className="order-2 @3xl:order-1">
            <p
              className="drape-enter font-mono text-[11px] tracking-wide text-muted-foreground uppercase"
              style={at(0)}
            >
              Stillwork · Focus sessions
            </p>
            <h2
              className="drape-enter mt-3 max-w-[16ch] font-heading text-[30px] leading-[1.08] font-medium tracking-[-0.02em] @xl:text-[36px] @3xl:text-[40px]"
              style={at(1)}
            >
              Set it with a flick. Then disappear into the work.
            </h2>
            <ul className="mt-7 grid gap-5">
              {POINTS.map((p, i) => (
                <li key={p.title} className="drape-enter flex gap-3.5" style={at(i + 2)}>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-foreground/[0.07]">
                    <p.icon className="size-4" />
                  </span>
                  <div>
                    <p className="text-[15px] font-semibold">{p.title}</p>
                    <p className="mt-0.5 max-w-[40ch] text-sm text-muted-foreground">{p.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div
            className="drape-enter order-1 flex flex-col items-center gap-4 @3xl:order-2"
            style={at(1)}
          >
            <Widget minutes={minutes} setMinutes={setMinutes} onDone={done} />
            <div className="flex w-full max-w-[22rem] flex-wrap items-center gap-2">
              <span className="mr-1 font-mono text-[11px] text-muted-foreground">
                Today {Math.floor(total / 60)}h {pad(total % 60)}m
              </span>
              {log.map((m, i) => (
                <button
                  // biome-ignore lint/suspicious/noArrayIndexKey: log entries can repeat
                  key={`${m}-${i}-${log.length}`}
                  type="button"
                  onClick={() => setMinutes(m)}
                  aria-label={`Set wheel to ${m} minutes`}
                  className={cn(
                    "tumbler-chip drape-press rounded-full border px-3 py-1 text-xs font-medium tabular-nums transition-colors",
                    m === minutes
                      ? "border-foreground bg-foreground text-background"
                      : "border-foreground/25 hover:bg-foreground/[0.06]",
                  )}
                >
                  {m} min
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
