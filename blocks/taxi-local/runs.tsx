"use client";

import { useState } from "react";
import { RUNS } from "./fleet";
import s from "./taxi-local.module.css";

const SPARE = 10;

export function Runs() {
  const [id, setId] = useState(RUNS[0].id);
  const [time, setTime] = useState("06:40");
  const run = RUNS.find((r) => r.id === id) ?? RUNS[0];

  const [h, m] = time.split(":").map(Number);
  const left = (h * 60 + m - run.minutes - SPARE + 1440) % 1440;
  const night = left < 360 || left >= 1320;
  const door = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;

  return (
    <section className={s.runs} id="runs" aria-labelledby="runs-title">
      <h2 id="runs-title">Airport and hospital runs</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">From any door in Dunmorrow to</th>
            <th scope="col" className={s.road}>
              Miles
            </th>
            <th scope="col" className={s.road}>
              Minutes
            </th>
            <th scope="col">Day</th>
            <th scope="col">Night</th>
          </tr>
        </thead>
        <tbody>
          {RUNS.map((r) => (
            <tr key={r.id} data-on={r.id === id || undefined}>
              <th scope="row">
                <label>
                  <input
                    type="radio"
                    name="run"
                    checked={r.id === id}
                    onChange={() => setId(r.id)}
                  />
                  <span>{r.name}</span>
                </label>
              </th>
              <td className={s.road}>{r.miles}</td>
              <td className={s.road}>{r.minutes}</td>
              <td data-now={(r.id === id && time !== "" && !night) || undefined}>£{r.day}</td>
              <td data-now={(r.id === id && time !== "" && night) || undefined}>£{r.night}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className={s.leave}>
        <label>
          <span>I want to be there at</span>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </label>
        <p aria-live="polite">
          {time ? (
            <>
              <b>{`Then we are at your door at ${door}.`}</b>
              {`${run.name}, ${run.minutes} minutes on the road and ${SPARE} to spare. £${night ? run.night : run.day}, the ${night ? "night" : "day"} price.`}
            </>
          ) : (
            <b>Pick a time and we count back.</b>
          )}
        </p>
      </div>
      <p className={s.runsNote}>
        The price is for the car, not for each person. If the flight is late we watch the board, and
        the first 45 minutes of waiting are free.
      </p>
    </section>
  );
}
