"use client";

import { useState } from "react";
import s from "./kids-shoes.module.css";

const DAYS = ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const TIMES = ["10:00", "11:30", "14:00", "15:30"];
const TAKEN = new Set([
  "Tuesday 11:30",
  "Wednesday 10:00",
  "Thursday 14:00",
  "Friday 15:30",
  "Saturday 10:00",
  "Saturday 11:30",
]);

export function FirstShoes() {
  const [slot, setSlot] = useState("Wednesday 11:30");
  const [walks, setWalks] = useState("weeks");
  const [name, setName] = useState("");
  const [done, setDone] = useState(false);

  return (
    <section className={s.first} id="first" aria-labelledby="first-title">
      <div className={s.firstText}>
        <h2 id="first-title">The very first pair</h2>
        <p>
          Half an hour, one child at a time, no charge. We measure both feet, try three shoes and
          let your child walk about. If it is too early for shoes, we say so.
        </p>
        <p>Indoors, bare feet are fine. Shoes are for when the walking moves outside.</p>
      </div>

      {done ? (
        <div className={s.booked} role="status">
          <p className={s.bookedBig}>
            {slot}, for {name}
          </p>
          <p>That is next week. Bring thin socks and whatever makes sitting still easier.</p>
          <button type="button" onClick={() => setDone(false)}>
            Change the time
          </button>
        </div>
      ) : (
        <form
          className={s.form}
          onSubmit={(e) => {
            e.preventDefault();
            setDone(true);
          }}
        >
          <table>
            <caption>Free times next week</caption>
            <thead>
              <tr>
                {DAYS.map((d) => (
                  <th key={d} scope="col">
                    <abbr title={d}>{d.slice(0, 3)}</abbr>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TIMES.map((t) => (
                <tr key={t}>
                  {DAYS.map((d) => {
                    const id = `${d} ${t}`;
                    const taken = TAKEN.has(id);
                    return (
                      <td key={d}>
                        <button
                          type="button"
                          disabled={taken}
                          aria-pressed={slot === id}
                          aria-label={taken ? `${id}, taken` : id}
                          onClick={() => setSlot(id)}
                        >
                          {taken ? "taken" : t}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className={s.fields}>
            <label>
              Child’s first name
              <input
                required
                value={name}
                autoComplete="off"
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              Your phone
              <input required type="tel" autoComplete="tel" />
            </label>
            <label>
              Walking alone
              <select value={walks} onChange={(e) => setWalks(e.target.value)}>
                <option value="not">Not yet</option>
                <option value="weeks">For a few weeks</option>
                <option value="months">For months</option>
              </select>
            </label>
          </div>
          <div className={s.formEnd}>
            <button type="submit">Book {slot}</button>
            {walks === "not" && (
              <p role="status">No hurry then. You are welcome to come, or wait a few weeks.</p>
            )}
          </div>
        </form>
      )}
    </section>
  );
}
