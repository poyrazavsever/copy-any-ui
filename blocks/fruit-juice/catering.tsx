"use client";

import { Minus, Plus } from "lucide-react";
import { type CSSProperties, type FormEvent, useState } from "react";
import { useBar } from "./bar";
import s from "./fruit-juice.module.css";
import { type FruitKey, HOUSE, LITRE, mixColour, pounds, spread } from "./juice";

const MIN = 4;
const MAX = 12;
const DAYS = ["Tuesday 9 June", "Wednesday 10 June", "Thursday 11 June", "Friday 12 June"];
const OFFER = [1, 2, 3, 4];

export function Catering() {
  const { saved } = useBar();
  const [count, setCount] = useState<Record<number, number>>({ 1: 2, 2: 1, 3: 2, 4: 1, 7: 0 });
  const [sent, setSent] = useState<{ name: string; day: string } | null>(null);

  const rows: { no: number; name: string; keys: FruitKey[]; yoghurt?: boolean }[] = HOUSE.filter(
    (m) => OFFER.includes(m.no),
  ).map((m) => ({ no: m.no, name: m.name, keys: spread(m.parts) }));
  if (saved) rows.push({ no: 7, name: "Yours", keys: saved.keys, yoghurt: saved.yoghurt });

  const bottles = rows.flatMap((r) =>
    Array.from({ length: count[r.no] }, (_, i) => ({
      id: `${r.no}-${i}`,
      no: r.no,
      colour: mixColour(r.keys, r.yoghurt),
    })),
  );
  const total = bottles.length;

  const change = (no: number, by: number) => {
    setSent(null);
    setCount((c) => ({ ...c, [no]: Math.max(0, c[no] + by) }));
  };

  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (total < MIN) return;
    const data = new FormData(e.currentTarget);
    setSent({ name: String(data.get("name")), day: String(data.get("day")) });
  }

  return (
    <>
      <div
        className={s.shelf}
        role="img"
        aria-label={`${total} one litre ${total === 1 ? "bottle" : "bottles"}`}
      >
        {bottles.map((b) => (
          <svg
            key={b.id}
            viewBox="0 0 60 172"
            aria-hidden="true"
            style={{ "--bottle": b.colour } as CSSProperties}
          >
            <use href="#fj-bottle" />
          </svg>
        ))}
      </div>
      <div className={s.order}>
        <div>
          <ul className={s.steppers}>
            {rows.map((r) => (
              <li key={r.no}>
                <b>{r.no}</b>
                <span>{r.name}</span>
                <button
                  type="button"
                  aria-label={`One bottle less of ${r.name}`}
                  disabled={count[r.no] === 0}
                  onClick={() => change(r.no, -1)}
                >
                  <Minus size={18} aria-hidden="true" />
                </button>
                <output aria-label={`Bottles of ${r.name}`}>{count[r.no]}</output>
                <button
                  type="button"
                  aria-label={`One bottle more of ${r.name}`}
                  disabled={total >= MAX}
                  onClick={() => change(r.no, 1)}
                >
                  <Plus size={18} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <p className={s.sum}>
            <b>{pounds(total * LITRE)}</b>
            <span>
              {total} litres, about {total * 5} glasses of 200 ml.
              {total < MIN ? ` We start at ${MIN} bottles.` : ""}
              {total >= MAX ? " More than twelve? Ring us." : ""}
            </span>
          </p>
        </div>
        {sent ? (
          <div className={s.sent} role="status">
            <p>
              <b>Got it, {sent.name}.</b> {total} bottles for {sent.day}, {pounds(total * LITRE)}.
              We will write back today to agree a time. You pay on the day.
            </p>
            <button type="button" className={s.quiet} onClick={() => setSent(null)}>
              Change something
            </button>
          </div>
        ) : (
          <form className={s.form} onSubmit={send}>
            <label>
              Name
              <input name="name" required autoComplete="name" />
            </label>
            <label>
              Email
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <label>
              Day
              <select name="day" defaultValue={DAYS[2]}>
                {DAYS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </label>
            <button type="submit" className={s.main} disabled={total < MIN}>
              Ask for {total} bottles
            </button>
          </form>
        )}
      </div>
    </>
  );
}
