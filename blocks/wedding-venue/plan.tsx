"use client";

import { memo, useEffect, useRef } from "react";
import { arrange, type Chair, type Fit, type Layout, type Table } from "./seating";
import { FIRST } from "./wedding";
import s from "./wedding-venue.module.css";

/** One metre is forty units. */
const M = 40;
const u = (n: number) => Math.round(n * M * 10) / 10;

type Tween<T> = { now: T; from: T; to: T; start: number; length: number };
type ChairTween = Tween<Chair> & { pull: number; pullFrom: number; pulls: boolean };

const chairAt = (c: Chair, pull: number) => {
  const rad = (c.a * Math.PI) / 180;
  const out = pull * 0.42;
  return `translate(${u(c.x + Math.cos(rad) * out)} ${u(c.y + Math.sin(rad) * out)}) rotate(${Math.round(c.a * 10) / 10})`;
};
const tableAt = (t: Table) => `translate(${u(t.x)} ${u(t.y)}) rotate(${Math.round(t.a * 10) / 10})`;
const tableBox = (t: Table) => ({
  x: u(-t.w / 2),
  y: u(-t.h / 2),
  width: u(t.w),
  height: u(t.h),
  rx: u(t.r),
});

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const glide = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const settle = (t: number) => 1 - (1 - t) ** 3;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const turn = (a: number, b: number, t: number) => a + (((((b - a) % 360) + 540) % 360) - 180) * t;
const same = (a: object, b: object) =>
  Object.entries(a).every(([k, v]) => v === (b as Record<string, number>)[k]);

const FIRST_PLAN = arrange(FIRST.guests, FIRST.layout);

/** Drawn once; afterwards the effect in Plan moves the furniture without React. */
const Furniture = memo(function Furniture() {
  return (
    <>
      <g data-chairs="" className={s.chairs}>
        {FIRST_PLAN.chairs.map((c, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: chair number i is always the same chair
          <use key={i} href="#wv-chair" transform={chairAt(c, 0)} />
        ))}
      </g>
      <g data-tables="" className={s.tables}>
        {FIRST_PLAN.tables.map((t, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: table number i is always the same table
          <rect key={i} transform={tableAt(t)} {...tableBox(t)} />
        ))}
      </g>
    </>
  );
});

