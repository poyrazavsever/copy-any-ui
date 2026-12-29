"use client";

import { useEffect, useRef } from "react";
import { CUTS, isNesting, SEPTEMBER } from "./garden";
import s from "./garden-care.module.css";
import { useGarden } from "./store";

/** The plan is true to scale: 24 units are one metre, one module of 48 is two metres. */
const UNIT = 48;
const LAWN = { x: 240, top: 92, bottom: 332 };
const HEDGE = { x: 216, y: 12, deep: 40, top: 18, side: 7, right: 1080 };
const TOP_LENGTH = HEDGE.top * UNIT;
const TREES = [
  { x: 852, y: 168, r: 1 },
  { x: 968, y: 236, r: 1.08 },
  { x: 872, y: 298, r: 0.92 },
  { x: 962, y: 116, r: 0.86 },
  { x: 986, y: 346, r: 0.88 },
  { x: 770, y: 236, r: 0.9 },
];

const LANE = { from: LAWN.top + 8, to: LAWN.bottom - 8 };
const LANE_LENGTH = LANE.to - LANE.from;
const RADIUS = UNIT / 2;
const TURN = Math.PI * RADIUS;
const LEG = LANE_LENGTH + TURN;
const PARK = 96;

/** Where the mower is after driving `d` units from the start of stripe `first`. */
function drive(first: number, d: number) {
  const n = Math.floor(d / LEG);
  const lane = first + n;
  const rest = d - n * LEG;
  const down = lane % 2 === 0;
  const x = LAWN.x + lane * UNIT + RADIUS;
  if (rest <= LANE_LENGTH) {
    return { lane, x, y: down ? LANE.from + rest : LANE.to - rest, angle: down ? 180 : 0 };
  }
  const a = (rest - LANE_LENGTH) / RADIUS;
  const swing = Math.sin(a) * RADIUS;
  return {
    lane,
    x: x + RADIUS - Math.cos(a) * RADIUS,
    y: down ? LANE.to + swing : LANE.from - swing,
    angle: down ? 180 - (a * 180) / Math.PI : (a * 180) / Math.PI,
  };
}

const place = (p: { x: number; y: number; angle: number }) =>
  `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.angle.toFixed(1)})`;

const parked = (stripes: number) => place(drive(stripes, PARK));

