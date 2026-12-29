"use client";

import { type FormEvent, useState } from "react";
import { useBox } from "./box-state";
import { KINDS, money, postage, pounds, weight, ZONES, type ZoneId } from "./data";
import s from "./sweet-shop-baklava.module.css";

const DAYS = ["Monday", "Tuesday", "Wednesday"];

export function Send() {
  const { items, grams, price, count, act } = useBox();
  const [zoneId, setZone] = useState<ZoneId>("uk");
  const [day, setDay] = useState(DAYS[0]);
  const [done, setDone] = useState("");

  const zone = ZONES.find((z) => z.id === zoneId) ?? ZONES[0];
  const collect = zone.id === "shop";
  const ask = zone.first === null;
  const post = postage(zone, grams);
  const stuck = zone.cream ? [] : KINDS.filter((k) => k.cream && count(k.id));

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name")).trim();
    setDone(
      collect
        ? `Thank you, ${name}. Your box is ready from 11:00 on the next open day.`
        : `Thank you, ${name}. Your box leaves on ${day} and we write to you when it does.`,
    );
  };

  return (
    <div className={s.sending}>
      <fieldset className={s.zones}>
        <legend className={s.srOnly}>Where does it go?</legend>
        {ZONES.map((z) => (
          <label key={z.id}>
            <input
              type="radio"
              name="zone"
              checked={zone.id === z.id}
              onChange={() => {
                setZone(z.id);
                setDone("");
              }}
            />
            <span className={s.zone}>
              <b>{z.name}</b>
              <span>{z.takes}</span>
              <span>
                {z.first === null ? "Write to us" : z.first ? pounds(z.first) : "Free"}
                {z.more ? <small>+ {pounds(z.more)} each extra kilo</small> : null}
              </span>
              {zone.id === z.id ? <em>{z.rule}</em> : null}
            </span>
          </label>
        ))}
      </fieldset>

      <div className={s.slip}>
        <dl className={s.lines}>
          <div>
            <dt>
              Your box, {items.length} {items.length === 1 ? "piece" : "pieces"}, {weight(grams)}
            </dt>
            <dd>{money(price)}</dd>
          </div>
          <div>
            <dt>{collect ? "Collecting" : "Postage"}</dt>
            <dd>{ask ? "Ask us" : money(post)}</dd>
          </div>
          <div className={s.total}>
            <dt>Total</dt>
            <dd>{ask ? "Ask us" : money(price + post)}</dd>
          </div>
        </dl>

        <div aria-live="polite">
          {done ? <p className={s.done}>{done}</p> : null}
          {!done && stuck.length && !ask ? (
            <div className={s.stuck}>
              <p>
                {stuck
                  .map(
                    (k) => `${count(k.id)} ${count(k.id) === 1 ? k.name.toLowerCase() : k.plural}`,
                  )
                  .join(" and ")}{" "}
                in your box: they have milk cream inside, and stay in the UK.
              </p>
              <button type="button" className={s.main} onClick={() => act({ do: "swap" })}>
                Swap for almond and cashew
              </button>
            </div>
          ) : null}
        </div>

        {ask ? (
          <a className={s.main} href="mailto:post@varak.example">
            Write to post@varak.example
          </a>
        ) : !items.length ? (
          <a className={s.main} href="#top">
            Your box is empty, fill it
          </a>
        ) : done || stuck.length ? null : (
          <form className={s.form} onSubmit={submit}>
            <label>
              Your name
              <input name="name" required autoComplete="name" />
            </label>
            <label>
              Email
              <input name="email" type="email" required autoComplete="email" />
            </label>
            {collect ? null : (
              <>
                <label className={s.wide}>
                  Address it goes to
                  <textarea name="address" required rows={2} autoComplete="street-address" />
                </label>
                <fieldset className={`${s.choice} ${s.wide}`}>
                  <legend>Leaves us on</legend>
                  {DAYS.map((d) => (
                    <label key={d}>
                      <input
                        type="radio"
                        name="day"
                        checked={day === d}
                        onChange={() => setDay(d)}
                      />
                      <span>{d}</span>
                    </label>
                  ))}
                </fieldset>
              </>
            )}
            <button type="submit" className={`${s.main} ${s.wide}`}>
              Order for {money(price + post)}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
