"use client";

import { Aperture, Check, Download, RotateCcw } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Darkroom: the grading screen of a photo editor. One landscape drawn twice: flat on the left
 * of an amber split, graded on the right. Film presets crossfade the grade, three sliders change
 * it live, and an RGB histogram reshapes on the same curve. The handle sweeps once on arrival.
 */

const CSS = `
.darkroom-grade { transition: filter 640ms cubic-bezier(0.65, 0, 0.35, 1); }
.darkroom-tint { transition: background-color 640ms cubic-bezier(0.65, 0, 0.35, 1), opacity 640ms cubic-bezier(0.65, 0, 0.35, 1); }
.darkroom-live { transition: opacity 160ms cubic-bezier(0.25, 1, 0.5, 1), background-color 160ms ease; }
.darkroom-curve { transition: d 640ms cubic-bezier(0.65, 0, 0.35, 1); }
.darkroom-cloud { animation: darkroom-cloud 26s ease-in-out infinite alternate; }
.darkroom-cloud-b { animation: darkroom-cloud 34s ease-in-out infinite alternate-reverse; }
@keyframes darkroom-cloud { from { transform: translateX(-36px); } to { transform: translateX(36px); } }
.darkroom-shimmer { animation: darkroom-shimmer 3.2s ease-in-out infinite; }
@keyframes darkroom-shimmer { 50% { opacity: 0.15; } }
.darkroom-bob { transform-box: fill-box; transform-origin: center bottom; animation: darkroom-bob 4.4s ease-in-out infinite; }
@keyframes darkroom-bob { 50% { transform: translateY(3px) rotate(-2deg); } }
.darkroom-grain { animation: darkroom-grain 0.6s steps(4) infinite; }
@keyframes darkroom-grain {
  0% { background-position: 0 0; } 25% { background-position: -37px 21px; }
  50% { background-position: 19px -43px; } 75% { background-position: -11px 29px; }
}
.darkroom-label { transition: opacity 320ms cubic-bezier(0.25, 1, 0.5, 1), transform 320ms cubic-bezier(0.25, 1, 0.5, 1); }
.darkroom-grip { transition: transform 160ms cubic-bezier(0.25, 1, 0.5, 1); }
.darkroom-handle:active .darkroom-grip, .darkroom-handle[data-drag] .darkroom-grip { transform: scale(1.12); }
.darkroom-chip { transition: border-color 320ms cubic-bezier(0.25, 1, 0.5, 1), background-color 320ms ease, transform 160ms ease; }
.darkroom-chip[aria-checked="true"] .darkroom-swatch { animation: darkroom-swatch 420ms cubic-bezier(0.25, 1, 0.5, 1); }
@keyframes darkroom-swatch { 40% { transform: scale(1.18); } }
.darkroom-fill { animation: darkroom-fill 1500ms cubic-bezier(0.65, 0, 0.35, 1) both; }
@keyframes darkroom-fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.darkroom-swap { animation: darkroom-swap 320ms cubic-bezier(0.25, 1, 0.5, 1) both; }
@keyframes darkroom-swap { from { opacity: 0; transform: translateY(4px); } }
.darkroom-range {
  appearance: none; height: 4px; border-radius: 999px; background:
    linear-gradient(to right, var(--primary) var(--fill), color-mix(in oklab, var(--foreground) 14%, transparent) var(--fill));
}
.darkroom-range::-webkit-slider-thumb {
  appearance: none; width: 16px; height: 16px; border-radius: 999px; background: var(--primary);
  border: 3px solid var(--card); box-shadow: 0 0 0 1px color-mix(in oklab, var(--foreground) 18%, transparent);
  transition: transform 160ms cubic-bezier(0.25, 1, 0.5, 1);
}
.darkroom-range:active::-webkit-slider-thumb { transform: scale(1.2); }
.darkroom-range::-moz-range-thumb {
  width: 12px; height: 12px; border-radius: 999px; background: var(--primary); border: 3px solid var(--card);
}
.darkroom-range:focus-visible { outline: 2px solid var(--primary); outline-offset: 4px; }
@media (prefers-reduced-motion: reduce) {
  .darkroom-cloud, .darkroom-cloud-b, .darkroom-shimmer, .darkroom-bob, .darkroom-grain,
  .darkroom-chip[aria-checked="true"] .darkroom-swatch, .darkroom-fill, .darkroom-swap { animation: none !important; }
  .darkroom-grade, .darkroom-tint, .darkroom-live, .darkroom-curve, .darkroom-label, .darkroom-grip,
  .darkroom-chip, .darkroom-range::-webkit-slider-thumb { transition: none !important; }
}
`;

const FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

/* ---------------------------------------------------------------- grades */

type Grade = {
  b: number;
  c: number;
  s: number;
  sep: number;
  hue: number;
  gray: number;
  tint: string;
  tintA: number;
};

type Preset = Grade & {
  key: string;
  name: string;
  stock: string;
  /* histogram: where each channel's shadows and highlights sit, 0..1 */
  hist: { r: [number, number]; g: [number, number]; b: [number, number] };
};

const BEFORE: Grade = {
  b: 1.04,
  c: 0.78,
  s: 0.32,
  sep: 0,
  hue: 0,
  gray: 0,
  tint: "#000000",
  tintA: 0,
};

const PRESETS: Preset[] = [
  {
    key: "kodiak",
    name: "Ursa 400",
    stock: "warm · grain",
    b: 1.02,
    c: 1.1,
    s: 1.32,
    sep: 0.16,
    hue: -6,
    gray: 0,
    tint: "#FF8A3D",
    tintA: 0.2,
    hist: { r: [0.3, 0.8], g: [0.24, 0.66], b: [0.18, 0.55] },
  },
  {
    key: "coast",
    name: "Coast",
    stock: "cool · airy",
    b: 1.08,
    c: 0.94,
    s: 1.12,
    sep: 0,
    hue: 10,
    gray: 0,
    tint: "#38B6E8",
    tintA: 0.18,
    hist: { r: [0.28, 0.66], g: [0.32, 0.72], b: [0.38, 0.82] },
  },
  {
    key: "noir",
    name: "Noir",
    stock: "mono · hard",
    b: 0.96,
    c: 1.42,
    s: 1,
    sep: 0,
    hue: 0,
    gray: 1,
    tint: "#000000",
    tintA: 0,
    hist: { r: [0.14, 0.78], g: [0.14, 0.78], b: [0.14, 0.78] },
  },
  {
    key: "bloom",
    name: "Bloom",
    stock: "soft · pastel",
    b: 1.12,
    c: 0.84,
    s: 0.96,
    sep: 0.1,
    hue: -18,
    gray: 0,
    tint: "#FF7AB8",
    tintA: 0.2,
    hist: { r: [0.42, 0.84], g: [0.38, 0.72], b: [0.4, 0.76] },
  },
];

const filterOf = (g: Grade, exposure = 0) =>
  `brightness(${(g.b * (1 + exposure * 0.32)).toFixed(3)}) contrast(${g.c}) saturate(${g.s}) sepia(${g.sep}) hue-rotate(${g.hue}deg) grayscale(${g.gray})`;

/** A smooth histogram path for one channel: two bumps (shadows, highlights) plus a floor. */
function curve(peaks: [number, number], exposure: number, contrast: number) {
  const W = 240;
  const H = 64;
  const shift = exposure * 0.14;
  const spread = 0.11 / contrast;
  const pts: string[] = [`M0 ${H}`];
  for (let i = 0; i <= 48; i++) {
    const x = i / 48;
    const g = (mu: number, s: number) => Math.exp(-((x - mu) ** 2) / (2 * s * s));
    const v =
      0.08 +
      0.72 * g(peaks[0] + shift, spread) +
      0.95 * g(peaks[1] + shift, spread * 0.8) +
      0.12 * g(0.5 + shift, 0.2);
    pts.push(`L${(x * W).toFixed(1)} ${(H - Math.min(1, v) * H * 0.9).toFixed(1)}`);
  }
  pts.push(`L${W} ${H} Z`);
  return pts.join(" ");
}

const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 1.4 -0.2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")`;

/* ----------------------------------------------------------------- scene */

