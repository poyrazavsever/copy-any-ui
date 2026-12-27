"use client";

import { type CSSProperties, useState } from "react";
import s from "./climbing-gym.module.css";
import { cheapest, money, SHOES, ways } from "./costs";

const MOST = 16;

export function Prices() {
  const [visits, setVisits] = useState(3);
  const [student, setStudent] = useState(false);
  const [own, setOwn] = useState(false);
  const list = ways(visits, student, own);
  const best = cheapest(list);
  const top = Math.max(...list.map((way) => way.cost));
  return (
    <section className={s.prices} id="prices" aria-labelledby="prices-title">
      <h2 id="prices-title">Be honest, how often will you come?</h2>
      <div className={s.priceGrid}>
        <div className={s.priceAsk}>
          <label className={s.visits} htmlFor="visits">
            <strong>{visits}</strong>
            <span>{visits === 1 ? "visit" : "visits"} a month</span>
          </label>
          <input
            id="visits"
            type="range"
            min={1}
            max={MOST}
            value={visits}
            style={{ "--at": (visits - 1) / (MOST - 1) } as CSSProperties}
            onChange={(e) => setVisits(Number(e.target.value))}
          />
          <label className={s.tick}>
            <input type="checkbox" checked={own} onChange={(e) => setOwn(e.target.checked)} />
            <span>I have my own shoes</span>
          </label>
          <label className={s.tick}>
            <input
              type="checkbox"
              checked={student}
              onChange={(e) => setStudent(e.target.checked)}
            />
            <span>I am a student or under 18</span>
          </label>
        </div>
        <ul className={s.ways}>
          {list.map((way) => (
            <li key={way.id} data-best={way.id === best.id ? "" : undefined}>
              <div>
                <h3>{way.name}</h3>
                <p>{way.text}</p>
              </div>
              <strong>{money(way.cost)}</strong>
              <i aria-hidden="true" style={{ "--share": way.cost / top } as CSSProperties} />
            </li>
          ))}
        </ul>
      </div>
      <p className={s.advice} aria-live="polite">
        {best.id === "month"
          ? `Take the month. It is ${money(best.cost)} however often you come, and you can stop any time.`
          : visits < 2
            ? `A card of ten works out cheaper, if you come back. If not, pay ${money(list[0].cost)} for the day.`
            : `Take the card of ten. This month works out at ${money(best.cost)}${own ? "" : ` with shoes at £${SHOES} a visit`}.`}
      </p>
    </section>
  );
}
