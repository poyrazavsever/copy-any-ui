"use client";

import {
  ArrowUp,
  BatteryFull,
  Car,
  Check,
  Circle,
  Mic,
  MicOff,
  Music2,
  Pause,
  Phone,
  PhoneOff,
  Play,
  Send,
  SignalHigh,
  SkipBack,
  SkipForward,
  Timer,
  Wifi,
  X,
} from "lucide-react";
import {
  type CSSProperties,
  type ReactNode,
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
 * Isle: a section for a phone toolkit. The top of a big black phone is the stage; the island
 * stretches between live activities (timer, ride, music, call, transfer) on a springy curve.
 * Chips trigger each, tapping the island expands it, and it cycles by itself when left alone.
 */

const SPRING = "cubic-bezier(0.34, 1.4, 0.5, 1)";

const CSS = `
.isle-island {
  transition:
    width 560ms ${SPRING},
    height 560ms ${SPRING},
    border-radius 560ms ${SPRING};
}
.isle-content {
  animation: isle-content 360ms cubic-bezier(0.3, 1.3, 0.6, 1) 150ms both;
}
@keyframes isle-content {
  from { opacity: 0; transform: scale(0.9); filter: blur(4px); }
}
.isle-bar {
  transform-origin: 50% 50%;
  animation: isle-bar 900ms ease-in-out infinite alternate;
}
.isle-bars[data-paused] .isle-bar { animation-play-state: paused; }
@keyframes isle-bar {
  0% { transform: scaleY(0.3); }
  100% { transform: scaleY(1); }
}
.isle-ring { animation: isle-ring 1.1s ease-in-out infinite; }
@keyframes isle-ring {
  0%, 55%, 100% { transform: rotate(0); }
  62% { transform: rotate(-14deg); }
  70% { transform: rotate(12deg); }
  78% { transform: rotate(-8deg); }
  86% { transform: rotate(5deg); }
}
.isle-halo { animation: isle-halo 1.6s ease-out infinite; }
@keyframes isle-halo {
  from { box-shadow: 0 0 0 0 rgba(47, 211, 107, 0.55); }
  to { box-shadow: 0 0 0 12px rgba(47, 211, 107, 0); }
}
.isle-slab { transition: transform 420ms ${SPRING}; }
.isle-slab {
  width: calc((100% - 8px) / 3);
  height: calc((100% - 8px) / 2);
  transform: translate(calc(var(--c3) * 100%), calc(var(--r3) * 100%));
}
@container (min-width: 36rem) {
  .isle-slab {
    width: calc((100% - 8px) / 6);
    height: calc(100% - 8px);
    transform: translateX(calc(var(--c6) * 100%));
  }
}
.isle-move { transition: left 900ms cubic-bezier(0.2, 0.8, 0.2, 1), width 300ms ease-out; }
.isle-phone {
  animation: isle-phone 820ms cubic-bezier(0.34, 1.2, 0.5, 1) 140ms both;
}
@keyframes isle-phone {
  from { transform: translateY(60px); opacity: 0; }
}
.isle-pop { animation: isle-pop 320ms cubic-bezier(0.34, 1.4, 0.5, 1) both; }
@keyframes isle-pop {
  from { transform: scale(0.6); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .isle-content, .isle-bar, .isle-ring, .isle-halo, .isle-phone, .isle-pop { animation: none; }
  .isle-island, .isle-slab, .isle-move { transition: none; }
}
`;

type Act = "idle" | "timer" | "ride" | "music" | "call" | "incall" | "share";

const CHIPS: Array<{ key: Act; label: string; icon: typeof Timer }> = [
  { key: "idle", label: "Idle", icon: Circle },
  { key: "timer", label: "Timer", icon: Timer },
  { key: "ride", label: "Ride", icon: Car },
  { key: "music", label: "Music", icon: Music2 },
  { key: "call", label: "Call", icon: Phone },
  { key: "share", label: "Share", icon: Send },
];

const CYCLE: Act[] = ["timer", "music", "ride", "share"];
const SONG_LEN = 214;
const TIMER_LEN = 300;
const BAR_H = [0.55, 1, 0.7, 0.9, 0.45];

const mmss = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

function size(act: Act, open: boolean, max: number) {
  if (act === "idle") return { w: 118, h: 34, r: 17 };
  if (!open) return { w: 226, h: 34, r: 17 };
  const w = Math.min(360, max);
  const h = { timer: 96, ride: 120, music: 152, call: 86, incall: 86, share: 100 }[act];
  return { w, h, r: act === "call" || act === "incall" ? 43 : 38 };
}

/* --------------------------------------------------------------- glyphs */

function Ring({
  value,
  r,
  color,
  width = 2.5,
}: {
  value: number;
  r: number;
  color: string;
  width?: number;
}) {
  const c = 2 * Math.PI * r;
  const s = (r + width) * 2;
  return (
    <svg aria-hidden width={s} height={s} className="-rotate-90">
      <circle
        cx={s / 2}
        cy={s / 2}
        r={r}
        fill="none"
        stroke="#fff"
        strokeOpacity={0.16}
        strokeWidth={width}
      />
      <circle
        cx={s / 2}
        cy={s / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value)}
        style={{ transition: "stroke-dashoffset 400ms ease-out" }}
      />
    </svg>
  );
}

