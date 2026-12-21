"use client";

import { Download, GripVertical, Lock, LockOpen, Shuffle } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Prism: a palette generator. Five swatches fill the band; Space (while focus is in the preview)
 * or Generate rerolls the unlocked ones from a seeded OKLCH generator, colours tween and changed
 * hex characters roll in. Lock, copy, drag (or arrow keys on the handle) to reorder; harmony chips
 * steer the hues; a small product card wears the palette.
 */

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

const CSS = `
.prism-swatch { transition: background-color 520ms ${EASE}, color 520ms ${EASE}, transform 260ms ${EASE}, box-shadow 260ms ${EASE}; }
.prism-snap { transition: background-color 520ms ${EASE}, color 520ms ${EASE} !important; }
.prism-wipe { animation: prism-wipe 520ms ${EASE} both; animation-delay: calc(var(--drape-index, 0) * 60ms); }
@keyframes prism-wipe {
  from { clip-path: inset(100% 0 0 0); }
  to { clip-path: inset(0 0 0 0); }
}
.prism-roll { animation: prism-roll 260ms ${EASE} both; }
@keyframes prism-roll {
  from { transform: translateY(80%); opacity: 0; }
}
.prism-pop { animation: prism-pop 260ms ${EASE} both; }
@keyframes prism-pop {
  from { transform: scale(0.5); opacity: 0; }
}
.prism-tip { animation: prism-tip 260ms ${EASE} both; }
@keyframes prism-tip {
  from { transform: translate(-50%, 6px) scale(0.85); opacity: 0; }
  to { transform: translate(-50%, 0); }
}
.prism-tools { transition: opacity 120ms ${EASE}; }
.prism-fill { transition: background-color 520ms ${EASE}, color 520ms ${EASE}, border-color 520ms ${EASE}; }
.prism-bar { transform-origin: 50% 100%; animation: prism-bar 2.8s ease-in-out infinite alternate; }
@keyframes prism-bar {
  from { transform: scaleY(0.55); }
  to { transform: scaleY(1); }
}
.prism-spin { transition: transform 520ms ${EASE}; }
@media (prefers-reduced-motion: reduce) {
  .prism-wipe, .prism-roll, .prism-pop, .prism-tip, .prism-bar { animation: none; }
  .prism-swatch, .prism-tools, .prism-fill, .prism-spin { transition: none; }
}
`;

/* ------------------------------------------------------------ colour math */

type Lch = { l: number; c: number; h: number };

function oklchToLinear({ l, c, h }: Lch): [number, number, number] {
  const r = (h * Math.PI) / 180;
  const a = c * Math.cos(r);
  const b = c * Math.sin(r);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
}

const inGamut = (c: Lch) => oklchToLinear(c).every((v) => v >= -0.0005 && v <= 1.0005);

function fit(c: Lch): Lch {
  let out = c;
  while (!inGamut(out) && out.c > 0.002) out = { ...out, c: out.c * 0.92 };
  return out;
}

const encode = (v: number) => {
  const x = Math.min(1, Math.max(0, v));
  return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
};

function hexOf(c: Lch) {
  return `#${oklchToLinear(c)
    .map((v) =>
      Math.round(encode(v) * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")
    .toUpperCase()}`;
}

