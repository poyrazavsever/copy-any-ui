"use client";

import { useState } from "react";
import s from "./saas-crm-small.module.css";

const PHONEBOOK: [string, boolean][] = [
  ["Mum", false],
  ["Lindqvist porch", true],
  ["Dentist", false],
  ["Sarkar flat roof", true],
  ["Gwen Bell Court", true],
  ["Auntie Rosa", false],
  ["Femi gutters", true],
  ["Football Thursday", false],
  ["Slate yard", false],
  ["Reyes chimney", true],
  ["Takeaway", false],
  ["Marsh dormer", true],
  ["Joost", false],
  ["Holm flashing", true],
];

export function Contacts() {
  const [picked, setPicked] = useState(() => PHONEBOOK.filter((c) => c[1]).map((c) => c[0]));
  const [moved, setMoved] = useState(0);
  const n = picked.length;

  return (
    <section className={s.contacts} id="contacts" aria-labelledby="contacts-title">
      <div className={s.contactsText}>
        <h2 id="contacts-title">Bring your customers. Leave your dentist.</h2>
        <p>
          Your list is in your phone already. Open the contacts, tap the ones who pay you, and the
          rest stays private. A spreadsheet works too.
        </p>
      </div>
      <ul className={s.names} aria-label="Contacts in your phone">
        {PHONEBOOK.map(([name]) => {
          const on = picked.includes(name);
          return (
            <li key={name}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setMoved(0);
                  setPicked(on ? picked.filter((x) => x !== name) : [...picked, name]);
                }}
              >
                {name}
              </button>
            </li>
          );
        })}
      </ul>
      <div className={s.bring}>
        <button type="button" className={s.solid} disabled={!n} onClick={() => setMoved(n)}>
          {n ? `Bring ${n} over` : "Tap a customer first"}
        </button>
        <p role="status">
          {moved > 0
            ? `${moved} ${moved === 1 ? "customer" : "customers"} in Hallpad, ${PHONEBOOK.length - moved} left alone.`
            : `${PHONEBOOK.length - n} stay in your phone.`}
        </p>
      </div>
    </section>
  );
}
