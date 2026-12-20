"use client";

import { type CSSProperties, useCallback, useEffect, useRef } from "react";
import { LAB_PRESETS, type LabPresetName } from "../motion-presets";

/** The rest of each character's values, as @drapeui/core's MOTION_PRESETS defines them. */
const EXTRA: Record<LabPresetName, { press: number; lift: number; overshoot: string }> = {
  calm: { press: 0.99, lift: 0, overshoot: "none" },
  lively: { press: 0.97, lift: -1, overshoot: "about 3%" },
  springy: { press: 0.94, lift: -2, overshoot: "about 13%" },
};

export interface SceneValues {
  fast: number;
  base: number;
  slow: number;
  ease: string;
  spring: string;
  stagger: number;
  distance: number;
  press: number;
}

export const valuesOf = (name: LabPresetName): SceneValues => ({
  ...LAB_PRESETS[name],
  press: EXTRA[name].press,
});

const varsOf = (v: SceneValues) =>
  ({
    "--dui-duration-fast": `${v.fast}ms`,
    "--dui-duration-base": `${v.base}ms`,
    "--dui-duration-slow": `${v.slow}ms`,
    "--dui-ease-out": v.ease,
    "--dui-ease-spring": v.spring,
    "--dui-stagger": `${v.stagger}ms`,
    "--dui-enter-distance": `${v.distance}px`,
    "--dui-press-scale": v.press,
  }) as CSSProperties;

/*
 * One small screen whose parts each use one motion token: a dot that travels (spring), rows
 * that arrive in turn (ease-out, stagger, distance), a switch (fast), a pressed button
 * (press scale) and a toast (spring). `data-on` plays it; `data-reset` jumps back without
 * animating, so it can play again.
 */
const css = `
.lab-scene [data-part] { transition-property: transform, opacity, background-color; }
.lab-scene[data-reset] [data-part] { transition: none !important; }
.lab-scene .lab-dot { transform: translateX(0); transition-duration: var(--dui-duration-slow); transition-timing-function: var(--dui-ease-spring); }
/* The dot rides on a strip as wide as the track, so 100% is the track's width. It stops at
   80%, leaving room to swing past without leaving the track. */
.lab-scene[data-on] .lab-dot { transform: translateX(calc((100% - 1.5rem) * 0.8)); }
.lab-scene .lab-row { opacity: 0; transform: translateY(var(--dui-enter-distance)); transition-duration: var(--dui-duration-base);
  transition-timing-function: var(--dui-ease-out); transition-delay: calc(var(--i) * var(--dui-stagger)); }
.lab-scene[data-on] .lab-row { opacity: 1; transform: none; }
.lab-scene .lab-knob { transition-duration: var(--dui-duration-fast); transition-timing-function: var(--dui-ease-out); }
.lab-scene[data-on] .lab-knob { transform: translateX(16px); }
.lab-scene .lab-switch { transition: background-color var(--dui-duration-fast) linear; }
.lab-scene[data-on] .lab-switch { background: var(--primary); }
.lab-scene .lab-press { transition-duration: var(--dui-duration-fast); transition-timing-function: var(--dui-ease-out); }
.lab-scene[data-pressed] .lab-press { transform: scale(var(--dui-press-scale)); }
.lab-scene .lab-toast { opacity: 0; transform: translateY(12px) scale(0.96); transition-duration: var(--dui-duration-slow);
  transition-timing-function: var(--dui-ease-spring); transition-delay: calc(var(--dui-duration-base) + 2 * var(--dui-stagger)); }
.lab-scene[data-on] .lab-toast { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) {
  .lab-scene [data-part] { transition-duration: 0s !important; transition-delay: 0s !important; }
  .lab-scene .lab-row { transform: none; }
  .lab-scene .lab-toast { transform: none; }
}
`;

/** Plays a scene and returns a function to play it again. */
function usePlay(ref: React.RefObject<HTMLDivElement | null>) {
  return useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.setAttribute("data-reset", "");
    el.removeAttribute("data-on");
    el.removeAttribute("data-pressed");
    void el.offsetWidth;
    el.removeAttribute("data-reset");
    el.setAttribute("data-pressed", "");
    setTimeout(() => el.removeAttribute("data-pressed"), 140);
    requestAnimationFrame(() => el.setAttribute("data-on", ""));
  }, [ref]);
}

