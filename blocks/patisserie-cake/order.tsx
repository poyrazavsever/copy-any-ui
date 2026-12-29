"use client";

import { X } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  addDays,
  allergensOf,
  BANDS,
  bandFor,
  EDGES,
  FILLINGS,
  ICINGS,
  isOpen,
  listed,
  longDate,
  PLACES,
  pounds,
  priceOf,
  setupFor,
  stackFor,
  tiersInWords,
} from "./cakes";
import s from "./patisserie-cake.module.css";
import { useShop } from "./shop";

export function Order() {
  const { cake, place, setPlace, earliest, day, setDay, ordering, setOrdering } = useShop();
  const dialog = useRef<HTMLDialogElement>(null);
  const [thanks, setThanks] = useState<string | null>(null);

  useEffect(() => {
    if (ordering) {
      setThanks(null);
      dialog.current?.showModal();
    } else dialog.current?.close();
  }, [ordering]);

  const { miles, name: town } = PLACES[place];
  const total = priceOf(cake) + BANDS[bandFor(miles)].fee + setupFor(cake, miles);

  const days: Date[] = [];
  if (earliest && day) {
    for (let d = earliest; days.length < 20; d = addDays(d, 1)) if (isOpen(d)) days.push(d);
    if (!days.some((d) => d.getTime() === day.getTime())) days.push(day);
  }

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!day) return;
    const name = String(new FormData(e.currentTarget).get("name")).trim();
    setThanks(
      `Thank you, ${name}. Your cake for ${cake.people} is in the book for ${longDate(day)}, ${miles ? `delivered to ${town}` : "to collect from Sieve Yard"}. We will ring you to go through it before you pay anything.`,
    );
  };

  return (
    <dialog
      ref={dialog}
      className={s.order}
      aria-labelledby="order-title"
      onClose={() => setOrdering(false)}
    >
      <div className={s.orderHead}>
        <h2 id="order-title">{thanks ? "In the book" : `Cake for ${cake.people}`}</h2>
        <button type="button" aria-label="Close" onClick={() => setOrdering(false)}>
          <X aria-hidden="true" />
        </button>
      </div>
      {thanks ? (
        <p role="status">{thanks}</p>
      ) : (
        <form onSubmit={send}>
          <p>
            {FILLINGS[cake.filling].name}, {tiersInWords(stackFor(cake.people).length)},{" "}
            {ICINGS[cake.icing].name.toLowerCase()} icing, {EDGES[cake.edge].name.toLowerCase()}
            {cake.edge === "smooth" ? " edge" : ""}
            {cake.words.trim() ? `, with “${cake.words.trim()}” on top` : ", no words"}. Contains{" "}
            {listed(allergensOf(cake))}.
          </p>
          <label className={s.field}>
            Ready on
            <select
              value={day?.getTime()}
              onChange={(e) => setDay(new Date(Number(e.target.value)))}
            >
              {days.map((d) => (
                <option key={d.getTime()} value={d.getTime()}>
                  {longDate(d)}
                </option>
              ))}
            </select>
          </label>
          <label className={s.field}>
            Where to
            <select value={place} onChange={(e) => setPlace(Number(e.target.value))}>
              {PLACES.map((p, i) => (
                <option key={p.name} value={i}>
                  {p.miles ? `Deliver to ${p.name}, ${p.miles} miles` : "I will collect"}
                </option>
              ))}
            </select>
          </label>
          <label className={s.field}>
            Your name
            <input name="name" type="text" required autoComplete="name" pattern=".*\S.*" />
          </label>
          <label className={s.field}>
            Phone
            <input name="phone" type="tel" required autoComplete="tel" pattern="[0-9 +]{7,}" />
          </label>
          <div className={s.orderFoot}>
            <p>
              <b>{pounds(total)}</b>
              {miles > 0 && <span> with delivery{setupFor(cake, miles) ? " and set-up" : ""}</span>}
            </p>
            <button type="submit" className={s.button}>
              Send the order
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
