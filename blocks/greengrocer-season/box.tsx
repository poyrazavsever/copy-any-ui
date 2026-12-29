"use client";

import { useState } from "react";
import { useShop } from "./bag";
import s from "./greengrocer-season.module.css";
import { BOX, HOUSEHOLDS, type Item, loose, pounds, weight } from "./shop";

export function FruitBox() {
  const { add, lines } = useShop();
  const [h, setH] = useState(1);
  const home = HOUSEHOLDS[h];
  const item: Item = {
    id: `box-${home.id}`,
    name: `Fruit box for ${home.people}`,
    step: home.pence,
    unit: "box",
  };
  const inBag = lines.find((l) => l.id === item.id)?.qty ?? 0;

  return (
    <section className={s.box} id="box" aria-labelledby="box-title">
      <div className={s.boxText}>
        <h2 id="box-title">A week of fruit, packed for your house</h2>
        <p>
          We fill it with whatever is best that morning. This is what goes in this week. Pick the
          number of people.
        </p>
        <p className={s.boxPrice}>
          <b>{pounds(home.pence)}</b>
          <span>
            for {home.people}. The same fruit loose comes to {pounds(loose(h))}.
          </span>
        </p>
        <button type="button" className={s.button} onClick={() => add([{ item, qty: 1 }])}>
          {inBag ? `In your bag: ${inBag}. Add another` : "Put this box in the bag"}
        </button>
      </div>

      <table className={s.boxTable}>
        <caption className={s.hidden}>Contents of the fruit box by number of people</caption>
        <thead>
          <tr>
            <th scope="col">People</th>
            {HOUSEHOLDS.map((x, i) => (
              <th scope="col" key={x.id} data-on={i === h || undefined}>
                <label>
                  <input
                    type="radio"
                    name="household"
                    checked={i === h}
                    onChange={() => setH(i)}
                    aria-label={`Box for ${x.people}`}
                  />
                  <span>{x.label}</span>
                </label>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {BOX.map((r) => (
            <tr key={r.name}>
              <th scope="row">
                {r.name}
                {r.unit === "punnet" ? <small>punnets</small> : null}
              </th>
              {HOUSEHOLDS.map((x, i) => (
                <td key={x.id} data-on={i === h || undefined}>
                  {r.unit === "g" ? weight(r.qty[i]) : r.qty[i]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
