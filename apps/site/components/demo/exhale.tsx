"use client";

import { Check, ChevronDown, Music2, Pause, Play, RotateCcw } from "lucide-react";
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
 * Exhale: a breathing exercise where the whole field is one flat colour that follows the breath
 * (sage in, orange out, off-white paused). Flat concentric rings breathe, a big round button
 * plays and pauses, the sound pill opens a menu, and pattern chips change the rhythm. Side
 * notes on wide frames explain the pattern and count the session.
 */

const CSS = `
.exhale-stage {
  --x-bg: #9BB068; --x-ink: #FFFFFF; --x-soft: rgba(255,255,255,0.82); --x-ring: rgba(58,74,22,0.11);
  --x-line: rgba(255,255,255,0.5); --x-fill: rgba(255,255,255,0.22); --x-btn: #FFFFFF; --x-btn-ink: #6E8640;
  background-color: var(--x-bg);
  color: var(--x-ink);
  transition: background-color 900ms cubic-bezier(0.45, 0, 0.55, 1), color 900ms cubic-bezier(0.45, 0, 0.55, 1);
}
.exhale-stage[data-tone="orange"] {
  --x-bg: #F27C2B; --x-ring: rgba(150,52,0,0.12); --x-btn-ink: #D9621A;
}
.exhale-stage[data-tone="rest"] {
  --x-bg: #F4F1EC; --x-ink: #4B3425; --x-soft: #6F5847; --x-ring: rgba(75,52,37,0.035);
  --x-line: rgba(75,52,37,0.2); --x-fill: rgba(75,52,37,0.07); --x-btn: #9BB068; --x-btn-ink: #FFFFFF;
}
.dark .exhale-stage:not(.light *) { --x-bg: #4F5E2A; --x-ring: rgba(0,0,0,0.13); --x-btn-ink: #4F5E2A; --x-fill: rgba(255,255,255,0.14); --x-line: rgba(255,255,255,0.34); }
.dark .exhale-stage:not(.light *)[data-tone="orange"] { --x-bg: #A34E14; --x-btn-ink: #A34E14; }
.dark .exhale-stage:not(.light *)[data-tone="rest"] {
  --x-bg: #241A14; --x-ink: #F4F1EC; --x-soft: #CDBFB2; --x-ring: rgba(244,241,236,0.04);
  --x-line: rgba(244,241,236,0.2); --x-fill: rgba(244,241,236,0.08); --x-btn: #B5C98A; --x-btn-ink: #1E2A0C;
}
.exhale-ring {
  transform: scale(var(--s));
  transition-property: transform;
  transition-timing-function: cubic-bezier(0.45, 0, 0.55, 1);
}
.exhale-word { animation: exhale-word 420ms cubic-bezier(0.33, 1, 0.68, 1) both; }
@keyframes exhale-word { from { opacity: 0; transform: translateY(8px); } }
.exhale-menu { animation: exhale-menu 200ms cubic-bezier(0.33, 1, 0.68, 1) both; transform-origin: top center; }
@keyframes exhale-menu { from { opacity: 0; transform: translateY(-6px) scale(0.96); } }
.exhale-chip { transition: background-color 200ms ease, color 200ms ease, border-color 200ms ease; }
.exhale-seg-fill { transition: width 260ms linear; }
.exhale-bar { transition: height 900ms cubic-bezier(0.45, 0, 0.55, 1); }
.exhale-done { animation: exhale-done 900ms cubic-bezier(0.33, 1, 0.68, 1) both; }
@keyframes exhale-done { from { opacity: 0; transform: scale(0.94); } }
@media (prefers-reduced-motion: reduce) {
  .exhale-stage, .exhale-chip, .exhale-seg-fill, .exhale-bar { transition: none; }
  .exhale-ring { transition: none; transform: scale(0.85); }
  .exhale-word, .exhale-menu, .exhale-done { animation: none; }
}
`;

/* -------------------------------------------------------------------- data */

type Kind = "in" | "hold" | "out";
type PatternKey = "box" | "478" | "calm";

const PATTERNS: Record<
  PatternKey,
  { label: string; note: string; steps: Array<{ kind: Kind; s: number }> }
