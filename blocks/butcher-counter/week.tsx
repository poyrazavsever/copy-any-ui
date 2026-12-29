"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { Loop } from "./art";
import s from "./butcher-counter.module.css";
import { useOrder } from "./order";
import {
  type CutId,
  clock,
  cutOff,
  DAYS,
  findCut,
  LINKS,
  longDate,
  OPEN,
  pounds,
  priceOf,
  ROASTS,
  SIX,
  weight,
} from "./shop";

export function OrderLink() {
  const { total, lines } = useOrder();
  return (
    <a className={s.orderLink} href="#order">
      Your order{" "}
      <b key={total} className={lines.length ? s.bump : undefined}>
        {pounds(total)}
      </b>
    </a>
  );
}

const PLATES = [4, 5, 6, 7, 8, 9, 10];

export function Roasts() {
  const { now, lines, put, drop } = useOrder();
  const [people, setPeople] = useState(6);
  return (
    <section className={s.roasts} id="roasts" aria-labelledby="roasts-title">
      <div className={s.roastHead}>
        <h2 id="roasts-title">
          The weekend roast, ordered by{" "}
          <span>{now ? longDate(cutOff(now)) : "Wednesday"}, 18:00</span>
        </h2>
        <p>We bone and tie on Thursday. Collect on Friday or Saturday.</p>
      </div>
      <fieldset className={s.plates}>
        <legend>How many at the table?</legend>
        <div>
          {PLATES.map((n) => (
            <label key={n} data-set={n <= people}>
              <input
                type="radio"
                name="bc-people"
                checked={n === people}
                onChange={() => setPeople(n)}
              />
              <span>{n}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <ul className={s.joints}>
        {ROASTS.map((r) => {
          const grams = r.each * people;
          const pence = priceOf(grams, r.perKilo);
          const key = `roast-${r.id}`;
          const had = lines.find((l) => l.key === key);
          const same = had?.count === people;
          return (
            <li key={r.id}>
              <h3>{r.name}</h3>
              <p className={s.jointNote}>
                {r.note}. {pounds(r.perKilo)} a kilo.
              </p>
              <p className={s.jointWeight}>{weight(grams)}</p>
              <p className={s.jointPrice}>{pounds(pence)}</p>
              <button
                type="button"
                aria-label={`${same ? "Take off" : had ? "Change" : "Order"} ${r.name}`}
                data-on={same}
                onClick={() =>
                  same
                    ? drop(key)
                    : put({
                        key,
                        kind: "roast",
                        name: r.name,
                        detail: `For ${people} people`,
                        grams,
                        pence,
                        count: people,
                      })
                }
              >
                {same ? "Take off" : had ? "Change" : "Order"}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Sausages() {
  const { lines, put, drop } = useOrder();
  return (
    <section className={s.sausages} id="sausages" aria-labelledby="sausages-title">
      <div className={s.sausageHead}>
        <h2 id="sausages-title">Thursday is sausage day</h2>
        <p>
          Nan Pell minces at six and ties the last link before noon. Then they hang here until
          Saturday, or until they are gone. Sold in sixes, {weight(SIX)}.
        </p>
      </div>
      <ul className={s.rail}>
        {LINKS.map((l) => {
          const key = `links-${l.id}`;
          const sixes = lines.find((x) => x.key === key)?.count ?? 0;
          const set = (count: number) =>
            count
              ? put({
                  key,
                  kind: "sausage",
                  name: `${count * 6} ${l.name.toLowerCase()} sausages`,
                  detail: "Tied in sixes",
                  grams: SIX * count,
                  pence: priceOf(SIX, l.perKilo) * count,
                  count,
                })
              : drop(key);
          return (
            <li key={l.id}>
              <Loop skin={l.skin} dark={l.dark} />
              <h3>{l.name}</h3>
              <p>
                <b>{pounds(priceOf(SIX, l.perKilo))}</b> for six
              </p>
              <div className={s.stepper}>
                <button
                  type="button"
                  aria-label={`Six fewer, ${l.name}`}
                  disabled={!sixes}
                  onClick={() => set(sixes - 1)}
                >
                  <Minus size={20} aria-hidden="true" />
                </button>
                <output>{sixes * 6}</output>
                <button
                  type="button"
                  aria-label={`Six more, ${l.name}`}
                  disabled={sixes >= 5}
                  onClick={() => set(sixes + 1)}
                >
                  <Plus size={20} aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

type Dish = { dish: string; ask: string; each: string; perKilo?: number; cut?: CutId };

const DISHES: Dish[] = [
  { dish: "Steak and chips", ask: "Ribeye, 3 cm thick", each: "360 g", cut: "ribeye" },
  { dish: "Pot roast", ask: "Rolled brisket", each: "300 g", cut: "brisket" },
  { dish: "Beef stew", ask: "Chuck, in big dice", each: "250 g", perKilo: 1280 },
  { dish: "Ragù", ask: "Shin, off the bone", each: "200 g", perKilo: 1240 },
  { dish: "Lamb curry", ask: "Shoulder, boned and diced", each: "250 g", perKilo: 1650 },
  { dish: "Souvlaki", ask: "Leg steaks, to cube yourself", each: "200 g", cut: "lamb" },
  { dish: "Coq au vin", ask: "Chicken legs, skin on", each: "260 g", cut: "chicken" },
  { dish: "Crackling", ask: "Pork belly, skin scored", each: "300 g", perKilo: 1090 },
];

export function AskFor() {
  const { pick } = useOrder();
  return (
    <section className={s.ask} id="ask" aria-labelledby="ask-title">
      <h2 id="ask-title">Know the dish, not the cut? Ask for this.</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">You are making</th>
            <th scope="col">Ask for</th>
            <th scope="col">Each person</th>
            <th scope="col">A kilo</th>
            <th scope="col">
              <span className={s.hidden}>Order</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {DISHES.map((d) => (
            <tr key={d.dish}>
              <th scope="row">{d.dish}</th>
              <td>{d.ask}</td>
              <td data-label="each">{d.each}</td>
              <td className={s.askPrice}>
                {pounds(d.cut ? findCut(d.cut).perKilo : (d.perKilo ?? 0))}
              </td>
              <td>
                {d.cut ? (
                  <button
                    type="button"
                    aria-label={`Weigh ${findCut(d.cut).name} for ${d.dish}`}
                    onClick={() => d.cut && pick(d.cut, null)}
                  >
                    Weigh it
                  </button>
                ) : (
                  <span>In the shop</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

const WEEK = [1, 2, 3, 4, 5, 6, 0];

export function Hours() {
  const { now } = useOrder();
  return (
    <dl className={s.hours}>
      {WEEK.map((d) => {
        const open = OPEN[d];
        return (
          <div key={d} data-today={now?.getDay() === d}>
            <dt>
              {DAYS[d]}
              {now?.getDay() === d ? ", today" : ""}
            </dt>
            <dd>
              {open ? (
                <span
                  className={s.bar}
                  style={{
                    marginLeft: `${((open[0] - 7) / 11) * 100}%`,
                    width: `${((open[1] - open[0]) / 11) * 100}%`,
                  }}
                >
                  {clock(open[0])} to {clock(open[1])}
                </span>
              ) : (
                <span className={s.closed}>Closed</span>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
