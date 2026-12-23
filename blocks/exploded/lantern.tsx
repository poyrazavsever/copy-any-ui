import type { ReactNode } from "react";
import s from "./exploded.module.css";

/*
 * The lantern, drawn part by part. Every part has its own origin: x = 0 is the axis, y = 0 the
 * centre of its top rim. Circles seen from above become ellipses with height K times their width.
 */

const K = 0.26;
const R = 215;
const n = (v: number) => Number(v.toFixed(2));
const range = (count: number) => Array.from({ length: count }, (_, i) => i);

/** Point on a horizontal circle; 90 degrees is the point nearest to the viewer. */
const at = (r: number, deg: number, y = 0) => {
  const a = (deg * Math.PI) / 180;
  return `${n(Math.cos(a) * r)} ${n(Math.sin(a) * r * K + y)}`;
};
const oval = (r: number, y = 0) =>
  `M${-r} ${y}A${r} ${n(r * K)} 0 1 1 ${r} ${y}A${r} ${n(r * K)} 0 1 1 ${-r} ${y}Z`;
const front = (r: number, y = 0) => `M${-r} ${y}A${r} ${n(r * K)} 0 0 0 ${r} ${y}`;
const back = (r: number, y = 0) => `M${-r} ${y}A${r} ${n(r * K)} 0 0 1 ${r} ${y}`;
/** Outer wall of a cylinder or a cone, from the rim down to the bottom edge. */
const wall = (r: number, h: number, r2 = r, y = 0) =>
  `M${-r} ${y}A${r} ${n(r * K)} 0 0 0 ${r} ${y}L${r2} ${y + h}A${r2} ${n(r2 * K)} 0 0 1 ${-r2} ${y + h}Z`;
/** Upright lines on the visible half of a wall. */
const flutes = (r: number, from: number, to: number, count: number, a = 0, b = 180, r2 = r) =>
  range(count + 1)
    .map((i) => {
      const deg = a + ((b - a) * i) / count;
      return `M${at(r, deg, from)}L${at(r2, deg, to)}`;
    })
    .join("");
const spokes = (r1: number, r2: number, count: number, turn = 0) =>
  range(count)
    .map((i) => `M${at(r1, turn + (360 * i) / count)}L${at(r2, turn + (360 * i) / count)}`)
    .join("");

export function Paint() {
  return (
    <defs>
      <linearGradient id="ex-side" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" className={s.low} />
        <stop offset="0.22" className={s.high} />
        <stop offset="0.5" className={s.mid} />
        <stop offset="1" className={s.low} />
      </linearGradient>
      <linearGradient id="ex-top" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" className={s.high} />
        <stop offset="0.55" className={s.mid} />
        <stop offset="1" className={s.low} />
      </linearGradient>
      <linearGradient id="ex-bowl" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" className={s.low} />
        <stop offset="0.7" className={s.mid} />
        <stop offset="1" className={s.low} />
      </linearGradient>
      <linearGradient id="ex-glass" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" className={s.glass} stopOpacity="0.2" />
        <stop offset="0.16" className={s.glass} stopOpacity="0.04" />
        <stop offset="0.84" className={s.glass} stopOpacity="0.03" />
        <stop offset="1" className={s.glass} stopOpacity="0.16" />
      </linearGradient>
      <radialGradient id="ex-glow">
        <stop offset="0" className={s.lit} stopOpacity="0.5" />
        <stop offset="0.5" className={s.lit} stopOpacity="0.17" />
        <stop offset="1" className={s.lit} stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

const SIDE = "url(#ex-side)";
const TOP = "url(#ex-top)";
const BOWL = "url(#ex-bowl)";

function Loop() {
  const wire = "M-196 0C-196 -78 -122 -112 0 -112S196 -78 196 0";
  const grip = "M-66 -107.5Q0 -116 66 -107.5";
  return (
    <>
      <path d={wire} className={s.tubeEdge} />
      <path d={wire} className={s.tube} />
      <path d={grip} className={s.gripEdge} />
      <path d={grip} className={s.grip} />
      <path
        className={s.fine}
        d={range(17)
          .map((i) => {
            const x = -64 + i * 8;
            const y = -111.8 + (x * x) / 1000;
            return `M${x - 2} ${n(y + 9)}L${x + 2} ${n(y - 9)}`;
          })
          .join("")}
      />
      {[-196, 196].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="4" rx="11" ry="13" fill={TOP} className={s.edge} />
          <ellipse cx={x} cy="4" rx="4.5" ry="5.5" className={s.hair} />
        </g>
      ))}
    </>
  );
}

