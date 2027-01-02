"use client";

import s from "./apartment-building.module.css";
import { useHour } from "./home";
import { HourSlider } from "./hour-slider";
import { nightAt, smooth, sunAt } from "./sun";

/* From above, 20 units to the metre. The house stands along the bottom edge. */
const M = 20;
const W = 26.8 * M;
const D = 15 * M;
const HOUSE_HIGH = 16.5;

const trees = [
  { x: 5.2, y: 5.4, r: 2.3, high: 6 },
  { x: 20.6, y: 4.2, r: 2.7, high: 7 },
  { x: 16.9, y: 9.6, r: 1.6, high: 4 },
];
const beds = [
  { x: 1, y: 10.4, w: 3.2, h: 1.1 },
  { x: 1, y: 12.2, w: 3.2, h: 1.1 },
  { x: 5, y: 10.4, w: 3.2, h: 1.1 },
  { x: 5, y: 12.2, w: 3.2, h: 1.1 },
];
const notes = [
  {
    n: 1,
    x: 4.6,
    y: 9.5,
    title: "Four raised beds",
    text: "Three metres long each, shared out every March.",
  },
  {
    n: 2,
    x: 12.6,
    y: 4.6,
    title: "One long table",
    text: "Seats twelve, with a tap and a socket beside it.",
  },
  {
    n: 3,
    x: 24.2,
    y: 9.2,
    title: "A roof for cargo bikes",
    text: "Everyday bicycles go in the room on the ground floor.",
  },
  {
    n: 4,
    x: 20.6,
    y: 4.2,
    title: "Three young trees",
    text: "A field maple, a wild cherry and a serviceberry.",
  },
];

function Shadows() {
  const { shown } = useHour();
  const sun = sunAt(shown);
  const strength = smooth(sun.altitude, 0, 8);
  const move = (high: number) => [(-sun.x * high * M) / sun.slope, (-sun.y * high * M) / sun.slope];
  const [hx, hy] = move(HOUSE_HIGH);
  const r = (n: number) => Math.round(Math.max(-9000, Math.min(9000, n)));
  return (
    <>
      <g className={s.yardShadow} style={{ opacity: strength }}>
        {hy < 0 && <path d={`M0 ${D}L${r(hx)} ${r(D + hy)}H${r(W + hx)}L${W} ${D}z`} />}
        {trees.map((t) => {
          const [x, y] = move(t.high * 0.7);
          return (
            <path
              key={t.x}
              d={`M${t.x * M} ${t.y * M}l${r(x)} ${r(y)}`}
              strokeWidth={t.r * 2 * M}
            />
          );
        })}
      </g>
      <rect width={W} height={D} className={s.dusk} style={{ opacity: nightAt(sun) * 0.6 }} />
    </>
  );
}

export function Courtyard() {
  return (
    <section className={s.yard} id="courtyard" aria-labelledby="yard-title">
      <div className={s.yardText}>
        <h2 id="yard-title">Four hundred square metres with no cars in it</h2>
        <p>
          You walk in through the arch. The house shades part of the courtyard around midday, so we
          put the table as far from it as it goes. Move the hour and see.
        </p>
        <ol>
          {notes.map((n) => (
            <li key={n.n}>
              <h3>{n.title}</h3>
              <p>{n.text}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className={s.yardPicture}>
        <svg
          viewBox={`0 0 ${W} ${D + 26}`}
          role="img"
          aria-label="The courtyard from above, with trees, a long table, raised beds and a bicycle roof"
        >
          <defs>
            <clipPath id="lh-yard">
              <rect width={W} height={D} />
            </clipPath>
          </defs>
          <g clipPath="url(#lh-yard)">
            <rect width={W} height={D} fill="#9cc79f" />
            <path
              d={`M${11.9 * M} ${D}V${7.6 * M}Q${11.9 * M} ${6.6 * M} ${10.9 * M} ${6.6 * M}H${9.6 * M}V${2 * M}H${16.4 * M}V${6.6 * M}H${15.9 * M}Q${14.9 * M} ${6.6 * M} ${14.9 * M} ${7.6 * M}V${10.9 * M}H${W}V${13.3 * M}H${14.9 * M}V${D}z`}
              fill="#efe5da"
            />
            <path d={`M${0.4 * M} ${9.7 * M}H${11.9 * M}V${13.9 * M}H${0.4 * M}z`} fill="#efe5da" />
            {beds.map((b) => (
              <g key={`${b.x}-${b.y}`}>
                <rect x={b.x * M} y={b.y * M} width={b.w * M} height={b.h * M} fill="#a9684f" />
                <rect
                  x={b.x * M + 2.5}
                  y={b.y * M + 2.5}
                  width={b.w * M - 5}
                  height={b.h * M - 5}
                  fill="#5c4034"
                />
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <circle
                    key={i}
                    cx={b.x * M + 10 + i * 8.8}
                    cy={b.y * M + 11}
                    r={i % 2 ? 3.4 : 4.6}
                    fill={i % 2 ? "#8fc07f" : "#4f9166"}
                  />
                ))}
              </g>
            ))}
            <rect x={10.6 * M} y={3.55 * M} width={4.8 * M} height="6.5" fill="#c98b5e" />
            <rect x={10.6 * M} y={5.35 * M} width={4.8 * M} height="6.5" fill="#c98b5e" />
            <rect
              x={10.4 * M}
              y={4.05 * M}
              width={5.2 * M}
              height={1.1 * M}
              rx="2"
              fill="#dba673"
            />
            <Shadows />
            <rect x={21.2 * M} y={8.1 * M} width={5.2 * M} height={2.3 * M} fill="#1f4a3c" />
            <path
              d={Array.from(
                { length: 9 },
                (_, i) => `M${21.7 * M + i * 10.6} ${8.1 * M}v${2.3 * M}`,
              ).join("")}
              stroke="#396a58"
            />
            {trees.map((t) => (
              <g key={t.x}>
                <circle cx={t.x * M} cy={t.y * M} r={t.r * M} fill="#3f7d5f" />
                <circle cx={t.x * M + 4} cy={t.y * M + 5} r={t.r * M * 0.72} fill="#569673" />
                <circle cx={t.x * M + 7} cy={t.y * M + 9} r={t.r * M * 0.38} fill="#74ae87" />
              </g>
            ))}
          </g>
          <path
            d={`M0 ${D}h${11.9 * M}v26H0zM${14.9 * M} ${D}H${W}v26H${14.9 * M}z`}
            fill="#c98476"
          />
        </svg>
        <div aria-hidden="true">
          {notes.map((n) => (
            <span
              key={n.n}
              style={{
                left: `${((n.x * M) / W) * 100}%`,
                top: `${((n.y * M) / (D + 26)) * 100}%`,
              }}
            >
              {n.n}
            </span>
          ))}
        </div>
      </div>
      <div className={s.yardHours}>
        <HourSlider label="Hour of the day in the courtyard" />
      </div>
    </section>
  );
}