function Scene() {
  const raw = useId();
  const id = raw.replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg
      viewBox="0 0 800 520"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full"
      aria-hidden
    >
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3D5E95" />
          <stop offset="0.45" stopColor="#C58DA2" />
          <stop offset="0.78" stopColor="#F3B587" />
          <stop offset="1" stopColor="#FCD8A2" />
        </linearGradient>
        <radialGradient id={`${id}glow`}>
          <stop offset="0" stopColor="#FFF2CC" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFF2CC" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E2AC8C" />
          <stop offset="0.18" stopColor="#8D8DAE" />
          <stop offset="1" stopColor="#1F2C44" />
        </linearGradient>
      </defs>
      <rect width="800" height="360" fill={`url(#${id}sky)`} />
      <circle cx="540" cy="300" r="150" fill={`url(#${id}glow)`} />
      <circle cx="540" cy="300" r="34" fill="#FFEBC2" />
      <g className="darkroom-cloud" fill="#FBE4D4" opacity="0.75">
        <ellipse cx="170" cy="118" rx="92" ry="13" />
        <ellipse cx="236" cy="106" rx="52" ry="11" />
        <ellipse cx="650" cy="150" rx="70" ry="8" />
      </g>
      <g className="darkroom-cloud-b" fill="#F7D3C4" opacity="0.6">
        <ellipse cx="430" cy="78" rx="120" ry="11" />
        <ellipse cx="700" cy="96" rx="90" ry="10" />
      </g>
      <path
        d="M380 70 l7 5 l7 -5 M402 86 l5 4 l5 -4"
        stroke="#3A3550"
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M0 300 L90 252 L170 282 L262 220 L352 272 L432 236 L522 292 L612 246 L702 276 L800 240 L800 360 L0 360 Z"
        fill="#9A89AF"
      />
      <path
        d="M0 334 L120 284 L212 318 L302 272 L402 322 L472 302 L562 338 L662 292 L762 322 L800 308 L800 362 L0 362 Z"
        fill="#5C5678"
      />
      <rect y="356" width="800" height="164" fill={`url(#${id}water)`} />
      <g fill="#FFE2B4">
        <rect
          x="512"
          y="362"
          width="56"
          height="3"
          rx="1.5"
          opacity="0.7"
          className="darkroom-shimmer"
        />
        <rect x="522" y="376" width="38" height="3" rx="1.5" opacity="0.55" />
        <rect
          x="506"
          y="392"
          width="62"
          height="3"
          rx="1.5"
          opacity="0.5"
          className="darkroom-shimmer"
          style={{ animationDelay: "-1.1s" }}
        />
        <rect x="528" y="410" width="28" height="3" rx="1.5" opacity="0.4" />
        <rect
          x="518"
          y="430"
          width="44"
          height="3"
          rx="1.5"
          opacity="0.32"
          className="darkroom-shimmer"
          style={{ animationDelay: "-2.2s" }}
        />
        <rect x="530" y="452" width="22" height="3" rx="1.5" opacity="0.24" />
      </g>
      <g className="darkroom-bob">
        <path d="M352 410 L408 410 L398 420 L362 420 Z" fill="#1B1E28" />
        <path d="M380 408 L380 360" stroke="#1B1E28" strokeWidth="2" />
        <path d="M382 362 L382 404 L404 404 Z" fill="#F7E6D2" />
      </g>
      <path d="M0 418 C80 398 170 404 250 432 L250 520 L0 520 Z" fill="#1D2925" />
      <g fill="#142019">
        <path d="M34 326 L62 424 L6 424 Z" />
        <path d="M78 352 L102 430 L54 430 Z" />
        <path d="M124 338 L152 434 L96 434 Z" />
        <path d="M176 372 L196 440 L156 440 Z" />
      </g>
      <path d="M800 448 C720 440 660 456 600 474 L590 520 L800 520 Z" fill="#18231F" />
    </svg>
  );
}

/* ------------------------------------------------------------------ stage */

const SWEEP: Array<[number, number]> = [
  [0, 50],
  [0.32, 84],
  [0.72, 16],
  [1, 50],
];

