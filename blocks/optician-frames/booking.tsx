"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { TEST_PRICE } from "./frames";
import s from "./optician-frames.module.css";
import { useShop } from "./state";

const TIMES = ["9:20", "10:20", "11:40", "14:00", "15:20", "16:40"];
/** Saturday closes at 16:00, so its last slot is never free. */
const DAYS = [
  { name: "Tuesday", taken: ["9:20", "10:20", "15:20"] },
  { name: "Wednesday", taken: ["11:40", "14:00"] },
  { name: "Thursday", taken: ["9:20", "14:00", "16:40"] },
  { name: "Friday", taken: ["10:20", "11:40", "15:20"] },
  { name: "Saturday", taken: ["9:20", "10:20", "14:00", "16:40"] },
];

export function Booking() {
  const { frame, colour, lens, total, kept, setKept } = useShop();
  const [slot, setSlot] = useState("Wednesday 10:20");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [done, setDone] = useState(false);
  const result = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (done) result.current?.focus();
  }, [done]);

  function send(e: FormEvent) {
    e.preventDefault();
    setDone(true);
  }
  const at = slot.replace(" ", " at ");

  return (
    <section className={s.book} id="book" aria-labelledby="book-title">
      <div className={s.bookHead}>
        <h2 id="book-title">Eye test, half an hour, £{TEST_PRICE}</h2>
        <p>
          With Solveig Marchetti or Anwar Leclerc. Bring your old glasses and a list of any
          medicines. You leave with your prescription, wherever you buy the frame.
        </p>
      </div>
      <form className={s.bookForm} onSubmit={send}>
        <div>
          <p className={s.weekName}>Next week</p>
          <div className={s.week}>
            {DAYS.map((d) => (
              <fieldset key={d.name}>
                <legend>
                  <span aria-hidden="true">{d.name.slice(0, 3)}</span>
                  <span className={s.hidden}>{d.name}</span>
                </legend>
                {TIMES.map((t) => {
                  const id = `${d.name} ${t}`;
                  return (
                    <label key={id}>
                      <input
                        type="radio"
                        name="slot"
                        value={id}
                        disabled={d.taken.includes(t)}
                        checked={slot === id}
                        onChange={() => {
                          setSlot(id);
                          setDone(false);
                        }}
                      />
                      <span>{t}</span>
                    </label>
                  );
                })}
              </fieldset>
            ))}
          </div>
        </div>
        {done ? (
          <div className={s.booked} ref={result} tabIndex={-1} role="status">
            <p className={s.bookedTime}>{at}</p>
            <p>
              See you next week, {name}.{" "}
              {kept && `${frame.name} in ${colour.name} will be on the counter.`}
            </p>
            <button type="button" className={s.textButton} onClick={() => setDone(false)}>
              Change something
            </button>
          </div>
        ) : (
          <div className={s.who}>
            <label>
              Your name
              <input
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              Phone
              <input
                required
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </label>
            {kept && (
              <p>
                Kept for you: {frame.name} in {colour.name}, {lens.name.toLowerCase()} lenses, £
                {total}.{" "}
                <button type="button" className={s.textButton} onClick={() => setKept(false)}>
                  Put it back
                </button>
              </p>
            )}
            <button type="submit" className={s.button}>
              Book {at}
            </button>
          </div>
        )}
      </form>
      <p className={s.urgent}>
        Sudden loss of sight, new flashes of light or a painful red eye cannot wait for a slot. Call
        us now on <a href="tel:+441632960462">01632 960462</a>, or 111 when we are closed.
      </p>
    </section>
  );
}
