"use client";

import { useState } from "react";
import s from "./bowling-alley.module.css";
import { leagueTable, NIGHTS, type Team } from "./data";

const table = leagueTable();
const number = new Intl.NumberFormat("en-GB");

export function Leagues() {
  const [team, setTeam] = useState<Team>(table[0].team);
  const open = table.find((row) => row.team === team) ?? table[0];
  return (
    <section className={s.leagues} id="leagues" aria-labelledby="leagues-title">
      <div className={s.leaguesHead}>
        <h2 id="leagues-title">Tuesday is league night</h2>
        <p className={s.lead}>
          Six teams of four, three games a night. A point for every game won and one more for the
          higher total, so four are there to take.
        </p>
      </div>
      <table className={s.table}>
        <caption>After {NIGHTS.length} nights. Pick a team to see how it got there.</caption>
        <thead>
          <tr>
            <th scope="col">
              <span className={s.srOnly}>Place</span>
            </th>
            <th scope="col">Team</th>
            <th scope="col">Pins</th>
            <th scope="col">Points</th>
          </tr>
        </thead>
        <tbody>
          {table.map((row, i) => (
            <tr key={row.team} data-on={row.team === team}>
              <td>{i + 1}</td>
              <th scope="row">
                <button
                  type="button"
                  aria-pressed={row.team === team}
                  onClick={() => setTeam(row.team)}
                >
                  {row.team}
                </button>
              </th>
              <td>{number.format(row.pins)}</td>
              <td>{row.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className={s.nights} aria-live="polite">
        <h3>{open.team}</h3>
        <ol>
          {open.nights.map((night) => (
            <li key={night.date}>
              <span>{night.date}</span>
              <span>{night.against}</span>
              <b>
                {night.points}–{night.lost}
              </b>
              <svg viewBox="0 0 76 16" aria-hidden="true" focusable="false">
                {[0, 1, 2, 3].map((n) => (
                  <circle key={n} cx={8 + n * 20} cy="8" r="7" data-won={n < night.points} />
                ))}
              </svg>
            </li>
          ))}
        </ol>
        <p>Short of a fourth? Two teams are. Ask at the desk any Tuesday before 19:00.</p>
      </div>
    </section>
  );
}