function Stage({
  preset,
  exposure,
  warmth,
  grain,
}: {
  preset: Preset;
  exposure: number;
  warmth: number;
  grain: number;
}) {
  const [x, setX] = useState(50);
  const [drag, setDrag] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const user = useRef(false);

  // The intro sweep: across to the after, back over the before, home to the middle.
  useEffect(() => {
    const el = box.current;
    if (!el || el.closest("[data-still]")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let start = 0;
    const ease = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;
    const tick = (now: number) => {
      if (user.current) return;
      if (!start) start = now;
      const t = Math.min(1, (now - start) / 2400);
      let k = 1;
      while (k < SWEEP.length - 1 && SWEEP[k][0] < t) k++;
      const [t0, v0] = SWEEP[k - 1];
      const [t1, v1] = SWEEP[k];
      setX(v0 + (v1 - v0) * ease((t - t0) / (t1 - t0)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    const delay = setTimeout(() => {
      raf = requestAnimationFrame(tick);
    }, 700);
    return () => {
      clearTimeout(delay);
      cancelAnimationFrame(raf);
    };
  }, []);

  const fromPointer = (e: PointerEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setX(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)));
  };
  const onKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2;
    const next =
      e.key === "ArrowLeft"
        ? x - step
        : e.key === "ArrowRight"
          ? x + step
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? 100
              : null;
    if (next === null) return;
    e.preventDefault();
    user.current = true;
    setX(Math.max(0, Math.min(100, next)));
  };

  const warm = warmth > 0;
  return (
    <div
      ref={box}
      className="relative min-h-0 touch-none overflow-hidden rounded-[10px] border bg-black select-none"
      onPointerDown={(e) => {
        user.current = true;
        setDrag(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        fromPointer(e);
      }}
      onPointerMove={(e) => {
        if (drag) fromPointer(e);
      }}
      onPointerUp={() => setDrag(false)}
      onPointerCancel={() => setDrag(false)}
    >
      {/* after: the graded picture */}
      <div className="absolute inset-0">
        <div
          className="darkroom-grade absolute inset-0"
          style={{ filter: filterOf(preset, exposure) }}
        >
          <Scene />
        </div>
        <div
          className="darkroom-tint absolute inset-0 mix-blend-soft-light"
          style={{ backgroundColor: preset.tint, opacity: preset.tintA * 2 }}
        />
        <div
          className="darkroom-live absolute inset-0 mix-blend-soft-light"
          style={{
            backgroundColor: warm ? "#FF9A3C" : "#3C8CFF",
            opacity: (Math.abs(warmth) / 50) * 0.55,
          }}
        />
        <div
          className="darkroom-grain darkroom-live absolute -inset-12 mix-blend-overlay"
          style={{ backgroundImage: GRAIN, opacity: (grain / 100) * 0.7 }}
        />
      </div>
      {/* before: the flat original, clipped to the left of the handle */}
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}>
        <div className="absolute inset-0" style={{ filter: filterOf(BEFORE) }}>
          <Scene />
        </div>
      </div>

      <span
        className="darkroom-label absolute top-3 left-3 rounded-[6px] bg-black/55 px-2 py-1 font-mono text-[10.5px] text-white backdrop-blur-sm"
        style={{ opacity: x > 16 ? 1 : 0, transform: x > 16 ? undefined : "translateX(-6px)" }}
      >
        Before
      </span>
      <span
        className="darkroom-label absolute top-3 right-3 rounded-[6px] bg-black/55 px-2 py-1 font-mono text-[10.5px] text-white backdrop-blur-sm"
        style={{ opacity: x < 84 ? 1 : 0, transform: x < 84 ? undefined : "translateX(6px)" }}
      >
        After · {preset.name}
      </span>

      <div
        role="slider"
        tabIndex={0}
        aria-label="Before and after split"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(x)}
        aria-valuetext={`${Math.round(x)} percent before`}
        data-drag={drag || undefined}
        onKeyDown={onKey}
        onDoubleClick={() => setX(50)}
        className="darkroom-handle group absolute inset-y-0 -ml-5 flex w-10 cursor-ew-resize justify-center outline-none"
        style={{ left: `${x}%` }}
      >
        <span className="h-full w-[2px] bg-[#FFB020] shadow-[0_0_0_1px_rgba(0,0,0,0.18)]" />
        <span className="darkroom-grip absolute top-1/2 -mt-[15px] grid size-[30px] place-items-center rounded-full bg-[#FFB020] text-[#1F1500] shadow-[0_2px_8px_rgba(0,0,0,0.35)] group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-white">
          <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
            <path
              d="M6 4 L2 8 L6 12 M10 4 L14 8 L10 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
      <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/55 px-2.5 py-1 font-mono text-[10.5px] text-white tabular-nums backdrop-blur-sm">
        {Math.round(x)} / {100 - Math.round(x)}
      </span>
    </div>
  );
}

/* --------------------------------------------------------------- controls */

function Slider({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: (v: number) => string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-[12px] font-medium">
          {label}
        </label>
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {unit(value)}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        onDoubleClick={() => onChange(min < 0 ? 0 : min)}
        className="darkroom-range w-full cursor-pointer"
        style={{ "--fill": `${fill}%` } as CSSProperties}
      />
    </div>
  );
}

