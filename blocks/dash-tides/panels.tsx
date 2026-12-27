"use client";

import { memo } from "react";
import s from "./dash-tides.module.css";
import {
  type Berth,
  berths,
  best,
  clock,
  days,
  HOURS,
  height,
  lasting,
  moonAt,
  spans,
  turns,
  windAt,
} from "./tide";

/* ---------- the week, one wave across seven tabs ---------- */

const wave = (day: number) => {
  let d = "";
  for (let q = 0; q <= 48; q++)
    d += `${q ? "L" : "M"}${((q / 48) * 100).toFixed(1)} ${(40 - height(day * 24 + q / 2) * 6.2).toFixed(1)}`;
  return d;
};

export const Week = memo(function Week({ day, pick }: { day: number; pick: (d: number) => void }) {
  return (
    <fieldset className={s.week}>
      <legend className={s.hidden}>Day</legend>
      {days.map((name, d) => {
        const high = turns(d * 24, d * 24 + 24).filter((e) => e.high);
        const top = high.reduce((a, b) => (b.h > a.h ? b : a));
        return (
          <label key={name} className={s.day}>
            <input type="radio" name="tide-day" checked={d === day} onChange={() => pick(d)} />
            <span className={s.dayName}>
              <b>{name.slice(0, 3)}</b> {15 + d}
              <span className={s.hidden}> March, highest water</span>
            </span>
            <span className={s.dayTop}>{top.h.toFixed(1)} m</span>
            <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
              <path d={wave(d)} />
            </svg>
          </label>
        );
      })}
    </fieldset>
  );
});

/* ---------- when the boat fits ---------- */

type WindowsProps = {
  day: number;
  need: number;
  draught: number;
  boat: Berth | null;
  setDraught: (v: number) => void;
  go: (t: number) => void;
};

export const Windows = memo(function Windows(props: WindowsProps) {
  const { day, need, draught, boat, setDraught, go } = props;
  const from = day * 24;
  const list = spans(need, from, from + 24);
  const star = best(list);
  const later = list.length ? undefined : spans(need, from + 24, HOURS)[0];
  return (
    <div className={s.panel}>
      <h2>{boat ? `${boat.name} can sail` : "Your boat can sail"}</h2>
      <ul className={s.windows}>
        {list.map((w) => (
          <li key={w.from}>
            <button type="button" onClick={() => go(Math.min(w.from + 0.01, w.to))}>
              <span className={s.times}>
                {clock(w.from)} to {w.to >= from + 24 ? "24:00" : clock(w.to)}
              </span>
              <span className={s.facts}>
                {lasting(w.to - w.from)}, {Math.round(windAt((w.from + w.to) / 2).knots)} kn
                {w === star && <em>Best light</em>}
              </span>
            </button>
          </li>
        ))}
        {!list.length && (
          <li className={s.none}>
            Not enough water on {days[day]}.{" "}
            {later
              ? `Next chance ${days[Math.floor(later.from / 24)]}, ${clock(later.from)}.`
              : "Nor later this week."}
          </li>
        )}
      </ul>
      <label className={s.draught}>
        <span>
          Draught <b>{draught.toFixed(1)} m</b>
        </span>
        <span>needs {need.toFixed(1)} m of tide</span>
        <input
          type="range"
          min="0.4"
          max="3.6"
          step="0.1"
          value={draught}
          aria-valuetext={`${draught.toFixed(1)} metres, needs ${need.toFixed(1)} metres of tide`}
          onChange={(e) => setDraught(Number(e.target.value))}
        />
      </label>
    </div>
  );
});

/* ---------- the harbour cut open ---------- */

const PX = 13;
const COL = 100;
const FLOOR = 164;
const yOf = (m: number) => FLOOR - (m + 2.4) * PX;

