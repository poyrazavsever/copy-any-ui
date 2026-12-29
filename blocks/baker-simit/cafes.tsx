"use client";

import { type FormEvent, useState } from "react";
import s from "./baker-simit.module.css";
import { pounds, TIERS, tierFor } from "./data";

export function Cafes() {
  const [rings, setRings] = useState(60);
  const [days, setDays] = useState(6);
  const [sent, setSent] = useState("");
  const tier = tierFor(rings);

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cafe = String(new FormData(event.currentTarget).get("cafe")).trim();
    setSent(`Thank you. We will call ${cafe} tomorrow and bring ten rings to try.`);
  }

  return (
    <section className={s.cafes} id="cafes" aria-labelledby="cafes-title">
      <div>
        <h2 id="cafes-title">Rings for your café</h2>
        <p>At your door by 7:00, Monday to Saturday. No contract, change the number by noon.</p>
        <table>
          <caption className={s.hidden}>Wholesale price per plain ring</caption>
          <tbody>
            {TIERS.map((t) => (
              <tr key={t.from} data-on={t === tier}>
                <th scope="row">{t.label}</th>
                <td>{t.price}p a ring</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form onSubmit={send} onChange={() => setSent("")}>
        <label className={s.wide}>
          <span>
            Plain rings a day <output>{rings}</output>
          </span>
          <input
            type="range"
            min={30}
            max={200}
            step={10}
            value={rings}
            onChange={(e) => setRings(Number(e.target.value))}
          />
        </label>
        <label>
          <span>Days a week</span>
          <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
            {[2, 3, 4, 5, 6].map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <p className={s.week} aria-live="polite">
          <b>{pounds(rings * days * tier.price)}</b> a week
        </p>
        <label>
          <span>Your café</span>
          <input name="cafe" required autoComplete="organization" />
        </label>
        <label>
          <span>Phone</span>
          <input name="phone" type="tel" required autoComplete="tel" />
        </label>
        <div className={s.send}>
          <button type="submit" disabled={Boolean(sent)}>
            {sent ? "Sent" : "Ask for a first tray"}
          </button>
          <p aria-live="polite">{sent}</p>
        </div>
      </form>
    </section>
  );
}
