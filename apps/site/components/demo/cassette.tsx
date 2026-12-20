"use client";

import { Pause, Play, RotateCw, SkipBack, SkipForward } from "lucide-react";
import { useContext, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, NotifyContext, type Page } from "./parts";

/*
 * Cassette: the "tape of the month" section of an invented label, Halfmoon Tapes. A grey
 * cassette drawn in SVG sits on the album sleeve; the reels spin while it plays, tape moves from
 * the left reel to the right one, and the whole tape turns over in 3D to play side B.
 */

type Side = "A" | "B";
type Track = { title: string; len: number };

const SIDES: Record<Side, Track[]> = {
  A: [
    { title: "Lantern Hours", len: 192 },
    { title: "Kettle Song", len: 221 },
    { title: "Low Tide in June", len: 245 },
    { title: "Postcard (Unsent)", len: 168 },
    { title: "Radiator", len: 210 },
  ],
  B: [
    { title: "Slow Weather", len: 262 },
    { title: "Ferns", len: 176 },
    { title: "Last Bus Home", len: 198 },
    { title: "Orange Peel", len: 224 },
    { title: "Goodnight, Harbour", len: 301 },
  ],
};

const total = (s: Side) => SIDES[s].reduce((a, t) => a + t.len, 0);
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const r2 = (v: number) => Math.round(v * 100) / 100;

const CSS = `
@keyframes cassette-spin { to { transform: rotate(360deg); } }
@keyframes cassette-drop { from { opacity: 0; transform: translateY(18px) rotate(-3deg); } }
@keyframes cassette-eq { 0%, 100% { transform: scaleY(0.35); } 50% { transform: scaleY(1); } }
.cassette-reel { transform-box: fill-box; transform-origin: center; animation: cassette-spin 1.8s linear infinite; animation-play-state: paused; }
[data-playing="true"] .cassette-reel { animation-play-state: running; }
.cassette-mass { transition: r 400ms linear; }
.cassette-stage { perspective: 1100px; }
.cassette-flip { position: relative; transform-style: preserve-3d; transition: transform 800ms cubic-bezier(0.34, 1.32, 0.5, 1); }
.cassette-flip[data-side="B"] { transform: rotateY(180deg); }
.cassette-face { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.cassette-back { position: absolute; inset: 0; transform: rotateY(180deg); }
.cassette-drop { animation: cassette-drop 700ms cubic-bezier(0.34, 1.4, 0.5, 1) 120ms both; }
.cassette-eq span { transform-origin: bottom; animation: cassette-eq 900ms ease-in-out infinite; animation-play-state: paused; }
[data-playing="true"] .cassette-eq span { animation-play-state: running; }
.cassette-bar { transition: width 250ms linear; }
@media (prefers-reduced-motion: reduce) {
  .cassette-reel, .cassette-drop, .cassette-eq span { animation: none; }
  .cassette-flip, .cassette-mass, .cassette-bar { transition: none; }
}
`;

/* -------------------------------------------------------------- the tape */

function Reel({ cx, cy, mass }: { cx: number; cy: number; mass: number }) {
  return (
    <g>
      <circle className="cassette-mass" cx={cx} cy={cy} r={mass} fill="#4A2D1C" />
      <circle cx={cx} cy={cy} r={mass} fill="none" stroke="#6B4430" strokeWidth="0.6" />
      <g className="cassette-reel">
        <circle cx={cx} cy={cy} r="12" fill="#F4F0E8" />
        <circle cx={cx} cy={cy} r="6.5" fill="#1F1915" />
        {[0, 60, 120, 180, 240, 300].map((deg) => {
          const a = (deg * Math.PI) / 180;
          return (
            <rect
              key={deg}
              x={r2(cx + Math.cos(a) * 6.5 - 1.6)}
              y={r2(cy + Math.sin(a) * 6.5 - 1.6)}
              width="3.2"
              height="3.2"
              fill="#F4F0E8"
              transform={`rotate(${deg} ${r2(cx + Math.cos(a) * 6.5)} ${r2(cy + Math.sin(a) * 6.5)})`}
            />
          );
        })}
      </g>
    </g>
  );
}