function Boat({ b, x, y, on }: { b: Berth; x: number; y: number; on: boolean }) {
  const w = b.beam * PX * 0.72;
  const d = b.draught * PX;
  const free = 11 + b.beam * 2;
  return (
    <g transform={`translate(${x} ${y.toFixed(2)})`} data-on={on} className={s.boat}>
      {b.mast > 0 ? (
        <path
          className={s.mast}
          d={`M${-w} ${-free}L0 ${-b.mast * PX}L${w} ${-free}M0 ${-free}V${-b.mast * PX}`}
        />
      ) : (
        <path className={s.cabin} d={`M${-w * 0.6} ${-free}l3 -13h${w * 1.2 - 6}l3 13z`} />
      )}
      <path
        d={`M${-w} ${-free}H${w}C${w} -2 ${w * 0.7} ${d * 0.45} 3 ${d * 0.6}L2 ${d}H-2L-3 ${d * 0.6}C${-w * 0.7} ${d * 0.45} ${-w} -2 ${-w} ${-free}Z`}
      />
    </g>
  );
}

export function Berths(props: { t: number; boat: Berth | null; pick: (b: Berth) => void }) {
  const h = height(props.t);
  const level = yOf(h);
  const afloat = berths.filter((b) => h - b.bed > b.draught).length;
  let bed = `M0 ${FLOOR + 6}`;
  berths.forEach((b, i) => {
    bed += `L${i * COL + (i ? 12 : 0)} ${yOf(b.bed)}H${(i + 1) * COL - (i < 5 ? 12 : 0)}`;
  });
  return (
    <div className={s.panel}>
      <h2>
        {afloat === 6 ? "All six afloat" : `${afloat} of 6 afloat`}{" "}
        <span>Water under each keel</span>
      </h2>
      <div className={s.cut}>
        <svg viewBox={`0 0 ${COL * 6} ${FLOOR + 6}`} preserveAspectRatio="none" aria-hidden="true">
          <rect className={s.sea} y={level} width={COL * 6} height={FLOOR + 6 - level} />
          <path className={s.bed} d={`${bed}V${FLOOR + 6}Z`} />
        </svg>
        <ul>
          {berths.map((b) => {
            const under = h - b.bed - b.draught;
            return (
              <li key={b.name}>
                <button
                  type="button"
                  aria-pressed={props.boat === b}
                  onClick={() => props.pick(b)}
                  aria-label={`${b.name}, draught ${b.draught} metres, ${under > 0 ? `${under.toFixed(1)} metres under the keel` : "on the mud"}`}
                >
                  <svg viewBox={`0 0 ${COL} ${FLOOR + 6}`} aria-hidden="true">
                    <Boat
                      b={b}
                      x={COL / 2}
                      y={Math.min(level, yOf(b.bed + b.draught))}
                      on={props.boat === b}
                    />
                  </svg>
                  <b>{b.name}</b>
                  <span>{under > 0 ? `${under.toFixed(1)} m` : "Dry"}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/* ---------- wind and moon ---------- */

const points = ["South", "South-west", "West", "North-west"];

export function Sky({ t }: { t: number }) {
  const wind = windAt(t);
  const moon = moonAt(t);
  const bulge = (1 - 2 * moon.lit) * 32;
  const range = turns(Math.max(0, t - 13), Math.min(HOURS, t + 13));
  const near = range.sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t)).slice(0, 2);
  const swing = near.length > 1 ? Math.abs(near[0].h - near[1].h) : 0;
  return (
    <div className={`${s.panel} ${s.sky}`}>
      <div>
        <h2>Wind</h2>
        <svg viewBox="-36 -36 72 72" aria-hidden="true">
          <circle className={s.rose} r="32" />
          <path
            className={s.vane}
            transform={`rotate(${(wind.from + 180).toFixed(1)})`}
            d="M0 -22L10 16L0 9L-10 16Z"
          />
        </svg>
        <p className={s.big}>{Math.round(wind.knots)} kn</p>
        <p className={s.small}>{points[Math.round((wind.from - 180) / 45)]}</p>
      </div>
      <div>
        <h2>Moon</h2>
        <svg viewBox="-36 -36 72 72" aria-hidden="true">
          <circle className={s.dark} r="32" />
          <path
            className={s.lit}
            transform={moon.growing ? undefined : "scale(-1 1)"}
            d={`M0 -32A32 32 0 0 1 0 32A${Math.abs(bulge).toFixed(2)} 32 0 0 ${bulge > 0 ? 0 : 1} 0 -32Z`}
          />
        </svg>
        <p className={s.big}>{Math.round(moon.lit * 100)}%</p>
        <p className={s.small}>Swing {swing.toFixed(1)} m</p>
      </div>
    </div>
  );
}
