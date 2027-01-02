"use client";

import type { CSSProperties } from "react";
import s from "./apartment-building.module.css";
import { areaOf, type Flat, type Opening, patch, type Rect } from "./flats";
import { useHour } from "./home";
import { nightAt, sunAt } from "./sun";

/* Drawn in centimetres: 100 units are one metre. */
const C = 100;
const WALL = 34;

const box = (r: Rect) =>
  `M${Math.round(r.x * C)} ${Math.round(r.y * C)}h${Math.round(r.w * C)}v${Math.round(r.h * C)}h${Math.round(-r.w * C)}z`;

/** Door openings in the inner walls: where the gap starts, which way it runs, where the leaf hangs. */
type Door = { x: number; y: number; along: "x" | "y"; into: 1 | -1 };
const doors: Record<Flat["kind"]["id"], Door[]> = {
  one: [
    { x: 0.7, y: 3.3, along: "x", into: -1 },
    { x: 2.4, y: 3.42, along: "y", into: 1 },
    { x: 0.8, y: 5.5, along: "x", into: 1 },
    { x: 0, y: 4, along: "y", into: 1 },
  ],
  two: [
    { x: 2.5, y: 3.9, along: "x", into: -1 },
    { x: 3.7, y: 3.9, along: "x", into: -1 },
    { x: 2.5, y: 4.05, along: "y", into: -1 },
    { x: 3.6, y: 5.9, along: "x", into: 1 },
    { x: 6.4, y: 4.5, along: "y", into: -1 },
  ],
  three: [
    { x: 2.9, y: 3.2, along: "x", into: -1 },
    { x: 2.6, y: 3.28, along: "y", into: -1 },
    { x: 3.2, y: 5, along: "x", into: 1 },
    { x: 4.9, y: 3.7, along: "y", into: -1 },
    { x: 7.6, y: 3, along: "x", into: -1 },
    { x: 9.5, y: 3.1, along: "y", into: 1 },
    { x: 7.45, y: 5, along: "x", into: 1 },
    { x: 8.6, y: 5, along: "x", into: 1 },
  ],
};

const DOOR = 0.85;

function DoorMark({ d }: { d: Door }) {
  const x = d.x * C;
  const y = d.y * C;
  const w = DOOR * C;
  const leaf =
    d.along === "x"
      ? `M${x} ${y}v${d.into * w}A${w} ${w} 0 0 ${d.into > 0 ? 0 : 1} ${x + w} ${y}`
      : `M${x} ${y}h${d.into * w}A${w} ${w} 0 0 ${d.into > 0 ? 1 : 0} ${x} ${y + w}`;
  return (
    <>
      <path
        d={d.along === "x" ? `M${x} ${y}h${w}` : `M${x} ${y}v${w}`}
        className={s.planGap}
        strokeWidth={d.x === 0 || d.x === 6.4 || d.x === 4.9 ? WALL + 4 : 18}
      />
      <path d={leaf} className={s.planThin} />
    </>
  );
}

const Bed = ({ x, y, w }: { x: number; y: number; w: number }) => (
  <g transform={`translate(${x * C} ${y * C})`}>
    <rect width={w * C} height="205" rx="8" className={s.planItem} />
    <path d={`M0 72H${w * C}`} className={s.planThin} />
    <rect x="12" y="14" width={w * 50 - 18} height="42" rx="10" className={s.planThin} />
    <rect x={w * 50 + 6} y="14" width={w * 50 - 18} height="42" rx="10" className={s.planThin} />
  </g>
);

const Bath = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x * C} ${y * C})`}>
    <rect width="165" height="72" rx="8" className={s.planItem} />
    <rect x="8" y="8" width="149" height="56" rx="26" className={s.planThin} />
  </g>
);

const Sofa = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x * C} ${y * C})`}>
    <rect width="92" height="215" rx="12" className={s.planItem} />
    <path d="M26 20V195M26 107H92M4 20H92M4 195H92" className={s.planThin} />
  </g>
);

