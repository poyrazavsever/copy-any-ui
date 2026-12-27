import { memo } from "react";
import { DRUM, PITCH, project, standing, through } from "./drum-shape";
import { Figure } from "./figure";
import { type Animal, POSES } from "./rig";
import s from "./zoetrope-hero.module.css";

/** The drum as a drawing. It is there before the canvas and stays when there is no WebGL. */
const U = 1000;
const n = (v: number) => String(Math.round(v * 10) / 10);
const point = (angle: number, y: number) => {
  const [a, b] = project(angle, y);
  return `${n(a * U)} ${n(-b * U)}`;
};
const steps = (from: number, to: number, count: number) =>
  Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
const sheet = (from: number, to: number, low: number, high: number, count = 24) =>
  `M${steps(from, to, count)
    .map((a) => point(a, high))
    .join("L")}L${steps(to, from, count)
    .map((a) => point(a, low))
    .join("L")}Z`;

const EDGE = 1.48;
const wall = sheet(-EDGE, EDGE, 0, DRUM.high, 40);
const lip = sheet(-EDGE, EDGE, DRUM.high - 0.012, DRUM.high, 40);
const band = sheet(-EDGE, EDGE, DRUM.bandFrom, DRUM.bandTo, 40);
const opening = `M${steps(-Math.PI, Math.PI, 72)
  .map((a) => point(a, DRUM.high))
  .join("L")}Z`;
const around = Array.from({ length: POSES }, (_, i) => i - POSES / 2);
const slot = (k: number) =>
  sheet(
    (k - DRUM.slotWide / 2) * PITCH,
    (k + DRUM.slotWide / 2) * PITCH,
    DRUM.slotFrom,
    DRUM.slotTo,
    2,
  );
const nearSlots = around
  .filter((k) => Math.abs(k * PITCH) < EDGE)
  .map(slot)
  .join("");
const farSlots = around
  .filter((k) => Math.abs(k * PITCH) > 1.6)
  .map(slot)
  .join("");
const farStrip = sheet(Math.PI / 2 + 0.1, (Math.PI * 3) / 2 - 0.1, 0, DRUM.strip, 40);
const window_ = sheet(-EDGE, EDGE, DRUM.slotFrom, DRUM.slotTo, 40);

/** Puts a field of 200 by 180 between two heights, around an angle. */
function pin(angle: number, low: number, high: number, wide: number) {
  const [x, y1] = project(angle, high);
  const [, y0] = project(angle, low);
  const w = wide * U;
  return `translate(${n(x * U - w / 2)} ${n(-y1 * U)}) scale(${(w / 200).toFixed(4)} ${(((y1 - y0) * U) / 180).toFixed(4)})`;
}

const outside = Array.from({ length: POSES }, (_, i) => i - 7.5).flatMap((i) => {
  const angle = (i * PITCH) / 2;
  const tall = DRUM.bandTo - DRUM.bandFrom;
  if (Math.abs(angle) > 1.25) return [];
  return [
    {
      pose: (i - 0.5 + 32) % POSES,
      at: pin(
        angle,
        DRUM.bandFrom + 0.006,
        DRUM.bandTo - 0.004,
        (tall * Math.cos(angle) * 200) / 186,
      ),
    },
  ];
});
const inside = around
  .filter((k) => Math.abs(k * PITCH) > 1.8)
  .map((k) => {
    const middle = project(k * PITCH, 0);
    const next = project((k + 0.5) * PITCH, 0);
    const last = project((k - 0.5) * PITCH, 0);
    return {
      pose: (((-k + 0) % POSES) + POSES) % POSES,
      x: middle[0],
      at: pin(k * PITCH, 0, DRUM.figure, Math.abs(next[0] - last[0])),
    };
  });
export const row = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((j) => {
  const { x, wide, far } = standing(j);
  const [, y1] = project(far, DRUM.figure);
  const [, y0] = project(far, 0);
  return {
    j,
    at: `translate(${n((x - wide / 2) * U)} ${n(-y1 * U)}) scale(${((wide * U) / 200).toFixed(4)} ${(((y1 - y0) * U) / 180).toFixed(4)})`,
  };
});
const rowFloor = `M${steps(-0.93, 0.93, 40)
  .map((x) => `${n(x * U)} ${n(-project(through(x).far, DRUM.strip)[1] * U)}`)
  .join("L")}L930 0L-930 0Z`;

export const Still = memo(function Still({ animal }: { animal: Animal }) {
  return (
    <svg
      className={s.still}
      viewBox={`-1200 ${-DRUM.top * U} 2400 ${(DRUM.top - DRUM.low) * U}`}
      aria-hidden="true"
    >
      <defs>
        {Array.from({ length: POSES }, (_, i) => `pose-${i}`).map((id, i) => (
          <g key={id} id={`sixteens-${id}`}>
            <Figure animal={animal} pose={i} />
          </g>
        ))}
        <clipPath id="sixteens-slots">
          <path d={nearSlots} />
        </clipPath>
        <clipPath id="sixteens-window">
          <path d={window_} />
        </clipPath>
      </defs>
      <path d={opening} className={s.inner} />
      <path d={farSlots} className={s.gap} />
      <path d={wall} className={s.wall} />
      <path d={lip} className={s.lip} />
      <path d={band} className={s.paper} />
      <g data-band>
        {outside.map(({ pose, at }) => (
          <use key={at} href={`#sixteens-pose-${pose}`} transform={at} />
        ))}
      </g>
      <g clipPath="url(#sixteens-slots)" data-slots>
        <path d={nearSlots} className={s.inner} />
        <path d={farStrip} className={s.paper} />
        {inside.map(({ pose, at }) => (
          <use key={at} href={`#sixteens-pose-${pose}`} transform={at} />
        ))}
      </g>
      <g clipPath="url(#sixteens-window)" data-row className={s.row}>
        <path d={window_} className={s.inner} />
        <path d={rowFloor} className={s.paper} />
        {row.map(({ j, at }) => (
          <use key={j} href={`#sixteens-pose-${(j + POSES) % POSES}`} transform={at} />
        ))}
      </g>
    </svg>
  );
});
