"use client";

import { Check, Plus } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { CHORES, type Extra, hours, JOBS, PHONE, PHONE_LINK, PLANTING } from "./garden";
import s from "./garden-care.module.css";
import { useGarden } from "./store";

function ExtraRow({ item }: { item: Extra }) {
  const { extras, toggle } = useGarden();
  const on = extras.includes(item.id);
  return (
    <li className={s.extra}>
      <h3>{item.name}</h3>
      <p className={s.when}>{item.when}</p>
      <p className={s.cost}>
        <b>{item.price}</b> {item.per}
      </p>
      <button
        type="button"
        aria-pressed={on}
        aria-label={`Add to my visit: ${item.name}`}
        onClick={() => toggle(item.id)}
      >
        {on ? <Check size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
        {on ? "Added" : "Add"}
      </button>
    </li>
  );
}

export function Once() {
  return (
    <section className={s.once} id="once" aria-labelledby="once-title">
      <div className={s.onceHead}>
        <h2 id="once-title">Once is fine too</h2>
        <p>Add what you need and we price it with you on the first visit. Tools and fuel are in.</p>
      </div>
      <ul className={s.list}>
        {JOBS.map((j) => (
          <ExtraRow key={j.id} item={j} />
        ))}
      </ul>
    </section>
  );
}

export function Share() {
  const { yours, swap, cost } = useGarden();
  return (
    <section className={s.share} id="share" aria-labelledby="share-title">
      <h2 id="share-title" className={s.hidden}>
        What you do and what we do
      </h2>
      <div className={s.shareHead} aria-hidden="true">
        <span>You</span>
        <span>Us</span>
      </div>
      <ul>
        {CHORES.map((c) => {
          const you = yours.includes(c.id);
          return (
            <li key={c.id}>
              <button
                type="button"
                role="switch"
                aria-checked={!you}
                aria-label={`${c.name}: we do it`}
                className={s.swap}
                data-you={you || undefined}
                onClick={() => swap(c.id)}
              >
                <span className={s.sideYou} aria-hidden="true">
                  <b>{c.name}</b>
                  <small>{c.you}</small>
                </span>
                <span className={s.sideUs} aria-hidden="true">
                  <b>{c.name}</b>
                  <small>{c.us}</small>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className={s.shareFoot}>
        <p>Tap a job to take it over. Watering in dry weeks and eating the apples stay with you.</p>
        <p aria-live="polite">
          <strong>£{cost.monthly}</strong> a month for {hours(cost.minutes)} a year
        </p>
      </div>
    </section>
  );
}

export function Planting() {
  return (
    <ul className={s.plantList}>
      {PLANTING.map((p) => (
        <ExtraRow key={p.id} item={p} />
      ))}
    </ul>
  );
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday"];

export function Visit() {
  const { garden, cost, yours, extras, toggle } = useGarden();
  const [sent, setSent] = useState<{ name: string; day: string } | null>(null);
  const done = useRef<HTMLDivElement>(null);
  const added = [...JOBS, ...PLANTING].filter((x) => extras.includes(x.id));

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSent({ name: `${data.get("name")}`.trim(), day: `${data.get("day")}` });
  };

  return (
    <section className={s.visit} id="visit" aria-labelledby="visit-title">
      <div className={s.visitText}>
        <h2 id="visit-title">The first visit is free</h2>
        <p>
          Half an hour, one of us, a tape measure. You get a fixed price on paper before we leave,
          and you can stop at the end of any month.
        </p>
        <dl className={s.summary}>
          <div>
            <dt>Your garden</dt>
            <dd>
              Lawn {garden.lawn} m², hedge {garden.hedge} m, beds {garden.beds} m², trees{" "}
              {garden.trees}
            </dd>
          </div>
          <div>
            <dt>You keep</dt>
            <dd>
              {yours.length
                ? CHORES.filter((c) => yours.includes(c.id))
                    .map((c) => c.name)
                    .join(", ")
                : "Only the watering"}
            </dd>
          </div>
          <div>
            <dt>Rough price</dt>
            <dd>
              £{cost.monthly} a month, £{cost.yearly} a year
            </dd>
          </div>
          {added.length > 0 && (
            <div>
              <dt>And once</dt>
              <dd>
                {added.map((a) => (
                  <button key={a.id} type="button" onClick={() => toggle(a.id)}>
                    <Check size={16} aria-hidden="true" />
                    <span className={s.hidden}>Remove: </span>
                    {a.name}
                  </button>
                ))}
              </dd>
            </div>
          )}
        </dl>
      </div>
      {sent ? (
        <div className={s.done} ref={done} tabIndex={-1} role="status">
          <h3>Thank you, {sent.name}</h3>
          <p>
            We call within two working days to agree a {sent.day}. If the gate sticks, tell us then.
          </p>
          <button type="button" onClick={() => setSent(null)}>
            Change something
          </button>
        </div>
      ) : (
        <form className={s.form} onSubmit={submit}>
          <label>
            Name
            <input name="name" required pattern=".*\S.*" autoComplete="name" />
          </label>
          <label>
            Phone
            <input name="phone" type="tel" required minLength={6} autoComplete="tel" />
          </label>
          <label className={s.wide}>
            Street and village
            <input name="address" required autoComplete="street-address" />
          </label>
          <fieldset className={s.wide}>
            <legend>Which day suits you?</legend>
            <div className={s.days}>
              {DAYS.map((d) => (
                <label key={d}>
                  <input type="radio" name="day" value={d} defaultChecked={d === "Tuesday"} />
                  <span>{d}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <button type="submit" className={`${s.cta} ${s.wide}`}>
            Ask for a first visit
          </button>
          <p className={`${s.wide} ${s.orCall}`}>
            Or call <a href={PHONE_LINK}>{PHONE}</a>, Monday to Friday, 8 to 5.
          </p>
        </form>
      )}
    </section>
  );
}
