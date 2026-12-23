"use client";

import { type FormEvent, useState } from "react";
import { houses } from "./houses";
import s from "./realestate.module.css";

const evenings = [
  { day: "Thursday", meet: "18.30", sunset: "19.06" },
  { day: "Friday", meet: "18.30", sunset: "19.05" },
  { day: "Saturday", meet: "18.25", sunset: "19.03" },
];

export function Viewing() {
  const [house, setHouse] = useState(houses[0].name);
  const [day, setDay] = useState(0);
  const [done, setDone] = useState("");
  const e = evenings[day];

  const submit = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    setDone(String(new FormData(ev.currentTarget).get("name")).split(" ")[0]);
  };

  return (
    <section className={s.viewing} id="viewing" aria-labelledby="viewing-title">
      <div>
        <h2 id="viewing-title">
          Come and watch
          <br />
          it get dark
        </h2>
        <p>
          One house, one evening, no other buyers in the hall. We meet half an hour before sunset
          and stay as long as you like.
        </p>
      </div>
      {done ? (
        <div className={s.done} role="status">
          <p>
            See you {e.day}, {done}.
          </p>
          <p>
            {house}. Meet us at the gate at {e.meet}, sunset is at {e.sunset}. We will write tonight
            with the address and where to park.
          </p>
          <button type="button" className={s.pill} onClick={() => setDone("")}>
            Change the evening
          </button>
        </div>
      ) : (
        <form onSubmit={submit}>
          <label>
            House
            <select value={house} onChange={(ev) => setHouse(ev.target.value)}>
              {houses.map((h) => (
                <option key={h.id}>{h.name}</option>
              ))}
            </select>
          </label>
          <fieldset>
            <legend>Evening</legend>
            {evenings.map((v, i) => (
              <label key={v.day}>
                <input type="radio" name="evening" checked={i === day} onChange={() => setDay(i)} />
                <span>{v.day}</span>
                <span>sunset {v.sunset}</span>
              </label>
            ))}
          </fieldset>
          <label>
            Your name
            <input name="name" required autoComplete="name" />
          </label>
          <label>
            Email
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <button type="submit" className={s.pill}>
            Book {e.day} at {e.meet}
          </button>
        </form>
      )}
    </section>
  );
}
