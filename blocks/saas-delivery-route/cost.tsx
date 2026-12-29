"use client";

import { useState } from "react";
import s from "./saas-delivery-route.module.css";
import { PHONED, PLANNED, pounds, schedule } from "./town";

const BEFORE = schedule(PHONED);
const AFTER = schedule(PLANNED);

export function Cost() {
  const [pay, setPay] = useState(1300);
  const [van, setVan] = useState(30);
  const [rounds, setRounds] = useState(6);

  const price = (r: typeof BEFORE) => {
    const wages = Math.round((r.minutes / 60) * pay);
    const road = Math.round(r.km * van);
    return { wages, road, all: wages + road, drop: Math.round((wages + road) / PHONED.length) };
  };
  const before = price(BEFORE);
  const after = price(AFTER);

  const sliders = [
    {
      id: "pay",
      label: "Driver, per hour",
      value: pay,
      text: pounds(pay),
      min: 1000,
      max: 2400,
      step: 50,
      set: setPay,
    },
    {
      id: "van",
      label: "Fuel and wear, per km",
      value: van,
      text: pounds(van),
      min: 10,
      max: 80,
      step: 1,
      set: setVan,
    },
    {
      id: "rounds",
      label: "Rounds a week",
      value: rounds,
      text: String(rounds),
      min: 1,
      max: 14,
      step: 1,
      set: setRounds,
    },
  ];

  return (
    <section className={s.cost} id="cost" aria-labelledby="cost-title">
      <h2 id="cost-title">What one drop costs you</h2>
      <p className={s.big}>
        <output htmlFor="pay van">{pounds(after.drop)}</output>
        <span>
          a drop when the round is planned. In the phoned order it was <b>{pounds(before.drop)}</b>.
        </span>
      </p>
      <div className={s.sliders}>
        {sliders.map((x) => (
          <div key={x.id}>
            <label htmlFor={x.id}>{x.label}</label>
            <b>{x.text}</b>
            <input
              id={x.id}
              type="range"
              min={x.min}
              max={x.max}
              step={x.step}
              value={x.value}
              aria-valuetext={x.text}
              onChange={(e) => x.set(Number(e.target.value))}
            />
          </div>
        ))}
      </div>
      <table className={s.sum}>
        <caption>The round from the map, ten stops</caption>
        <thead>
          <tr>
            <td />
            <th scope="col">Phoned</th>
            <th scope="col">Planned</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Driver</th>
            <td>{pounds(before.wages)}</td>
            <td>{pounds(after.wages)}</td>
          </tr>
          <tr>
            <th scope="row">Van</th>
            <td>{pounds(before.road)}</td>
            <td>{pounds(after.road)}</td>
          </tr>
          <tr>
            <th scope="row">One round</th>
            <td>{pounds(before.all)}</td>
            <td>{pounds(after.all)}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Less in a week</th>
            <td colSpan={2}>{pounds((before.all - after.all) * rounds)}</td>
          </tr>
        </tfoot>
      </table>
    </section>
  );
}