function Tape({ side, progress, clipId }: { side: Side; progress: number; clipId: string }) {
  const min = 15;
  const max = 33;
  const left = r2(min + (max - min) * (1 - progress));
  const right = r2(min + (max - min) * progress);
  return (
    <svg viewBox="0 0 320 200" className="block h-auto w-full" aria-hidden>
      <defs>
        <clipPath id={clipId}>
          <rect x="92" y="66" width="136" height="50" rx="9" />
        </clipPath>
      </defs>
      {/* shell */}
      <rect x="2" y="2" width="316" height="196" rx="12" fill="#C9C5BE" />
      <rect x="2.5" y="2.5" width="315" height="195" rx="11.5" fill="none" stroke="#E4E1DB" />
      <rect
        x="6"
        y="6"
        width="308"
        height="188"
        rx="9"
        fill="none"
        stroke="#B3AEA6"
        strokeWidth="0.8"
      />
      {[
        [14, 14],
        [306, 14],
        [14, 186],
        [306, 186],
        [160, 186],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="4.2" fill="#A39E96" />
          <path d={`M${x - 2.4} ${y}h4.8M${x} ${y - 2.4}v4.8`} stroke="#7F7A72" strokeWidth="0.9" />
        </g>
      ))}
      {/* label */}
      <rect x="22" y="16" width="276" height="128" rx="6" fill="#F4EEE2" />
      <text x="34" y="36" fontSize="11" fill="#3A2A1F" className="font-heading">
        Slow Weather
      </text>
      <text x="286" y="36" fontSize="8" fill="#7A6656" textAnchor="end" className="font-mono">
        HT-014 · No. 112/300
      </text>
      <line x1="34" y1="44" x2="286" y2="44" stroke="#D8CDBC" strokeWidth="0.8" />
      <rect x="22" y="52" width="276" height="74" fill="#E8662E" />
      <rect x="22" y="126" width="276" height="4" fill="#F2A541" />
      <text x="40" y="84" fontSize="26" fill="#FFF4E6" fontWeight="700" className="font-heading">
        {side}
      </text>
      <text x="40" y="98" fontSize="8" fill="#FFF4E6" className="font-mono">
        SIDE
      </text>
      <text x="280" y="82" fontSize="8" fill="#FFF4E6" textAnchor="end" className="font-mono">
        CHROME
      </text>
      <text x="280" y="94" fontSize="8" fill="#FFF4E6" textAnchor="end" className="font-mono">
        C-60
      </text>
      {/* window */}
      <rect x="90" y="64" width="140" height="54" rx="10" fill="#1E1916" />
      <g clipPath={`url(#${clipId})`}>
        <rect x="92" y="66" width="136" height="50" fill="#2B2420" />
        <Reel cx={122} cy={91} mass={left} />
        <Reel cx={198} cy={91} mass={right} />
        <rect
          x="150"
          y="74"
          width="20"
          height="34"
          rx="2"
          fill="#3A322C"
          stroke="#57493E"
          strokeWidth="0.6"
        />
        <line x1="150" y1="91" x2="170" y2="91" stroke="#57493E" strokeWidth="0.6" />
      </g>
      <rect
        x="90"
        y="64"
        width="140"
        height="54"
        rx="10"
        fill="none"
        stroke="#F4EEE2"
        strokeWidth="1.2"
        opacity="0.35"
      />
      <text x="34" y="140" fontSize="8" fill="#7A6656" className="font-mono">
        HALFMOON TAPES
      </text>
      <text x="286" y="140" fontSize="8" fill="#7A6656" textAnchor="end" className="font-mono">
        NOOR HALABI
      </text>
      {/* bottom ridge */}
      <path d="M70 198 L84 156 L236 156 L250 198 Z" fill="#BCB7AF" />
      <path d="M84 156 L236 156" stroke="#D9D5CE" strokeWidth="1" />
      <circle cx="108" cy="178" r="5" fill="#2E2925" />
      <circle cx="212" cy="178" r="5" fill="#2E2925" />
      <rect x="138" y="174" width="9" height="9" rx="1.5" fill="#2E2925" />
      <rect x="173" y="174" width="9" height="9" rx="1.5" fill="#2E2925" />
    </svg>
  );
}

/* ---------------------------------------------------------------- sleeve */

