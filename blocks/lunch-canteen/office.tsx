"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { useCanteen } from "./canteen";
import s from "./lunch-canteen.module.css";
import {
  bill,
  DELIVERY,
  FREE_FROM,
  KINDS,
  type Person,
  type Pick,
  pounds,
  priceOf,
  STOPS,
  VOUCHER,
  WEEK,
} from "./menu";
import { Plate } from "./plates";

const TEAM: Person[] = [
  { id: "a", name: "Halima", pick: "veg", voucher: false },
  { id: "b", name: "Anders", pick: "main", voucher: false },
  { id: "c", name: "Yuki", pick: "soup", voucher: true },
  { id: "d", name: "Rosalind", pick: "main", voucher: false },
];

const CHOICES: { id: Pick; label: string }[] = [
  ...KINDS.map((k) => ({ id: k.id as Pick, label: k.label })),
  { id: "out", label: "Not today" },
];

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function Office() {
  const { day, setDay, avoid, stop, setStop } = useCanteen();
  const [people, setPeople] = useState(TEAM);
  const [split, setSplit] = useState(false);
  const [sent, setSent] = useState(false);
  const done = useRef<HTMLHeadingElement>(null);

  const change = (id: string, patch: Partial<Person>) =>
    setPeople((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  const sum = bill(people);
  const today = WEEK[day];
  const nameOf = (name: string) => name.trim() || "Somebody";

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (sum.count) setSent(true);
  };

  useEffect(() => {
    if (!sent) return;
    done.current?.focus({ preventScroll: true });
    done.current?.scrollIntoView({ block: "center", behavior: "auto" });
  }, [sent]);

  return (
    <section className={s.office} id="office" aria-labelledby="office-title">
      <div className={s.officeHead}>
        <h2 id="office-title">Pass the list round the office</h2>
        <p>
          Everybody picks, one person sends. In by 10:00 and it is on the bike the same day. From{" "}
          {FREE_FROM} plates the ride is free, below that it is {pounds(DELIVERY)}.
        </p>
      </div>

      <form className={s.order} onSubmit={send}>
        <fieldset className={s.list} disabled={sent}>
          <legend className={s.hidden}>Who eats what</legend>

          <fieldset className={s.days}>
            <legend className={s.hidden}>Day</legend>
            {WEEK.map((d, i) => (
              <label key={d.name}>
                <input
                  type="radio"
                  name="order-day"
                  checked={i === day}
                  onChange={() => setDay(i)}
                />
                <span>
                  {d.name.slice(0, 3)}
                  <i>{d.name.slice(3)}</i>
                </span>
              </label>
            ))}
          </fieldset>

          <ul className={s.dishes}>
            {KINDS.map((k) => {
              const dish = today.dishes[k.id];
              const found = dish.has.filter((a) => avoid.includes(a));
              return (
                <li key={k.id}>
                  <span className={s.mini}>
                    <Plate day={day} kind={k.id} marked={found.length > 0} />
                  </span>
                  <span>
                    {dish.name}
                    <b>{pounds(k.pence)}</b>
                    {found.length > 0 && <em>Contains {found.join(", ").toLowerCase()}</em>}
                  </span>
                </li>
              );
            })}
          </ul>

          {people.map((p, n) => (
            <fieldset key={p.id} className={s.person}>
              <legend className={s.hidden}>{nameOf(p.name)}</legend>
              <input
                className={s.nameField}
                value={p.name}
                maxLength={18}
                autoComplete="off"
                aria-label={`Name ${n + 1}`}
                onChange={(e) => change(p.id, { name: e.target.value })}
              />
              <div className={s.choices}>
                {CHOICES.map((c) => (
                  <label key={c.id}>
                    <input
                      type="radio"
                      name={`pick-${p.id}`}
                      checked={p.pick === c.id}
                      onChange={() => change(p.id, { pick: c.id })}
                    />
                    <span>{c.label}</span>
                  </label>
                ))}
              </div>
              <label className={s.voucher}>
                <input
                  type="checkbox"
                  checked={p.voucher && p.pick !== "out"}
                  disabled={p.pick === "out"}
                  onChange={(e) => change(p.id, { voucher: e.target.checked })}
                />
                <span>Voucher</span>
              </label>
            </fieldset>
          ))}
          <p className={s.note}>
            We take paper lunch vouchers, {pounds(VOUCHER)} each, one a plate. Hand them to the
            rider.
          </p>
        </fieldset>

        <div className={s.bill}>
          {sent ? (
            <div className={s.sent}>
              <h3 ref={done} tabIndex={-1}>
                {plural(sum.count, "plate")} on the list for {today.name}
              </h3>
              <p>
                At {STOPS[stop].street} by {STOPS[stop].time}, with a name on every lid.{" "}
                {pounds(sum.total)} to the rider, {split ? "each for themselves" : "on one bill"},
                card or cash.
              </p>
              <button type="button" onClick={() => setSent(false)}>
                Change the list
              </button>
            </div>
          ) : (
            <>
              <fieldset className={s.how}>
                <legend className={s.hidden}>How to pay</legend>
                {[false, true].map((v) => (
                  <label key={String(v)}>
                    <input
                      type="radio"
                      name="split"
                      checked={split === v}
                      onChange={() => setSplit(v)}
                    />
                    <span>{v ? "Split by name" : "One bill"}</span>
                  </label>
                ))}
              </fieldset>

              <dl className={s.lines}>
                {split
                  ? sum.shares.map((p) => (
                      <div key={p.id}>
                        <dt>{nameOf(p.name)}</dt>
                        <dd>{pounds(p.pence)}</dd>
                      </div>
                    ))
                  : KINDS.map((k) => {
                      const n = people.filter((p) => p.pick === k.id).length;
                      return (
                        <div key={k.id} data-none={n === 0}>
                          <dt>
                            {n} × {k.label}
                          </dt>
                          <dd>{pounds(n * priceOf(k.id))}</dd>
                        </div>
                      );
                    })}
                {!split && (
                  <>
                    <div>
                      <dt>Bike</dt>
                      <dd>{sum.delivery ? pounds(sum.delivery) : "Free"}</dd>
                    </div>
                    {sum.vouchers > 0 && (
                      <div>
                        <dt>{plural(sum.vouchers, "voucher")}</dt>
                        <dd>−{pounds(sum.vouchers * VOUCHER)}</dd>
                      </div>
                    )}
                  </>
                )}
                <div className={s.total}>
                  <dt>Total</dt>
                  <dd aria-live="polite">{pounds(sum.total)}</dd>
                </div>
              </dl>

              <label className={s.where}>
                Bring it to
                <select value={stop} onChange={(e) => setStop(Number(e.target.value))}>
                  {STOPS.map((x, i) => (
                    <option key={x.street} value={i}>
                      {x.street}, by {x.time}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" disabled={sum.count === 0}>
                {sum.count
                  ? `Send ${plural(sum.count, "plate")} for ${today.name}`
                  : "Nobody is eating yet"}
              </button>
            </>
          )}
        </div>
      </form>
    </section>
  );
}
