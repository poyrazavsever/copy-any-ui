"use client";

import { useState } from "react";
import { PARTS, pounds, USED } from "./data";
import { Front } from "./drawings";
import s from "./repair-appliance.module.css";

export function Used() {
  const [held, setHeld] = useState<string[]>([]);
  return (
    <section className={s.used} id="used" aria-labelledby="ra-used">
      <div className={s.usedHead}>
        <h2 id="ra-used">Used, mended, twelve months warranty</h2>
        <p>
          Parts and labour for a year, in writing. We deliver and connect for £20 and take the old
          one away.
        </p>
      </div>
      <ul>
        {USED.map((x) => {
          const on = held.includes(x.id);
          return (
            <li key={x.id}>
              <Front id={x.id} className={s.usedArt} />
              <p className={s.usedPrice}>{pounds(x.price)}</p>
              <h3>{x.name}</h3>
              <p>
                {x.detail}
                <br />
                {x.done}
              </p>
              <button
                type="button"
                aria-pressed={on}
                aria-label={`Hold the ${x.name.toLowerCase()} for two days`}
                onClick={() => setHeld(on ? held.filter((id) => id !== x.id) : [...held, x.id])}
              >
                {on ? "Held for two days" : "Hold it for me"}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Parts() {
  const [self, setSelf] = useState(false);
  return (
    <section className={s.parts} id="parts" aria-labelledby="ra-parts">
      <div className={s.partsHead}>
        <h2 id="ra-parts">Parts over the counter</h2>
        <p>
          Bring the model number, usually on a sticker inside the door. Anything wired to the mains
          we fit ourselves, within the fixed fee.
        </p>
        <label className={s.switch}>
          <input type="checkbox" checked={self} onChange={(e) => setSelf(e.target.checked)} />
          <span>Only parts I can fit myself</span>
        </label>
      </div>
      <table>
        <caption className={s.srOnly}>Prices of common spare parts</caption>
        <thead className={s.srOnly}>
          <tr>
            <th scope="col">Part</th>
            <th scope="col">Who fits it</th>
            <th scope="col">Price</th>
          </tr>
        </thead>
        {PARTS.map((group) => (
          <tbody key={group.machine}>
            <tr>
              <th scope="rowgroup" colSpan={3}>
                {group.machine}
              </th>
            </tr>
            {group.parts
              .filter((p) => p.self || !self)
              .map((p) => (
                <tr key={p.name}>
                  <td>{p.name}</td>
                  <td>{p.self ? "Fit it yourself" : "We fit it"}</td>
                  <td>{pounds(p.price)}</td>
                </tr>
              ))}
          </tbody>
        ))}
      </table>
    </section>
  );
}
