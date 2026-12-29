"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { jobs, jobsTotal, pounds, type Refit, refitLines, rooms, SECOND_JOB_OFF } from "./data";
import s from "./plumber-tonight.module.css";

export function SmallJobs() {
  const [picked, setPicked] = useState<string[]>(["tap"]);
  const { count, off, total } = jobsTotal(picked);

  return (
    <section className={s.jobs} id="jobs" aria-labelledby="jobs-title">
      <div className={s.wrap}>
        <div className={s.jobsHead}>
          <h2 id="jobs-title">Small jobs, one price each</h2>
          <p>
            Weekdays from 8 to 18, no call-out on top, usual parts included. Every further job in
            the same visit is {pounds(SECOND_JOB_OFF)} less.
          </p>
        </div>
        <ul>
          {jobs.map((job) => {
            const on = picked.includes(job.id);
            return (
              <li key={job.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() =>
                      setPicked(on ? picked.filter((x) => x !== job.id) : [...picked, job.id])
                    }
                  />
                  <span className={s.tick} aria-hidden="true">
                    <Check size={24} strokeWidth={3.5} />
                  </span>
                  <span className={s.jobName}>
                    {job.name} <small>{job.note}</small>
                  </span>
                  <b>{pounds(job.price)}</b>
                </label>
              </li>
            );
          })}
        </ul>
        <p className={s.jobsSum} aria-live="polite">
          <span>
            {count === 0 && "Tick what needs doing"}
            {count === 1 && "One job, one visit"}
            {count > 1 && `${count} jobs, one visit, ${pounds(off)} off`}
          </span>
          <b>{pounds(total)}</b>
        </p>
      </div>
      <i data-run className={s.runRight} aria-hidden="true" />
    </section>
  );
}

/** The room from above, 1 unit is 1 centimetre. */
function Plan({ room, shower, walls, move }: Refit) {
  const { w, d } = rooms[room];
  const x = -w / 2;
  const y = -d / 2;
  const toiletY = move ? d / 2 - 58 : y + 100;
  return (
    <svg
      viewBox="-165 -165 330 330"
      className={s.plan}
      role="img"
      aria-label={`Plan of a ${w / 100} by ${d / 100} metre bathroom with a ${shower ? "shower" : "bath"}, a toilet and a basin`}
    >
      <defs>
        <pattern id="pt-tile" width="30" height="30" patternUnits="userSpaceOnUse" x={x} y={y}>
          <rect width="30" height="30" className={s.grout} />
          <rect width="28.500" height="28.500" className={s.floor} />
        </pattern>
      </defs>
      <rect x={x - 12} y={y - 12} width={w + 24} height={d + 24} className={s.partInk} />
      <rect x={x} y={y} width={w} height={d} fill="url(#pt-tile)" />
      {walls && (
        <path
          d={`M${w / 2 - 86} ${d / 2 - 3.5}H${x + 3.5}V${y + 3.5}H${w / 2 - 3.5}V${d / 2 - 3.5}H${w / 2 - 14}`}
          className={s.wallTile}
        />
      )}
      {/* the doorway, 76 cm, cut through wall and tiles */}
      <rect x={w / 2 - 88} y={d / 2 - 7} width="76" height="20" className={s.floor} />
      {shower ? (
        <g transform={`translate(${x + 7} ${y + 7})`}>
          <rect width="120" height="80" rx="3" className={s.partLight} />
          <rect x="7" y="7" width="106" height="66" rx="2" className={s.basinWater} />
          <circle cx="60" cy="40" r="6" className={s.partInk} />
        </g>
      ) : (
        <g transform={`translate(${-85} ${y + 7})`}>
          <rect width="170" height="70" rx="6" className={s.partLight} />
          <rect x="9" y="9" width="152" height="52" rx="24" className={s.basinWater} />
          <circle cx="144" cy="35" r="4" className={s.partInk} />
        </g>
      )}
      <g className={s.fixture} style={{ transform: `translate(${x + 7}px, ${toiletY}px)` }}>
        <rect width="18" height="40" rx="3" className={s.partLight} />
        <rect x="16" y="1" width="50" height="38" rx="19" className={s.partLight} />
        <rect x="26" y="8" width="33" height="24" rx="12" className={s.basinWater} />
      </g>
      <g transform={`translate(${w / 2 - 49} ${y + 100})`}>
        <rect width="42" height="55" rx="5" className={s.partLight} />
        <rect x="6" y="8" width="26" height="39" rx="12" className={s.basinWater} />
      </g>
    </svg>
  );
}

const extras = [
  { id: "shower", name: "Shower instead of the bath" },
  { id: "walls", name: "Tiles up to the ceiling" },
  { id: "move", name: "Move the toilet" },
] as const;

export function Bathroom() {
  const [refit, setRefit] = useState<Refit>({ room: 1, shower: false, walls: true, move: false });
  const { lines, total, low, high, days } = refitLines(refit);

  return (
    <section className={s.bathroom} id="bathroom" aria-labelledby="bathroom-title">
      <div className={s.wrap}>
        <h2 id="bathroom-title">And when it is time for a whole new bathroom</h2>
        <div className={s.planSide}>
          <Plan {...refit} />
        </div>
        <div className={s.refit}>
          <fieldset className={s.stays}>
            <legend>Room</legend>
            {rooms.map((r, i) => (
              <label key={r.id}>
                <input
                  type="radio"
                  name="room"
                  checked={i === refit.room}
                  onChange={() => setRefit({ ...refit, room: i })}
                />
                <span>
                  <b>{r.name}</b> {r.area} m²
                </span>
              </label>
            ))}
          </fieldset>
          <div className={s.extras}>
            {extras.map((x) => (
              <label key={x.id}>
                <input
                  type="checkbox"
                  checked={refit[x.id]}
                  onChange={() => setRefit({ ...refit, [x.id]: !refit[x.id] })}
                />
                <span className={s.tick} aria-hidden="true">
                  <Check size={24} strokeWidth={3.5} />
                </span>
                {x.name}
              </label>
            ))}
          </div>
          <dl className={s.lines}>
            {lines.map((l) => (
              <div key={l.name}>
                <dt>{l.name}</dt>
                <dd>{pounds(l.price)}</dd>
              </div>
            ))}
            <div>
              <dt>Together, about</dt>
              <dd>{pounds(total)}</dd>
            </div>
          </dl>
          <p className={s.range} aria-live="polite">
            <b>
              {pounds(low)} to {pounds(high)}
            </b>
            <span>
              Around {days} working days. This is an estimate. We measure for free, then write down
              a fixed price.
            </span>
          </p>
        </div>
      </div>
      <i data-run className={s.runLeft} aria-hidden="true" />
    </section>
  );
}