const Table = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x * C} ${y * C})`}>
    {[18, 88].map((left) => (
      <g key={left}>
        <rect x={left} y="-30" width="44" height="40" rx="10" className={s.planItem} />
        <rect x={left} y="80" width="44" height="40" rx="10" className={s.planItem} />
      </g>
    ))}
    <rect width="150" height="90" rx="8" className={s.planItem} />
  </g>
);

const Kitchen = ({ x, y, h }: { x: number; y: number; h: number }) => (
  <g transform={`translate(${x * C} ${y * C})`}>
    <rect width="62" height={h * C} className={s.planItem} />
    <rect x="12" y="24" width="38" height="52" rx="8" className={s.planThin} />
    {[0, 1].map((r) => (
      <g key={r}>
        <circle cx="20" cy={h * C - 70 + r * 32} r="10" className={s.planThin} />
        <circle cx="44" cy={h * C - 70 + r * 32} r="10" className={s.planThin} />
      </g>
    ))}
  </g>
);

const furniture: Record<Flat["kind"]["id"], React.ReactNode> = {
  one: (
    <>
      <Bed x={2.55} y={0.2} w={1.6} />
      <Bath x={2.72} y={4.68} />
      <Kitchen x={3.81} y={5.6} h={2.5} />
      <Table x={1.1} y={7.1} />
      <Sofa x={0.15} y={8.55} />
    </>
  ),
  two: (
    <>
      <Bed x={0.25} y={0.25} w={1.6} />
      <Bed x={4.7} y={0.25} w={1.5} />
      <Bath x={0.2} y={5.1} />
      <Kitchen x={0.17} y={6.1} h={2.7} />
      <Table x={1.75} y={6.9} />
      <Sofa x={5.3} y={7.6} />
    </>
  ),
  three: (
    <>
      <Bed x={2.9} y={0.25} w={1.6} />
      <Bed x={10.1} y={0.25} w={1.6} />
      <Bed x={10.1} y={5.9} w={1.6} />
      <Bath x={0.2} y={4.15} />
      <Bath x={10.05} y={4.15} />
      <g transform="translate(730 517) rotate(90)">
        <Kitchen x={0} y={0} h={2.4} />
      </g>
      <Table x={5.5} y={6.7} />
      <Sofa x={0.9} y={6.3} />
    </>
  ),
};

function windowPath(o: Opening, kind: Flat["kind"]) {
  const a = o.at * C;
  const w = o.w * C;
  if (o.wall === "end") return { line: `M0 ${a}v${w}`, x: true };
  const y = o.wall === "yard" ? 0 : kind.depth * C;
  return { line: `M${a} ${y}h${w}`, x: false };
}

export function Plan({ flat }: { flat: Flat }) {
  const { shown } = useHour();
  const sun = sunAt(shown);
  const { kind, mirrored } = flat;
  const w = kind.width;
  const pad = 0.55;
  const view = { w: w + pad * 2, h: 13.6 };
  const top = 12.9 - kind.depth - kind.outside.d - 0.1;
  const flip = mirrored ? `translate(${w * C} 0) scale(-1 1)` : undefined;
  const seen = (r: Rect) => (mirrored ? { ...r, x: w - r.x - r.w } : r);
  const shell = kind.notch
    ? `M0 0H${kind.notch.x * C}V${kind.notch.h * C}H${(kind.notch.x + kind.notch.w) * C}V0H${w * C}V${kind.depth * C}H0z`
    : `M0 0H${w * C}V${kind.depth * C}H0z`;
  const outside: Rect = {
    x: kind.outside.x,
    y: kind.depth + 0.17,
    w: kind.outside.w,
    h: kind.outside.d,
  };
  return (
    <div
      className={s.plan}
      style={{ "--plan-w": view.w, "--plan-h": view.h } as CSSProperties}
      key={flat.id}
    >
      <svg
        viewBox={`${-pad * C} ${Math.round(-top * C)} ${Math.round(view.w * C)} ${view.h * C}`}
        role="img"
        aria-label={`Plan of flat ${flat.id}: ${kind.rooms.map((r) => `${r.name} ${areaOf(r).toFixed(1)} square metres`).join(", ")}. The street is at the bottom.`}
      >
        <defs>
          {kind.rooms.map((r, i) => (
            <clipPath id={`lh-room-${i}`} key={`${r.name}-${r.x}-${r.y}`}>
              <path d={box(seen(r))} />
            </clipPath>
          ))}
        </defs>
        <g transform={flip}>
          <path d={shell} className={s.planFloor} />
          {kind.rooms
            .filter((r) => r.name === "Bath")
            .map((r) => (
              <path key={r.x} d={box(r)} className={s.planWet} />
            ))}
          <path d={box(outside)} className={s.planOutside} />
        </g>
        {kind.openings.map((o) => {
          const points = patch(flat, o, sun);
          return (
            points && (
              <g key={`${o.wall}-${o.at}`} clipPath={`url(#lh-room-${o.room})`}>
                <path
                  className={s.planSun}
                  style={{ opacity: Math.min(1, sun.altitude / 10) }}
                  d={`M${points.map(([x, y]) => `${Math.round(x * C)} ${Math.round(y * C)}`).join("L")}z`}
                />
              </g>
            )
          );
        })}
        <g transform={flip}>
          {furniture[kind.id]}
          <path d={kind.rooms.map(box).join("")} className={s.planInner} />
          {kind.id === "three" && <path d={`M${7.32 * C} ${5 * C}v0`} className={s.planInner} />}
          <path d={shell} className={s.planShell} strokeWidth={WALL} />
          {doors[kind.id].map((d) => (
            <DoorMark key={`${d.x}-${d.y}`} d={d} />
          ))}
          {kind.openings.map((o) => {
            const { line } = windowPath(o, kind);
            return (
              <g key={`${o.wall}-${o.at}`}>
                <path d={line} className={s.planGap} strokeWidth={WALL + 2} />
                <path d={line} className={s.planPane} strokeWidth={14} />
              </g>
            );
          })}
          <path d={box(outside)} className={s.planRail} />
        </g>
        <path
          d={`M${-pad * C} ${Math.round(-top * C)}h${Math.round(view.w * C)}v1360h${Math.round(-view.w * C)}z`}
          className={s.planDusk}
          style={{ opacity: nightAt(sun) * 0.16 }}
        />
        <path
          d={`M0 ${Math.round((13.6 - top) * C - 24)}h200m-200 -9v18m100 -18v18m100 -18v18`}
          className={s.planScale}
        />
      </svg>
      <div className={s.planNames} aria-hidden="true">
        {kind.rooms.map((r) => {
          const [x, y] = r.label;
          return (
            <span
              key={`${r.name}-${r.x}-${r.y}`}
              style={{
                left: `${(((mirrored ? w - x : x) + pad) / view.w) * 100}%`,
                top: `${((y + top) / view.h) * 100}%`,
              }}
            >
              {r.name === "Living and kitchen" ? "Living" : r.name}
              {areaOf(r) > 9 && <i>{areaOf(r).toFixed(1)} m²</i>}
            </span>
          );
        })}
        <span
          style={{
            left: `${((seen(outside).x + outside.w / 2 + pad) / view.w) * 100}%`,
            top: `${((outside.y + outside.h / 2 + top) / view.h) * 100}%`,
          }}
        >
          {kind.outside.name} <i>{areaOf({ w: outside.w, h: outside.h }).toFixed(1)} m²</i>
        </span>
        <em style={{ left: `${((pad + 2.15) / view.w) * 100}%` }}>2 metres</em>
      </div>
    </div>
  );
}