function Cap() {
  return (
    <>
      <path d={wall(R, 26)} fill={SIDE} className={s.edge} />
      <path d={front(R, 19)} className={s.fine} />
      <path d={oval(R)} fill={TOP} className={s.edge} />
      <path d={oval(R - 8)} className={s.fine} />
      <path d={spokes(134, 184, 48)} className={s.slotEdge} />
      <path d={spokes(134, 184, 48)} className={s.slot} />
      <path d={oval(108)} className={s.hair} />
      <path d={oval(103)} className={s.fine} />
      <path d={oval(56, 3)} className={s.fine} />
      <path d={wall(48, 24, 50, -22)} fill={SIDE} className={s.edge} />
      <path d={flutes(48, -20, 1, 26, 4, 176, 50)} className={s.fine} />
      <path d={oval(48, -22)} fill={TOP} className={s.edge} />
      <path d={oval(39, -22)} className={s.fine} />
      <path d="M-9 -26.5A12 4.4 0 1 0 9 -26.5M0 -30V-23" className={s.glyph} />
    </>
  );
}

function Leds() {
  const chips = range(20).map((i) => {
    const deg = 9 + i * 18;
    return `M${at(112, deg - 3.6)}L${at(130, deg - 3.1)}L${at(130, deg + 3.1)}L${at(112, deg + 3.6)}Z`;
  });
  return (
    <>
      <ellipse cy="6" rx="250" ry="96" fill="url(#ex-glow)" />
      <path d={wall(152, 9)} fill={SIDE} className={s.edge} />
      <path d={`${oval(152)}${oval(84)}`} fillRule="evenodd" fill={TOP} className={s.edge} />
      <path d={back(84, 9)} className={s.fine} />
      <path d={`${oval(145)}${oval(103)}${oval(95)}`} className={s.fine} />
      <path d={spokes(95, 103, 20, 9)} className={s.fine} />
      <path d={chips.join("")} className={s.chips} />
      {[45, 135, 225, 315].map((deg) => {
        const [x, y] = at(141, deg).split(" ");
        return <ellipse key={deg} cx={x} cy={y} rx="4" ry="1.5" className={s.hair} />;
      })}
    </>
  );
}

function GlassBack() {
  return (
    <>
      <path d={flutes(192, 0, 92, 44, 180, 360)} className={s.ghost} />
      <path d={back(192, 92)} className={s.fine} />
      <ellipse cy="46" rx="190" ry="84" fill="url(#ex-glow)" className={s.bloom} />
    </>
  );
}

function GlassFront() {
  return (
    <>
      <path d={wall(196, 92)} fill="url(#ex-glass)" className={s.edge} />
      <path d={flutes(196, 5, 87, 60)} className={s.fine} />
      <path d={front(196, 5)} className={s.hair} />
      <path d={front(196, 87)} className={s.hair} />
      <path d={`${oval(196)}${oval(188)}`} fillRule="evenodd" className={s.rim} />
    </>
  );
}

function Dimmer() {
  return (
    <>
      <path d={back(186, 26)} className={s.fine} />
      <path d={wall(R, 32)} fill={SIDE} className={s.edge} />
      <path d={flutes(R, 5, 27, 96)} className={s.fine} />
      <path d={`${front(R, 5)}${front(R, 27)}`} className={s.hair} />
      <path d={`${oval(R)}${oval(186)}`} fillRule="evenodd" fill={TOP} className={s.edge} />
      <path d={oval(206)} className={s.fine} />
      <path d={spokes(192, 200, 72)} className={s.fine} />
      <path d={`M${at(190, 64)}L${at(203, 64)}`} className={s.mark} />
    </>
  );
}

function Cells() {
  const cells = [210, 330, 90].map((deg) => {
    const [x, y] = at(88, deg).split(" ").map(Number);
    return { deg, x, y };
  });
  return (
    <>
      <path d={wall(158, 9, 158, 82)} fill={SIDE} className={s.edge} />
      <path d={oval(158, 82)} fill={TOP} className={s.edge} />
      <path d={oval(150, 82)} className={s.fine} />
      {cells.map(({ deg, x, y }) => (
        <g key={deg} transform={`translate(${x} ${y})`}>
          <path d={wall(45, 82)} fill={SIDE} className={s.edge} />
          <path d={`${front(45, 7)}${front(45, 24)}${front(45, 66)}`} className={s.fine} />
          <path d={oval(45)} fill={TOP} className={s.edge} />
          <path d={oval(38)} className={s.fine} />
          <path d={wall(15, 5, 15, -5)} fill={SIDE} className={s.hair} />
          <path d={oval(15, -5)} fill={TOP} className={s.hair} />
          <text y="59" textAnchor="middle" className={s.print}>
            3.6 V
          </text>
        </g>
      ))}
    </>
  );
}