function Sleeve() {
  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-[var(--radius-md)] bg-[#F1E2CB] shadow-[0_20px_40px_-24px_rgba(60,30,10,0.5)]">
      <svg viewBox="0 0 200 200" className="absolute inset-0 size-full" aria-hidden>
        <path
          d="M18 92 C34 70 70 76 96 70 C128 62 150 58 184 66 L188 86 C166 90 170 104 182 112 L176 128 C140 124 118 134 86 130 C60 127 40 134 16 124 C24 112 10 104 18 92 Z"
          fill="#E8662E"
        />
        <path
          d="M40 100 C70 94 110 98 150 92"
          stroke="#C9481B"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M30 112 C64 108 104 114 168 106"
          stroke="#F2A541"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute top-3 left-3 font-heading text-[15px] leading-none text-[#3A2A1F]">
        Slow
        <br />
        Weather
      </span>
      <span className="absolute right-3 bottom-3 font-mono text-[11px] text-[#5E4A3B]">
        Noor Halabi
      </span>
    </div>
  );
}

/* ---------------------------------------------------------------- shell */

export function CassetteShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const id = useId();
  const [side, setSide] = useState<Side>("A");
  const [track, setTrack] = useState(1);
  const [t, setT] = useState(64);
  const [playing, setPlaying] = useState(false);
  const [done, setDone] = useState<Record<Side, number>>({ A: 0, B: 0 });
  const state = useRef({ side, track, t });
  state.current = { side, track, t };

  useEffect(() => {
    if (!playing) return;
    const iv = setInterval(() => {
      const s = state.current;
      const list = SIDES[s.side];
      const next = s.t + 0.25;
      if (next < list[s.track].len) {
        setT(next);
        return;
      }
      if (s.track < list.length - 1) {
        setTrack(s.track + 1);
        setT(0);
      } else {
        setT(list[s.track].len);
        setPlaying(false);
        notify(`End of side ${s.side}. Turn the tape over.`);
      }
    }, 250);
    return () => clearInterval(iv);
  }, [playing, notify]);

  const list = SIDES[side];
  const current = list[track];
  const elapsed = list.slice(0, track).reduce((a, x) => a + x.len, 0) + t;
  const progress = Math.min(1, elapsed / total(side));
  // the side that is not playing keeps where it was left
  const faceProgress = (s: Side) => (s === side ? progress : done[s] / total(s));

  const goTo = (s: Side, i: number) => {
    if (s !== side) {
      setDone((d) => ({ ...d, [side]: elapsed }));
      setSide(s);
    }
    setTrack(i);
    setT(0);
    setPlaying(true);
  };
  const flip = () => {
    const other: Side = side === "A" ? "B" : "A";
    setDone((d) => ({ ...d, [side]: elapsed }));
    // resume the other side where its tape was
    let rest = done[other];
    let i = 0;
    while (i < SIDES[other].length - 1 && rest >= SIDES[other][i].len) {
      rest -= SIDES[other][i].len;
      i++;
    }
    setSide(other);
    setTrack(i);
    setT(Math.min(rest, SIDES[other][i].len));
  };
  const prev = () => {
    if (t > 3) setT(0);
    else if (track > 0) {
      setTrack(track - 1);
      setT(0);
    }
  };
  const next = () => {
    if (track < list.length - 1) {
      setTrack(track + 1);
      setT(0);
    }
  };

  return (
    <div
      className="relative h-[38rem] overflow-hidden bg-background text-foreground"
      data-playing={playing}
    >
      <style href="cassette-css" precedence="medium">
        {CSS}
      </style>
      <div className="absolute inset-0 overflow-x-hidden overflow-y-auto [scrollbar-width:thin]">
        <div className="mx-auto grid max-w-[1000px] gap-8 px-5 py-8 @xl:px-8 @3xl:min-h-full @3xl:grid-cols-[1fr_1fr] @3xl:items-center @3xl:gap-12 @3xl:px-12">
          {/* stage */}
          <div className="flex flex-col items-center">
            <div className="cassette-stage relative w-full max-w-[320px]">
              <div
                className="drape-enter mx-auto w-[68%] transition-[filter,transform] duration-700"
                style={{
                  ...at(0),
                  filter: playing ? "saturate(1.1)" : "saturate(0.85)",
                }}
              >
                <Sleeve />
              </div>
              <div className="cassette-drop relative -mt-[22%] w-full">
                <div
                  className="cassette-flip drop-shadow-[0_14px_18px_rgba(40,20,8,0.28)]"
                  data-side={side}
                >
                  <div className="cassette-face">
                    <Tape side="A" progress={faceProgress("A")} clipId={`${id}-a`} />
                  </div>
                  <div className="cassette-face cassette-back">
                    <Tape side="B" progress={faceProgress("B")} clipId={`${id}-b`} />
                  </div>
                </div>
              </div>
            </div>

            <div className="drape-enter mt-6 w-full max-w-[320px]" style={at(2)}>
              <div className="flex items-baseline justify-between gap-3">
                <p
                  key={`${side}${track}`}
                  className="drape-swap truncate text-[14px] font-semibold"
                >
                  <span className="mr-1.5 font-mono text-[12px] font-normal text-muted-foreground">
                    {side}
                    {track + 1}
                  </span>
                  {current.title}
                </p>
                <span className="shrink-0 font-mono text-[12px] text-muted-foreground tabular-nums">
                  {clock(t)} / {clock(current.len)}
                </span>
              </div>
              <button
                type="button"
                aria-label="Seek"
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setT(Math.floor(((e.clientX - r.left) / r.width) * current.len));
                }}
                className="mt-2 block h-3 w-full py-1"
              >
                <span className="block h-1 overflow-hidden rounded-full bg-foreground/10">
                  <span
                    className="cassette-bar block h-full rounded-full bg-primary"
                    style={{ width: `${(t / current.len) * 100}%` }}
                  />
                </span>
              </button>
              <div className="mt-3 flex items-center justify-center gap-3">
                <button
                  type="button"
                  aria-label="Previous track"
                  onClick={prev}
                  className="drape-press grid size-10 place-items-center rounded-full border bg-card transition-colors hover:bg-secondary"
                >
                  <SkipBack className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label={playing ? "Pause" : "Play"}
                  onClick={() => {
                    if (!playing && t >= current.len && track === list.length - 1) {
                      flip();
                    }
                    setPlaying((p) => !p);
                  }}
                  className="drape-press grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_8px_18px_-8px_rgba(160,60,10,0.6)]"
                >
                  {playing ? (
                    <Pause className="size-5 fill-current" />
                  ) : (
                    <Play className="ml-0.5 size-5 fill-current" />
                  )}
                </button>
                <button
                  type="button"
                  aria-label="Next track"
                  onClick={next}
                  className="drape-press grid size-10 place-items-center rounded-full border bg-card transition-colors hover:bg-secondary"
                >
                  <SkipForward className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={flip}
                  className="drape-press ml-1 inline-flex h-10 items-center gap-1.5 rounded-full border bg-card px-3.5 text-[13px] font-semibold transition-colors hover:bg-secondary"
                >
                  <RotateCw className="size-3.5" />
                  Side {side === "A" ? "B" : "A"}
                </button>
              </div>
            </div>
          </div>

          {/* copy + tracklist */}
          <div className="min-w-0">
            <p
              className="drape-enter font-mono text-[12px] tracking-[0.12em] text-muted-foreground uppercase"
              style={at(1)}
            >
              Halfmoon Tapes · Tape of the month
            </p>
            <h2
              className="drape-enter mt-3 font-heading text-[34px] leading-[1.02] @xl:text-[44px]"
              style={at(2)}
            >
              Slow Weather
            </h2>
            <p className="drape-enter mt-1 text-[15px] font-semibold" style={at(2)}>
              Noor Halabi
            </p>
            <p
              className="drape-enter mt-3 max-w-[420px] text-[14px] leading-relaxed text-muted-foreground"
              style={at(3)}
            >
              Ten songs recorded in a farmhouse kitchen over one wet November. Pressed to chrome
              tape, 300 hand-numbered copies, with a fold-out lyric card.
            </p>

            <div className="drape-enter mt-5" style={at(4)}>
              <div className="flex gap-1 border-b">
                {(["A", "B"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => s !== side && flip()}
                    aria-pressed={s === side}
                    className={cn(
                      "-mb-px border-b-2 px-3 py-2 font-mono text-[12px] tracking-[0.1em] uppercase transition-colors",
                      s === side
                        ? "border-primary text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground",
                    )}
                  >
                    Side {s} · {clock(total(s))}
                  </button>
                ))}
              </div>
              <ol key={side} className="drape-swap mt-1">
                {list.map((tr, i) => {
                  const active = i === track;
                  return (
                    <li key={tr.title}>
                      <button
                        type="button"
                        onClick={() => goTo(side, i)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-[var(--radius-sm)] px-2 py-2 text-left transition-colors hover:bg-secondary",
                          active && "bg-secondary",
                        )}
                      >
                        <span className="w-5 font-mono text-[12px] text-muted-foreground">
                          {active ? (
                            <span className="cassette-eq flex h-3 items-end gap-[2px]" aria-hidden>
                              {[0, 1, 2].map((b) => (
                                <span
                                  key={b}
                                  className="h-full w-[3px] rounded-[1px] bg-primary"
                                  style={{ animationDelay: `${b * -280}ms` }}
                                />
                              ))}
                            </span>
                          ) : (
                            i + 1
                          )}
                        </span>
                        <span
                          className={cn("flex-1 truncate text-[14px]", active && "font-semibold")}
                        >
                          {tr.title}
                        </span>
                        <span className="font-mono text-[12px] text-muted-foreground tabular-nums">
                          {clock(tr.len)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div
              className="drape-enter mt-5 flex flex-wrap items-center gap-x-4 gap-y-2"
              style={at(5)}
            >
              <ActionButton
                toast="Copy 112 of 300 reserved. Ships 9 January."
                done="Reserved"
                className="h-11 rounded-full px-5 text-[14px] font-semibold"
              >
                Reserve a copy · $18
              </ActionButton>
              <span className="text-[13px] text-muted-foreground">188 of 300 left</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