function Bars({
  playing,
  tall = 14,
  color = "#F472B6",
}: {
  playing: boolean;
  tall?: number;
  color?: string;
}) {
  return (
    <span
      aria-hidden
      className="isle-bars flex items-center gap-[2.5px]"
      data-paused={playing ? undefined : ""}
      style={{ height: tall }}
    >
      {BAR_H.map((h, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed bar set
          key={i}
          className="isle-bar block w-[3px] rounded-full"
          style={{
            height: tall * h,
            background: color,
            animationDuration: `${620 + i * 130}ms`,
            animationDelay: `${-i * 170}ms`,
          }}
        />
      ))}
    </span>
  );
}

function Art({ size: s }: { size: number }) {
  return (
    <span
      aria-hidden
      className="relative block shrink-0 overflow-hidden"
      style={{
        width: s,
        height: s,
        borderRadius: s * 0.24,
        background:
          "radial-gradient(circle at 30% 30%, #FDBA74 0 18%, transparent 19%), linear-gradient(135deg, #F472B6, #7C3AED 70%, #1E1B4B)",
      }}
    >
      <span className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(transparent,rgba(0,0,0,0.35))]" />
    </span>
  );
}

const roundBtn =
  "drape-press grid shrink-0 place-items-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white/80";

/* --------------------------------------------------------------- island */

type State = {
  timer: { left: number; running: boolean };
  song: { pos: number; playing: boolean };
  ride: number;
  share: number;
  callSecs: number;
  muted: boolean;
};