> = {
  box: {
    label: "Box",
    note: "Four equal sides. Steadies the breath before a hard conversation.",
    steps: [
      { kind: "in", s: 4 },
      { kind: "hold", s: 4 },
      { kind: "out", s: 4 },
      { kind: "hold", s: 4 },
    ],
  },
  "478": {
    label: "4-7-8",
    note: "A long hold and a longer exhale. Good for winding down at night.",
    steps: [
      { kind: "in", s: 4 },
      { kind: "hold", s: 7 },
      { kind: "out", s: 8 },
    ],
  },
  calm: {
    label: "Calm",
    note: "Breathe out longer than you breathe in. Six breaths a minute.",
    steps: [
      { kind: "in", s: 4 },
      { kind: "out", s: 6 },
    ],
  },
};

const SOUNDS = ["Chirping Birds", "Rain on Leaves", "Silence"] as const;
const LENGTHS = [1, 3, 5];
const WEEK = [
  { id: "mon", d: "M", m: 6 },
  { id: "tue", d: "T", m: 10 },
  { id: "wed", d: "W", m: 0 },
  { id: "thu", d: "T", m: 8 },
  { id: "fri", d: "F", m: 12 },
  { id: "sat", d: "S", m: 5 },
];
const LO = 0.55;
const HI = 1;
const WORD: Record<Kind, string> = { in: "Breathe in…", hold: "Hold", out: "Breathe out…" };

const cycleLen = (k: PatternKey) => PATTERNS[k].steps.reduce((n, s) => n + s.s, 0) * 1000;

function phaseAt(k: PatternKey, ms: number) {
  const steps = PATTERNS[k].steps;
  const cyc = cycleLen(k);
  const t = ms % cyc;
  let acc = 0;
  for (let i = 0; i < steps.length; i++) {
    const d = steps[i].s * 1000;
    if (t < acc + d)
      return { i, prog: (t - acc) / d, cycle: Math.floor(ms / cyc), left: acc + d - t };
    acc += d;
  }
  return { i: 0, prog: 0, cycle: 0, left: steps[0].s * 1000 };
}

/** The ring scale a step ends on, and the one it starts from. */
function ends(k: PatternKey, i: number) {
  const steps = PATTERNS[k].steps;
  const endOf = (j: number): number => {
    const kind = steps[j].kind;
    if (kind === "in") return HI;
    if (kind === "out") return LO;
    return endOf((j + steps.length - 1) % steps.length);
  };
  return { from: endOf((i + steps.length - 1) % steps.length), to: endOf(i) };
}

const ease = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);
const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

type Mode = "running" | "paused" | "done";

/* ------------------------------------------------------------------- shell */

