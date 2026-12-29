"use client";

import { type CSSProperties, useState } from "react";
import { KINDS, type Kind, nameOf, wageOf } from "./rota";
import s from "./saas-shifts.module.css";

const at = (h: number, m: number) => h * 60 + m;
const FROM = at(4, 30);
const TO = at(21, 30);

/** Thursday 15 April: the plan, and when people really tapped in and out. */
const THURSDAY: { who: string; kind: Kind; in: number; out: number }[] = [
  { who: "ines", kind: "bake", in: at(4, 58), out: at(10, 3) },
  { who: "marta", kind: "open", in: at(7, 12), out: at(14, 6) },
  { who: "wren", kind: "close", in: at(13, 55), out: at(21, 8) },
];

const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
const long = (m: number) => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
const share = (m: number) => ((m - FROM) / (TO - FROM)) * 100;

export function Clock() {
  const [now, setNow] = useState(at(7, 20));
  const rows = THURSDAY.map((r) => {
    const planned = KINDS[r.kind].from * 60;
    const worked = Math.max(0, Math.min(now, r.out) - r.in);
    const late = Math.max(0, Math.min(now, r.in) - planned);
    let says = `Starts at ${clock(planned)}`;
    if (now >= r.out) says = `Went home at ${clock(r.out)}`;
    else if (now >= r.in) says = `In since ${clock(r.in)}`;
    else if (late > 0) says = `Not here yet, ${late} min late`;
    return { ...r, planned, worked, says, late: now < r.out && late > 4 ? late : 0 };
  });
  const worked = rows.reduce((n, r) => n + r.worked, 0);
  const cost = rows.reduce((n, r) => n + (r.worked / 60) * wageOf(r.who), 0);

  return (
    <section className={s.clock} id="clock" aria-labelledby="clock-title">
      <div className={s.clockText}>
        <h2 id="clock-title">Tap in at the till</h2>
        <p>
          Any old tablet by the till is the time clock. Four digits in the morning, four digits on
          the way out. You see who is in, who is late and what today has cost so far.
        </p>
      </div>
      <p className={s.time} aria-hidden="true">
        {clock(now)}
      </p>
      <dl className={s.soFar}>
        <div>
          <dt>Worked so far</dt>
          <dd>{long(worked)}</dd>
        </div>
        <div>
          <dt>Cost so far</dt>
          <dd>£{cost.toFixed(2)}</dd>
        </div>
      </dl>

      <div className={s.lanes}>
        <ul>
          {rows.map((r) => (
            <li key={r.who} data-kind={r.kind}>
              <span className={s.laneName}>
                <b>{nameOf(r.who)}</b> <span>{r.says}</span>
                {r.late > 0 && now >= r.in && <em>{r.late} min late</em>}
              </span>
              <span className={s.lane} aria-hidden="true">
                <i
                  style={
                    {
                      "--a": `${share(r.planned)}%`,
                      "--w": `${share(KINDS[r.kind].to * 60) - share(r.planned)}%`,
                    } as CSSProperties
                  }
                />
                <b
                  style={
                    {
                      "--a": `${share(r.in)}%`,
                      "--w": `${Math.max(0, share(Math.min(now, r.out)) - share(r.in))}%`,
                    } as CSSProperties
                  }
                />
              </span>
            </li>
          ))}
        </ul>
        <span
          className={s.needle}
          aria-hidden="true"
          style={{ "--a": `${share(now)}%` } as CSSProperties}
        >
          <i />
        </span>
        <input
          type="range"
          min={FROM}
          max={TO}
          value={now}
          aria-label="Time on Thursday 15 April"
          aria-valuetext={`${clock(now)}. ${rows.map((r) => `${nameOf(r.who)}: ${r.says}`).join(". ")}`}
          onChange={(e) => setNow(Number(e.target.value))}
        />
        <p className={s.scale} aria-hidden="true">
          {[6, 9, 12, 15, 18, 21].map((h) => (
            <span key={h} style={{ "--a": `${share(h * 60)}%` } as CSSProperties}>
              {h}:00
            </span>
          ))}
        </p>
      </div>
      <p className={s.hint}>
        Drag through Thursday. The outline is the plan, the solid bar is what happened.
      </p>
    </section>
  );
}
