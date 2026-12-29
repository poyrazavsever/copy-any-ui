"use client";

import { useEffect, useRef, useState } from "react";
import {
  bestFor,
  colourFrom,
  type Day,
  FROM,
  type FromId,
  type StylistId,
  TEAM,
  TO,
  type ToId,
} from "./plan";
import s from "./salon-colour.module.css";
import { useColour } from "./state";

const TIMES = ["9:30", "11:00", "13:30", "16:00"];

function Pick({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { id: string; name: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map((o) => (
        <option key={o.id} value={o.id}>
          {o.name}
        </option>
      ))}
    </select>
  );
}

const plain = (list: string[]) => list.map((x) => ({ id: x, name: x }));

export function Book() {
  const { from, to, setFrom, setTo } = useColour();
  const [chosen, setChosen] = useState<StylistId | null>(null);
  const [wish, setWish] = useState<Day>("Thursday");
  const [time, setTime] = useState(TIMES[1]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [done, setDone] = useState(false);
  const thanks = useRef<HTMLDivElement>(null);

  const stylist = TEAM.find((t) => t.id === chosen) ?? bestFor(from, to);
  // A stylist who is off that day moves the visit to their first working day.
  const day = stylist.days.includes(wish) ? wish : stylist.days[0];

  useEffect(() => {
    if (done) thanks.current?.focus();
  }, [done]);

  return (
    <section className={s.book} id="book" aria-labelledby="book-title">
      <h2 id="book-title">Start with a conversation</h2>
      {done ? (
        <div className={s.thanks} ref={thanks} tabIndex={-1}>
          <p>
            See you next {day} at {time}, {name.trim()}.
          </p>
          <p>
            {stylist.name} will do your patch test at the same visit. If your skin stays calm,
            colour can start from {colourFrom(day)}.
          </p>
          <button type="button" className={s.line} onClick={() => setDone(false)}>
            Change something
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setDone(true);
          }}
        >
          <p className={s.letter}>
            I have{" "}
            <Pick
              label="Your hair today"
              value={from}
              options={FROM}
              onChange={(v) => setFrom(v as FromId)}
            />{" "}
            hair and I am thinking of{" "}
            <Pick
              label="The hair you want"
              value={to}
              options={TO}
              onChange={(v) => setTo(v as ToId)}
            />
            . I would like to see{" "}
            <Pick
              label="Stylist"
              value={stylist.id}
              options={TEAM}
              onChange={(v) => setChosen(v as StylistId)}
            />{" "}
            next{" "}
            <Pick
              label="Day"
              value={day}
              options={plain(stylist.days)}
              onChange={(v) => setWish(v as Day)}
            />{" "}
            at <Pick label="Time" value={time} options={plain(TIMES)} onChange={setTime} />.
          </p>
          <div className={s.fields}>
            <label>
              Your name
              <input
                required
                pattern=".*\S.*"
                maxLength={60}
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              Phone
              <input
                required
                type="tel"
                autoComplete="tel"
                pattern="[0-9 +]{7,}"
                title="At least seven numbers"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </label>
            <button type="submit" className={s.solid}>
              Book it
            </button>
          </div>
          <p className={s.small}>
            Free, twenty minutes, with a patch test. Nothing to pay and nothing to decide on the
            day.
          </p>
        </form>
      )}
    </section>
  );
}
