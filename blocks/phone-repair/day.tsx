"use client";

import { type CSSProperties, useState } from "react";
import { CLOSE, clock, JOBS, OPEN } from "./data";
import s from "./phone-repair.module.css";
import { useShop } from "./state";

const LAST = CLOSE - 30;
const HOURS = [10, 11, 12, 13, 14, 15, 16, 17, 18];
const share = (minutes: number) => ((minutes - OPEN) / (CLOSE - OPEN)) * 100;

/** Wait on a stool or come back later: one day, two bars. */
export function Day() {
  const { part } = useShop();
  const [arrive, setArrive] = useState(12 * 60 + 15);
  const job = JOBS[part];
  const night = job.minutes === 0;
  const done = arrive + job.minutes;
  const canWait = !night && done <= CLOSE;
  const later = arrive + 180;
  const sameDay = !night && later <= CLOSE;
  const from = share(arrive);

  return (
    <section className={s.day} aria-labelledby="day-title">
      <div className={s.dayHead}>
        <h2 id="day-title">Wait, or leave it?</h2>
        <p>
          Both cost the same. Slide to the time you can be here with your{" "}
          {night ? "wet phone" : `broken ${job.short}`}.
        </p>
      </div>
      <div className={s.ruler} style={{ "--from": `${from}%` } as CSSProperties}>
        <label className={s.arrive}>
          <span>
            I can be there at <b>{clock(arrive)}</b>
          </span>
          <input
            type="range"
            min={OPEN}
            max={LAST}
            step={15}
            value={arrive}
            aria-valuetext={clock(arrive)}
            onChange={(e) => setArrive(Number(e.target.value))}
          />
        </label>
        <div className={s.hours} aria-hidden="true">
          {HOURS.map((h) => (
            <span key={h} style={{ left: `${share(h * 60)}%` }}>
              {h}
            </span>
          ))}
        </div>
        <div className={s.lane}>
          <span
            className={s.barWait}
            style={{ width: canWait ? `${share(done) - from}%` : "0%" }}
            aria-hidden="true"
          />
        </div>
        <div className={s.lane}>
          <span
            className={s.barLeave}
            style={{ width: `${(sameDay ? share(later) : 100) - from}%` }}
            aria-hidden="true"
          />
        </div>
      </div>
      <div className={s.ways} aria-live="polite">
        <div>
          <h3>
            <i className={s.keyWait} />
            {canWait
              ? `Wait: yours again at ${clock(done)}`
              : night
                ? "Wait: not with water"
                : "Wait: too late today"}
          </h3>
          <p>
            {canWait
              ? "Four stools, a kettle and a clear view of the bench. Watch if you like."
              : night
                ? "It has to dry overnight, however long you sit with us."
                : `This one takes ${job.minutes} minutes. Come by ${clock(CLOSE - job.minutes)} to wait.`}
          </p>
        </div>
        <div>
          <h3>
            <i className={s.keyLeave} />
            {sameDay ? `Leave it: ready by ${clock(later)}` : "Leave it: ready the next open day"}
          </h3>
          <p>
            You get a paper ticket. We ring a number you choose if anything looks different from the
            price list.
          </p>
        </div>
      </div>
    </section>
  );
}