function luminance(c: Lch) {
  const [r, g, b] = oklchToLinear(c).map((v) => Math.min(1, Math.max(0, v)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const onWhite = (c: Lch) => 1.05 / (luminance(c) + 0.05);
const onBlack = (c: Lch) => (luminance(c) + 0.05) / 0.05;
const grade = (r: number) => (r >= 7 ? "AAA" : r >= 4.5 ? "AA" : r >= 3 ? "AA18" : "Fail");
const inkFor = (c: Lch) => (onBlack(c) >= onWhite(c) ? "#111111" : "#FFFFFF");

const HUES: Array<[number, string]> = [
  [18, "Rose"],
  [42, "Coral"],
  [66, "Amber"],
  [92, "Ochre"],
  [118, "Citron"],
  [150, "Moss"],
  [176, "Jade"],
  [204, "Lagoon"],
  [236, "Azure"],
  [264, "Cobalt"],
  [292, "Iris"],
  [322, "Orchid"],
  [346, "Fuchsia"],
  [361, "Rose"],
];

function nameOf(c: Lch) {
  const hue = c.c < 0.03 ? "Stone" : (HUES.find(([b]) => c.h < b)?.[1] ?? "Rose");
  const tone =
    c.l < 0.38 ? "Deep " : c.l < 0.58 ? "" : c.l < 0.75 ? "Soft " : c.l < 0.88 ? "Pale " : "Mist ";
  return `${tone}${hue}`;
}

/* -------------------------------------------------------------- generator */

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Harmony = "analogous" | "complementary" | "triad" | "mono";
const HARMONIES: Array<{ key: Harmony; label: string }> = [
  { key: "analogous", label: "Analogous" },
  { key: "complementary", label: "Complementary" },
  { key: "triad", label: "Triad" },
  { key: "mono", label: "Mono" },
];

const OFFSETS: Record<Harmony, number[]> = {
  analogous: [-40, -20, 0, 20, 40],
  complementary: [0, 10, 180, 190, -8],
  triad: [0, 120, 240, 120, 0],
  mono: [0, 0, 0, 0, 0],
};
const LIGHT = [0.3, 0.5, 0.66, 0.81, 0.94];
const CHROMA = [0.7, 1, 1, 0.75, 0.3];

function palette(seed: number, harmony: Harmony): Lch[] {
  const r = mulberry32(seed);
  const h0 = r() * 360;
  const base = harmony === "mono" ? 0.1 : 0.12 + r() * 0.07;
  return LIGHT.map((l, i) =>
    fit({
      l: Math.min(0.97, Math.max(0.2, l + (r() - 0.5) * 0.06)),
      c: base * CHROMA[i] * (0.85 + r() * 0.3),
      h: (h0 + OFFSETS[harmony][i] + (r() - 0.5) * 10 + 720) % 360,
    }),
  );
}

const seedOf = (gen: number) => 2027 + gen * 7919;

type Swatch = Lch & { id: string; locked: boolean };

const INITIAL: Swatch[] = palette(seedOf(0), "analogous").map((c, i) => ({
  ...c,
  id: `s${i}`,
  locked: false,
}));

/* ------------------------------------------------------------------ parts */

function Hex({ hex }: { hex: string }) {
  return (
    <span className="inline-flex overflow-hidden" aria-hidden>
      #
      {hex
        .slice(1)
        .split("")
        .map((ch, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: the key changes only when this character changes, so only it rolls
            key={`${i}-${ch}`}
            className="prism-roll inline-block"
            style={{ animationDelay: `${i * 28}ms` }}
          >
            {ch}
          </span>
        ))}
    </span>
  );
}

function Rating({ ratio, light }: { ratio: number; light: boolean }) {
  const g = grade(ratio);
  return (
    <span
      title={`${ratio.toFixed(2)}:1 on ${light ? "white" : "black"}`}
      className={cn("inline-flex items-center gap-1", g === "Fail" && "opacity-55")}
    >
      <span
        aria-hidden
        className={cn(
          "size-2.5 rounded-full border border-current",
          light ? "bg-white" : "bg-[#111]",
        )}
      />
      {g}
    </span>
  );
}

/* ------------------------------------------------------------------ shell */

type Drag = {
  id: string;
  from: number;
  delta: number;
  size: number;
  axis: "x" | "y";
  start: number;
};
type Settle = { axis: "x" | "y"; offsets: Record<string, number> };

export function PrismShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const band = useRef<HTMLDivElement>(null);
  const handles = useRef(new Map<string, HTMLButtonElement>());
  const refocus = useRef<string | null>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const raf = useRef(0);

  const [swatches, setSwatches] = useState<Swatch[]>(INITIAL);
  const [harmony, setHarmony] = useState<Harmony>("analogous");
  const [gen, setGen] = useState(0);
  const [turns, setTurns] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [settle, setSettle] = useState<Settle | null>(null);
  const [snap, setSnap] = useState(false);

  useEffect(
    () => () => {
      clearTimeout(copyTimer.current);
      cancelAnimationFrame(raf.current);
    },
    [],
  );

  // keep focus on the handle that was moved with the keyboard
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs after each reorder
  useEffect(() => {
    if (refocus.current) {
      handles.current.get(refocus.current)?.focus();
      refocus.current = null;
    }
  }, [swatches]);

  const regenerate = (mode = harmony) => {
    const next = gen + 1;
    const fresh = palette(seedOf(next), mode);
    setGen(next);
    setTurns((t) => t + 1);
    setSwatches((list) => list.map((s, i) => (s.locked ? s : { ...s, ...fresh[i] })));
  };

  const commit = (list: Swatch[], offsets: Record<string, number>, axis: "x" | "y") => {
    setSwatches(list);
    setSettle({ axis, offsets });
    setSnap(true);
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      raf.current = requestAnimationFrame(() => {
        setSnap(false);
        setSettle(null);
      });
    });
  };

  const geometry = () => {
    const el = band.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const axis: "x" | "y" = getComputedStyle(el).flexDirection.startsWith("row") ? "x" : "y";
    return { axis, size: (axis === "x" ? rect.width : rect.height) / swatches.length };
  };

  /* drag to reorder */
  const onDown = (e: PointerEvent<HTMLButtonElement>, id: string) => {
    if (e.button !== 0) return;
    const g = geometry();
    if (!g) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({
      id,
      from: swatches.findIndex((s) => s.id === id),
      delta: 0,
      size: g.size,
      axis: g.axis,
      start: g.axis === "x" ? e.clientX : e.clientY,
    });
  };
  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!drag) return;
    const pos = drag.axis === "x" ? e.clientX : e.clientY;
    const min = -drag.from * drag.size;
    const max = (swatches.length - 1 - drag.from) * drag.size;
    setDrag({ ...drag, delta: Math.max(min, Math.min(max, pos - drag.start)) });
  };
  const target = drag
    ? Math.max(0, Math.min(swatches.length - 1, Math.round(drag.from + drag.delta / drag.size)))
    : -1;
  const onUp = () => {
    if (!drag) return;
    const d = drag;
    setDrag(null);
    if (target === d.from) {
      if (Math.abs(d.delta) > 1) commit(swatches, { [d.id]: d.delta }, d.axis);
      return;
    }
    const list = [...swatches];
    const [moved] = list.splice(d.from, 1);
    list.splice(target, 0, moved);
    commit(list, { [d.id]: d.delta - (target - d.from) * d.size }, d.axis);
  };

  /* arrow keys on the handle */
  const onHandleKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const back = e.key === "ArrowLeft" || e.key === "ArrowUp";
    const fwd = e.key === "ArrowRight" || e.key === "ArrowDown";
    if (!back && !fwd) return;
    e.preventDefault();
    const j = back ? i - 1 : i + 1;
    const g = geometry();
    if (j < 0 || j >= swatches.length || !g) return;
    const list = [...swatches];
    [list[i], list[j]] = [list[j], list[i]];
    refocus.current = swatches[i].id;
    commit(
      list,
      { [swatches[i].id]: (i - j) * g.size, [swatches[j].id]: (j - i) * g.size },
      g.axis,
    );
  };

  const copy = (s: Swatch) => {
    const hex = hexOf(s);
    navigator.clipboard?.writeText(hex).catch(() => {});
    setCopied(s.id);
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(null), 1200);
  };

  const toggleLock = (id: string) =>
    setSwatches((list) => list.map((s) => (s.id === id ? { ...s, locked: !s.locked } : s)));

  const exportPalette = () => {
    const css = swatches.map((s, i) => `--prism-${i + 1}: ${hexOf(s)};`).join("\n");
    navigator.clipboard?.writeText(css).catch(() => {});
    notify("Exported 5 colours as CSS variables");
  };

  const onRootKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== " " || e.repeat) return;
    const t = e.target as HTMLElement;
    // buttons and fields keep their own Space
    if (t.closest("button, input, textarea, select, a, [role=slider]")) return;
    e.preventDefault();
    regenerate();
  };

  /* the preview card's roles: darkest is ink, lightest is the card, the rest in band order */
  const byL = [...swatches].sort((a, b) => a.l - b.l);
  const ink = byL[0];
  const paper = byL[byL.length - 1];
  const accents = swatches.filter((s) => s !== ink && s !== paper);
  const [a1, a2, a3] = accents;
  const lockedCount = swatches.filter((s) => s.locked).length;

  const transformOf = (s: Swatch, i: number) => {
    if (drag) {
      const axis = drag.axis === "x" ? "X" : "Y";
      if (s.id === drag.id) return `translate${axis}(${drag.delta}px)`;
      let shift = 0;
      if (drag.from < target && i > drag.from && i <= target) shift = -drag.size;
      if (drag.from > target && i >= target && i < drag.from) shift = drag.size;
      return shift ? `translate${axis}(${shift}px)` : "none";
    }
    const off = settle?.offsets[s.id];
    if (settle && off) return `translate${settle.axis === "x" ? "X" : "Y"}(${off}px)`;
    return "none";
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Space generates only while focus is inside the preview; every action also has a button
    <div
      tabIndex={-1}
      onKeyDown={onRootKey}
      className="relative h-[38rem] overflow-hidden bg-background text-foreground outline-none"
    >
      <style href="prism-css" precedence="medium">
        {CSS}
      </style>
      <div className="flex h-full flex-col gap-3 p-3 @xl:p-4">
        {/* toolbar */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
          <div className="drape-enter flex min-w-0 flex-1 items-baseline gap-2.5" style={at(0)}>
            <h2 className="font-heading text-[22px] leading-none font-bold tracking-[-0.02em] @xl:text-[26px]">
              Prism
            </h2>
            <span className="truncate font-mono text-[11px] text-muted-foreground tabular-nums">
              palette {String(gen + 1).padStart(3, "0")}
              {lockedCount ? ` · ${lockedCount} locked` : ""}
            </span>
          </div>
          <fieldset
            className="drape-enter order-last flex w-full min-w-0 flex-wrap gap-1 @3xl:order-none @3xl:w-auto"
            style={at(1)}
          >
            <legend className="sr-only">Harmony</legend>
            {HARMONIES.map((h) => {
              const on = harmony === h.key;
              return (
                <button
                  key={h.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setHarmony(h.key);
                    regenerate(h.key);
                  }}
                  className={cn(
                    "drape-press h-[30px] shrink-0 rounded-full px-3 text-[12.5px] font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    on
                      ? "bg-foreground text-background"
                      : "bg-muted text-foreground hover:bg-foreground/10",
                  )}
                >
                  {h.label}
                </button>
              );
            })}
          </fieldset>
          <div className="drape-enter flex items-center gap-1.5" style={at(2)}>
            <button
              type="button"
              onClick={exportPalette}
              className="drape-press inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-muted px-3 text-[13px] font-semibold text-foreground transition-colors outline-none hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Download className="size-4" />
              <span className="hidden @md:inline">Export</span>
            </button>
            <button
              type="button"
              onClick={() => regenerate()}
              className="drape-press inline-flex h-9 items-center gap-2 rounded-[10px] bg-primary px-3.5 text-[13px] font-semibold text-primary-foreground transition-colors outline-none hover:bg-primary/85 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Shuffle
                className="prism-spin size-4"
                style={{ transform: `rotate(${turns * 180}deg)` }}
              />
              Generate
              <kbd className="hidden rounded-[5px] border border-current/30 px-1 font-mono text-[10px] font-medium opacity-75 @3xl:inline">
                Space
              </kbd>
            </button>
          </div>
        </div>

        {/* swatch band */}
        <section
          ref={band}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a focus target so Space can generate from the keyboard
          tabIndex={0}
          aria-label="Palette. Press Space to generate new colours for unlocked swatches."
          className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[14px] outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background @xl:flex-row"
        >
          {swatches.map((s, i) => {
            const hex = hexOf(s);
            const fg = inkFor(s);
            const dragging = drag?.id === s.id;
            return (
              <div
                key={s.id}
                className={cn(
                  "prism-swatch prism-wipe group/sw relative flex min-h-0 min-w-0 flex-1 items-center gap-2 px-3 @xl:flex-col @xl:items-stretch @xl:justify-between @xl:px-3 @xl:py-3 @3xl:px-4 @3xl:py-4",
                  (snap || dragging) && "prism-snap",
                  dragging && "z-20 shadow-[0_10px_30px_rgba(0,0,0,0.28)]",
                  drag && !dragging && "z-10",
                )}
                style={
                  {
                    ...at(i),
                    background: hex,
                    color: fg,
                    transform: transformOf(s, i),
                  } as CSSProperties
                }
              >
                {/* tools */}
                <div
                  className={cn(
                    "prism-tools order-last flex items-center gap-0.5 @xl:order-none @xl:justify-between",
                    "@xl:opacity-0 @xl:group-hover/sw:opacity-100 @xl:group-focus-within/sw:opacity-100",
                    (s.locked || dragging) && "@xl:opacity-100",
                  )}
                >
                  <button
                    type="button"
                    ref={(el) => {
                      if (el) handles.current.set(s.id, el);
                      else handles.current.delete(s.id);
                    }}
                    aria-label={`Move ${nameOf(s)}. Drag, or use the arrow keys.`}
                    onPointerDown={(e) => onDown(e, s.id)}
                    onPointerMove={onMove}
                    onPointerUp={onUp}
                    onPointerCancel={onUp}
                    onKeyDown={(e) => onHandleKey(e, i)}
                    className={cn(
                      "grid size-9 touch-none place-items-center rounded-[8px] transition-colors outline-none hover:bg-current/10 focus-visible:ring-2 focus-visible:ring-current",
                      dragging ? "cursor-grabbing" : "cursor-grab",
                    )}
                  >
                    <GripVertical className="size-4 @xl:rotate-90" />
                  </button>
                  <button
                    type="button"
                    aria-pressed={s.locked}
                    aria-label={`${s.locked ? "Unlock" : "Lock"} ${nameOf(s)}`}
                    onClick={() => toggleLock(s.id)}
                    className={cn(
                      "drape-press grid size-9 place-items-center rounded-[8px] transition-colors outline-none hover:bg-current/10 focus-visible:ring-2 focus-visible:ring-current",
                      s.locked && "bg-current/15",
                    )}
                  >
                    <span key={String(s.locked)} className="prism-pop grid place-items-center">
                      {s.locked ? (
                        <Lock className="size-4" />
                      ) : (
                        <LockOpen className="size-4 opacity-70" />
                      )}
                    </span>
                  </button>
                </div>

                {/* label */}
                <div className="min-w-0 flex-1 @xl:flex-none">
                  <div className="relative inline-block">
                    <button
                      type="button"
                      onClick={() => copy(s)}
                      aria-label={`Copy ${hex}`}
                      className="drape-press -mx-1.5 rounded-[8px] px-1.5 font-mono text-[17px] leading-tight font-semibold tracking-[0.02em] transition-colors outline-none hover:bg-current/10 focus-visible:ring-2 focus-visible:ring-current @xl:text-[18px] @4xl:text-[21px]"
                    >
                      <Hex hex={hex} />
                    </button>
                    {copied === s.id ? (
                      <span
                        role="status"
                        className="prism-tip absolute bottom-full left-1/2 mb-1.5 rounded-full bg-[#111] px-2 py-0.5 font-mono text-[10.5px] whitespace-nowrap text-white dark:bg-white dark:text-[#111]"
                      >
                        Copied
                      </span>
                    ) : null}
                  </div>
                  <p className="truncate text-[12.5px] font-semibold opacity-80">{nameOf(s)}</p>
                  <p className="mt-1.5 hidden items-center gap-2.5 font-mono text-[10.5px] font-medium @sm:flex">
                    <Rating ratio={onWhite(s)} light />
                    <Rating ratio={onBlack(s)} light={false} />
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {/* preview card + hints */}
        <div className="drape-enter grid gap-3 @3xl:grid-cols-[minmax(0,1fr)_15rem]" style={at(4)}>
          <div
            className="prism-fill flex items-center gap-4 rounded-[14px] border p-3.5 @xl:p-4"
            style={{ background: hexOf(paper), color: hexOf(ink), borderColor: `${hexOf(ink)}22` }}
          >
            <span
              aria-hidden
              className="prism-fill grid size-10 shrink-0 place-items-center rounded-full text-[13px] font-bold"
              style={{ background: hexOf(a1), color: inkFor(a1) }}
            >
              HV
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] leading-tight font-bold">Harvest Valley co-op</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[12px] opacity-75">
                <span
                  className="prism-fill rounded-full px-2 py-px text-[10.5px] font-semibold"
                  style={{ background: hexOf(a3), color: inkFor(a3) }}
                >
                  Spring box
                </span>
                <span className="truncate">Ships Thursday</span>
              </p>
            </div>
            <div aria-hidden className="hidden h-10 items-end gap-1 @xl:flex">
              {[a1, a2, a3, ink, a2, a1].map((c, j) => (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed set of bars
                  key={j}
                  className="prism-bar prism-fill block w-2 rounded-t-[3px]"
                  style={{
                    background: hexOf(c),
                    height: `${[55, 80, 45, 100, 70, 60][j]}%`,
                    animationDelay: `${j * -0.45}s`,
                  }}
                />
              ))}
            </div>
            <span
              className="prism-fill inline-flex h-9 shrink-0 items-center rounded-[10px] px-3.5 text-[13px] font-semibold"
              style={{ background: hexOf(a2), color: inkFor(a2) }}
            >
              Order
            </span>
          </div>
          <ul className="hidden content-center gap-1.5 font-mono text-[11px] text-muted-foreground @3xl:grid">
            <li>
              <kbd className="rounded-[5px] border bg-muted px-1 text-foreground">Space</kbd>{" "}
              generate
            </li>
            <li>
              <kbd className="rounded-[5px] border bg-muted px-1 text-foreground">⋮⋮</kbd> drag or
              arrow keys to reorder
            </li>
            <li>click a code to copy it</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
