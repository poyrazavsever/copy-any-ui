"use client";

import { type CSSProperties, useRef, useState } from "react";

/**
 * A two-handled range over a histogram of what's there: the bars inside the range fill
 * with colour and stand at full height, the bars outside fade and sink a little, so you see
 * how much you're keeping while you drag. Press anywhere on the track and the nearer handle
 * jumps there. Each handle is its own `role="slider"` whose limit is the other handle, with
 * arrows (Shift for ten steps), Page Up/Down, Home and End.
 */
const css = `
.drape-hist { position: relative; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.drape-hist__bars { display: flex; align-items: flex-end; gap: 2px; height: 5.5rem; }
.drape-hist__bar { flex: 1; min-width: 0; border-radius: 2px 2px 0 0; transform-origin: bottom; background: currentColor; opacity: 0.22; transform: scaleY(0.82);
  transition: transform var(--dui-duration-slow, 400ms) var(--dui-ease-out, ease-out), opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out),
    background-color var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out);
  transition-delay: calc(var(--k, 0) * 3ms); }
.drape-hist__bar[data-in] { background: var(--hist-accent, var(--primary, currentColor)); opacity: 1; transform: scaleY(1); }
.drape-hist__track { position: relative; container-type: inline-size; height: 2.5rem; cursor: pointer; }
.drape-hist__rail { position: absolute; left: 0; right: 0; top: 50%; height: 4px; margin-top: -2px; border-radius: 9999px; background: currentColor; opacity: 0.15; }
.drape-hist__fill { position: absolute; left: 0; right: 0; top: 50%; height: 4px; margin-top: -2px; border-radius: 9999px; transform-origin: left;
  background: var(--hist-accent, var(--primary, currentColor)); transform: translateX(var(--lo)) scaleX(var(--w)); }
.drape-hist__lane { position: absolute; top: 0; bottom: 0; left: 0; width: 0; pointer-events: none; }
.drape-hist__thumb { position: absolute; top: 50%; left: 0; translate: -50% -50%; pointer-events: auto; cursor: grab; outline: none;
  transition: scale var(--dui-duration-base, 200ms) var(--dui-ease-spring, cubic-bezier(0.34, 1.4, 0.64, 1)), box-shadow var(--dui-duration-base, 200ms) ease-out; }
.drape-hist__thumb:focus-visible { box-shadow: 0 0 0 2px var(--background, #fff), 0 0 0 4px var(--ring, #888); }
.drape-hist__thumb[data-active] { scale: 1.2; cursor: grabbing; }
.drape-hist[data-glide] .drape-hist__lane, .drape-hist[data-glide] .drape-hist__fill { transition: transform var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
@media (prefers-reduced-motion: reduce) {
  .drape-hist__bar, .drape-hist[data-glide] .drape-hist__lane, .drape-hist[data-glide] .drape-hist__fill { transition: none; }
}
`;

const r3 = (n: number) => Math.round(n * 1000) / 1000;

export function RangeHistogram({
  data,
  value,
  onChange,
  min,
  max,
  step = 1,
  minGap = step,
  labels = ["Minimum", "Maximum"],
  valueText = String,
  className = "",
}: {
  /** Counts per bucket, spread evenly from min to max. */
  data: number[];
  value: [number, number];
  onChange: (v: [number, number]) => void;
  min: number;
  max: number;
  step?: number;
  minGap?: number;
  labels?: [string, string];
  valueText?: (v: number) => string;
  className?: string;
}) {
  const [lo, hi] = value;
  const [active, setActive] = useState<0 | 1 | null>(null);
  const [glide, setGlide] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const range = max - min;
  const pct = (v: number) => ((v - min) / range) * 100;
  const top = Math.max(...data, 1);
  const snap = (v: number) => Math.round((v - min) / step) * step + min;

  const set = (which: 0 | 1, v: number) => {
    const s = snap(v);
    if (which === 0) onChange([Math.max(min, Math.min(s, hi - minGap)), hi]);
    else onChange([lo, Math.min(max, Math.max(s, lo + minGap))]);
  };
  const at = (clientX: number) => {
    const r = track.current?.getBoundingClientRect();
    if (!r) return min;
    return min + Math.max(0, Math.min(1, (clientX - r.left) / r.width)) * range;
  };

  const thumb = (which: 0 | 1) => {
    const v = which === 0 ? lo : hi;
    return (
      <div
        className="drape-hist__lane"
        style={{ transform: `translateX(calc(${r3(pct(v))} * 1cqw))` }}
      >
        <span
          role="slider"
          tabIndex={0}
          aria-label={labels[which]}
          aria-valuemin={which === 0 ? min : lo + minGap}
          aria-valuemax={which === 0 ? hi - minGap : max}
          aria-valuenow={v}
          aria-valuetext={valueText(v)}
          data-active={active === which ? "" : undefined}
          className="drape-hist__thumb block size-5 rounded-full border-2 bg-background shadow-md"
          style={{ borderColor: "var(--hist-accent, var(--primary))" }}
          onPointerDown={(e) => {
            e.stopPropagation();
            if (e.button !== 0) return;
            track.current?.setPointerCapture(e.pointerId);
            setActive(which);
            setGlide(false);
          }}
          onKeyDown={(e) => {
            const by = e.shiftKey ? step * 10 : step;
            const map: Record<string, number> = {
              ArrowRight: v + by,
              ArrowUp: v + by,
              ArrowLeft: v - by,
              ArrowDown: v - by,
              PageUp: v + step * 10,
              PageDown: v - step * 10,
              Home: min,
              End: max,
            };
            if (e.key in map) {
              e.preventDefault();
              setGlide(true);
              set(which, map[e.key]);
            }
          }}
        />
      </div>
    );
  };

  return (
    <div className={`drape-hist ${className}`} data-glide={glide ? "" : undefined}>
      <style href="drapeui-range-histogram" precedence="drapeui">
        {css}
      </style>
      <div className="drape-hist__bars" aria-hidden>
        {data.map((c, i) => {
          const center = min + ((i + 0.5) / data.length) * range;
          return (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: buckets are positional
              key={i}
              className="drape-hist__bar"
              data-in={center >= lo && center <= hi ? "" : undefined}
              style={
                {
                  height: `${r3((Math.max(c, top * 0.04) / top) * 100)}%`,
                  "--k": i,
                } as CSSProperties
              }
            />
          );
        })}
      </div>
      <div
        ref={track}
        className="drape-hist__track"
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          const v = at(e.clientX);
          const which = Math.abs(v - lo) <= Math.abs(v - hi) ? 0 : 1;
          e.currentTarget.setPointerCapture(e.pointerId);
          setActive(which);
          setGlide(true);
          set(which, v);
          (
            e.currentTarget.querySelectorAll<HTMLElement>("[role=slider]")[which] as
              | HTMLElement
              | undefined
          )?.focus();
        }}
        onPointerMove={(e) => {
          if (active === null) return;
          setGlide(false);
          set(active, at(e.clientX));
        }}
        onPointerUp={() => setActive(null)}
        onPointerCancel={() => setActive(null)}
      >
        <span className="drape-hist__rail" />
        <span
          className="drape-hist__fill"
          style={{ "--lo": `${r3(pct(lo))}%`, "--w": r3((hi - lo) / range) } as CSSProperties}
        />
        {thumb(0)}
        {thumb(1)}
      </div>
    </div>
  );
}
