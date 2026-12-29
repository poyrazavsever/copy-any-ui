"use client";

import { Fragment, useState } from "react";
import s from "./record-store.module.css";

const days = [
  { short: "Tue", date: 5, long: "Tuesday 5 January" },
  { short: "Wed", date: 6, long: "Wednesday 6 January" },
  { short: "Thu", date: 7, long: "Thursday 7 January" },
  { short: "Fri", date: 8, long: "Friday 8 January" },
  { short: "Sat", date: 9, long: "Saturday 9 January" },
];
/** Free chairs, two in all, for each day of the week. */
const times = [
  { at: "11:00", free: [2, 2, 1, 0, 0] },
  { at: "12:00", free: [2, 1, 2, 0, 1] },
  { at: "13:00", free: [1, 2, 2, 1, 0] },
  { at: "14:30", free: [2, 2, 1, 2, 0] },
  { at: "15:30", free: [2, 0, 2, 1, 1] },
  { at: "16:30", free: [1, 2, 2, 2, 2] },
];

export function Listening() {
  const [slot, setSlot] = useState<string | null>(null);
  const [booked, setBooked] = useState<string | null>(null);
  const [day, time] = slot ? slot.split("|") : [];

  return (
    <section className={s.listening} id="listening" aria-labelledby="rs-listening">
      <div className={s.listeningText}>
        <h2 id="rs-listening">The listening corner</h2>
        <p>
          Two chairs, two decks, two pairs of headphones. Take up to five records over and hear them
          before you pay. Half an hour, free.
        </p>
        <div className={s.booking} role="status">
          {slot && booked === slot ? (
            <p>
              <b>The chair is yours.</b> {day} at {time}. Just say you booked.
            </p>
          ) : slot ? (
            <>
              <p>
                <b>{day}</b> at {time}, for half an hour.
              </p>
              <button type="button" className={s.solid} onClick={() => setBooked(slot)}>
                Book this chair
              </button>
            </>
          ) : (
            <p>Pick a time. Each dot is a free chair.</p>
          )}
        </div>
      </div>
      <table className={s.slots}>
        <caption className={s.hidden}>Free chairs, 5 to 9 January</caption>
        <thead>
          <tr>
            <td />
            {days.map((d) => (
              <th key={d.short} scope="col">
                <span>{d.short}</span> {d.date}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {times.map((t) => (
            <tr key={t.at}>
              <th scope="row">{t.at}</th>
              {days.map((d, i) => {
                const id = `${d.long}|${t.at}`;
                const free = t.free[i];
                return (
                  <td key={d.short}>
                    <button
                      type="button"
                      disabled={free === 0}
                      aria-pressed={slot === id}
                      aria-label={`${d.long}, ${t.at}, ${free === 0 ? "full" : `${free} free`}`}
                      onClick={() => setSlot(id)}
                    >
                      {free === 0 ? (
                        <span>Full</span>
                      ) : (
                        <Fragment>
                          <i />
                          {free === 2 && <i />}
                        </Fragment>
                      )}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
