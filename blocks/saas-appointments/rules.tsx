"use client";

import { type CSSProperties, useState } from "react";
import { clock } from "./data";
import s from "./saas-appointments.module.css";

const BUFFERS = [0, 5, 10, 15];
const NOTICE = [12, 24, 48];
const SHARES = [0, 25, 50];
const VISITS = [1, 2, 3, 4, 5, 6, 7, 8];
const FAR = 60;
const PRICE = 84;

function Pick(props: {
  legend: string;
  name: string;
  options: number[];
  value: number;
  text: (n: number) => string;
  onPick: (n: number) => void;
}) {
  return (
    <fieldset className={s.choice}>
      <legend>{props.legend}</legend>
      {props.options.map((n) => (
        <label key={n}>
          <input
            type="radio"
            name={props.name}
            checked={props.value === n}
            onChange={() => props.onPick(n)}
          />
          <span>{props.text(n)}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function Rules() {
  const [buffer, setBuffer] = useState(10);
  const [notice, setNotice] = useState(24);
  const [share, setShare] = useState(50);
  const [before, setBefore] = useState(20);

  // Visits of 60 minutes in the 480 minutes between 9:00 and 17:00.
  const fits = Math.floor((480 + buffer) / (60 + buffer));
  const spare = 480 - fits * 60 - (fits - 1) * buffer;

  // Odile's visit is on Friday at 10:00, hour 106 of the week.
  const at = 106 - before;
  const day = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"][Math.floor(at / 24)];
  const late = before < notice;
  const kept = late ? (PRICE * share) / 100 : 0;
  const moment = `${day} ${clock((at % 24) * 60)}, ${before} ${before === 1 ? "hour" : "hours"} before`;

  return (
    <section className={s.rules} id="rules" aria-labelledby="rules-title">
      <h2 id="rules-title">Two rules, set once</h2>

      <div className={s.rule}>
        <div className={s.ruleText}>
          <h3>Time to sweep the floor</h3>
          <Pick
            legend="Between two visits"
            name="buffer"
            options={BUFFERS}
            value={buffer}
            text={(n) => (n ? `${n} min` : "None")}
            onPick={setBuffer}
          />
        </div>
        <div className={s.ruleShow}>
          <div className={s.bar} aria-hidden="true">
            {VISITS.map((n) => (
              <span
                key={n}
                data-out={n > fits || undefined}
                style={{ "--from": (n - 1) * (60 + buffer) } as CSSProperties}
              >
                {n}
              </span>
            ))}
          </div>
          <div className={s.barEnds} aria-hidden="true">
            <span>9:00</span>
            <span>17:00</span>
          </div>
          <p role="status">
            <b>{fits} visits</b> of an hour fit in the day
            {spare > 0 ? `, with ${spare} min left at the end.` : ", to the minute."}
          </p>
        </div>
      </div>

      <div className={s.rule}>
        <div className={s.ruleText}>
          <h3>Cancelling late</h3>
          <Pick
            legend="Free until"
            name="notice"
            options={NOTICE}
            value={notice}
            text={(n) => `${n} h`}
            onPick={setNotice}
          />
          <Pick
            legend="After that you keep"
            name="share"
            options={SHARES}
            value={share}
            text={(n) => (n ? `${n}%` : "Nothing")}
            onPick={setShare}
          />
        </div>
        <div className={s.ruleShow}>
          <label className={s.sliderLabel} htmlFor="late-slider">
            Move the moment Odile cancels
          </label>
          <input
            id="late-slider"
            className={s.slider}
            type="range"
            min={0}
            max={FAR}
            step={1}
            value={FAR - before}
            onChange={(e) => setBefore(FAR - Number(e.target.value))}
            aria-valuetext={moment}
            style={{ "--late": (FAR - notice) / FAR } as CSSProperties}
          />
          <div className={s.barEnds} aria-hidden="true">
            <span>Wednesday 22:00</span>
            <span>Friday 10:00</span>
          </div>
          <p>
            {moment}. <b>{kept > 0 ? `You keep £${kept} of £${PRICE}.` : "Odile pays nothing."}</b>
          </p>
          <p className={s.fine}>
            Customers see this rule before they book. Keep it fair: a charge should cover what you
            lose, not punish. When Gapling fills the chair, you can waive it with one tap.
          </p>
        </div>
      </div>
    </section>
  );
}
