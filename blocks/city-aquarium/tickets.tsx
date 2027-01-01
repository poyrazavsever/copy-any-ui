"use client";

import { Minus, Plus } from "lucide-react";
import { type FormEvent, useState } from "react";
import s from "./city-aquarium.module.css";
import { ARRIVALS, billFor, clock, FEEDS, PRICE } from "./data";
import { useVisit } from "./visit";

const MOST = 6;
const many = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;

function Counter(props: {
  name: string;
  note: string;
  value: number;
  least: number;
  set: (n: number) => void;
}) {
  const { name, note, value, least, set } = props;
  return (
    <div className={s.counter}>
      <p>
        <b>{name}</b>
        {note}
      </p>
      <button
        type="button"
        aria-label={`${name}: one fewer`}
        disabled={value <= least}
        onClick={() => set(value - 1)}
      >
        <Minus aria-hidden="true" />
      </button>
      <output aria-live="polite">{value}</output>
      <button
        type="button"
        aria-label={`${name}: one more`}
        disabled={value >= MOST}
        onClick={() => set(value + 1)}
      >
        <Plus aria-hidden="true" />
      </button>
    </div>
  );
}

export function Tickets() {
  const { reminders } = useVisit();
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(2);
  const [small, setSmall] = useState(0);
  const [time, setTime] = useState(ARRIVALS[1]);
  const [email, setEmail] = useState<string | null>(null);

  const bill = billFor(adults, children);
  const saved = bill.plain - bill.total;
  const feeds = FEEDS.filter((f) => reminders.includes(f.id));
  const change = (run: () => void) => {
    run();
    setEmail(null);
  };

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEmail(String(new FormData(e.currentTarget).get("email") ?? "").trim());
  };

  return (
    <section className={s.tickets} id="tickets" aria-labelledby="tickets-title">
      <div className={s.choose}>
        <h2 id="tickets-title">Who is coming?</h2>
        <Counter
          name="Adults"
          note={`£${PRICE.adult}`}
          value={adults}
          least={1}
          set={(n) => change(() => setAdults(n))}
        />
        <Counter
          name="Children, 4 to 15"
          note={`£${PRICE.child}`}
          value={children}
          least={0}
          set={(n) => change(() => setChildren(n))}
        />
        <Counter
          name="Under 4"
          note="Free, and carried down the steep stairs"
          value={small}
          least={0}
          set={(n) => change(() => setSmall(n))}
        />
        <fieldset className={s.times}>
          <legend>In the door at</legend>
          {ARRIVALS.map((t) => (
            <label key={t}>
              <input
                type="radio"
                name="arrival"
                checked={t === time}
                onChange={() => change(() => setTime(t))}
              />
              <span>{clock(t)}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <form className={s.ticket} onSubmit={send}>
        <div className={s.top}>
          <p>Saturday 12 June</p>
          <p className={s.bigTime}>{clock(time)}</p>
          <p>Stay as long as you like. {many(adults + children + small, "person", "people")}.</p>
          {feeds.length > 0 && (
            <ul>
              {feeds.map((f) => (
                <li key={f.id}>
                  {clock(f.time)} {f.animal.name}
                  {f.time < time && ", before you arrive"}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className={s.stub}>
          <dl>
            {bill.families > 0 && (
              <div>
                <dt>{many(bill.families, "family ticket", "family tickets")}</dt>
                <dd>£{bill.families * PRICE.family}</dd>
              </div>
            )}
            {bill.adults > 0 && (
              <div>
                <dt>{many(bill.adults, "adult", "adults")}</dt>
                <dd>£{bill.adults * PRICE.adult}</dd>
              </div>
            )}
            {bill.children > 0 && (
              <div>
                <dt>{many(bill.children, "child", "children")}</dt>
                <dd>£{bill.children * PRICE.child}</dd>
              </div>
            )}
            <div data-total>
              <dt>Total</dt>
              <dd>£{bill.total}</dd>
            </div>
          </dl>
          <p className={s.saved}>
            {saved > 0
              ? `The family ticket saves you £${saved}. We took it for you.`
              : "A family ticket lets in two adults and up to three children for £39."}
          </p>
          {email === null ? (
            <>
              <label>
                Send it to
                <input name="email" type="email" required autoComplete="email" placeholder=" " />
              </label>
              <button type="submit" className={s.button}>
                Buy for £{bill.total}
              </button>
            </>
          ) : (
            <div role="status" className={s.bought}>
              <b>See you at {clock(time)}.</b> The ticket is on its way to {email}. Free to change
              until the evening before.
            </div>
          )}
        </div>
      </form>
    </section>
  );
}
