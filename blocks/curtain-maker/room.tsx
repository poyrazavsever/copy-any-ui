"use client";

import { type PointerEvent, useRef } from "react";
import s from "./curtain-maker.module.css";
import { clothOf, LININGS, mix, type Order, sky, sun } from "./shop";

/* The room is drawn in centimetres. The wall meets the floor at FLOOR, the eye is 150 cm up. */
const MID = 215;
const TOP = 26;
const FLOOR = 248;
const EYE = 520;
const VANISH = 300;
const STACK = 0.13;
const UNEVEN = [1, 0.86, 1.1, 0.94, 1.06, 0.9, 1.12, 0.97, 1.04, 0.88, 1.08, 0.95, 1.02, 0.91];

export type Pull = { top: number; hem: number; speed: number };

const r = (n: number) => Math.round(n * 10) / 10;

export const edgeOf = (width: number, drawn: number) =>
  width * (STACK + (0.5 - STACK) * Math.max(0, Math.min(1, drawn)));

/** Share of the glass that has no cloth in front of it. */
export function clear(width: number, drawn: number) {
  const glass = width / 2 - 25;
  return Math.max(0, Math.min(1, (width / 2 - edgeOf(width, drawn)) / glass));
}

/** Where a point of the floor, `depth` cm in front of the wall, lands in the picture. */
function floorPoint(x: number, depth: number) {
  const k = EYE / (EYE - depth);
  return `${r(VANISH + (x - VANISH) * k)} ${r(FLOOR - 150 + 150 * k)}`;
}

function lightOnFloor(x0: number, x1: number, low: number, high: number, time: number) {
  const { up, side } = sun(time);
  const lean = Math.cos(side) / Math.tan(up);
  if (up < 0.07 || lean <= 0.05 || x1 - x0 < 0.4) return "";
  const from = Math.min(low, 330 / lean);
  const to = Math.min(high, 330 / lean);
  if (to - from < 1) return "";
  const slide = -Math.sin(side) / Math.tan(up);
  const at = (x: number, h: number) => floorPoint(x + h * slide, h * lean);
  return `M${at(x0, from)}L${at(x1, from)}L${at(x1, to)}L${at(x0, to)}Z`;
}

/** Roofs across the street. 0,0 is the middle of the window sill. */
function Roofs({ day }: { day: number }) {
  const tone = (light: string, dark: string) => mix(dark, light, day * 1.15);
  const lamp = day < 0.42 ? "#ffc65c" : tone("#6f6578", "#2a2038");
  return (
    <>
      <path
        fill={tone("#bfc6d2", "#352a4a")}
        d="M-170 0V-62L-148-78L-124-62H-96L-74-80L-50-62H-14L8-76L32-62H66L88-79L112-62H140L156-72L170-62V0Z"
      />
      {/* Long terrace, seen from the side */}
      <path fill={tone("#8f8391", "#2b2039")} d="M-170-58H-34L-22-30H-170Z" />
      <path fill={tone("#ddd2c6", "#3a2c47")} d="M-170-30H-26V0H-170Z" />
      <path fill={tone("#a89a9c", "#332643")} d="M-128-76H-110V-54H-128ZM-62-76H-44V-54H-62Z" />
      <path
        fill={tone("#c77a55", "#4a2f45")}
        d="M-126-83H-121V-76H-126ZM-117-83H-112V-76H-117ZM-60-83H-55V-76H-60ZM-51-83H-46V-76H-51Z"
      />
      <path fill={lamp} d="M-104-22H-92V-4H-104ZM-60-22H-48V-4H-60Z" />
      {/* Gable house, light from the left */}
      <path fill={tone("#efe7dc", "#43324f")} d="M2 0V-40L36-74L70-40V0Z" />
      <path fill={tone("#a9553b", "#35223c")} d="M36-84L-6-42L2-37L36-71L70-37L78-42Z" />
      <path fill={lamp} d="M28-44H44V-22H28Z" />
      <path fill={tone("#a89a9c", "#332643")} d="M92-72H108V-44H92Z" />
      <path fill={tone("#c77a55", "#4a2f45")} d="M94-79H99V-72H94ZM102-79H107V-72H102Z" />
      <path fill={tone("#77697e", "#261b34")} d="M78-52H170V0H66V-24Z" />
      <path
        stroke={tone("#94879a", "#33263f")}
        strokeWidth="1"
        d="M75-42H170M71-32H170M67-22H170M66-12H170"
      />
    </>
  );
}

