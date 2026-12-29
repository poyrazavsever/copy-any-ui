"use client";

import { type CSSProperties, type ReactNode, useId, useState } from "react";
import s from "./swim-school.module.css";
import { Standing, Swimmer, Wave } from "./swimmers";

const METRE = 145;
const TOP = 184;
const SHALLOW = 0.7;
const MAIN = 0.9;
const DEEP = 1.8;

/** Where the water comes to on somebody who stands in it. */
function reaches(depth: number, height: number) {
  const share = (depth * 100) / height;
  if (share <= 0.5) return "the top of the legs";
  if (share <= 0.62) return "the waist";
  if (share <= 0.73) return "the chest";
  if (share <= 0.8) return "the shoulders";
  return null;
}

function Pool({
  width,
  deepest,
  floor,
  children,
  label,
}: {
  width: number;
  deepest: number;
  floor: string;
  children: ReactNode;
  label: string;
}) {
  const id = useId();
  return (
    <svg viewBox={`0 0 ${width} ${TOP + deepest * METRE + 5}`} role="img" aria-label={label}>
      <clipPath id={id}>
        <path d={`M4 ${TOP - 20}H${width - 4}${floor}Z`} />
      </clipPath>
      <g clipPath={`url(#${id})`} fill="#35c4d6">
        <g transform={`translate(0 ${TOP})`}>
          <Wave width={width} depth={400} high={5} />
        </g>
      </g>
      {children}
      <g clipPath={`url(#${id})`} fill="#35c4d6" opacity="0.2">
        <g transform={`translate(0 ${TOP})`}>
          <Wave width={width} depth={400} high={5} />
        </g>
      </g>
      <path
        d={`M${width - 4} ${TOP - 26}${floor}V${TOP - 26}`}
        fill="none"
        stroke="#0b2550"
        strokeWidth="8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Water() {
  const [height, setHeight] = useState(115);
  const inMain = reaches(MAIN, height);
  const size = height / 100;

  const stand = (x: number, depth: number) => (
    <g transform={`translate(${x} ${TOP + depth * METRE - 4})`}>
      <g className={s.grow} style={{ transform: `scale(${size * METRE})` }}>
        <Standing />
      </g>
    </g>
  );

  return (
    <section className={s.water} id="water" aria-labelledby="water-title">
      <div className={s.waterHead}>
        <h2 id="water-title">Warm, and shallow enough to stand</h2>
        <div className={s.height}>
          <label htmlFor="swim-height">How tall is the swimmer?</label>
          <output htmlFor="swim-height">{height} cm</output>
          <input
            id="swim-height"
            type="range"
            min={95}
            max={190}
            step={5}
            value={height}
            aria-valuetext={`${height} centimetres`}
            onChange={(e) => setHeight(Number(e.target.value))}
            style={{ "--at": (height - 95) / 95 } as CSSProperties}
          />
        </div>
      </div>
      <div className={s.pools} data-run="false">
        <div>
          <div className={s.poolText}>
            <p className={s.degrees}>31°</p>
            <div>
              <h3>Teaching pool</h3>
              <p>0.7 m deep all over, 10 m long. Levels 1 to 3 and adult beginners.</p>
            </div>
          </div>
          <Pool
            width={420}
            deepest={SHALLOW}
            floor={`V${TOP + SHALLOW * METRE}H4`}
            label="The teaching pool from the side, the swimmer standing in it"
          >
            {stand(200, SHALLOW)}
          </Pool>
          <p className={s.reach2} aria-live="polite">
            At {height} cm the water comes to <b>{reaches(SHALLOW, height)}</b>.
          </p>
        </div>
        <div>
          <div className={s.poolText}>
            <p className={s.degrees}>28°</p>
            <div>
              <h3>Main pool</h3>
              <p>0.9 m at one end, 1.8 m at the other, 25 m long. Levels 4 to 6 and adults.</p>
            </div>
          </div>
          <Pool
            width={760}
            deepest={DEEP}
            floor={`V${TOP + DEEP * METRE}H620L330 ${TOP + MAIN * METRE}H4`}
            label="The main pool from the side, shallow on the left and deep on the right"
          >
            {inMain ? (
              stand(170, MAIN)
            ) : (
              <g transform={`translate(180 ${TOP + 2}) scale(${size * 0.82})`}>
                <Swimmer level={4} />
              </g>
            )}
            <g transform={`translate(660 ${TOP + 4}) scale(1.2)`}>
              <Swimmer level={6} />
            </g>
          </Pool>
          <p className={s.reach2} aria-live="polite">
            {inMain ? (
              <>
                At the shallow end it comes to <b>{inMain}</b>.
              </>
            ) : (
              <>
                Too deep to stand in comfortably, so <b>a teacher is in the water</b>.
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
