"use client";

import { useLockout } from "./lockout";
import s from "./locksmith.module.css";
import { type Hour, price, ROWS } from "./rules";

const HOURS: Hour[] = ["day", "night"];

export function PriceList() {
  const { answers } = useLockout();
  return (
    <section className={s.list} aria-labelledby="list-title">
      <h2 id="list-title">The whole price list</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Your door</th>
            <th scope="col">
              Day <span>7:00 to 19:00</span>
            </th>
            <th scope="col">
              Night <span>and bank holidays</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map(({ door, key, name, work }) => (
            <tr key={name}>
              <th scope="row">
                {name}
                <span>{work}</span>
              </th>
              {HOURS.map((hour) => {
                const yours = answers.door === door && answers.key === key && answers.hour === hour;
                return (
                  <td key={hour} data-yours={yours ? "" : undefined}>
                    <b>£{price(door, key, hour)}</b>
                    {yours && <span className={s.hidden}>, your price</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        That is all of it. VAT, the drive and parking are included, and you pay when the door is
        open.
      </p>
    </section>
  );
}