function Panel({
  order,
  pull,
  day,
  dark,
}: {
  order: Order;
  pull: Pull;
  day: number;
  dark: number;
}) {
  const { width, drop, lining, pleat } = order;
  const colour = clothOf(order.cloth).colour;
  const left = MID - width / 2;
  const hemY = TOP + drop;
  const base = Math.max(3, Math.round(width / 34));
  const folds = pleat === "pencil" ? Math.round(base * 1.6) : base;
  const packed = 1 - Math.max(0, Math.min(1, pull.top));

  const steps = Array.from({ length: folds }, (_, i) => UNEVEN[i % UNEVEN.length]);
  const sum = steps.reduce((a, b) => a + b, 0);
  const at = [0];
  for (const step of steps) at.push(at[at.length - 1] + step / sum);

  const bend = Math.max(0.55, Math.min(1.7, 1 + pull.speed * 0.45));
  const topEdge = edgeOf(width, pull.top);
  const hemEdge = edgeOf(width, pull.hem) + packed * 5;
  const tops = at.map((u) => r(left + topEdge * u ** bend));
  const hems = at.map((u) => r(left - packed * 3 + (hemEdge + packed * 3) * u ** bend));
  const sag = pleat === "wave" ? 5 : 3;
  const y1 = r(TOP + drop * 0.4);
  const y2 = r(TOP + drop * 0.6);
  const end = folds;

  let cloth = `M${tops[0]} ${TOP}L${tops[end]} ${TOP}C${tops[end]} ${y1} ${hems[end]} ${y2} ${hems[end]} ${hemY}`;
  for (let i = end; i > 0; i--) {
    cloth += `Q${r((hems[i] + hems[i - 1]) / 2)} ${hemY + sag} ${hems[i - 1]} ${hemY}`;
  }
  cloth += `C${hems[0]} ${y2} ${tops[0]} ${y1} ${tops[0]} ${TOP}Z`;

  const fold = (i: number) =>
    `M${tops[i]} ${TOP}H${tops[i + 1]}C${tops[i + 1]} ${y1} ${hems[i + 1]} ${y2} ${hems[i + 1]} ${hemY}Q${r(
      (hems[i] + hems[i + 1]) / 2,
    )} ${hemY + sag} ${hems[i]} ${hemY}C${hems[i]} ${y2} ${tops[i]} ${y1} ${tops[i]} ${TOP}Z`;

  const glass = glassOf(order);
  const bar = r(glass.y0 + (glass.y1 - glass.y0) * 0.36);
  const glow = lining === "dim" ? 0.5 * day : lining === "sheer" ? 0.42 * day : 0;

  return (
    <g id="cm-panel">
      <clipPath id="cm-cloth">
        <path d={cloth} />
      </clipPath>
      <path
        className={s.cloth}
        d={cloth}
        fill={colour}
        fillOpacity={lining === "sheer" ? 0.66 : 1}
      />
      <g opacity={r((0.62 + packed * 0.38) * 10) / 10}>
        {steps.map((_, i) => (
          <path key={`fold-${at[i]}`} d={fold(i)} fill="url(#cm-fold)" />
        ))}
      </g>
      {pleat === "pencil" && (
        <g fill="none" stroke="#2b1026" strokeOpacity="0.4" strokeWidth="0.7">
          {steps.map((_, i) => {
            const w = tops[i + 1] - tops[i];
            return (
              <path
                key={`tape-${at[i]}`}
                d={`M${r(tops[i] + w * 0.2)} ${TOP}v9M${r(tops[i] + w * 0.5)} ${TOP}v9M${r(tops[i] + w * 0.8)} ${TOP}v9`}
              />
            );
          })}
          <path d={`M${tops[0]} ${TOP + 9}H${tops[end]}`} />
        </g>
      )}
      {pleat === "pinch" && (
        <g fill="none" stroke="#2b1026" strokeOpacity="0.5" strokeWidth="0.9" strokeLinecap="round">
          {tops.slice(1).map((x, i) => (
            <path
              key={`pinch-${at[i]}`}
              d={`M${r(x - 3.4)} ${TOP}Q${r(x - 2.2)} ${TOP + 6} ${r(x - 1)} ${TOP + 10}M${r(x - 1)} ${TOP}V${TOP + 10}M${r(x + 1.4)} ${TOP}Q${x} ${TOP + 6} ${r(x - 1)} ${TOP + 10}`}
            />
          ))}
        </g>
      )}
      <path d={cloth} fill="#1d0a1a" fillOpacity={r(dark * 0.52 * 100) / 100} />
      {/* The panes shine through the cloth, the glazing bars stay as shadows. */}
      {glow > 0.01 && (
        <path
          clipPath="url(#cm-cloth)"
          fill={mix(colour, "#ffe9a8", 0.45)}
          fillOpacity={r(glow * 10) / 10}
          d={`M${glass.x0} ${glass.y0}H${MID - 2}V${bar - 2}H${glass.x0}ZM${glass.x0} ${bar + 2}H${MID - 2}V${glass.y1}H${glass.x0}Z`}
        />
      )}
      {pleat !== "wave" && (
        <g fill="none" stroke="var(--room-line)" strokeWidth="1.5">
          {tops.map((x, i) => (
            <circle key={`ring-${at[i]}`} cx={x} cy={TOP - 6} r="4.6" />
          ))}
        </g>
      )}
    </g>
  );
}