export function ExhaleShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const root = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("running");
  const [live, setLive] = useState(false);
  const [pattern, setPattern] = useState<PatternKey>("box");
  const [length, setLength] = useState(3);
  const [elapsed, setElapsed] = useState(0);
  const [offset, setOffset] = useState(0);
  const [carried, setCarried] = useState(0);
  const [sound, setSound] = useState(0);
  const [menu, setMenu] = useState(false);
  const [hi, setHi] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const total = length * 60_000;

  // the clock: only outside thumbnails and reduced motion still counts (colours change, rings stay)
  useEffect(() => {
    if (root.current?.closest("[data-still]")) return;
    setLive(true);
  }, []);
  useEffect(() => {
    if (!live || mode !== "running") return;
    let last = performance.now();
    const t = setInterval(() => {
      const now = performance.now();
      const d = now - last;
      last = now;
      setElapsed((e) => e + d);
    }, 200);
    return () => clearInterval(t);
  }, [live, mode]);

  // finish
  useEffect(() => {
    if (mode === "running" && elapsed >= total) {
      setMode("done");
      setElapsed(total);
      notify(`Session saved · ${length} min of ${PATTERNS[pattern].label.toLowerCase()} breathing`);
    }
  }, [elapsed, total, mode, length, pattern, notify]);

  // close the sound menu on outside click
  useEffect(() => {
    if (!menu) return;
    listRef.current?.focus();
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [menu]);

  const ph = phaseAt(pattern, elapsed - offset);
  const step = PATTERNS[pattern].steps[ph.i];
  const { from, to } = ends(pattern, ph.i);
  const breaths = carried + ph.cycle;

  // ring target and how long to get there
  let scale: number;
  let dur: number;
  if (!live) {
    scale = 0.85;
    dur = 0;
  } else if (mode === "running") {
    scale = to;
    dur = ph.left;
  } else {
    scale = mode === "done" ? 0.7 : from + (to - from) * ease(ph.prog);
    dur = 900;
  }
  // keep the duration fixed for the whole phase so the transition isn't restarted
  const durKey = `${mode}-${pattern}-${ph.cycle}-${ph.i}`;
  const durRef = useRef({ key: "", dur: 0 });
  if (durRef.current.key !== durKey) durRef.current = { key: durKey, dur };

  const tone =
    mode !== "running"
      ? "rest"
      : step.kind === "out"
        ? "orange"
        : step.kind === "hold" && from === LO
          ? "orange"
          : "sage";
  const word = mode === "paused" ? "Paused" : mode === "done" ? "Well done" : WORD[step.kind];

  const toggle = () => {
    if (mode === "done") return restart();
    setMode((m) => (m === "running" ? "paused" : "running"));
  };
  const restart = () => {
    setElapsed(0);
    setOffset(0);
    setCarried(0);
    setMode("running");
  };
  const choosePattern = (k: PatternKey) => {
    if (k === pattern) return;
    if (mode === "done") restart();
    else {
      setCarried((c) => c + ph.cycle);
      setOffset(elapsed);
    }
    setPattern(k);
  };
  const chooseSound = (i: number) => {
    setSound(i);
    setMenu(false);
  };
  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHi((h) => (h + 1) % SOUNDS.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHi((h) => (h + SOUNDS.length - 1) % SOUNDS.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      chooseSound(hi);
    } else if (e.key === "Escape") setMenu(false);
  };

  const focus =
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--x-ink)]";
  const totalCycle = cycleLen(pattern);
  const doneMin = Math.round(elapsed / 60_000);

  const patternChips = (
    <div role="radiogroup" aria-label="Breathing pattern" className="flex gap-1.5">
      {(Object.keys(PATTERNS) as PatternKey[]).map((k) => (
        // biome-ignore lint/a11y/useSemanticElements: pill buttons acting as radios
        <button
          key={k}
          type="button"
          role="radio"
          aria-checked={pattern === k}
          onClick={() => choosePattern(k)}
          className={cn(
            "exhale-chip drape-press h-8 rounded-full border px-3.5 text-[12px] font-semibold",
            pattern === k
              ? "border-transparent bg-[var(--x-ink)] text-[var(--x-bg)]"
              : "border-[var(--x-line)] hover:bg-[var(--x-fill)]",
            focus,
          )}
        >
          {PATTERNS[k].label}
        </button>
      ))}
    </div>
  );

  return (
    <div ref={root} className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="exhale-css" precedence="medium">
        {CSS}
      </style>
      <div
        data-tone={tone}
        className="exhale-stage flex h-full items-stretch justify-center gap-6 p-3 @3xl:py-4 @4xl:px-8"
      >
        {/* pattern notes */}
        <aside
          aria-label="Pattern"
          className="drape-enter hidden w-[13rem] shrink-0 flex-col justify-center @4xl:flex"
          style={at(2)}
        >
          <p className="text-[12px] font-semibold text-[var(--x-soft)]">Pattern</p>
          <div className="mt-3">{patternChips}</div>
          <p className="mt-4 text-[14px] leading-[1.5] font-medium">{PATTERNS[pattern].note}</p>
          <div className="mt-5 flex gap-1" aria-hidden>
            {PATTERNS[pattern].steps.map((s, i) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed steps of a pattern
                key={`${pattern}-${i}`}
                className="min-w-0"
                style={{ flex: s.s }}
              >
                <div className="h-2 overflow-hidden rounded-full bg-[var(--x-fill)]">
                  <div
                    className="exhale-seg-fill h-full rounded-full bg-[var(--x-ink)]"
                    style={{
                      width:
                        mode === "done"
                          ? "100%"
                          : i < ph.i
                            ? "100%"
                            : i === ph.i
                              ? `${ph.prog * 100}%`
                              : "0%",
                    }}
                  />
                </div>
                <p className="mt-1.5 truncate font-mono text-[11px] text-[var(--x-soft)]">
                  {s.kind === "in" ? "In" : s.kind === "out" ? "Out" : "Hold"} {s.s}s
                </p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-[12px] font-semibold text-[var(--x-soft)]">Length</p>
          <div role="radiogroup" aria-label="Session length" className="mt-2 flex gap-1.5">
            {LENGTHS.map((m) => (
              // biome-ignore lint/a11y/useSemanticElements: pill buttons acting as radios
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={length === m}
                onClick={() => {
                  setLength(m);
                  restart();
                }}
                className={cn(
                  "exhale-chip drape-press h-8 rounded-full border px-3.5 text-[12px] font-semibold",
                  length === m
                    ? "border-transparent bg-[var(--x-ink)] text-[var(--x-bg)]"
                    : "border-[var(--x-line)] hover:bg-[var(--x-fill)]",
                  focus,
                )}
              >
                {m} min
              </button>
            ))}
          </div>
        </aside>

        {/* the phone-like column */}
        <section
          aria-label="Breathing"
          className="drape-enter relative flex w-full max-w-[22rem] flex-col items-center rounded-[40px] border border-[var(--x-line)] px-5 pt-5 pb-6"
          style={at(1)}
        >
          <div ref={menuRef} className="relative z-20">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={menu}
              onClick={() => {
                setHi(sound);
                setMenu((m) => !m);
              }}
              className={cn(
                "drape-press flex h-8 items-center gap-1.5 rounded-full border border-[var(--x-line)] pr-2.5 pl-3 text-[12px] font-semibold transition-colors hover:bg-[var(--x-fill)]",
                focus,
              )}
            >
              <Music2 className="size-3.5" />
              <span key={sound} className="exhale-word">
                {SOUNDS[sound]}
              </span>
              <ChevronDown
                className="size-3.5 transition-transform duration-200"
                style={{ transform: menu ? "rotate(180deg)" : undefined }}
              />
            </button>
            {menu ? (
              <div
                role="listbox"
                tabIndex={-1}
                aria-label="Background sound"
                aria-activedescendant={`exhale-sound-${hi}`}
                onKeyDown={onMenuKey}
                ref={listRef}
                className="exhale-menu absolute top-10 left-1/2 w-48 -translate-x-1/2 rounded-[16px] bg-[#FBF9F5] p-1.5 text-[#4B3425] shadow-[0_8px_24px_rgba(75,52,37,0.16)] outline-none dark:bg-[#33261D] dark:text-[#F4F1EC]"
              >
                {SOUNDS.map((s, i) => (
                  <div
                    key={s}
                    id={`exhale-sound-${i}`}
                    role="option"
                    tabIndex={-1}
                    aria-selected={sound === i}
                    onClick={() => chooseSound(i)}
                    onKeyDown={onMenuKey}
                    onPointerEnter={() => setHi(i)}
                    className={cn(
                      "flex h-9 cursor-pointer items-center justify-between rounded-[10px] px-3 text-[13px] font-semibold",
                      hi === i && "bg-[#EAE5DC] dark:bg-white/10",
                    )}
                  >
                    {s}
                    {sound === i ? <Check className="size-3.5" /> : null}
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="mt-3 @4xl:hidden">{patternChips}</div>

          {/* rings */}
          <div className="relative my-2 flex w-full flex-1 items-center justify-center">
            {mode === "done" ? (
              <div className="exhale-done z-10 w-full max-w-[16rem] rounded-[20px] bg-[var(--x-fill)] p-5 text-center">
                <p className="text-[30px] leading-tight font-medium tracking-[-0.01em]">
                  Well done
                </p>
                <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                  {[
                    ["Minutes", String(doneMin)],
                    ["Breaths", String(breaths)],
                    ["Pattern", PATTERNS[pattern].label],
                  ].map(([k, v]) => (
                    <div key={k} className="flex flex-col-reverse">
                      <dt className="text-[11px] font-semibold text-[var(--x-soft)]">{k}</dt>
                      <dd className="text-[18px] font-semibold tabular-nums">{v}</dd>
                    </div>
                  ))}
                </dl>
                <button
                  type="button"
                  onClick={restart}
                  className={cn(
                    "drape-press mt-5 inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--x-btn)] px-4 text-[13px] font-semibold text-[var(--x-btn-ink)]",
                    focus,
                  )}
                >
                  <RotateCcw className="size-3.5" /> Breathe again
                </button>
              </div>
            ) : (
              <>
                <div className="relative aspect-square w-[min(100%,300px)]" aria-hidden>
                  {[1, 0.78, 0.58, 0.4].map((size, i) => (
                    <span
                      key={size}
                      className="exhale-ring absolute rounded-full bg-[var(--x-ring)]"
                      style={
                        {
                          inset: `${((1 - size) / 2) * 100}%`,
                          "--s": scale,
                          transitionDuration: `${durRef.current.dur}ms`,
                          transitionDelay: mode === "running" ? `${(3 - i) * 70}ms` : "0ms",
                        } as CSSProperties
                      }
                    />
                  ))}
                </div>
                <p
                  key={word}
                  aria-live="polite"
                  className="exhale-word absolute font-heading text-[32px] font-medium tracking-[-0.01em] @xl:text-[36px]"
                >
                  {word}
                </p>
              </>
            )}
          </div>

          <p role="timer" className="text-[15px] font-semibold tabular-nums">
            {clock(total - elapsed)}
          </p>
          <button
            type="button"
            aria-label={mode === "running" ? "Pause" : mode === "done" ? "Start again" : "Resume"}
            onClick={toggle}
            className={cn(
              "drape-press mt-3 grid size-[72px] place-items-center rounded-full bg-[var(--x-btn)] text-[var(--x-btn-ink)] transition-[background-color,color,transform] duration-[900ms] hover:scale-105",
              focus,
            )}
          >
            {mode === "running" ? (
              <Pause className="size-7 fill-current" strokeWidth={1.5} />
            ) : (
              <Play className="ml-1 size-7 fill-current" strokeWidth={1.5} />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("done");
              notify(
                `Session saved · ${clock(elapsed)} of ${PATTERNS[pattern].label.toLowerCase()} breathing`,
              );
            }}
            className={cn(
              "mt-2 h-6 rounded-full px-2 text-[12px] font-semibold text-[var(--x-soft)] underline-offset-4 transition-opacity hover:underline",
              mode === "paused" ? "opacity-100" : "pointer-events-none opacity-0",
              focus,
            )}
            tabIndex={mode === "paused" ? 0 : -1}
          >
            End session
          </button>
        </section>

        {/* session notes */}
        <aside
          aria-label="Session"
          className="drape-enter hidden w-[13rem] shrink-0 flex-col justify-center @4xl:flex"
          style={at(3)}
        >
          <p className="text-[12px] font-semibold text-[var(--x-soft)]">This session</p>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-4">
            {[
              ["Breaths", String(breaths)],
              ["Elapsed", clock(elapsed)],
              ["Pace", `${(60_000 / totalCycle).toFixed(1)}/min`],
              ["Cycle", `${totalCycle / 1000}s`],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-[12px] font-semibold text-[var(--x-soft)]">{k}</dt>
                <dd className="mt-0.5 text-[24px] leading-none font-medium tabular-nums">
                  <span
                    key={v}
                    className={k === "Breaths" ? "exhale-word inline-block" : undefined}
                  >
                    {v}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-7 text-[12px] font-semibold text-[var(--x-soft)]">This week</p>
          <div className="mt-3 flex h-20 items-end gap-2" aria-hidden>
            {[...WEEK, { id: "sun", d: "S", m: 4 + elapsed / 60_000 }].map((w, i) => (
              <div key={w.id} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="flex h-14 w-full items-end">
                  <div
                    className={cn(
                      "exhale-bar w-full rounded-full",
                      i === WEEK.length ? "bg-[var(--x-ink)]" : "bg-[var(--x-fill)]",
                    )}
                    style={{ height: `${Math.max(8, Math.min(100, (w.m / 14) * 100))}%` }}
                  />
                </div>
                <span className="text-[11px] font-semibold text-[var(--x-soft)]">{w.d}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[12px] font-medium text-[var(--x-soft)]">
            {Math.round(45 + elapsed / 60_000)} minutes this week
          </p>
        </aside>
      </div>
    </div>
  );
}
