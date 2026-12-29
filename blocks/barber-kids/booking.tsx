"use client";

import { Check } from "lucide-react";
import { useRef, useState } from "react";
import s from "./barber-kids.module.css";
import { ChairIcon, Sitter } from "./drawings";
import { CHAIRS, CUTS, type CutId, FIRST, isQuiet, priceOf, SIBLING, TAKEN, TIMES } from "./menu";
import { useShop } from "./shop";

const WORDS = ["One child", "Two children", "Three children"];
const PLACE = ["First child", "Second child", "Third child"];

export function Booking() {
  const { count, setCount, kids, change, day, setDay } = useShop();
  const [picked, setPicked] = useState("");
  const [sent, setSent] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const coming = kids.slice(0, count);
  const total = coming.reduce((sum, kid, i) => sum + priceOf(i, kid.first), 0);
  const takenAt = (time: string) => TAKEN[day][TIMES.indexOf(time)];
  const clash = (time: string) =>
    coming.map((kid) => kid.chair).filter((chair) => takenAt(time).includes(chair));
  // A picked time only counts while every chosen chair is still free then.
  const time = picked && clash(picked).length === 0 ? picked : "";

  const noteFor = (t: string) => {
    if (takenAt(t).length === CHAIRS.length) return "full";
    const busy = clash(t);
    if (busy.length) return `${busy.join(", ")} taken`;
    return isQuiet(day, t) ? "quiet hour" : "free";
  };

  const receipt = (
    <ul className={s.sum}>
      {coming.map((kid, i) => (
        <li key={PLACE[i]}>
          <span>
            <b>{kid.name.trim() || PLACE[i]}</b>
            The {kid.cut} in the {kid.chair}
            {kid.first && ", first haircut"}
          </span>
          <span>£{priceOf(i, kid.first)}</span>
        </li>
      ))}
      <li className={s.total}>
        <b>To pay in the shop</b>
        <b>£{total}</b>
      </li>
    </ul>
  );

  if (sent) {
    return (
      <div className={s.done}>
        <div className={s.sent} ref={box} tabIndex={-1} role="status">
          <h3>
            See you on {day} at {time}
          </h3>
          <p>
            {count > 1 ? "Your chairs are" : "Your chair is"} held. We send a text the day before,
            and moving it is free until then.
          </p>
          {receipt}
          <button type="button" className={s.plain} onClick={() => setSent(false)}>
            Change something
          </button>
        </div>
        <Sitter chair={kids[0].chair} cut={kids[0].cut} />
      </div>
    );
  }

  return (
    <form
      className={s.form}
      onSubmit={(event) => {
        event.preventDefault();
        if (!time) return;
        setSent(true);
        requestAnimationFrame(() => {
          box.current?.focus({ preventScroll: true });
          box.current?.scrollIntoView({ block: "center" });
        });
      }}
    >
      <div>
        <fieldset className={s.count}>
          <legend>Who is coming?</legend>
          {WORDS.map((word, i) => (
            <label key={word}>
              <input
                type="radio"
                name="count"
                checked={count === i + 1}
                onChange={() => setCount(i + 1)}
              />
              <span>{word}</span>
            </label>
          ))}
        </fieldset>

        {coming.map((kid, i) => (
          <fieldset className={s.kid} key={PLACE[i]}>
            <legend>{PLACE[i]}</legend>
            <label className={s.field}>
              First name
              <input
                value={kid.name}
                maxLength={18}
                required
                pattern=".*\S.*"
                autoComplete="off"
                onChange={(e) => change(i, { name: e.target.value })}
              />
            </label>
            <label className={s.field}>
              Cut
              <select value={kid.cut} onChange={(e) => change(i, { cut: e.target.value as CutId })}>
                {CUTS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <div className={s.miniChairs} role="radiogroup" aria-label={`Chair, ${PLACE[i]}`}>
              {CHAIRS.map((c) => (
                <label key={c.id}>
                  <input
                    type="radio"
                    name={`chair-${i}`}
                    aria-label={c.name}
                    checked={kid.chair === c.id}
                    onChange={() => change(i, { chair: c.id })}
                  />
                  <ChairIcon chair={c.id} />
                </label>
              ))}
            </div>
            <label className={s.first}>
              <input
                type="checkbox"
                checked={kid.first}
                onChange={(e) => change(i, { first: e.target.checked })}
              />
              <span aria-hidden="true">
                <Check size={18} strokeWidth={3.5} />
              </span>
              First haircut ever, with envelope, £{FIRST} more
            </label>
          </fieldset>
        ))}

        <fieldset className={s.days} id="when">
          <legend>Which day next week?</legend>
          {Object.keys(TAKEN).map((d) => (
            <label key={d}>
              <input
                type="radio"
                name="day"
                aria-label={d}
                checked={day === d}
                onChange={() => setDay(d)}
              />
              <span aria-hidden="true">{d.slice(0, 3)}</span>
            </label>
          ))}
        </fieldset>
        <fieldset className={s.times}>
          <legend className={s.srOnly}>Time on {day}</legend>
          {TIMES.map((t) => (
            <label key={t}>
              <input
                type="radio"
                name="time"
                required
                disabled={clash(t).length > 0}
                checked={time === t}
                onChange={() => setPicked(t)}
              />
              <span>
                <b>{t}</b>
                <small>{noteFor(t)}</small>
              </span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className={s.receipt}>
        <h3>{time ? `${day}, ${time}` : `${day}, pick a time`}</h3>
        {receipt}
        <p>
          {count > 1
            ? "Side by side, so still twenty minutes."
            : `Brothers and sisters pay £${SIBLING} and sit alongside.`}
        </p>
        <label className={s.field}>
          Your mobile number
          <input name="phone" type="tel" required autoComplete="tel" />
        </label>
        <button type="submit" className={s.button}>
          {count > 1 ? `Book ${count} chairs` : "Book the chair"}
        </button>
      </div>
    </form>
  );
}