function glassOf({ width, drop }: Order) {
  return {
    x0: MID - width / 2 + 25,
    x1: MID + width / 2 - 25,
    y0: TOP + 16,
    y1: Math.min(TOP + drop - 18, 196),
  };
}

export function Room({
  order,
  pull,
  time,
  light,
  onPull,
}: {
  order: Order;
  pull: Pull;
  time: number;
  /** 0 to 1, how much light is in the room. */
  light: number;
  onPull: (change: number, done: boolean) => void;
}) {
  const hold = useRef<{ x: number; scale: number; way: number } | null>(null);
  const { day, up } = sun(time);
  const [high, low] = sky(time);
  const { width } = order;
  const glass = glassOf(order);
  const { x0, x1, y0, y1 } = glass;
  const bar = r(y0 + (y1 - y0) * 0.36);
  const edge = edgeOf(width, (pull.top + pull.hem) / 2);
  const openFrom = MID - width / 2 + edge;
  const openTo = MID + width / 2 - edge;
  const through = LININGS[order.lining].through;

  // Four panes: left and right of the post, above and below the bar.
  const panes = [
    [x0 + 2, MID - 2, FLOOR - y1, FLOOR - bar - 2],
    [MID + 2, x1 - 2, FLOOR - y1, FLOOR - bar - 2],
    [x0 + 2, MID - 2, FLOOR - bar + 2, FLOOR - y0],
    [MID + 2, x1 - 2, FLOOR - bar + 2, FLOOR - y0],
  ];
  const bright = panes
    .map(([a, b, lo, hi]) => lightOnFloor(Math.max(a, openFrom), Math.min(b, openTo), lo, hi, time))
    .join("");
  const veiled = panes
    .map(
      ([a, b, lo, hi]) =>
        lightOnFloor(a, Math.min(b, openFrom), lo, hi, time) +
        lightOnFloor(Math.max(a, openTo), b, lo, hi, time),
    )
    .join("");
  const beam = Math.min(1, up / 0.35);

  const start = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 430;
    if (Math.abs(x - MID) > width / 2 + 12) return;
    hold.current = {
      x: e.clientX,
      scale: 430 / box.width / (width * (0.5 - STACK)),
      way: x < MID ? 1 : -1,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const h = hold.current;
    if (!h) return;
    onPull((e.clientX - h.x) * h.scale * h.way, false);
    h.x = e.clientX;
  };
  const stop = () => {
    if (hold.current) onPull(0, true);
    hold.current = null;
  };

  return (
    <svg
      className={s.room}
      viewBox="0 0 430 320"
      role="img"
      aria-label={`A window over roofs with ${clothOf(order.cloth).name.toLowerCase()} curtains`}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={stop}
      onPointerCancel={stop}
    >
      <defs>
        <linearGradient id="cm-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={high} />
          <stop offset="0.8" stopColor={low} />
        </linearGradient>
        <linearGradient id="cm-fold">
          <stop offset="0" stopColor="#3a0f22" stopOpacity="0.42" />
          <stop offset="0.16" stopColor="#3a0f22" stopOpacity="0.16" />
          <stop offset="0.4" stopColor="#ffffff" stopOpacity="0.26" />
          <stop offset="0.62" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#3a0f22" stopOpacity="0.36" />
        </linearGradient>
        <linearGradient id="cm-beam" gradientUnits="userSpaceOnUse" x1="0" y1="250" x2="0" y2="330">
          <stop offset="0" stopColor="#fff4d4" />
          <stop offset="1" stopColor="#fff4d4" stopOpacity="0.62" />
        </linearGradient>
        <clipPath id="cm-glass">
          <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} />
        </clipPath>
      </defs>

      {/* Floor and skirting run on past the picture, the section cuts them off. */}
      <rect x="-1200" y={FLOOR} width="3600" height="200" fill="var(--room-floor)" />
      <path
        stroke="var(--room-gap)"
        strokeWidth="0.8"
        d={Array.from({ length: 41 }, (_, i) => {
          const x = VANISH + (i - 20) * 64;
          return `M${floorPoint(x, 0)}L${floorPoint(x, 230)}`;
        }).join("")}
      />
      {veiled && <path d={veiled} fill="url(#cm-beam)" fillOpacity={r(beam * through * 10) / 10} />}
      {bright && <path d={bright} fill="url(#cm-beam)" fillOpacity={r(beam * 9.2) / 10} />}
      <rect x="-1200" y={FLOOR - 13} width="3600" height="13" fill="var(--room-skirt)" />

      <g clipPath="url(#cm-glass)">
        <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="url(#cm-sky)" />
        <g transform={`translate(${MID} ${y1})`}>
          <Roofs day={day} />
        </g>
      </g>
      <g fill="none" stroke="var(--room-frame)">
        <rect x={x0 - 2.5} y={y0 - 2.5} width={x1 - x0 + 5} height={y1 - y0 + 5} strokeWidth="5" />
        <path strokeWidth="4" d={`M${MID} ${y0}V${y1}M${x0} ${bar}H${x1}`} />
      </g>
      <rect x={x0 - 12} y={y1 + 3} width={x1 - x0 + 24} height="6" fill="var(--room-frame)" />

      {order.pleat === "wave" ? (
        <rect
          x={MID - width / 2 - 3}
          y={TOP - 5}
          width={width + 6}
          height="5"
          fill="var(--room-line)"
        />
      ) : (
        <g fill="var(--room-line)">
          <rect x={MID - width / 2 - 6} y={TOP - 12} width={width + 12} height="4" />
          <circle cx={MID - width / 2 - 8} cy={TOP - 10} r="4.5" />
          <circle cx={MID + width / 2 + 8} cy={TOP - 10} r="4.5" />
        </g>
      )}
      <g className={s.grab}>
        <Panel order={order} pull={pull} day={day} dark={1 - light} />
        <use href="#cm-panel" transform={`translate(${MID * 2} 0) scale(-1 1)`} />
      </g>
    </svg>
  );
}
