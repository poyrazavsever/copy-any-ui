"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  basketSums,
  countKinds,
  type End,
  floorName,
  inWords,
  KIND_IDS,
  KINDS,
  metres,
  pounds,
  ROOMS,
} from "./load";
import s from "./movers-boxes.module.css";
import { useMove } from "./store";

const door = ({ floor, lift }: End) => `${floorName(floor)} floor${floor && lift ? " (lift)" : ""}`;

export function Request() {
  const move = useMove();
  const { load, quote, weeks } = move;
  const [sentTo, setSentTo] = useState("");
  const thanks = useRef<HTMLDivElement>(null);
  const counts = countKinds(move.entries);
  const goods = basketSums(move.basket);

  useEffect(() => {
    if (sentTo) thanks.current?.focus();
  }, [sentTo]);

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSentTo(String(new FormData(event.currentTarget).get("name")).trim() || "you");
  };

  return (
    <section className={s.request} id="request" aria-labelledby="request-title">
      <div className={s.manifest}>
        <h2 id="request-title">Send us the list</h2>
        <dl>
          {ROOMS.map((room) => {
            const things = KIND_IDS.filter((id) => KINDS[id].room === room.id && counts[id]);
            return (
              <div key={room.id}>
                <dt>{room.name}</dt>
                <dd>
                  {things.length
                    ? things.map((id) => inWords(id, counts[id])).join(", ")
                    : "nothing"}
                </dd>
              </div>
            );
          })}
          <div>
            <dt>Doors</dt>
            <dd>
              {door(move.from)} to {door(move.to).toLowerCase()}
            </dd>
          </div>
          {weeks > 0 && (
            <div>
              <dt>Storage</dt>
              <dd>
                {weeks} {weeks === 1 ? "week" : "weeks"}, {pounds(weeks * quote.storageWeek)} extra
              </dd>
            </div>
          )}
          {goods.full > 0 && (
            <div>
              <dt>Box shop</dt>
              <dd>£{goods.total.toFixed(2)} extra</dd>
            </div>
          )}
        </dl>
        <p className={s.total}>
          {load.boxes} boxes, {metres(load.volume)} m³
          <b>
            {load.volume ? `${pounds(quote.low)} to ${pounds(quote.high)}` : "Nothing in the van"}
          </b>
          <a href="#top">Change the list</a>
        </p>
      </div>

      {sentTo ? (
        <div className={s.thanks} ref={thanks} tabIndex={-1} role="status">
          <h3>Got it, {sentTo}.</h3>
          <p>
            Your list is on our desk. We ring back within one working day, look at the stairs with
            you on a video call, and then put the price in writing.
          </p>
          <button type="button" className={s.outline} onClick={() => setSentTo("")}>
            Send another
          </button>
        </div>
      ) : (
        <form className={s.form} onSubmit={send}>
          <label>
            Your name
            <input name="name" autoComplete="name" required />
          </label>
          <label>
            Phone
            <input name="phone" type="tel" autoComplete="tel" required />
          </label>
          <label>
            From, postcode
            <input name="from" autoComplete="off" required />
          </label>
          <label>
            To, postcode
            <input name="to" autoComplete="off" />
          </label>
          <label className={s.wide}>
            Moving day, if you know it
            <input
              name="date"
              type="date"
              value={move.date}
              onChange={(e) => move.setDate(e.target.value)}
            />
          </label>
          <label className={s.wide}>
            Anything awkward?
            <textarea name="note" rows={3} placeholder="A piano, a narrow turn, a shy cat" />
          </label>
          <button type="submit" className={`${s.solid} ${s.wide}`}>
            Send my list
          </button>
          <p className={`${s.fine} ${s.wide}`}>
            Nothing to pay now. You can change the list until the day before.
          </p>
        </form>
      )}
    </section>
  );
}