/** Soft start and stop, steady walking pace between. */
const walk = (t: number) => {
  const e = 0.12;
  const v = 1 / (1 - e);
  if (t < e) return (v * t * t) / (2 * e);
  if (t > 1 - e) return 1 - (v * (1 - t) ** 2) / (2 * e);
  return v * (t - e / 2);
};

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export function Plan() {
  const { garden, month, visit, yours } = useGarden();
  const stripes = garden.lawn / 20;
  const hedges = garden.hedge / 2;
  const beds = garden.beds / 4;
  const wild = isNesting(month);
  const mows = (CUTS[month] ?? 0) > 0 && !yours.includes("mowing");
  const trims = (month === 1 || month === SEPTEMBER) && !yours.includes("hedge");
  const flowers = month >= 3 && month <= 9;
  const bare = month >= 10 || month <= 2;

  const root = useRef<SVGSVGElement>(null);
  const mower = useRef<SVGGElement>(null);
  const trimmer = useRef<SVGGElement>(null);
  const shaggy = useRef<SVGGElement>(null);
  const clipTop = useRef<SVGRectElement>(null);
  const clipSide = useRef<SVGRectElement>(null);
  const seen = useRef({ stripes, visit, month, played: false });

  useEffect(() => {
    const covers = [...(root.current?.querySelectorAll<SVGRectElement>("[data-cover]") ?? [])];
    const before = { ...seen.current };
    seen.current = { ...before, stripes, visit, month };

    const clipAt = (cut: number) => {
      const top = Math.min(cut, TOP_LENGTH);
      clipTop.current?.setAttribute("x", `${cut <= 0 ? 190 : HEDGE.x + top}`);
      const side = cut <= TOP_LENGTH ? -10 : cut - TOP_LENGTH;
      clipSide.current?.setAttribute("y", `${HEDGE.y + HEDGE.deep + side}`);
    };
    const settle = () => {
      for (const c of covers) c.setAttribute("height", "0");
      mower.current?.setAttribute("transform", parked(stripes));
      if (trimmer.current) trimmer.current.style.opacity = "0";
      if (shaggy.current) shaggy.current.style.opacity = wild ? "1" : "0";
      clipAt(0);
    };
    settle();

    const first = !before.played;
    const picked = visit !== before.visit;
    const grown = stripes > before.stripes;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || (!first && !picked && !grown)) {
      return;
    }
    const all = first || picked;
    const from = all ? 0 : before.stripes;
    const mowing = mows && stripes > from;
    const trimming = all && trims && hedges > 0;
    if (!mowing && !trimming) return;

    const count = stripes - from;
    const path = count * LEG + PARK;
    const mowTime = all ? 1300 + count * 360 : 500 + count * 460;
    const length = hedges * UNIT;
    const trimTime = 900 + length * 2.1;
    const grow = all ? 420 : 0;
    const wait = first ? 900 : 0;
    let frame = 0;
    let start = 0;

    const cover = (lane: number, y: number, bottom: number) => {
      const c = covers[lane];
      c?.setAttribute("y", `${y}`);
      c?.setAttribute("height", `${Math.max(0, bottom - y)}`);
    };

    const step = (now: number) => {
      if (!start) start = now + wait;
      const t = now - start;
      frame = requestAnimationFrame(step);
      if (t < 0) return;
      seen.current.played = true;
      const rise = grow ? Math.min(1, t / grow) : 1;
      const work = Math.max(0, t - grow);

      if (mowing) {
        const at = drive(from, walk(Math.min(1, work / mowTime)) * path);
        mower.current?.setAttribute("transform", place(at));
        for (let i = from; i < stripes; i++) {
          covers[i]?.setAttribute("opacity", `${rise}`);
          if (i > at.lane) cover(i, LAWN.top, LAWN.bottom);
          else if (i < at.lane) cover(i, LAWN.top, LAWN.top);
          else if (i % 2 === 0) cover(i, Math.min(LAWN.bottom, at.y + 14), LAWN.bottom);
          else cover(i, LAWN.top, Math.max(LAWN.top, at.y - 14));
        }
      }
      if (trimming && shaggy.current && trimmer.current) {
        const cut = walk(Math.min(1, work / trimTime)) * length;
        const over = cut - TOP_LENGTH;
        const turn = Math.min(1, Math.max(0, (over + 30) / 60));
        const x = over < 0 ? Math.min(HEDGE.x + cut, 1016) : 1016;
        const y = over < 0 ? 70 : Math.max(70, HEDGE.y + HEDGE.deep + over);
        shaggy.current.style.opacity = `${rise}`;
        clipAt(work > 0 ? cut : 0);
        trimmer.current.setAttribute("transform", `translate(${x} ${y}) rotate(${turn * 90})`);
        const gone = Math.max(0, (work - trimTime) / 260);
        trimmer.current.style.opacity = `${Math.max(0, Math.min(rise, 1 - gone))}`;
      }
      const end = grow + Math.max(mowing ? mowTime : 0, trimming ? trimTime + 280 : 0);
      if (t >= end) {
        cancelAnimationFrame(frame);
        settle();
      }
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [stripes, hedges, month, visit, wild, mows, trims]);

  const hedgeAt = (i: number) =>
    i < HEDGE.top
      ? `translate(${HEDGE.x + i * UNIT} ${HEDGE.y})`
      : `translate(${HEDGE.right} ${HEDGE.y + HEDGE.deep + (i - HEDGE.top) * UNIT}) rotate(90)`;

  return (
    <svg
      ref={root}
      className={s.plan}
      viewBox="0 0 1096 444"
      role="img"
      aria-label={`Your garden from above: ${garden.lawn} square metres of lawn, ${garden.hedge} metres of hedge, ${garden.beds} square metres of beds, ${garden.trees} trees.`}
    >
      <defs>
        <pattern id="gc-grass" width="24" height="30" patternUnits="userSpaceOnUse">
          <rect width="24" height="30" fill="#98c94d" />
          <path
            d="M5 12l-2-7M7 12l1-8M17 26l-2-7M19 26l2-7"
            stroke="#6fa336"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </pattern>
        <clipPath id="gc-shag">
          <rect ref={clipTop} x="190" y="-20" width="920" height="80" />
          <rect ref={clipSide} x="1020" y="42" width="90" height="420" />
        </clipPath>
        <g id="gc-flat">
          <rect width="48.5" height="40" fill="#14472f" />
          <rect width="48.5" height="27" fill="#1f6240" />
          <path
            d="M8 9l5 4M25 6l4 5M39 15l5-3M15 20l5-3M31 21l5 2"
            stroke="#3b8a56"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
        <g id="gc-rough">
          <g fill="#14472f">
            <circle cx="5" cy="38" r="9" />
            <circle cx="21" cy="40" r="11" />
            <circle cx="38" cy="38" r="9.5" />
          </g>
          <g fill="#1f6240">
            <rect y="4" width="48.5" height="30" />
            <circle cx="7" cy="4" r="10" />
            <circle cx="24" cy="2" r="11" />
            <circle cx="41" cy="5" r="9" />
          </g>
          <path
            d="M7-1l3 6M24-3l-3 7M40 1l4 5M14 20l5-4M33 22l-4-6M20 42l2-6"
            stroke="#3b8a56"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
        <g id="gc-poppy">
          <circle r="8.5" fill="#d42a17" />
          <circle r="2.8" fill="#14472f" />
        </g>
        <path
          id="gc-crown"
          d="M0-48c12-3 21 4 24 12 10-1 19 8 18 19 8 6 9 19 2 27 1 12-9 21-20 20-6 9-19 13-28 7-11 4-23-3-26-13-11-2-18-13-15-24-7-9-3-23 7-27 1-12 13-20 24-17 4-3 9-4 14-4z"
        />
        <g id="gc-person">
          <ellipse rx="16" ry="8.5" fill="#fff" />
          <circle r="11" cy="-1" fill="#f3f8ea" stroke="#14472f" strokeWidth="1.5" />
          <circle r="6" cy="-1" fill="#fff" stroke="#2f7d46" strokeWidth="2.5" />
        </g>
      </defs>

      {/* House, terrace and the only red parasol in the street */}
      <path d="M112 0h14v444h-14z" fill="#14472f" opacity=".2" />
      <rect x="112" width="96" height="444" fill="#f5f9ef" />
      <path
        d="M160 0v444M112 30h96M112 78h96M112 126h96M112 174h96M112 222h96M112 270h96M112 318h96M112 366h96M112 414h96"
        stroke="#d5e3c8"
        strokeWidth="1.5"
      />
      <path d="M112 0h12v444h-12z" fill="#14472f" opacity=".16" />
      <rect width="34" height="444" fill="#fff" />
      <rect x="34" width="78" height="444" fill="#e3ecd9" />
      <path d="M34 0v444M108 0v444" stroke="#b7cbaa" strokeWidth="2" />
      <g fill="#14472f">
        <rect x="54" y="92" width="34" height="50" />
        <rect x="54" y="300" width="34" height="50" />
      </g>
      <path d="M54 142l34-50v22l-19 28zM54 350l34-50v22l-19 28z" fill="#2f7d46" />
      <circle cx="168" cy="230" r="37" fill="#14472f" opacity=".18" />
      <g transform="translate(161 222)">
        <circle r="37" fill="#d42a17" />
        <path
          d="M0 0L-14.2-34.2A37 37 0 0 1 14.2-34.2ZM0 0L34.2-14.2A37 37 0 0 1 34.2 14.2ZM0 0L14.2 34.2A37 37 0 0 1-14.2 34.2ZM0 0L-34.2 14.2A37 37 0 0 1-34.2-14.2Z"
          fill="#fff"
        />
        <circle r="3.5" fill="#14472f" />
      </g>

      {/* Lawn: one stripe is 20 square metres */}
      {range(stripes).map((i) => (
        <g key={`stripe-${i}`} className={s.sprout}>
          <rect
            x={LAWN.x + i * UNIT}
            y={LAWN.top}
            width={UNIT + 0.4}
            height={LAWN.bottom - LAWN.top}
            fill={i % 2 ? "#bfe47f" : "#8abd43"}
          />
          <rect
            data-cover=""
            x={LAWN.x + i * UNIT}
            y={LAWN.top}
            width={UNIT + 0.4}
            height="0"
            fill="url(#gc-grass)"
          />
        </g>
      ))}

      {/* Beds: one square is 4 square metres */}
      {range(beds).map((i) => (
        <g key={`bed-${i}`} transform={`translate(${LAWN.x + i * UNIT} 372)`}>
          <g className={s.sprout}>
            <rect width="48.5" height="48" fill="#14472f" />
            <path
              d="M12 13l-5 5M12 13l6 4M35 11l-6 3M35 11l5 5M23 33l-7 2M23 33l6 5M40 36l5-4"
              stroke="#3b8a56"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <g className={s.season} style={{ opacity: flowers ? 1 : 0 }}>
              <use href="#gc-poppy" x="12" y="13" />
              <use href="#gc-poppy" x="35" y="11" />
              <use href="#gc-poppy" x="23" y="33" />
              <circle cx="40" cy="35" r="4" fill="#fff" />
              <circle cx="6" cy="37" r="4" fill="#fff" />
            </g>
          </g>
        </g>
      ))}

      <g ref={mower} transform={parked(stripes)}>
        <g className={s.season} style={{ opacity: mows && stripes ? 1 : 0 }}>
          <rect x="-15" y="-10" width="38" height="34" rx="6" fill="#14472f" opacity=".22" />
          <path d="M-19-13h6v10h-6zM13-13h6v10h-6zM-19 6h6v10h-6zM13 6h6v10h-6z" fill="#14472f" />
          <path d="M-10 14L-9 34M10 14L9 34M-9 33H9" stroke="#14472f" strokeWidth="3" />
          <rect x="-16" y="-17" width="32" height="34" rx="6" fill="#d42a17" />
          <circle r="7.5" fill="#fff" />
          <circle r="2.5" fill="#14472f" />
          <use href="#gc-person" y="39" />
        </g>
      </g>

      {/* Hedge: one block is 2 metres */}
      <g fill="#14472f" opacity=".2">
        <rect
          x={HEDGE.x + 6}
          y={HEDGE.y + 9}
          width={Math.min(hedges, HEDGE.top) * UNIT}
          height={hedges ? 40 : 0}
        />
      </g>
      {range(hedges).map((i) => (
        <g key={`hedge-${i}`} transform={hedgeAt(i)}>
          <use href="#gc-flat" className={s.sprout} />
        </g>
      ))}
      <g
        ref={shaggy}
        className={s.shaggy}
        clipPath="url(#gc-shag)"
        style={{ opacity: wild ? 1 : 0 }}
      >
        {range(hedges).map((i) => (
          <use key={`rough-${i}`} href="#gc-rough" transform={hedgeAt(i)} />
        ))}
      </g>
      {hedges > 5 && (
        <g
          className={s.season}
          transform={`translate(${HEDGE.x + 4.5 * UNIT} 30)`}
          style={{ opacity: wild ? 1 : 0 }}
        >
          <circle r="16" fill="#f5f9ef" />
          <circle r="11" fill="#14472f" />
          <g fill="#fff">
            <ellipse cx="-4" cy="-3" rx="3.4" ry="4.4" />
            <ellipse cx="4.5" cy="-2" rx="3.4" ry="4.4" />
            <ellipse cy="5" rx="4.4" ry="3.4" />
          </g>
        </g>
      )}
      <g ref={trimmer} style={{ opacity: 0 }}>
        <path d="M-9-2L-4-16M9-2L4-16" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <rect x="-7" y="-26" width="14" height="13" rx="3" fill="#d42a17" />
        <path d="M0-26V-68" stroke="#fff" strokeWidth="6" />
        <path d="M-5-31h10M-5-39h10M-5-47h10M-5-55h10M-5-63h10" stroke="#fff" strokeWidth="2.5" />
        <use href="#gc-person" />
      </g>

      {TREES.slice(0, garden.trees).map((t) => (
        <g key={`${t.x}-${t.y}`} transform={`translate(${t.x} ${t.y}) scale(${t.r})`}>
          <g className={s.sprout}>
            <use
              href="#gc-crown"
              x="9"
              y="12"
              fill="#14472f"
              className={s.season}
              style={{ opacity: bare ? 0.08 : 0.24 }}
            />
            <path
              d="M0 0L-26-22M0 0L22-28M0 0L32 12M0 0L-8 36M0 0L-34 12M-13-11L-14-32M11-14L4-36M16 6L24 28M-17 6L-26 28"
              stroke="#14472f"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <g className={s.season} style={{ opacity: bare ? 0 : 1 }}>
              <use href="#gc-crown" fill="#14472f" />
              <use href="#gc-crown" fill="#2f7d46" transform="translate(-5 -6) scale(.8)" />
              <use href="#gc-crown" fill="#4b9c5c" transform="translate(-11 -13) scale(.42)" />
            </g>
          </g>
          <g className={s.season} style={{ opacity: month >= 10 ? 1 : 0 }} fill="#d42a17">
            <circle cx="-38" cy="24" r="4" />
            <circle cx="-22" cy="42" r="3.5" />
            <circle cx="12" cy="46" r="4" />
            <circle cx="42" cy="26" r="3.5" />
            <circle cx="46" cy="-16" r="4" />
            <circle cx="-46" cy="-12" r="3.5" />
            <circle cx="20" cy="14" r="3.5" />
          </g>
        </g>
      ))}
    </svg>
  );
}