function IslandContent({
  act,
  open,
  s,
  set,
  onAccept,
  onDecline,
  onEnd,
}: {
  act: Act;
  open: boolean;
  s: State;
  set: (fn: (s: State) => State) => void;
  onAccept: () => void;
  onDecline: () => void;
  onEnd: () => void;
}) {
  const eta = Math.max(1, Math.ceil((1 - s.ride) * 8));
  const pct = Math.round(s.share * 100);

  if (act === "idle") return null;

  if (!open) {
    // compact: one glyph either side of the camera
    let left: ReactNode = null;
    let right: ReactNode = null;
    if (act === "timer") {
      left = <Ring value={s.timer.left / TIMER_LEN} r={8} color="#FFB340" />;
      right = (
        <span className="font-mono text-[13px] text-[#FFB340] tabular-nums">
          {mmss(s.timer.left)}
        </span>
      );
    } else if (act === "ride") {
      left = <Car className="size-[18px] text-[#7CE38B]" />;
      right = <span className="font-mono text-[13px] text-[#7CE38B] tabular-nums">{eta} min</span>;
    } else if (act === "music") {
      left = <Art size={20} />;
      right = <Bars playing={s.song.playing} />;
    } else if (act === "call") {
      left = (
        <span className="grid size-5 place-items-center rounded-full bg-[linear-gradient(135deg,#60A5FA,#A78BFA)] text-[8px] font-semibold">
          MO
        </span>
      );
      right = (
        <span className="isle-halo grid size-5 place-items-center rounded-full bg-[#2FD36B]">
          <Phone className="size-3 text-black" />
        </span>
      );
    } else if (act === "incall") {
      left = (
        <span className="flex items-center gap-1.5">
          <Phone className="size-4 text-[#2FD36B]" />
          <Bars playing={!s.muted} tall={10} color="#2FD36B" />
        </span>
      );
      right = (
        <span className="font-mono text-[13px] text-[#2FD36B] tabular-nums">
          {mmss(s.callSecs)}
        </span>
      );
    } else if (act === "share") {
      left =
        s.share >= 1 ? (
          <Check className="size-[18px] text-[#6EA8FF]" />
        ) : (
          <Ring value={s.share} r={8} color="#6EA8FF" />
        );
      right = (
        <span className="font-mono text-[13px] text-[#6EA8FF] tabular-nums">
          {s.share >= 1 ? "Sent" : `${pct}%`}
        </span>
      );
    }
    return (
      <div className="isle-content pointer-events-none flex h-full items-center justify-between px-[9px] text-white">
        <span className="flex min-w-[22px] items-center">{left}</span>
        <span className="flex min-w-[22px] items-center justify-end pr-1">{right}</span>
      </div>
    );
  }

  // expanded
  return (
    <div className="isle-content pointer-events-none flex h-full flex-col justify-center px-[18px] text-white">
      {act === "timer" ? (
        <div className="flex items-center gap-3">
          <span className="relative grid place-items-center">
            <Ring value={s.timer.left / TIMER_LEN} r={20} color="#FFB340" width={4} />
            <Timer className="absolute size-4 text-[#FFB340]" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] text-white/60">Pasta, al dente</p>
            <p className="font-mono text-[30px] leading-none font-medium text-[#FFB340] tabular-nums">
              {mmss(s.timer.left)}
            </p>
          </div>
          <button
            type="button"
            aria-label={s.timer.running ? "Pause timer" : "Resume timer"}
            onClick={() => set((x) => ({ ...x, timer: { ...x.timer, running: !x.timer.running } }))}
            className={cn(
              roundBtn,
              "pointer-events-auto size-11 bg-[#FFB340]/20 text-[#FFB340] hover:bg-[#FFB340]/30",
            )}
          >
            {s.timer.running ? <Pause className="size-5" /> : <Play className="size-5" />}
          </button>
          <button
            type="button"
            aria-label="Reset timer"
            onClick={() => set((x) => ({ ...x, timer: { left: TIMER_LEN, running: false } }))}
            className={cn(roundBtn, "pointer-events-auto size-11 bg-white/12 hover:bg-white/20")}
          >
            <X className="size-5" />
          </button>
        </div>
      ) : null}

      {act === "ride" ? (
        <div>
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#7CE38B]/15">
              <Car className="size-5 text-[#7CE38B]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-medium">Kestrel is {eta} min away</p>
              <p className="truncate text-[12px] text-white/60">Grey hatchback · meet at gate 2</p>
            </div>
            <span className="rounded-[8px] border border-white/25 px-1.5 py-0.5 font-mono text-[11px] tracking-[0.08em]">
              KX 482
            </span>
          </div>
          <div className="relative mt-4 h-1.5 rounded-full bg-white/15">
            <span
              className="isle-move absolute inset-y-0 left-0 rounded-full bg-[#7CE38B]"
              style={{ width: `${s.ride * 100}%` }}
            />
            <span
              className="isle-move absolute top-1/2 grid size-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#7CE38B]"
              style={{ left: `${s.ride * 100}%` }}
            >
              <Car className="size-3 text-black" />
            </span>
            <span className="absolute top-1/2 right-0 size-2.5 -translate-y-1/2 rounded-full border-2 border-white bg-black" />
          </div>
        </div>
      ) : null}

      {act === "music" ? (
        <div>
          <div className="flex items-center gap-3">
            <Art size={50} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-medium">Low Tide Radio</p>
              <p className="truncate text-[12px] text-white/60">Juno Vale</p>
            </div>
            <Bars playing={s.song.playing} tall={20} />
          </div>
          <div className="mt-3 flex items-center gap-2 font-mono text-[10px] text-white/55 tabular-nums">
            <span>{mmss(s.song.pos)}</span>
            <span className="relative h-1 flex-1 rounded-full bg-white/15">
              <span
                className="absolute inset-y-0 left-0 rounded-full bg-white"
                style={{
                  width: `${(s.song.pos / SONG_LEN) * 100}%`,
                  transition: "width 900ms linear",
                }}
              />
            </span>
            <span>-{mmss(SONG_LEN - s.song.pos)}</span>
          </div>
          <div className="mt-1.5 flex items-center justify-center gap-6">
            <button
              type="button"
              aria-label="Previous track"
              onClick={() => set((x) => ({ ...x, song: { ...x.song, pos: 0 } }))}
              className={cn(roundBtn, "pointer-events-auto size-9 hover:bg-white/10")}
            >
              <SkipBack className="size-[18px] fill-current" />
            </button>
            <button
              type="button"
              aria-label={s.song.playing ? "Pause" : "Play"}
              onClick={() => set((x) => ({ ...x, song: { ...x.song, playing: !x.song.playing } }))}
              className={cn(roundBtn, "pointer-events-auto size-10 hover:bg-white/10")}
            >
              {s.song.playing ? (
                <Pause className="size-6 fill-current" />
              ) : (
                <Play className="size-6 fill-current" />
              )}
            </button>
            <button
              type="button"
              aria-label="Next track"
              onClick={() =>
                set((x) => ({
                  ...x,
                  song: { ...x.song, pos: Math.min(SONG_LEN - 5, x.song.pos + 30) },
                }))
              }
              className={cn(roundBtn, "pointer-events-auto size-9 hover:bg-white/10")}
            >
              <SkipForward className="size-[18px] fill-current" />
            </button>
          </div>
        </div>
      ) : null}

      {act === "call" ? (
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#60A5FA,#A78BFA)] text-[14px] font-semibold">
            MO
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] text-white/60">mobile</p>
            <p className="truncate text-[16px] font-medium">Mira Okafor</p>
          </div>
          <button
            type="button"
            aria-label="Decline call"
            onClick={onDecline}
            className={cn(
              roundBtn,
              "pointer-events-auto size-11 bg-[#FF4D4D] text-white hover:bg-[#FF6363]",
            )}
          >
            <PhoneOff className="size-5" />
          </button>
          <button
            type="button"
            aria-label="Accept call"
            onClick={onAccept}
            className={cn(
              roundBtn,
              "isle-halo pointer-events-auto size-11 bg-[#2FD36B] text-black hover:bg-[#45DE7D]",
            )}
          >
            <Phone className="isle-ring size-5" />
          </button>
        </div>
      ) : null}

      {act === "incall" ? (
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#60A5FA,#A78BFA)] text-[14px] font-semibold">
            MO
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[16px] font-medium">Mira Okafor</p>
            <p className="font-mono text-[12px] text-[#2FD36B] tabular-nums">{mmss(s.callSecs)}</p>
          </div>
          <button
            type="button"
            aria-label={s.muted ? "Unmute" : "Mute"}
            aria-pressed={s.muted}
            onClick={() => set((x) => ({ ...x, muted: !x.muted }))}
            className={cn(
              roundBtn,
              "pointer-events-auto size-11",
              s.muted ? "bg-white text-black" : "bg-white/12 hover:bg-white/20",
            )}
          >
            {s.muted ? <MicOff className="size-5" /> : <Mic className="size-5" />}
          </button>
          <button
            type="button"
            aria-label="End call"
            onClick={onEnd}
            className={cn(
              roundBtn,
              "pointer-events-auto size-11 bg-[#FF4D4D] text-white hover:bg-[#FF6363]",
            )}
          >
            <PhoneOff className="size-5" />
          </button>
        </div>
      ) : null}

      {act === "share" ? (
        <div>
          <div className="flex items-center gap-3">
            <span className="relative grid place-items-center">
              <Ring value={s.share} r={18} color="#6EA8FF" width={3.5} />
              {s.share >= 1 ? (
                <Check className="isle-pop absolute size-5 text-[#6EA8FF]" />
              ) : (
                <ArrowUp className="absolute size-4 text-[#6EA8FF]" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-medium">
                {s.share >= 1 ? "3 photos sent" : "Sending 3 photos"}
              </p>
              <p className="truncate text-[12px] text-white/60">to Theo’s laptop · 18.4 MB</p>
            </div>
            <span className="font-mono text-[15px] text-[#6EA8FF] tabular-nums">{pct}%</span>
          </div>
          <div className="mt-3.5 h-1.5 overflow-hidden rounded-full bg-white/15">
            <span
              className="block h-full rounded-full bg-[#6EA8FF]"
              style={{ width: `${pct}%`, transition: "width 120ms linear" }}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ----------------------------------------------------------------- notes */

const NOTES = [
  {
    icon: Timer,
    title: "Glanceable, never in the way",
    text: "Timers, rides and calls live around the camera, not over your app.",
  },
  {
    icon: Music2,
    title: "Tap to open, tap to tuck",
    text: "Every activity has a compact face and a full card with real controls.",
  },
  {
    icon: Phone,
    title: "One API, six shapes",
    text: "Declare the states. The pill does the stretching for you.",
  },
];

/* ------------------------------------------------------------------ shell */

const INITIAL: State = {
  timer: { left: 272, running: true },
  song: { pos: 74, playing: true },
  ride: 0.55,
  share: 0.62,
  callSecs: 0,
  muted: false,
};

export function IsleShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const root = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const [act, setAct] = useState<Act>("music");
  const [open, setOpen] = useState(true);
  const [live, setLive] = useState(false);
  const [sw, setSw] = useState(380);
  const [s, setS] = useState<State>(INITIAL);
  const last = useRef(0);
  const actRef = useRef(act);
  actRef.current = act;
  const openRef = useRef(open);
  openRef.current = open;
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const touch = useCallback(() => {
    last.current = Date.now();
  }, []);

  // decide once whether this is a live preview or a still thumbnail
  useLayoutEffect(() => {
    if (root.current?.closest("[data-still]")) return;
    setLive(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setAct("idle");
    setOpen(false);
    last.current = Date.now();
    const t1 = setTimeout(() => {
      setAct("music");
      setOpen(true);
    }, 900);
    const t2 = setTimeout(() => {
      if (actRef.current === "music" && Date.now() - last.current > 2400) setOpen(false);
    }, 3600);
    timers.current.push(t1, t2);
    return () => {
      for (const t of timers.current) clearTimeout(t);
    };
  }, []);

  // measure the screen so the expanded island always fits
  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSw(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // the clock: countdowns, call duration, song position, ride progress
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => {
      setS((x) => ({
        ...x,
        timer: x.timer.running
          ? { ...x.timer, left: x.timer.left > 0 ? x.timer.left - 1 : TIMER_LEN }
          : x.timer,
        song: x.song.playing ? { ...x.song, pos: (x.song.pos + 1) % SONG_LEN } : x.song,
        ride: actRef.current === "ride" ? (x.ride >= 0.96 ? 0.18 : x.ride + 0.012) : x.ride,
        callSecs: actRef.current === "incall" ? x.callSecs + 1 : x.callSecs,
      }));
    }, 1000);
    return () => clearInterval(id);
  }, [live]);

  // the transfer fills quickly while it is on screen
  useEffect(() => {
    if (!live || act !== "share") return;
    const id = setInterval(() => {
      setS((x) => (x.share >= 1 ? x : { ...x, share: Math.min(1, x.share + 0.012) }));
    }, 90);
    return () => clearInterval(id);
  }, [live, act]);

  // left alone, the island cycles through activities
  useEffect(() => {
    if (!live) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      const a = actRef.current;
      if (a === "call" || a === "incall" || openRef.current) return;
      if (Date.now() - last.current < 6500) return;
      const next = CYCLE[(CYCLE.indexOf(a) + 1) % CYCLE.length];
      if (next === "share") setS((x) => ({ ...x, share: 0.08 }));
      setAct(next);
      last.current = Date.now() - 2500;
    }, 1000);
    return () => clearInterval(id);
  }, [live]);

  // an expanded card folds itself back after a while if nobody touches it
  useEffect(() => {
    if (!live || !open || act === "call" || act === "incall") return;
    const id = setTimeout(() => {
      if (Date.now() - last.current > 5000) setOpen(false);
    }, 6000);
    return () => clearTimeout(id);
  }, [live, open, act]);

  const choose = (a: Act) => {
    touch();
    if (a === "call") {
      setAct("call");
      setOpen(true);
      return;
    }
    if (a === "share" && (act !== "share" || s.share >= 1)) setS((x) => ({ ...x, share: 0.04 }));
    if (a === act && a !== "idle") {
      setOpen((o) => !o);
      return;
    }
    setAct(a);
    setOpen(false);
  };

  const set = (fn: (x: State) => State) => {
    touch();
    setS(fn);
  };

  const box = size(act, open, sw - 22);
  const chipIndex = CHIPS.findIndex((c) => c.key === (act === "incall" ? "call" : act));
  const label =
    act === "idle"
      ? "Island, idle"
      : `${act === "incall" ? "call in progress" : act} activity, ${open ? "expanded" : "compact"}`;

  return (
    <div ref={root} className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="isle-css" precedence="medium">
        {CSS}
      </style>
      <div
        className="h-full overflow-y-auto px-5 pt-8 pb-8 @3xl:px-12 @3xl:pt-10"
        style={{ scrollbarWidth: "thin" }}
      >
        <div className="grid gap-8 @3xl:grid-cols-[0.9fr_1.1fr] @3xl:gap-10">
          {/* copy */}
          <div className="@3xl:pt-6">
            <p
              className="drape-enter inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 font-mono text-[11px] text-muted-foreground"
              style={at(0)}
            >
              <span className="size-1.5 rounded-full bg-[#2FD36B]" />
              Islet SDK 3.0
            </p>
            <h2
              className="drape-enter mt-4 font-heading text-[36px] leading-[1.02] font-semibold tracking-[-0.04em] @xl:text-[44px] @4xl:text-[50px]"
              style={at(1)}
            >
              The camera notch, now a stage.
            </h2>
            <p
              className="drape-enter mt-4 max-w-[24rem] text-[15px] leading-relaxed text-muted-foreground"
              style={at(2)}
            >
              Live activities that stretch, squash and settle around the lens. Tap the island, or
              pick an activity below.
            </p>
            <ul className="mt-7 hidden gap-5 @3xl:grid">
              {NOTES.map((n, i) => (
                <li key={n.title} className="drape-enter flex gap-3.5" style={at(3 + i)}>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border bg-card">
                    <n.icon className="size-4" />
                  </span>
                  <div>
                    <p className="text-[14px] font-medium">{n.title}</p>
                    <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">
                      {n.text}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* stage */}
          <div className="flex flex-col items-center">
            <div
              className="relative h-[330px] w-full max-w-[412px] overflow-hidden @xl:h-[390px]"
              style={{
                maskImage: "linear-gradient(to bottom, #000 62%, transparent 98%)",
                WebkitMaskImage: "linear-gradient(to bottom, #000 62%, transparent 98%)",
                maskRepeat: "no-repeat",
              }}
            >
              <div className="isle-phone absolute inset-x-[6px] top-[2px] h-[460px] rounded-t-[56px] bg-black p-[11px] pb-0 ring-[1.5px] ring-[#C9C9CF] dark:ring-[#3A3B40]">
                <span
                  aria-hidden
                  className="absolute top-28 -left-[4px] h-10 w-[3px] rounded-l bg-[#B9B9C0] dark:bg-[#34353A]"
                />
                <span
                  aria-hidden
                  className="absolute top-44 -left-[4px] h-16 w-[3px] rounded-l bg-[#B9B9C0] dark:bg-[#34353A]"
                />
                <span
                  aria-hidden
                  className="absolute top-36 -right-[4px] h-20 w-[3px] rounded-r bg-[#B9B9C0] dark:bg-[#34353A]"
                />
                <div
                  ref={screen}
                  className="relative h-full overflow-hidden rounded-t-[45px] bg-[radial-gradient(120%_70%_at_15%_0%,#D5DDF2,transparent_60%),radial-gradient(90%_70%_at_95%_35%,#EBD8EC,transparent_62%),linear-gradient(#E7E9F0,#D3D7E3)] text-[#111113] dark:bg-[radial-gradient(120%_70%_at_15%_0%,#273152,transparent_60%),radial-gradient(90%_70%_at_95%_35%,#3B2645,transparent_62%),linear-gradient(#17181C,#0E0F12)] dark:text-[#F2F2F4]"
                >
                  {/* status bar */}
                  <div
                    aria-hidden
                    className="flex h-[56px] items-center justify-between px-7 text-[15px] font-semibold"
                  >
                    <span className="tabular-nums">9:41</span>
                    <span className="flex items-center gap-1.5">
                      <SignalHigh className="size-4" />
                      <Wifi className="size-4" />
                      <BatteryFull className="size-5" />
                    </span>
                  </div>

                  {/* lock screen */}
                  <div aria-hidden className="mt-16 text-center @xl:mt-20">
                    <p className="text-[15px] font-medium opacity-75">Monday 21 December</p>
                    <p className="font-heading text-[84px] leading-none font-semibold tracking-[-0.04em] tabular-nums opacity-90">
                      9:41
                    </p>
                  </div>

                  {/* the island */}
                  <div
                    className="isle-island absolute top-[11px] left-1/2 z-10 -translate-x-1/2 overflow-hidden bg-black"
                    style={{ width: box.w, height: box.h, borderRadius: box.r } as CSSProperties}
                  >
                    <button
                      type="button"
                      aria-label={
                        act === "idle"
                          ? "Island, idle"
                          : `${label}. Tap to ${open ? "collapse" : "expand"}`
                      }
                      aria-expanded={act === "idle" ? undefined : open}
                      onClick={() => {
                        touch();
                        if (act !== "idle") setOpen((o) => !o);
                      }}
                      className="absolute inset-0 rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-[#2C6BED] focus-visible:ring-inset"
                    />
                    <div className="relative h-full" key={`${act}-${open}`}>
                      <IslandContent
                        act={act}
                        open={open}
                        s={s}
                        set={set}
                        onAccept={() => {
                          touch();
                          setS((x) => ({ ...x, callSecs: 0, muted: false }));
                          setAct("incall");
                          setOpen(false);
                          notify("Connected to Mira Okafor");
                        }}
                        onDecline={() => {
                          touch();
                          setAct("idle");
                          setOpen(false);
                          notify("Declined · sent “Call you in 10”");
                        }}
                        onEnd={() => {
                          touch();
                          setAct("idle");
                          setOpen(false);
                          notify(`Call ended · ${mmss(s.callSecs)}`);
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* activity chips */}
            <fieldset
              className="drape-enter relative mt-2 grid min-w-0 w-full max-w-[400px] grid-cols-3 rounded-[22px] border bg-card p-1 @xl:max-w-[520px] @xl:grid-cols-6 @xl:rounded-full"
              style={at(4)}
            >
              <legend className="sr-only">Live activity</legend>
              <span
                aria-hidden
                className="isle-slab absolute top-1 left-1 rounded-[18px] bg-primary @xl:rounded-full"
                style={
                  {
                    "--c3": chipIndex % 3,
                    "--r3": Math.floor(chipIndex / 3),
                    "--c6": chipIndex,
                  } as CSSProperties
                }
              />
              {CHIPS.map((c, i) => {
                const on = i === chipIndex;
                return (
                  <button
                    key={c.key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => choose(c.key)}
                    className={cn(
                      "drape-press relative z-10 flex h-10 items-center justify-center gap-1.5 rounded-full text-[13px] font-medium outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ring",
                      on
                        ? "text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <c.icon className="size-3.5" />
                    {c.label}
                  </button>
                );
              })}
            </fieldset>
          </div>
        </div>

        {/* notes on narrow screens */}
        <ul className="mt-8 grid gap-4 border-t pt-6 @2xl:grid-cols-3 @3xl:hidden">
          {NOTES.map((n) => (
            <li key={n.title} className="flex gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full border bg-card">
                <n.icon className="size-4" />
              </span>
              <div>
                <p className="text-[14px] font-medium">{n.title}</p>
                <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{n.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
