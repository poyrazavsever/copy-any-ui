"use client";

import { Minus, Plus } from "lucide-react";
import { type FormEvent, useRef, useState } from "react";
import s from "./bakery-preorder.module.css";
import { BREADS, clock, placesLeft, pounds, SHOPS, type ShopId, SLOTS } from "./bread";
import { MOST, useOrder } from "./order-context";

type Kept = { name: string; day: string; at: number; shop: string; count: number; total: number };

export function Collect() {
  const { day, lines, count, total, ready, add, remove, clear } = useOrder();
  const [shop, setShop] = useState<ShopId>("row");
  const [wanted, setWanted] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [tried, setTried] = useState(false);
  const [kept, setKept] = useState<Kept | null>(null);
  const ticket = useRef<HTMLDivElement>(null);

  const place = SHOPS.find((x) => x.id === shop) ?? SHOPS[0];
  const last = lines.find((l) => l.bread.out === ready)?.bread;
  const open = (slot: number) => slot >= ready && placesLeft(day.id, shop, slot) > 0;
  // A time that filled up, or came too early for a bread added later, no longer counts.
  const slot = wanted !== null && open(wanted) ? wanted : null;

  const problem = !count
    ? "Your bag is empty. Pick a bread first."
    : slot === null
      ? "Choose a time to collect."
      : !name.trim()
        ? "Tell us a name for the bag."
        : "";

  const send = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (problem || slot === null) {
      if (count && slot !== null) document.getElementById("bag-name")?.focus();
      return;
    }
    setKept({ name: name.trim(), day: day.name, at: slot, shop: place.name, count, total });
    clear();
    setTried(false);
    setWanted(null);
    requestAnimationFrame(() => {
      ticket.current?.focus({ preventScroll: true });
      ticket.current?.scrollIntoView({ block: "nearest" });
    });
  };

  return (
    <section className={s.collect} id="collect" aria-labelledby="collect-title">
      <form className={s.form} onSubmit={send} noValidate>
        <div className={s.choices}>
          <h2 id="collect-title">When will you come on {day.name}?</h2>

          <fieldset className={s.shops}>
            <legend className={s.hidden}>Shop</legend>
            {SHOPS.map((x) => (
              <label key={x.id}>
                <input
                  type="radio"
                  name="shop"
                  checked={shop === x.id}
                  onChange={() => setShop(x.id)}
                />
                <span>{x.name}</span>
              </label>
            ))}
          </fieldset>

          <fieldset className={s.slots}>
            <legend className={s.hidden}>Time</legend>
            {SLOTS.map((t) => {
              const left = placesLeft(day.id, shop, t);
              const early = t < ready;
              return (
                <label key={t}>
                  <input
                    type="radio"
                    name="slot"
                    checked={slot === t}
                    disabled={!open(t)}
                    onChange={() => {
                      setWanted(t);
                      setKept(null);
                    }}
                  />
                  <span>
                    <b>{clock(t)}</b>
                    {early
                      ? "Still baking"
                      : left
                        ? `${left} ${left === 1 ? "place" : "places"}`
                        : "Full"}
                  </span>
                </label>
              );
            })}
          </fieldset>
          <p className={s.slotNote} aria-live="polite">
            {last && ready > SLOTS[0]
              ? `The ${last.many} leave the oven at ${clock(ready)}, so your bag is ready after that.`
              : "A place is ten minutes at the hatch. No queue, your bag is packed."}
          </p>
        </div>

        <div className={s.ticketPaper} ref={ticket} tabIndex={-1}>
          {kept && !count ? (
            <div className={s.kept} role="status">
              <h3>Kept for {kept.name}</h3>
              <p className={s.keptTime}>{clock(kept.at)}</p>
              <p>
                {kept.day} at {kept.shop}. {kept.count} {kept.count === 1 ? "piece" : "pieces"},{" "}
                {pounds(kept.total)}, paid when you collect.
              </p>
              <button type="button" className={s.button} onClick={() => setKept(null)}>
                Order something else
              </button>
            </div>
          ) : (
            <>
              <h3>Your order</h3>
              {lines.length ? (
                <ul className={s.lines}>
                  {lines.map(({ bread, count: n }) => (
                    <li key={bread.id}>
                      <button
                        type="button"
                        aria-label={`One less: ${bread.name}`}
                        onClick={() => remove(bread.id)}
                      >
                        <Minus aria-hidden />
                      </button>
                      <b>{n}</b>
                      <button
                        type="button"
                        aria-label={`One more: ${bread.name}`}
                        disabled={n >= MOST}
                        onClick={() => add(bread.id)}
                      >
                        <Plus aria-hidden />
                      </button>
                      <span>{BREADS[bread.id].name}</span>
                      <span className={s.lineSum}>{pounds(n * bread.price)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={s.nothing}>
                  Nothing in the bag yet. <a href="#top">Back to the shelf</a>
                </p>
              )}
              <dl className={s.sums}>
                <div>
                  <dt>Collect</dt>
                  <dd>
                    {day.name}
                    {slot !== null && `, ${clock(slot)}`}
                    <br />
                    {place.name}
                  </dd>
                </div>
                <div className={s.total}>
                  <dt>To pay in the shop</dt>
                  <dd>{pounds(total)}</dd>
                </div>
              </dl>
              <label className={s.name} htmlFor="bag-name">
                Name on the bag
              </label>
              <input
                id="bag-name"
                className={s.nameField}
                type="text"
                autoComplete="given-name"
                maxLength={30}
                value={name}
                aria-describedby="order-problem"
                aria-invalid={tried && count > 0 && slot !== null && !name.trim()}
                onChange={(e) => setName(e.target.value)}
              />
              <button type="submit" className={s.button}>
                Keep it for me
              </button>
              <p id="order-problem" className={s.problem} role="alert">
                {tried && problem}
              </p>
            </>
          )}
        </div>
      </form>
    </section>
  );
}
