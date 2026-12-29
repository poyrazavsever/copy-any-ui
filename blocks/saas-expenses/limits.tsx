"use client";

import { useState } from "react";
import { add, pounds, TEAMS } from "./data";
import s from "./saas-expenses.module.css";

const TOP = 80;

export function Limits() {
  const [limits, setLimits] = useState(() => TEAMS.map((t) => t.limit));

  return (
    <section className={s.limits} id="limits" aria-labelledby="limits-title">
      <h2 id="limits-title">A dinner limit for each team</h2>
      <p>
        Each mark is a dinner from last month. Move a limit and see who would have been asked about
        it.
      </p>
      <div className={s.teams}>
        {TEAMS.map((team, i) => {
          const limit = limits[i] as number;
          const above = team.dinners.filter((d) => d > limit * 100);
          return (
            <div className={s.team} key={team.id}>
              <h3>{team.name}</h3>
              <output className={s.teamLimit}>£{limit}</output>
              <div className={s.scale}>
                <div className={s.marks} aria-hidden="true">
                  {team.dinners.map((d) => (
                    <i
                      key={d}
                      style={{ left: `${d / TOP}%` }}
                      data-over={d > limit * 100 || undefined}
                    />
                  ))}
                </div>
                <input
                  type="range"
                  min={0}
                  max={TOP}
                  value={limit}
                  aria-label={`Dinner limit for ${team.name}`}
                  aria-valuetext={`${limit} pounds, ${above.length} of ${team.dinners.length} dinners over`}
                  onChange={(e) =>
                    setLimits(limits.map((l, j) => (j === i ? Number(e.target.value) : l)))
                  }
                />
              </div>
              <p className={s.teamSay}>
                {above.length ? (
                  <>
                    <b>
                      {above.length} of {team.dinners.length} over
                    </b>
                    , by {pounds(add(above) - above.length * limit * 100)} in all
                  </>
                ) : (
                  "Nobody over"
                )}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