function useGlide(guests: number, layout: Layout) {
  const svg = useRef<SVGSVGElement>(null);
  const state = useRef<{ chairs: ChairTween[]; tables: Tween<Table>[]; layout: Layout } | null>(
    null,
  );

  useEffect(() => {
    const chairEls = svg.current?.querySelector("[data-chairs]")?.children;
    const tableEls = svg.current?.querySelector("[data-tables]")?.children;
    if (!chairEls || !tableEls) return;
    if (!state.current) {
      const still = { start: 0, length: 0 };
      state.current = {
        chairs: FIRST_PLAN.chairs.map((c) => ({
          ...still,
          now: c,
          from: c,
          to: c,
          pull: 0,
          pullFrom: 0,
          pulls: false,
        })),
        tables: FIRST_PLAN.tables.map((t) => ({ ...still, now: t, from: t, to: t })),
        layout: FIRST.layout,
      };
    }
    const all = state.current;
    const next = arrange(guests, layout);
    const rebuilt = all.layout !== layout;
    all.layout = layout;
    const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const time = performance.now();
    const length = quiet ? 0 : rebuilt ? 1150 : 700;
    // The west end starts, the far end follows.
    const wait = (x: number) => (quiet || !rebuilt ? 0 : clamp(x / 26) * 320);

    all.chairs.forEach((c, i) => {
      const to = next.chairs[i];
      if (same(c.to, to)) return;
      const far = Math.hypot(to.x - c.now.x, to.y - c.now.y) > 1.6;
      Object.assign(c, {
        from: c.now,
        to,
        start: time + wait(to.x),
        length,
        pullFrom: c.pull,
        pulls: rebuilt || far,
      });
    });
    all.tables.forEach((t, i) => {
      const to = next.tables[i];
      if (same(t.to, to)) return;
      Object.assign(t, { from: t.now, to, start: time + wait(to.x), length });
    });

    let frame = 0;
    const step = (clock: number) => {
      let busy = false;
      const progress = (t: Tween<unknown>) => {
        const p = t.length ? clamp((clock - t.start) / t.length) : 1;
        if (p < 1) busy = true;
        return p;
      };
      all.chairs.forEach((c, i) => {
        if (c.now === c.to && c.pull === 0) return;
        const p = progress(c);
        const g = glide(clamp((p - 0.1) / 0.66));
        c.now =
          p === 1
            ? c.to
            : {
                x: mix(c.from.x, c.to.x, g),
                y: mix(c.from.y, c.to.y, g),
                a: turn(c.from.a, c.to.a, g),
              };
        // Out from the table, along with it, and tucked in at the end.
        const out = c.pulls ? 1 : 0;
        c.pull =
          p === 1
            ? 0
            : p < 0.72
              ? mix(c.pullFrom, out, settle(clamp(p / 0.18)))
              : mix(out, 0, settle((p - 0.72) / 0.28));
        chairEls[i].setAttribute("transform", chairAt(c.now, c.pull));
      });
      all.tables.forEach((t, i) => {
        if (t.now === t.to) return;
        const p = progress(t);
        const g = glide(clamp((p - 0.1) / 0.66));
        t.now =
          p === 1
            ? t.to
            : {
                x: mix(t.from.x, t.to.x, g),
                y: mix(t.from.y, t.to.y, g),
                w: mix(t.from.w, t.to.w, g),
                h: mix(t.from.h, t.to.h, g),
                r: mix(t.from.r, t.to.r, g),
                a: mix(t.from.a, t.to.a, g),
              };
        const el = tableEls[i];
        el.setAttribute("transform", tableAt(t.now));
        for (const [name, value] of Object.entries(tableBox(t.now)))
          el.setAttribute(name, String(value));
      });
      if (busy) frame = requestAnimationFrame(step);
    };
    if (quiet) step(time);
    else frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [guests, layout]);

  return svg;
}

/** A sliding barn door, standing open beside its gap in the wall. */
function Door({ x, y, side }: { x: number; y: number; side: 1 | -1 }) {
  return (
    <>
      <rect className={s.gap} x={x} y={y} width={80} height={14} />
      <rect className={s.door} x={x - 84} y={side > 0 ? y + 17 : y - 9} width={84} height={6} />
    </>
  );
}

export function Plan({
  guests,
  layout,
  fit,
  label,
}: {
  guests: number;
  layout: Layout;
  fit: Fit;
  label: string;
}) {
  const svg = useGlide(guests, layout);
  return (
    <div className={s.plan} role="img" aria-label={label} data-fit={fit}>
      <svg ref={svg} viewBox="-166 -28 1262 496" aria-hidden="true">
        <defs>
          <path
            id="wv-chair"
            d="M-9-8.5h13.500v17H-9a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2ZM6-9.500h3.500a1 1 0 0 1 1 1v17a1 1 0 0 1-1 1H6Z"
          />
          <pattern id="wv-boards" width="240" height="24" patternUnits="userSpaceOnUse">
            <path d="M0 .5h240M60 0v12M180 12v12" />
          </pattern>
        </defs>
        <path className={s.lean} d="M-154 32H0V408H-154Z" />
        <path className={s.hall} d="M-7-7H1087V447H-7Z" />
        <Door x={34} y={440} side={1} />
        <Door x={708} y={-14} side={-1} />
        <rect className={s.gap} x={-14} y={336} width={14} height={56} />

        <rect className={s.bar} x={14} y={128} width={28} height={184} />
        <text className={s.label} x={76} y={220}>
          Bar
        </text>
        <text className={`${s.label} ${s.store}`} x={-80} y={386}>
          Store
        </text>

        <g className={s.floor}>
          <rect x={768} y={100} width={192} height={240} />
          <rect className={s.boards} x={768} y={100} width={192} height={240} />
          <rect className={s.patch} x={768} y={193} width={192} height={54} />
          <text className={s.label} x={864} y={220}>
            Dance floor
          </text>
        </g>
        <g className={s.stage}>
          <rect x={968} y={112} width={104} height={216} />
          <text className={s.label} x={1020} y={220}>
            Band
          </text>
        </g>
        <Furniture />
      </svg>
    </div>
  );
}