function Histogram({ preset, exposure }: { preset: Preset; exposure: number }) {
  const channels = [
    { k: "r", color: "#FF5A5A", peaks: preset.hist.r },
    { k: "g", color: "#4CD98A", peaks: preset.hist.g },
    { k: "b", color: "#4C8DFF", peaks: preset.hist.b },
  ] as const;
  return (
    <svg viewBox="0 0 240 64" preserveAspectRatio="none" className="h-16 w-full" aria-hidden>
      {[60, 120, 180].map((gx) => (
        <line
          key={gx}
          x1={gx}
          x2={gx}
          y1="0"
          y2="64"
          className="stroke-foreground/10"
          strokeWidth="1"
        />
      ))}
      <g className="mix-blend-multiply dark:mix-blend-screen">
        {channels.map((c) => {
          const d = curve(c.peaks, exposure, preset.c);
          return (
            <path
              key={c.k}
              d={d}
              className="darkroom-curve"
              fill={c.color}
              fillOpacity={preset.gray ? 0.32 : 0.45}
              style={{ d: `path("${d}")` } as CSSProperties}
            />
          );
        })}
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ shell */

type ExportState = "idle" | "busy" | "done";

export function DarkroomShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const [presetKey, setPresetKey] = useState("kodiak");
  const [exposure, setExposure] = useState(0.2);
  const [warmth, setWarmth] = useState(8);
  const [grain, setGrain] = useState(35);
  const [exp, setExp] = useState<ExportState>("idle");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const preset = PRESETS.find((p) => p.key === presetKey) ?? PRESETS[0];

  useEffect(() => {
    const list = timers.current;
    return () => {
      for (const t of list) clearTimeout(t);
    };
  }, []);

  const doExport = () => {
    if (exp !== "idle") return;
    setExp("busy");
    timers.current.push(
      setTimeout(() => {
        setExp("done");
        notify("Exported harbour_0412.jpg · 18.6 MB");
      }, 1550),
      setTimeout(() => setExp("idle"), 3600),
    );
  };

  const radios = useRef<Array<HTMLButtonElement | null>>([]);
  const onRadioKey = (e: KeyboardEvent, i: number) => {
    const d =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + PRESETS.length) % PRESETS.length;
    setPresetKey(PRESETS[n].key);
    radios.current[n]?.focus();
  };

  return (
    <div className="relative flex h-[38rem] flex-col overflow-hidden bg-background text-foreground">
      <style href="darkroom-css" precedence="medium">
        {CSS}
      </style>

      <header
        className="drape-enter flex h-12 shrink-0 items-center gap-3 border-b px-3 @xl:px-4"
        style={at(0)}
      >
        <span className="flex items-center gap-2 text-[13px] font-semibold">
          <Aperture className="size-[18px] text-primary" strokeWidth={2} />
          <span className="hidden @md:inline">Silverline</span>
        </span>
        <span aria-hidden className="hidden h-4 w-px bg-border @md:block" />
        <span className="min-w-0 truncate font-mono text-[11.5px] text-muted-foreground">
          harbour_0412.dng
        </span>
        <span className="ml-auto hidden rounded-[6px] border px-2 py-1 font-mono text-[10.5px] text-muted-foreground @2xl:inline">
          6048 × 4024 · fit
        </span>
        <button
          type="button"
          onClick={doExport}
          aria-live="polite"
          className={cn(
            "drape-press relative ml-auto h-8 shrink-0 overflow-hidden rounded-[10px] bg-primary px-3.5 text-[12px] font-medium text-primary-foreground @2xl:ml-0",
            FOCUS,
          )}
        >
          {exp === "busy" ? (
            <span
              aria-hidden
              className="darkroom-fill absolute inset-0 origin-left bg-[color-mix(in_oklab,var(--primary-foreground)_22%,transparent)]"
            />
          ) : null}
          <span key={exp} className="darkroom-swap relative inline-flex items-center gap-1.5">
            {exp === "done" ? <Check className="size-3.5" /> : <Download className="size-3.5" />}
            {exp === "idle" ? "Export" : exp === "busy" ? "Exporting…" : "Exported"}
          </span>
        </button>
      </header>

      <div
        className="min-h-0 flex-1 overflow-y-auto @3xl:grid @3xl:grid-cols-[minmax(0,1fr)_17.5rem] @3xl:overflow-hidden"
        style={{ scrollbarWidth: "thin" }}
      >
        <main className="flex min-h-0 flex-col gap-2.5 p-3 @xl:p-4">
          <div
            className="drape-enter grid aspect-[4/3] min-h-0 @3xl:aspect-auto @3xl:flex-1"
            style={at(1)}
          >
            <Stage preset={preset} exposure={exposure} warmth={warmth} grain={grain} />
          </div>
          <p
            className="drape-enter flex items-center justify-between gap-3 text-[11.5px] text-muted-foreground"
            style={at(2)}
          >
            <span>Drag the line, or focus it and use ← →</span>
            <span className="hidden font-mono @xl:inline">double-click to centre</span>
          </p>
        </main>

        <aside
          className="grid content-start gap-5 border-t p-4 @3xl:overflow-y-auto @3xl:border-t-0 @3xl:border-l"
          style={{ scrollbarWidth: "thin" }}
        >
          <section className="drape-enter" style={at(3)}>
            <h3 className="mb-2.5 text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
              Film
            </h3>
            <div
              role="radiogroup"
              aria-label="Film preset"
              className="grid grid-cols-2 gap-2 @xl:grid-cols-4 @3xl:grid-cols-2"
            >
              {PRESETS.map((p, i) => {
                const on = p.key === presetKey;
                return (
                  // biome-ignore lint/a11y/useSemanticElements: preset chips behave as a radio group
                  <button
                    key={p.key}
                    ref={(el) => {
                      radios.current[i] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    tabIndex={on ? 0 : -1}
                    onClick={() => setPresetKey(p.key)}
                    onKeyDown={(e) => onRadioKey(e, i)}
                    className={cn(
                      "darkroom-chip drape-press flex h-12 items-center gap-2.5 rounded-[10px] border px-2.5 text-left",
                      on
                        ? "border-primary bg-primary/10"
                        : "border-border bg-card hover:border-foreground/25",
                      FOCUS,
                    )}
                  >
                    <span
                      aria-hidden
                      className="darkroom-swatch size-7 shrink-0 rounded-[6px] bg-[linear-gradient(180deg,#3D5E95_0%,#C58DA2_40%,#F3B587_62%,#5C5678_63%,#1F2C44_100%)]"
                      style={{ filter: filterOf(p) }}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-[12px] font-medium">{p.name}</span>
                      <span className="block truncate font-mono text-[10px] text-muted-foreground">
                        {p.stock}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="drape-enter grid gap-4" style={at(4)}>
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                Adjust
              </h3>
              <button
                type="button"
                onClick={() => {
                  setExposure(0);
                  setWarmth(0);
                  setGrain(0);
                }}
                className={cn(
                  "drape-press inline-flex h-7 items-center gap-1 rounded-[8px] px-2 text-[11.5px] text-foreground hover:bg-foreground/[0.06]",
                  FOCUS,
                )}
              >
                <RotateCcw className="size-3" />
                Reset
              </button>
            </div>
            <Slider
              label="Exposure"
              value={exposure}
              min={-1}
              max={1}
              step={0.1}
              unit={(v) => `${v > 0 ? "+" : v < 0 ? "−" : "±"}${Math.abs(v).toFixed(1)} EV`}
              onChange={setExposure}
            />
            <Slider
              label="Warmth"
              value={warmth}
              min={-50}
              max={50}
              step={1}
              unit={(v) => (v === 0 ? "neutral" : `${v > 0 ? "warm +" : "cool −"}${Math.abs(v)}`)}
              onChange={setWarmth}
            />
            <Slider
              label="Grain"
              value={grain}
              min={0}
              max={100}
              step={1}
              unit={(v) => `${v}%`}
              onChange={setGrain}
            />
          </section>

          <section className="drape-enter" style={at(5)}>
            <div className="mb-2 flex items-baseline justify-between">
              <h3 className="text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                Histogram
              </h3>
              <span className="font-mono text-[10.5px] text-muted-foreground">
                {preset.gray ? "L" : "R G B"}
              </span>
            </div>
            <div className="rounded-[10px] border bg-card p-2.5">
              <Histogram preset={preset} exposure={exposure} />
              <p className="mt-2 flex justify-between font-mono text-[10px] text-muted-foreground">
                <span>ISO 400</span>
                <span>35 mm</span>
                <span>f/5.6</span>
                <span>1/250</span>
              </p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