function Screws() {
  return [-190, 190].map((x) => (
    <g key={x} transform={`translate(${x} 0)`}>
      <path d="M-4 4V34L0 39L4 34V4" fill={SIDE} className={s.hair} />
      <path
        d={range(7)
          .map((i) => `M-5 ${10 + i * 4}L5 ${7.5 + i * 4}`)
          .join("")}
        className={s.hair}
      />
      <path d={wall(9, 5)} fill={SIDE} className={s.edge} />
      <path d={oval(9)} fill={TOP} className={s.edge} />
      <path d="M-4 0H4" className={s.hair} />
    </g>
  ));
}

function HousingBack() {
  return (
    <>
      <path d={oval(203)} fill={BOWL} className={s.edge} />
      <path d={back(196, 22)} className={s.fine} />
      <path d={back(190, 44)} className={s.fine} />
      <path d={flutes(203, 0, 46, 8, 200, 340, 190)} className={s.fine} />
    </>
  );
}

function HousingFront() {
  const r2 = 203;
  const h = 98;
  return (
    <>
      <path
        d={`M${-R} 0A${R} ${n(R * K)} 0 0 0 ${R} 0L${r2} ${h}A${r2} ${n(r2 * K)} 0 0 1 ${-r2} ${h}Z`}
        fill={SIDE}
        className={s.edge}
      />
      <path d={`${oval(R)}${oval(203)}`} fillRule="evenodd" fill={TOP} className={s.halfRim} />
      <path d={`${oval(R)}${oval(203)}`} className={s.edge} />
      <path d={`${front(R - 1, 8)}${front(206, 78)}`} className={s.hair} />
      <path d={flutes(R - 2, 18, 72, 22, 8, 54, 207)} className={s.fine} />
      <path d={flutes(R - 2, 18, 72, 22, 126, 172, 207)} className={s.fine} />
      <rect x="-21" y="102" width="42" height="15" rx="7.5" className={s.port} />
      <rect x="-14" y="107.5" width="28" height="4" rx="2" className={s.hair} />
      <path d="M44 110.5h.1M54 109.8h.1M64 108.9h.1M74 107.8h.1" className={s.dots} />
      <text x="0" y="88" textAnchor="middle" className={s.brand}>
        wick
      </text>
    </>
  );
}

export type Part = {
  id: string;
  /** Height of the part's rim in the closed and in the open lantern. */
  shut: number;
  open: number;
  art: ReactNode;
};

/** In painting order: the lower a part sits, the earlier it is drawn. */
export const parts: Part[] = [
  { id: "housing-back", shut: 552, open: 922, art: <HousingBack /> },
  { id: "screws", shut: 566, open: 838, art: <Screws /> },
  { id: "cells", shut: 566, open: 772, art: <Cells /> },
  { id: "housing", shut: 552, open: 922, art: <HousingFront /> },
  { id: "dimmer", shut: 520, open: 648, art: <Dimmer /> },
  { id: "glass-back", shut: 428, open: 458, art: <GlassBack /> },
  { id: "leds", shut: 440, open: 346, art: <Leds /> },
  { id: "glass", shut: 428, open: 458, art: <GlassFront /> },
  { id: "cap", shut: 402, open: 214, art: <Cap /> },
  { id: "loop", shut: 414, open: 126, art: <Loop /> },
];

/** x, y is the point on the part that the line touches; from is the moment it draws itself. */
export const labels = [
  { part: "loop", text: "Carry loop", x: 166, y: -70, from: 0.16 },
  { part: "cap", text: "Vented cap", x: 197, y: 6, from: 0.5 },
  { part: "leds", text: "Twenty LEDs", x: 137, y: 8, from: 0.6 },
  { part: "glass", text: "Reeded glass", x: 186, y: 48, from: 0.21 },
  { part: "dimmer", text: "Dimmer ring", x: 200, y: 26, from: 0.7 },
  { part: "cells", text: "Three cells", x: 112, y: 34, from: 0.8 },
  { part: "housing", text: "Cast housing", x: 196, y: 52, from: 0.27 },
];