export function Scene({
  name,
  label,
  values,
  showPlay = true,
  playRef,
}: {
  name: string;
  label?: string;
  values: SceneValues;
  showPlay?: boolean;
  playRef?: (play: () => void) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const play = usePlay(ref);
  const register = useRef(playRef);
  // Hand the play function up once, and play once shortly after the page opens.
  useEffect(() => {
    register.current?.(play);
    const t = setTimeout(play, 400);
    return () => clearTimeout(t);
  }, [play]);
  return (
    <div
      ref={ref}
      data-scene={name}
      className="lab-scene grid gap-4 rounded-2xl border bg-card p-5"
      style={varsOf(values)}
    >
      <style href="lab-scene" precedence="lab">
        {css}
      </style>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-heading text-lg font-semibold capitalize">{label ?? name}</p>
          <p className="text-xs text-muted-foreground">
            {values.fast}/{values.base}/{values.slow}ms · {values.distance}px
          </p>
        </div>
        {showPlay && (
          <button
            type="button"
            onClick={play}
            className="lab-press rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground"
            data-part=""
          >
            Play
          </button>
        )}
      </div>
      <div className="overflow-hidden rounded-full bg-muted p-1">
        <div data-part="" data-dot="" className="lab-dot">
          <div className="size-6 rounded-full bg-primary" />
        </div>
      </div>
      <ul className="grid gap-2">
        {["Ada joined the team", "Report exported", "Invoice #1042 paid"].map((t, i) => (
          <li
            key={t}
            data-part=""
            data-row={i}
            className="lab-row rounded-lg border px-3 py-2 text-sm"
            style={{ "--i": i } as CSSProperties}
          >
            {t}
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-sm">
          <span
            data-part=""
            className="lab-switch inline-flex h-5 w-9 items-center rounded-full bg-muted-foreground/30 p-0.5"
          >
            <span data-part="" className="lab-knob size-4 rounded-full bg-background shadow" />
          </span>
          Notifications
        </span>
        <span
          data-part=""
          data-toast=""
          className="lab-toast rounded-lg border bg-popover px-3 py-1.5 text-xs shadow-md"
        >
          Saved
        </span>
      </div>
    </div>
  );
}

export function Compare() {
  const plays = useRef<(() => void)[]>([]);
  return (
    <div className="grid gap-4">
      <button
        type="button"
        onClick={() => {
          for (const p of plays.current) p();
        }}
        className="justify-self-start rounded-md border px-3 py-1.5 text-sm font-medium"
      >
        Play all three
      </button>
      <div className="grid gap-4 md:grid-cols-3">
        {(["calm", "lively", "springy"] as const).map((n, i) => (
          <Scene
            key={n}
            name={n}
            values={valuesOf(n)}
            showPlay={false}
            playRef={(p) => {
              plays.current[i] = p;
            }}
          />
        ))}
      </div>
    </div>
  );
}

/** One character, large, with what it's for. */
export function Character({ name }: { name: LabPresetName }) {
  const v = valuesOf(name);
  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]">
      <Scene name={name} values={v} />
      <dl className="grid content-start gap-3 text-sm">
        {[
          ["Durations", `${v.fast} / ${v.base} / ${v.slow}ms`],
          ["Spring overshoot", EXTRA[name].overshoot],
          ["Entrance distance", `${v.distance}px`],
          ["Stagger", `${v.stagger}ms`],
          ["Press scale", String(v.press)],
          ["Hover lift", `${EXTRA[name].lift}px`],
        ].map(([k, val]) => (
          <div key={k} className="flex justify-between gap-4 border-b pb-2">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="font-medium">{val}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** The three springs as curves: where each overshoots and how fast it settles. */
export function Curves() {
  const W = 300;
  const H = 160;
  const pad = 20;
  const parse = (s: string) =>
    s
      .replace(/^linear\(|\)$/g, "")
      .split(",")
      .map(Number);
  const colors = {
    calm: "oklch(0.6 0.12 215)",
    lively: "oklch(0.62 0.16 150)",
    springy: "oklch(0.62 0.2 25)",
  };
  return (
    <div className="grid gap-4 rounded-2xl border bg-card p-6">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full max-w-2xl"
        role="img"
        aria-label="Spring curves of the three characters"
      >
        <line
          x1={pad}
          x2={W - pad}
          y1={pad + 20}
          y2={pad + 20}
          stroke="currentColor"
          strokeOpacity="0.15"
          strokeDasharray="3 3"
        />
        <line
          x1={pad}
          x2={W - pad}
          y1={H - pad}
          y2={H - pad}
          stroke="currentColor"
          strokeOpacity="0.2"
        />
        {(Object.keys(LAB_PRESETS) as LabPresetName[]).map((n) => {
          const pts = parse(LAB_PRESETS[n].spring);
          const d = pts
            .map((y, i) => {
              const x = pad + (i / (pts.length - 1)) * (W - 2 * pad);
              const yy = H - pad - y * (H - 2 * pad - 20);
              return `${i ? "L" : "M"}${x.toFixed(1)} ${yy.toFixed(1)}`;
            })
            .join(" ");
          return (
            <path key={n} d={d} fill="none" stroke={colors[n]} strokeWidth="2.5" data-curve={n} />
          );
        })}
      </svg>
      <ul className="flex flex-wrap gap-5 text-sm">
        {(Object.keys(LAB_PRESETS) as LabPresetName[]).map((n) => (
          <li key={n} className="flex items-center gap-2">
            <span className="h-1 w-5 rounded" style={{ background: colors[n] }} />
            <span className="capitalize">{n}</span>
            <span className="text-muted-foreground">overshoot {EXTRA[n].overshoot}</span>
          </li>
        ))}
      </ul>
      <p className="max-w-prose text-sm text-muted-foreground">
        The dashed line is the target. Calm reaches it and stops; lively goes a hair past and comes
        back; springy swings past and settles. Same duration, three temperaments.
      </p>
    </div>
  );
}

/** Anti-pattern: the same screen with durations three times as long and four times the distance. */
export function TooSlow() {
  const v: SceneValues = {
    ...valuesOf("lively"),
    fast: 400,
    base: 700,
    slow: 1200,
    stagger: 160,
    distance: 32,
  };
  return <Scene name="too-slow" label="Slow and far" values={v} />;
}

/** Anti-pattern: each part of one screen moves in a different character. */
export function Mixed() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Scene
        name="mixed-springy"
        label="The menu: springy"
        values={{ ...valuesOf("springy"), distance: 24 }}
      />
      <Scene name="mixed-calm" label="The cards: calm" values={valuesOf("calm")} />
      <Scene
        name="mixed-slow"
        label="The toast: slow"
        values={{ ...valuesOf("lively"), slow: 900, base: 500 }}
      />
    </div>
  );
}
