"use client";

import { cn } from "cn";
import {
  BookOpen,
  Check,
  FileArchive,
  FileImage,
  FileText,
  Headphones,
  Pause,
  PenLine,
  Play,
  Scale,
  Search,
} from "lucide-react";
import { type CSSProperties, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { CubeLoader } from "@/components/motion/cube-loader";
import { DotLoader, type DotVariant } from "@/components/motion/dot-loader";
import { DrawLoader, type DrawShape } from "@/components/motion/draw-loader";
import { LiquidFill } from "@/components/motion/liquid-loader";
import { OrbitLoader, type OrbitVariant } from "@/components/motion/orbit-loader";
import { PIXEL_PATTERNS, PixelLoader } from "@/components/motion/pixel-loader";
import { CometRing, ProgressCheck, TickRing } from "@/components/motion/ring-loader";
import { BarLoader, MorphLoader } from "@/components/motion/shape-loader";
import { Bone } from "@/components/motion/skeleton-wave";
import { StatusPill, type StatusStep, ThinkingPill } from "@/components/motion/thinking-pill";
import { Button } from "@/components/ui/button";

/* ------------------------------------------------------------------ shared bits */

const demoCss = `
@keyframes ld-in { from { opacity: 0; transform: translateY(4px); } }
.ld-in { animation: ld-in var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out) both; }
@media (prefers-reduced-motion: reduce) { .ld-in { animation-name: ld-in-fade; } @keyframes ld-in-fade { from { opacity: 0; } } }
`;

function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "mx-auto grid w-full min-w-0 max-w-3xl gap-6 rounded-2xl border bg-card p-5 text-card-foreground sm:p-8",
        className,
      )}
    >
      <style href="drapeui-loaders-demo" precedence="drapeui">
        {demoCss}
      </style>
      {children}
    </div>
  );
}

/** A row of toggle buttons; the pressed one is filled. */
function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="flex min-w-0 flex-wrap items-center gap-2">
      <legend className="sr-only">{label}</legend>
      <span aria-hidden className="mr-1 text-xs text-muted-foreground">
        {label}
      </span>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className="rounded-full border px-3 py-1 text-xs transition-colors hover:bg-muted aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
        >
          {o.label}
        </button>
      ))}
    </fieldset>
  );
}

/** Runs `step` every `ms` while `on`, and stops when it returns false. */
function useTicker(on: boolean, ms: number, step: () => boolean | undefined) {
  const ref = useRef(step);
  useEffect(() => {
    ref.current = step;
  });
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => {
      if (ref.current() === false) clearInterval(t);
    }, ms);
    return () => clearInterval(t);
  }, [on, ms]);
}

/* ------------------------------------------------------------------ 1. thinking pill */

const TILES = [
  {
    label: "Thinking",
    pattern: "snake",
    tile: "bg-zinc-900 text-zinc-100 dark:bg-zinc-100 dark:text-zinc-900",
  },
  {
    label: "Searching",
    pattern: "ripple",
    tile: "bg-[oklch(0.3_0.06_60)] text-[oklch(0.84_0.16_78)]",
  },
  {
    label: "Reading files",
    pattern: "diagonal",
    tile: "bg-[oklch(0.28_0.07_255)] text-[oklch(0.8_0.12_235)]",
  },
] as const;

export function ThinkingDemo() {
  const [phase, setPhase] = useState<"idle" | "thinking" | "answered">("idle");
  useEffect(() => {
    if (phase !== "thinking") return;
    const t = setTimeout(() => setPhase("answered"), 2800);
    return () => clearTimeout(t);
  }, [phase]);

  return (
    <Panel>
      <div className="flex min-w-0 flex-wrap justify-center gap-3">
        {TILES.map((t) => (
          <ThinkingPill key={t.label} label={t.label} pattern={t.pattern} tileClassName={t.tile} />
        ))}
      </div>
      <div className="grid min-h-60 content-start gap-3 rounded-xl border bg-background p-4">
        {phase !== "idle" && (
          <p className="ld-in max-w-[85%] justify-self-end rounded-2xl rounded-br-md bg-primary px-4 py-2 text-sm text-primary-foreground">
            Which invoices from November are still unpaid?
          </p>
        )}
        {phase === "thinking" && (
          <div className="justify-self-start">
            <ThinkingPill />
          </div>
        )}
        {phase === "answered" && (
          <div className="ld-in max-w-[90%] justify-self-start rounded-2xl rounded-bl-md bg-muted px-4 py-3 text-sm">
            Two are still open: <b>#1047</b> to Harbor & Pine for €1,240, due Dec 2, and{" "}
            <b>#1052</b> to Okafor Studio for €380, due Dec 9.
          </div>
        )}
        {phase === "idle" && (
          <p className="self-center justify-self-center text-sm text-muted-foreground">
            Ask the books a question.
          </p>
        )}
      </div>
      <Button
        className="justify-self-start"
        disabled={phase === "thinking"}
        onClick={() => setPhase("thinking")}
      >
        {phase === "idle" ? "Ask" : "Ask again"}
      </Button>
    </Panel>
  );
}

