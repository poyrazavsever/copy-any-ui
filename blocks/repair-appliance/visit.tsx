"use client";

import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BANDS, DAYS, pounds, TAKEN, WINDOWS } from "./data";
import { useFault } from "./diagnose";
import s from "./repair-appliance.module.css";

export function Visit() {
  const { machine, symptom } = useFault();
  const [slot, setSlot] = useState("tue-10");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const done = useRef<HTMLHeadingElement>(null);

  const [dayId, windowId] = slot.split("-");
  const day = DAYS.find((d) => d.id === dayId) ?? DAYS[0];
  const time = WINDOWS.find((w) => w.id === windowId) ?? WINDOWS[0];

  useEffect(() => {
    if (sentTo) done.current?.focus();
  }, [sentTo]);

  return (
    <section className={s.visit} id="visit" aria-labelledby="ra-visit">
      <div className={s.visitHead}>
        <h2 id="ra-visit">We ring half an hour before</h2>
        <p>So you wait at work, not behind the curtain. Pick a two-hour window in January.</p>
      </div>

      <table className={s.slots}>
        <caption className={s.srOnly}>Visit windows, 11 to 15 January</caption>
        <thead>
          <tr>
            <td />
            {DAYS.map((d) => (
              <th key={d.id} scope="col">
                {d.short} <b>{d.date}</b>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {WINDOWS.map((w) => (
            <tr key={w.id}>
              <th scope="row">{w.label}</th>
              {DAYS.map((d) => {
                const id = `${d.id}-${w.id}`;
                const taken = TAKEN.has(id);
                return (
                  <td key={id}>
                    <label data-taken={taken || undefined}>
                      <input
                        className={s.srOnly}
                        type="radio"
                        name="ra-slot"
                        checked={slot === id}
                        disabled={taken}
                        aria-label={`${d.long} ${d.date} January, ${w.label}${taken ? ", full" : ""}`}
                        onChange={() => {
                          setSlot(id);
                          setSentTo(null);
                        }}
                      />
                      <span aria-hidden="true">
                        {taken ? (
                          "Full"
                        ) : slot === id ? (
                          <Check size={22} strokeWidth={2.5} />
                        ) : (
                          "Free"
                        )}
                      </span>
                    </label>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {sentTo ? (
        <div className={s.booked}>
          <h3 ref={done} tabIndex={-1}>
            Booked, {sentTo}.
          </h3>
          <p>
            {day.long} {day.date} January, {time.label}. Keep your phone near between {time.ring}:
            it rings thirty minutes before the van is at your door.
          </p>
          <button type="button" className={s.plain} onClick={() => setSentTo(null)}>
            Change something
          </button>
        </div>
      ) : (
        <form
          className={s.form}
          onSubmit={(e) => {
            e.preventDefault();
            const name = String(new FormData(e.currentTarget).get("name") ?? "").trim();
            setSentTo(name.split(" ")[0] || "thank you");
          }}
        >
          <p className={s.formSum}>
            <b>
              {machine.name}, {pounds(BANDS[symptom.band].price)}
            </b>
            <br />
            {symptom.says}
            <br />
            {day.long} {day.date} January, {time.label}. Phone rings between {time.ring}.
          </p>
          <label>
            Name
            <input name="name" required autoComplete="name" />
          </label>
          <label>
            Mobile, for the call
            <input name="phone" type="tel" required autoComplete="tel" />
          </label>
          <label>
            Street and village
            <input name="street" required autoComplete="street-address" />
          </label>
          <button type="submit" className={s.button}>
            Book {day.short} {day.date}, {time.label}
          </button>
        </form>
      )}
    </section>
  );
}
