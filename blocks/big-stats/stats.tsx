"use client";

import { type CSSProperties, useState } from "react";
import s from "./big-stats.module.css";
import { Roller } from "./roller";
import { YearLine } from "./year-line";
import { YearTable } from "./year-table";
import { averageLoan, change, LAST, MOST_HOMES, millions, whole, YEARS } from "./years";

export function Stats() {
  const [index, setIndex] = useState(LAST);
  const now = YEARS[index];

  const figures = [
    { label: "lent for those homes", value: millions(now.lent), longest: "000.0", after: "m" },
    {
      label: "the average loan",
      value: whole(averageLoan(now.lent, now.homes)),
      longest: "000,000",
    },
    { label: "to first-time buyers", value: whole(now.firstTime), longest: "000" },
    { label: "members at year end", value: whole(now.members), longest: "00,000" },
  ];

  return (
    <>
      <div className={s.stage}>
        <header className={s.head}>
          <h2 id="big-stats-title">Homes financed with our members’ savings</h2>
          <div className={s.when}>
            <Roller className={s.whenYear} value={String(now.year)} longest="0000" />
            <p>{change(index)}</p>
          </div>
        </header>

        <div className={s.ground}>
          <div
            className={s.field}
            style={{ "--grown": now.homes / MOST_HOMES } as CSSProperties}
            aria-hidden="true"
          />
          <Roller className={s.huge} value={whole(now.homes)} longest="0,000" />
          <YearLine index={index} onChange={setIndex} />
          <dl className={s.figures}>
            {figures.map(({ label, value, longest, after }, i) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <Roller
                    value={value}
                    longest={longest}
                    before={i < 2 ? "£" : undefined}
                    after={after}
                  />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <YearTable index={index} />
    </>
  );
}