/* ------------------------------------------------------------------ 2. pixel grid */

const SPEED = { calm: 2.2, normal: 1.4, quick: 0.9 } as const;

export function PixelGridDemo() {
  const [size, setSize] = useState(5);
  const [speed, setSpeed] = useState<keyof typeof SPEED>("normal");
  return (
    <Panel>
      <div className="flex min-w-0 flex-wrap gap-x-6 gap-y-3">
        <Segmented
          label="Grid"
          value={size}
          onChange={setSize}
          options={[
            { value: 4, label: "4 × 4" },
            { value: 5, label: "5 × 5" },
            { value: 7, label: "7 × 7" },
          ]}
        />
        <Segmented
          label="Speed"
          value={speed}
          onChange={setSpeed}
          options={[
            { value: "calm", label: "Calm" },
            { value: "normal", label: "Normal" },
            { value: "quick", label: "Quick" },
          ]}
        />
      </div>
      <ul className="grid grid-cols-3 gap-2 sm:gap-3">
        {PIXEL_PATTERNS.map((p) => (
          <li
            key={p}
            className="grid aspect-square min-w-0 place-items-center content-center gap-3 rounded-xl border bg-zinc-950 text-[oklch(0.86_0.14_80)] dark:bg-black"
          >
            <PixelLoader
              pattern={p}
              size={size}
              cell={size === 7 ? "4px" : "6px"}
              gap="2px"
              duration={SPEED[speed]}
            />
            <span className="text-[11px] capitalize tracking-wide text-zinc-400">{p}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/* ------------------------------------------------------------------ 3. dots */

const DOT_SAMPLES: { v: DotVariant; text: string }[] = [
  { v: "bounce", text: "Saving draft" },
  { v: "pulse", text: "Connecting" },
  { v: "chase", text: "Syncing calendar" },
  { v: "grow", text: "Importing contacts" },
];

const ASKS = [
  "Yes, it came this morning.",
  "Catering says they need the room by 5.",
  "Done. Anything else for today?",
];
const REPLIES = [
  "Perfect, I'll forward it to catering.",
  "Then let's set up the stage at 4.",
  "Great. Same time Thursday?",
];

export function DotsDemo() {
  const [messages, setMessages] = useState<{ from: "me" | "her"; text: string }[]>([
    { from: "her", text: "Did the venue send the floor plan?" },
  ]);
  const [typing, setTyping] = useState(false);
  const turn = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const send = () => {
    const t = turn.current++ % REPLIES.length;
    setMessages((m) => [...m.slice(-3), { from: "me", text: ASKS[t] }]);
    setTyping(true);
    const reply = REPLIES[t];
    timer.current = setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m.slice(-4), { from: "her", text: reply }]);
    }, 2200);
  };

  return (
    <Panel className="sm:grid-cols-2">
      <div className="grid min-w-0 content-between gap-4 rounded-xl border bg-background p-4">
        <div className="grid content-start gap-2" aria-live="polite">
          <p className="text-xs font-medium text-muted-foreground">Ines Varga</p>
          {messages.map((m, i) => (
            <p
              // biome-ignore lint/suspicious/noArrayIndexKey: the thread only grows.
              key={i}
              className={`ld-in max-w-[85%] rounded-2xl px-3.5 py-2 text-sm ${
                m.from === "me"
                  ? "justify-self-end rounded-br-md bg-primary text-primary-foreground"
                  : "justify-self-start rounded-bl-md bg-muted"
              }`}
            >
              {m.text}
            </p>
          ))}
          {typing && (
            <span className="ld-in justify-self-start">
              <DotLoader variant="typing" label="Ines is typing" />
            </span>
          )}
        </div>
        <Button size="sm" className="justify-self-start" disabled={typing} onClick={send}>
          Reply
        </Button>
      </div>
      <ul className="grid min-w-0 grid-cols-2 gap-3">
        {DOT_SAMPLES.map((s) => (
          <li
            key={s.v}
            className="grid min-w-0 place-items-center content-center gap-3 rounded-xl border bg-background p-4 text-center"
          >
            <span className="grid h-8 place-items-center text-lg text-foreground">
              <DotLoader variant={s.v} />
            </span>
            <span className="text-xs text-muted-foreground">{s.text}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/* ------------------------------------------------------------------ 4. orbit */

const ORBITS: { v: OrbitVariant; name: string }[] = [
  { v: "pair", name: "Pair" },
  { v: "trail", name: "Trail" },
  { v: "rings", name: "Rings" },
  { v: "atom", name: "Atom" },
];
const DEVICES = ["Studio Monitor 2", "Kitchen speaker", "Ines's headphones"];

export function OrbitDemo() {
  const [variant, setVariant] = useState<OrbitVariant>("atom");
  const [state, setState] = useState<"idle" | "looking" | "found">("idle");
  useEffect(() => {
    if (state !== "looking") return;
    const t = setTimeout(() => setState("found"), 2600);
    return () => clearTimeout(t);
  }, [state]);

  return (
    <Panel>
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {ORBITS.map((o) => (
          <button
            key={o.v}
            type="button"
            aria-pressed={variant === o.v}
            onClick={() => setVariant(o.v)}
            className="grid min-w-0 place-items-center gap-2 rounded-xl border bg-background py-4 text-xs text-muted-foreground transition-colors hover:bg-muted aria-pressed:border-foreground aria-pressed:text-foreground"
          >
            <span className="scale-75 sm:scale-100">
              <OrbitLoader variant={o.v} />
            </span>
            {o.name}
          </button>
        ))}
      </div>
      <div className="grid min-h-52 place-items-center rounded-xl border bg-background p-5 text-center">
        {state === "idle" && (
          <div className="ld-in grid justify-items-center gap-3">
            <Headphones className="size-8 text-muted-foreground" aria-hidden />
            <p className="text-sm text-muted-foreground">No speakers connected.</p>
            <Button onClick={() => setState("looking")}>Find speakers</Button>
          </div>
        )}
        {state === "looking" && (
          <div className="ld-in grid justify-items-center gap-4 text-primary">
            <OrbitLoader variant={variant} label="Looking for speakers" />
            <p className="text-sm text-muted-foreground">Looking for speakers nearby…</p>
          </div>
        )}
        {state === "found" && (
          <div className="grid w-full max-w-xs gap-2 text-left">
            {DEVICES.map((d, i) => (
              <button
                key={d}
                type="button"
                className="ld-in flex items-center justify-between rounded-lg border px-3 py-2 text-sm hover:bg-muted"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                {d}
                <span className="text-xs text-muted-foreground">Connect</span>
              </button>
            ))}
            <Button
              variant="ghost"
              size="sm"
              className="justify-self-start"
              onClick={() => setState("looking")}
            >
              Search again
            </Button>
          </div>
        )}
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ 5. equalizer */

const SONGS = [
  { title: "Low Tide Radio", artist: "Marrow & Finch", time: "3:42" },
  { title: "Paper Lanterns", artist: "Odile Brecht", time: "4:05" },
  { title: "Night Bus to Ghent", artist: "The Quiet Hours", time: "2:58" },
  { title: "Saltwater Letters", artist: "Juno Avery", time: "3:21" },
];

export function EqualizerDemo() {
  const [current, setCurrent] = useState<number | null>(1);
  const [state, setState] = useState<"buffering" | "playing" | "paused">("playing");
  useEffect(() => {
    if (state !== "buffering") return;
    const t = setTimeout(() => setState("playing"), 1100);
    return () => clearTimeout(t);
  }, [state]);

  const pick = (i: number) => {
    if (i === current) setState((s) => (s === "paused" ? "playing" : "paused"));
    else {
      setCurrent(i);
      setState("buffering");
    }
  };

  return (
    <Panel className="max-w-xl">
      <ol className="grid gap-1">
        {SONGS.map((s, i) => {
          const on = i === current;
          return (
            <li key={s.title}>
              <button
                type="button"
                onClick={() => pick(i)}
                aria-pressed={on && state !== "paused"}
                className="grid w-full grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-muted aria-pressed:bg-muted"
              >
                <span className="grid h-5 place-items-center text-primary">
                  {on && state === "buffering" ? (
                    <BarLoader variant="wave" bars={3} height={14} label="Loading" />
                  ) : on ? (
                    <BarLoader bars={4} height={16} paused={state === "paused"} />
                  ) : (
                    <span className="text-xs tabular-nums text-muted-foreground">{i + 1}</span>
                  )}
                </span>
                <span className="min-w-0">
                  <span
                    className={`block truncate text-sm ${on ? "font-semibold text-primary" : ""}`}
                  >
                    {s.title}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">{s.artist}</span>
                </span>
                <span className="flex items-center gap-2 text-xs tabular-nums text-muted-foreground">
                  {on && state !== "buffering" ? (
                    state === "paused" ? (
                      <Play className="size-3.5" aria-label="Play" />
                    ) : (
                      <Pause className="size-3.5" aria-label="Pause" />
                    )
                  ) : null}
                  {s.time}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="text-xs text-muted-foreground">
        Pick a song. Pick it again to pause; the bars stop where they are.
      </p>
    </Panel>
  );
}

/* ------------------------------------------------------------------ 6. morph */

const FRAMES = 24;

export function MorphDemo() {
  const [frame, setFrame] = useState(0);
  const [paused, setPaused] = useState(false);
  const done = frame >= FRAMES;
  useTicker(!paused && !done, 380, () => {
    setFrame((f) => Math.min(FRAMES, f + 1));
    return undefined;
  });

  return (
    <Panel className="max-w-md justify-items-center text-center">
      <div className="grid size-36 place-items-center rounded-3xl bg-muted text-primary">
        {done ? (
          <Check className="ld-in size-10" aria-hidden />
        ) : (
          <MorphLoader size={44} paused={paused} label="Rendering" />
        )}
      </div>
      <div className="grid gap-1">
        <p className="font-heading text-lg font-semibold">
          {done ? "Clip rendered" : paused ? "Paused" : "Rendering clip"}
        </p>
        <p className="text-sm tabular-nums text-muted-foreground">
          Frame {frame} of {FRAMES} · harbour-timelapse.mov
        </p>
      </div>
      <div className="flex gap-2">
        {done ? (
          <Button
            onClick={() => {
              setFrame(0);
              setPaused(false);
            }}
          >
            Render again
          </Button>
        ) : (
          <Button variant="outline" onClick={() => setPaused((p) => !p)}>
            {paused ? "Resume" : "Pause"}
          </Button>
        )}
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ 7. comet ring */

const JUMPS = [3, 9, 4, 14, 2, 11, 6, 17, 5, 8, 12, 9];

export function CometDemo() {
  const [pct, setPct] = useState<number | null>(0);
  const step = useRef(0);
  const running = pct !== null && pct < 100;
  useTicker(running, 420, () => {
    setPct((p) => Math.min(100, (p ?? 0) + JUMPS[step.current++ % JUMPS.length]));
    return undefined;
  });
  const start = () => {
    step.current = 0;
    setPct(0);
  };

  return (
    <Panel className="max-w-xl">
      <div className="flex min-w-0 flex-wrap items-center gap-6">
        <div className="grid size-28 shrink-0 place-items-center text-primary">
          {running ? (
            <CometRing size={104} width={5} label="Exporting">
              <span className="text-xl font-semibold text-foreground">{pct}%</span>
            </CometRing>
          ) : pct === 100 ? (
            <span className="ld-in grid size-26 place-items-center rounded-full bg-primary text-primary-foreground">
              <Check className="size-9" aria-hidden />
            </span>
          ) : (
            <span className="grid size-26 place-items-center rounded-full border-[5px] border-muted text-sm text-muted-foreground">
              Ready
            </span>
          )}
        </div>
        <div className="grid min-w-0 flex-1 gap-1">
          <p className="font-heading text-lg font-semibold">Quarterly report.pdf</p>
          <p className="text-sm text-muted-foreground">
            {running
              ? "Exporting 42 pages with charts"
              : pct === 100
                ? "Saved to Downloads"
                : "42 pages · 6 charts"}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t pt-5">
        <Button onClick={start} disabled={running}>
          {running ? (
            <>
              <CometRing size={14} width={2} />
              Exporting
            </>
          ) : pct === 100 ? (
            "Export again"
          ) : (
            "Export PDF"
          )}
        </Button>
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          <CometRing size={12} width={2} duration={1.4} /> The same ring at 14px sits inside the
          button.
        </span>
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ 8. ring to check */

const UPLOADS = [
  { name: "site-plan-v3.pdf", size: "2.4 MB", icon: FileText, rate: 9 },
  { name: "facade-north.jpg", size: "6.1 MB", icon: FileImage, rate: 5 },
  { name: "survey-photos.zip", size: "18 MB", icon: FileArchive, rate: 3 },
];

export function RingCheckDemo() {
  const [progress, setProgress] = useState<number[] | null>(() => UPLOADS.map(() => 0));
  const running = progress?.some((p) => p < 100) ?? false;
  useTicker(running, 160, () => {
    setProgress(
      (ps) =>
        ps?.map((p, i) =>
          Math.min(100, p + UPLOADS[i].rate * (0.6 + ((p * 7 + i * 13) % 10) / 10)),
        ) ?? null,
    );
    return undefined;
  });

  return (
    <Panel className="max-w-xl">
      <ul className="grid gap-2">
        {UPLOADS.map((f, i) => {
          const p = progress?.[i] ?? 0;
          const Icon = f.icon;
          return (
            <li
              key={f.name}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-background px-3 py-2.5"
            >
              <Icon className="size-5 text-muted-foreground" aria-hidden />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{f.name}</span>
                <span className="block text-xs text-muted-foreground tabular-nums">
                  {p >= 100
                    ? `${f.size} · uploaded`
                    : progress
                      ? `${Math.floor(p)}% of ${f.size}`
                      : f.size}
                </span>
              </span>
              <span className="text-primary">
                <ProgressCheck value={p} done={p >= 100} size={34} label={`Upload ${f.name}`} />
              </span>
            </li>
          );
        })}
      </ul>
      <Button
        className="justify-self-start"
        disabled={running}
        onClick={() => setProgress(UPLOADS.map(() => 0))}
      >
        {progress && !running ? "Upload again" : "Upload 3 files"}
      </Button>
    </Panel>
  );
}

/* ------------------------------------------------------------------ 9. cube */

const BUILD = [
  "Creating the database",
  "Copying 12 templates",
  "Setting up permissions",
  "Inviting 4 teammates",
];

export function CubeDemo() {
  const [step, setStep] = useState(0);
  const done = step >= BUILD.length;
  useTicker(!done, 1300, () => {
    setStep((s) => s + 1);
    return undefined;
  });

  return (
    <Panel className="max-w-xl sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
      <div className="grid size-40 place-items-center justify-self-center rounded-3xl bg-muted text-primary">
        <CubeLoader
          size={76}
          still={done}
          label={done ? "Workspace ready" : "Building workspace"}
        />
      </div>
      <div className="grid min-w-0 gap-3">
        <p className="font-heading text-lg font-semibold">
          {done ? "Fieldnotes is ready" : "Building Fieldnotes"}
        </p>
        <ol className="grid gap-2 text-sm">
          {BUILD.map((b, i) => (
            <li
              key={b}
              className={`flex items-center gap-2 transition-opacity duration-300 ${
                i < step ? "" : i === step ? "" : "opacity-35"
              }`}
            >
              <span className="grid size-4 place-items-center">
                {i < step ? (
                  <Check className="size-4 text-primary" aria-hidden />
                ) : i === step ? (
                  <DotLoader variant="pulse" />
                ) : (
                  <span className="size-1.5 rounded-full bg-muted-foreground/50" />
                )}
              </span>
              <span className={i < step ? "text-muted-foreground" : ""}>{b}</span>
            </li>
          ))}
        </ol>
        {done && (
          <Button
            size="sm"
            variant="outline"
            className="ld-in justify-self-start"
            onClick={() => setStep(0)}
          >
            Build again
          </Button>
        )}
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ 10. draw loop */

const SHAPES: { v: DrawShape; name: string; text: string }[] = [
  { v: "infinity", name: "Infinity", text: "Syncing 1,284 notes" },
  { v: "heartbeat", name: "Heartbeat", text: "Checking the server's pulse" },
  { v: "squiggle", name: "Squiggle", text: "Signing the lease" },
];

export function DrawDemo() {
  const [shape, setShape] = useState<DrawShape>("infinity");
  const [mode, setMode] = useState<"chase" | "draw">("chase");
  const s = SHAPES.find((x) => x.v === shape) ?? SHAPES[0];
  return (
    <Panel className="max-w-xl">
      <div className="flex min-w-0 flex-wrap gap-x-6 gap-y-3">
        <Segmented
          label="Line"
          value={shape}
          onChange={setShape}
          options={SHAPES.map((x) => ({ value: x.v, label: x.name }))}
        />
        <Segmented
          label="Motion"
          value={mode}
          onChange={setMode}
          options={[
            { value: "chase", label: "Chase" },
            { value: "draw", label: "Draw" },
          ]}
        />
      </div>
      <div className="grid min-h-56 place-items-center content-center gap-5 rounded-xl border bg-background p-6 text-primary">
        <DrawLoader
          key={`${shape}-${mode}`}
          shape={shape}
          mode={mode}
          width={180}
          stroke={2.2}
          label={s.text}
        />
        <p className="text-sm text-muted-foreground">{s.text}…</p>
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ 11. skeleton */

const MAIL = [
  { from: "Harbor & Pine", subject: "Invoice #1047 is due Monday", time: "9:41", initials: "HP" },
  { from: "Tomás Reyes", subject: "Notes from Thursday's site walk", time: "8:15", initials: "TR" },
  {
    from: "Okafor Studio",
    subject: "Revised logo files attached",
    time: "Yesterday",
    initials: "OS",
  },
  {
    from: "Lena Brandt",
    subject: "Can we move the review to 3pm?",
    time: "Yesterday",
    initials: "LB",
  },
  { from: "Fieldnotes", subject: "Your weekly summary is ready", time: "Mon", initials: "FN" },
];

export function SkeletonDemo() {
  const [round, setRound] = useState(0);
  const [ready, setReady] = useState(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: Refresh replays it.
  useEffect(() => {
    setReady(false);
    const t = setTimeout(() => setReady(true), 2200);
    return () => clearTimeout(t);
  }, [round]);

  return (
    <Panel className="max-w-xl">
      <div className="flex items-center justify-between">
        <p className="font-heading text-lg font-semibold">Inbox</p>
        <Button
          size="sm"
          variant="outline"
          disabled={!ready}
          onClick={() => setRound((r) => r + 1)}
        >
          Refresh
        </Button>
      </div>
      <ul className="grid divide-y rounded-xl border bg-background" aria-busy={!ready}>
        {MAIL.map((m, i) => (
          <li
            key={m.from}
            className="grid h-16 grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-3 px-4"
          >
            {ready ? (
              <>
                <span
                  className="ld-in grid size-9 place-items-center rounded-full bg-muted text-xs font-semibold"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  {m.initials}
                </span>
                <span className="ld-in min-w-0" style={{ animationDelay: `${i * 50}ms` }}>
                  <span className="block truncate text-sm font-medium">{m.from}</span>
                  <span className="block truncate text-xs text-muted-foreground">{m.subject}</span>
                </span>
                <span
                  className="ld-in text-xs text-muted-foreground"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  {m.time}
                </span>
              </>
            ) : (
              <>
                <Bone row={i} className="size-9 rounded-full" />
                <span className="grid gap-2">
                  <Bone row={i} className="h-3 w-28 rounded" />
                  <Bone row={i} className={`h-2.5 rounded ${i % 2 ? "w-3/5" : "w-4/5"}`} />
                </span>
                <Bone row={i} className="h-2.5 w-10 rounded" />
              </>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/* ------------------------------------------------------------------ 12. status pill */

const STEPS: StatusStep[] = [
  { label: "Searching the archive", icon: <Search className="size-4" /> },
  { label: "Reading 6 contracts", icon: <BookOpen className="size-4" /> },
  { label: "Comparing clauses", icon: <Scale className="size-4" /> },
  { label: "Writing the summary", icon: <PenLine className="size-4" /> },
  { label: "Summary ready", icon: <Check className="size-4 text-primary" />, busy: false },
];

export function StatusDemo() {
  const [index, setIndex] = useState(0);
  const done = index >= STEPS.length - 1;
  useTicker(!done, 1500, () => {
    setIndex((i) => Math.min(STEPS.length - 1, i + 1));
    return undefined;
  });

  return (
    <Panel className="max-w-xl justify-items-center text-center">
      <div className="grid min-h-28 w-full place-items-center rounded-xl border bg-background p-6">
        <StatusPill steps={STEPS} index={index} />
      </div>
      <ol className="flex gap-1.5" aria-hidden>
        {STEPS.map((s, i) => (
          <li
            key={s.label}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === index ? "w-6 bg-primary" : i < index ? "w-1.5 bg-primary/50" : "w-1.5 bg-muted"
            }`}
          />
        ))}
      </ol>
      <Button variant="outline" disabled={!done} onClick={() => setIndex(0)}>
        Run again
      </Button>
    </Panel>
  );
}

/* ------------------------------------------------------------------ 13. clock face */

const COUNT_JUMPS = [4, 11, 7, 2, 16, 9, 5, 13, 8, 3, 12, 6];
const TOTAL = 148;

export function ClockDemo() {
  const [n, setN] = useState<number | null>(0);
  const step = useRef(0);
  const running = n !== null && n < TOTAL;
  useTicker(running, 180, () => {
    setN((v) => Math.min(TOTAL, (v ?? 0) + COUNT_JUMPS[step.current++ % COUNT_JUMPS.length]));
    return undefined;
  });

  return (
    <Panel className="max-w-md justify-items-center text-center">
      <div className="grid size-44 place-items-center rounded-[2.5rem] bg-zinc-950 text-zinc-50 shadow-lg dark:bg-zinc-900">
        <TickRing
          size={124}
          ticks={48}
          progress={running ? undefined : n === null ? 0 : 1}
          label={running ? "Calculating" : undefined}
        >
          <span className="grid justify-items-center">
            <span className="font-heading text-4xl font-semibold leading-none tabular-nums">
              {n ?? 0}
            </span>
            <span className="mt-1 text-[10px] uppercase tracking-widest text-zinc-400">
              {running ? "matched" : n === TOTAL ? "balanced" : "ready"}
            </span>
          </span>
        </TickRing>
      </div>
      <div className="grid gap-1">
        <p className="font-heading text-lg font-semibold">
          {running
            ? "Calculating"
            : n === TOTAL
              ? "All 148 transactions match"
              : "December statement"}
        </p>
        <p className="text-sm text-muted-foreground">
          Checking each payment against the bank feed.
        </p>
      </div>
      <Button
        disabled={running}
        onClick={() => {
          step.current = 0;
          setN(0);
        }}
      >
        {n === TOTAL ? "Reconcile again" : "Reconcile"}
      </Button>
    </Panel>
  );
}

/* ------------------------------------------------------------------ 14. liquid */

export function LiquidDemo() {
  const id = useId();
  const [level, setLevel] = useState(36);
  const [auto, setAuto] = useState(false);
  useTicker(auto, 500, () => {
    setLevel((l) => Math.min(100, l + 7 + (l % 5)));
    return undefined;
  });
  useEffect(() => {
    if (auto && level >= 100) setAuto(false);
  }, [auto, level]);

  const liquid = {
    "--liquid": "oklch(0.62 0.15 240)",
    "--liquid-on": "#fff",
  } as CSSProperties;

  return (
    <Panel className="max-w-xl sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
      <div className="justify-self-center">
        <LiquidFill value={level} size={148} label="Photo backup" style={liquid}>
          <span className="grid justify-items-center leading-tight">
            <span className="text-2xl">{Math.round(level)}%</span>
            <span className="text-[11px] font-normal opacity-80">backed up</span>
          </span>
        </LiquidFill>
      </div>
      <div className="grid min-w-0 gap-4">
        <div className="grid gap-1">
          <p className="font-heading text-lg font-semibold">Photo library</p>
          <p className="text-sm tabular-nums text-muted-foreground">
            {Math.round((level / 100) * 2840)} of 2,840 photos copied
          </p>
        </div>
        <div className="grid gap-2">
          <label htmlFor={id} className="text-xs text-muted-foreground">
            Drag to set the level
          </label>
          <input
            id={id}
            type="range"
            min={0}
            max={100}
            value={level}
            onChange={(e) => {
              setAuto(false);
              setLevel(Number(e.target.value));
            }}
            className="w-full accent-[oklch(0.62_0.15_240)]"
          />
        </div>
        <Button
          className="justify-self-start"
          disabled={auto}
          onClick={() => {
            setLevel(0);
            setAuto(true);
          }}
        >
          {auto ? "Backing up…" : "Back up from zero"}
        </Button>
      </div>
    </Panel>
  );
}
