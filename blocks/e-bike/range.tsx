"use client";

import { useState } from "react";
import s from "./e-bike.module.css";
import { ASSIST, HILLS, loadWh, PLACES, perKm, rangeKm, reachKm, USABLE } from "./facts";

const K = 9;
const X = 470;
const Y = 400;

export function Range() {
  const [assist, setAssist] = useState(1);
  const [hills, setHills] = useState(1);
  const [kg, setKg] = useState(90);
  const wh = perKm(assist, hills, kg);
  const range = rangeKm(wh);
  const reach = reachKm(range);
  const inside = PLACES.filter((p) => p.km <= reach);
  const far = inside.at(-1);
  return (
    <section className={s.range} id="range" aria-labelledby="range-title">
      <div className={s.controls}>
        <h2 id="range-title">How far is there and back?</h2>
        <fieldset className={s.choice}>
          <legend>Help from the motor</legend>
          {ASSIST.map((a, i) => (
            <label key={a.name}>
              <input
                type="radio"
                name="assist"
                checked={assist === i}
                onChange={() => setAssist(i)}
              />
              <span>{a.name}</span>
            </label>
          ))}
        </fieldset>
        <fieldset className={s.choice}>
          <legend>The road</legend>
          {HILLS.map((h, i) => (
            <label key={h.name}>
              <input type="radio" name="hills" checked={hills === i} onChange={() => setHills(i)} />
              <span>{h.name}</span>
            </label>
          ))}
        </fieldset>
        <label className={s.slide}>
          <span>
            You and your bags weigh <output>{kg} kg</output>
          </span>
          <input
            type="range"
            min={50}
            max={130}
            step={10}
            value={kg}
            onChange={(e) => setKg(Number(e.target.value))}
          />
        </label>
        <p className={s.sum}>
          {ASSIST[assist].wh} for the motor + {HILLS[hills].wh} for the road + {loadWh(kg)} for the
          weight = {wh} watt-hours a kilometre. The battery gives you {USABLE}. An estimate: cold,
          wind and soft tyres take their share.
        </p>
      </div>
      <div className={s.map}>
        <svg viewBox="0 0 940 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <path
            className={s.sea}
            d="M610 0C590 60 640 110 600 170C570 215 520 250 520 300C520 345 575 350 610 390C650 436 640 500 700 540C770 586 760 660 820 700C860 728 870 770 866 800H940V0Z"
          />
          <path
            className={s.wood}
            d="M90 420C150 390 210 420 250 470C280 520 240 590 170 590C90 590 40 560 40 500C40 460 60 434 90 420ZM330 90C380 60 440 90 440 140C440 190 380 210 330 190C290 172 290 114 330 90ZM470 590C520 570 570 600 560 650C550 700 480 710 450 670C430 640 440 604 470 590Z"
          />
          <path
            className={s.river}
            d="M0 250C80 260 120 310 200 300C300 288 330 350 400 360C450 368 480 340 526 312"
          />
          <path
            className={s.road}
            d={`M${X} ${Y}L${X + 45} ${Y - 36}M${X} ${Y}C420 430 420 420 ${X - 81} ${Y + 54}S290 510 ${X - 243} ${Y + 126}S60 560 0 560M${X} ${Y}C480 440 540 460 ${X + 54} ${Y + 99}S600 520 ${X + 135} ${Y + 171}S600 700 ${X + 99} ${Y + 333}V800M${X} ${Y}C440 350 400 340 ${X - 126} ${Y - 99}S330 200 ${X - 153} ${Y - 261}S310 60 300 0`}
          />
          <circle cx={X} cy={Y} r={42 * K} className={s.reach} style={{ scale: reach / 42 }} />
          <circle cx={X} cy={Y} r={42 * K} className={s.reachLine} style={{ scale: reach / 42 }} />
          {PLACES.map((p) => (
            <g
              key={p.name}
              transform={`translate(${X + p.x * K} ${Y + p.y * K})`}
              className={s.place}
              data-in={p.km <= reach}
            >
              <circle r="7" />
              <text x="16" y="7">
                {p.name}
              </text>
            </g>
          ))}
          <g transform={`translate(${X} ${Y})`} className={s.shop}>
            <circle r="13" />
            <text x="-22" y="8">
              Our shop
            </text>
          </g>
        </svg>
        <p className={s.far} aria-live="polite">
          <b>{range} km</b>
          <span>
            on one charge.{" "}
            {far ? `${far.name} and back, ${far.km} km each way in a straight line.` : ""}
          </span>
        </p>
      </div>
    </section>
  );
}
