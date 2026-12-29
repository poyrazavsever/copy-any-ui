"use client";

import s from "./car-wash.module.css";
import { CARS, Car } from "./cars";
import { minutesOf, PROGRAMMES, SIZES, VAN_EXTRA } from "./wash";
import { useWash } from "./wash-context";

export function Prices() {
  const { programme, size, setProgramme, setSize } = useWash();
  return (
    <section className={s.prices} id="prices" aria-labelledby="prices-title">
      <h2 id="prices-title">Bigger car, bigger bucket</h2>
      <table>
        <caption className={s.hidden}>
          Price of each programme by size of car. Choose a price to use it in your total.
        </caption>
        <thead>
          <tr>
            <td />
            {SIZES.map((z) => (
              <th key={z.id} scope="col">
                <svg
                  viewBox={CARS[z.id].box}
                  aria-hidden="true"
                  className={s.mini}
                  data-size={z.id}
                >
                  <Car size={z.id} />
                </svg>
                {z.name}
                <span>{z.like}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PROGRAMMES.map((p) => (
            <tr key={p.id}>
              <th scope="row">
                {p.name}
                <span>{minutesOf(p.id, "family")} minutes</span>
              </th>
              {SIZES.map((z) => (
                <td key={z.id}>
                  <button
                    type="button"
                    aria-pressed={programme === p.id && size === z.id}
                    aria-label={`${p.name}, ${z.car.toLowerCase()}, £${p.price[z.id]}`}
                    onClick={() => {
                      setProgramme(p.id);
                      setSize(z.id);
                    }}
                  >
                    £{p.price[z.id]}
                  </button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={s.tableNote}>
        Vans take {VAN_EXTRA} minutes longer. Cards and cash, you pay at the way out.
      </p>
    </section>
  );
}
