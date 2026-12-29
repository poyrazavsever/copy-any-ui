"use client";

import { Printer } from "lucide-react";
import { useState } from "react";
import { FLOWERS, HOUSE, LEADERS, MOVING, PARTS, PHONE, PLACES } from "./data";
import s from "./funeral-home.module.css";

function Choice({
  legend,
  name,
  options,
  value,
  onPick,
}: {
  legend: string;
  name: string;
  options: string[];
  value: string;
  onPick: (v: string) => void;
}) {
  return (
    <fieldset className={s.choice}>
      <legend>{legend}</legend>
      <div>
        {options.map((o) => (
          <label key={o}>
            <input checked={value === o} name={name} onChange={() => onPick(o)} type="radio" />
            <span>{o}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Planner() {
  const [name, setName] = useState("");
  const [place, setPlace] = useState("Crematorium");
  const [leader, setLeader] = useState("Not sure yet");
  const [flowers, setFlowers] = useState("Not sure yet");
  const [wishes, setWishes] = useState("");
  const [on, setOn] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(PARTS.map((p) => [p.id, p.on])),
  );
  const [notes, setNotes] = useState<Record<string, string>>({});

  const chosen = PARTS.filter((p) => on[p.id]);
  const minutes = chosen.reduce((t, p) => t + p.minutes, 0) + MOVING;
  const slot = PLACES.find((p) => p.label === place)?.slot ?? 0;
  const over = slot ? minutes - slot : 0;

  return (
    <div className={s.planner}>
      <form className={s.planForm} onSubmit={(e) => e.preventDefault()}>
        <label className={s.field}>
          Who is it for?
          <input
            autoComplete="off"
            maxLength={48}
            onChange={(e) => setName(e.target.value)}
            type="text"
            value={name}
          />
        </label>
        <Choice
          legend="Where"
          name="place"
          onPick={setPlace}
          options={PLACES.map((p) => p.label)}
          value={place}
        />
        <Choice
          legend="Who leads it"
          name="leader"
          onPick={setLeader}
          options={LEADERS}
          value={leader}
        />
        <fieldset className={s.parts}>
          <legend>What happens</legend>
          {PARTS.map((p) => (
            <div data-on={on[p.id]} key={p.id}>
              <label>
                <input
                  checked={on[p.id]}
                  onChange={(e) => setOn({ ...on, [p.id]: e.target.checked })}
                  type="checkbox"
                />
                {p.label}
                <span>{p.minutes} min</span>
              </label>
              {on[p.id] && (
                <input
                  aria-label={`${p.label}: ${p.ask}`}
                  autoComplete="off"
                  maxLength={56}
                  onChange={(e) => setNotes({ ...notes, [p.id]: e.target.value })}
                  placeholder={p.ask}
                  type="text"
                  value={notes[p.id] ?? ""}
                />
              )}
            </div>
          ))}
        </fieldset>
        <Choice
          legend="Flowers or donations"
          name="flowers"
          onPick={setFlowers}
          options={FLOWERS}
          value={flowers}
        />
        <label className={s.field}>
          Anything else people should know
          <textarea
            maxLength={220}
            onChange={(e) => setWishes(e.target.value)}
            rows={3}
            value={wishes}
          />
        </label>
      </form>

      <div className={s.planSide}>
        <section aria-label="Your plan" className={s.sheet}>
          <h3>{name.trim() ? `A ceremony for ${name.trim()}` : "A ceremony"}</h3>
          <dl>
            <div>
              <dt>Where</dt>
              <dd>{place}</dd>
            </div>
            <div>
              <dt>Led by</dt>
              <dd>{leader}</dd>
            </div>
            <div>
              <dt>Flowers</dt>
              <dd>{flowers}</dd>
            </div>
          </dl>
          {chosen.length ? (
            <ol>
              {chosen.map((p) => (
                <li key={p.id}>
                  <b>{p.label}</b>
                  <span>{p.minutes} min</span>
                  {notes[p.id]?.trim() && <em>{notes[p.id]}</em>}
                </li>
              ))}
            </ol>
          ) : (
            <p className={s.empty}>Nothing chosen yet. A ceremony can also be silent.</p>
          )}
          {wishes.trim() && <p className={s.wishes}>{wishes}</p>}
          <p className={s.length} data-over={over > 0} role="status">
            About {minutes} minutes, with {MOVING} for coming in and leaving.{" "}
            {slot === 0 && "There is no fixed limit here."}
            {slot > 0 && over <= 0 && `You have ${slot}.`}
            {over > 0 &&
              `That is ${over} more than the ${slot} you have. Leave a part out, or ask us about a longer time.`}
          </p>
          <p className={s.printed}>
            {HOUSE}, 22 Low Harbour Road, Kestlewick. {PHONE}, day and night.
          </p>
        </section>
        <button className={s.solid} onClick={() => window.print()} type="button">
          <Printer aria-hidden="true" size={20} strokeWidth={1.75} />
          Print this page
        </button>
        <p className={s.private}>
          What you write stays on this screen. It is not sent to us, and it is gone when you close
          the page.
        </p>
      </div>
    </div>
  );
}
