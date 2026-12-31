"use client";

import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { type Day, days, type Person, people, type Way, ways } from "./people";
import s from "./talk-therapy.module.css";

function Choice<T extends string>({
  legend,
  name,
  all,
  free,
  value,
  pick,
}: {
  legend: string;
  name: string;
  all: readonly T[];
  free: readonly T[];
  value: T;
  pick: (v: T) => void;
}) {
  return (
    <fieldset className={s.choice}>
      <legend>{legend}</legend>
      <div>
        {all.map((v) => (
          <label key={v}>
            <input
              type="radio"
              name={name}
              value={v}
              checked={v === value}
              disabled={!free.includes(v)}
              onChange={() => pick(v)}
            />
            <span>{v}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** The three people and the request share one choice. `fees` sits between them on the page. */
export function PeopleAndRequest({ children }: { children: ReactNode }) {
  const [person, setPerson] = useState<Person>(people[0] as Person);
  const [day, setDay] = useState<Day>("Tuesday");
  const [way, setWay] = useState<Way>("In the room");
  const [sent, setSent] = useState("");
  const done = useRef<HTMLDivElement>(null);

  const choose = (next: Person) => {
    setPerson(next);
    if (!next.days.includes(day)) setDay(next.days[0] as Day);
    if (!next.ways.includes(way)) setWay(next.ways[0] as Way);
    setSent("");
  };

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(String(new FormData(e.currentTarget).get("name")).trim() || "you");
  };

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const how = { "In the room": "in the room", "By video": "by video", "By phone": "by phone" }[way];

  return (
    <>
      <section className={s.people} id="people" aria-labelledby="people-title">
        <h2 id="people-title">Three people, six languages</h2>
        <ul>
          {people.map((p) => {
            const on = p.id === person.id;
            return (
              <li key={p.id} data-on={on || undefined}>
                <div className={s.portrait}>
                  {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
                  <img src={p.src} alt={p.alt} width={900} height={845} loading="lazy" />
                </div>
                <div className={s.bio}>
                  <h3>{p.name}</h3>
                  <p>{p.about}</p>
                  <p>{p.languages}</p>
                  <button type="button" aria-pressed={on} onClick={() => choose(p)}>
                    {on ? "Chosen for the first talk" : `Choose ${p.name.split(" ")[0]}`}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {children}

      <section className={s.request} id="request" aria-labelledby="request-title">
        <div className={s.requestText}>
          <h2 id="request-title">Ask for a free hour</h2>
          <p>
            We answer within two working days, by email and without a newsletter. You can stop at
            any point, also after the first talk.
          </p>
          <p className={s.urgent}>
            <b>Not for emergencies.</b> We do not read messages at night or at weekends. If you or
            somebody near you is in danger, call your local emergency number now.
          </p>
        </div>
        {sent ? (
          <div className={s.done} ref={done} tabIndex={-1} role="status">
            <p>Thank you, {sent}.</p>
            <p>
              {person.name} will write to you about a {day}, {how}. If you change your mind, you do
              not have to do anything.
            </p>
            <button type="button" onClick={() => setSent("")}>
              Change the request
            </button>
          </div>
        ) : (
          <form onSubmit={send}>
            <Choice
              legend="Who would you like to meet?"
              name="person"
              all={people.map((p) => p.name)}
              free={people.map((p) => p.name)}
              value={person.name}
              pick={(n) => {
                const next = people.find((p) => p.name === n);
                if (next) choose(next);
              }}
            />
            <Choice
              legend="Which day suits you?"
              name="day"
              all={days}
              free={person.days}
              value={day}
              pick={setDay}
            />
            <Choice
              legend="And how?"
              name="way"
              all={ways}
              free={person.ways}
              value={way}
              pick={setWay}
            />
            <div className={s.fields}>
              <label>
                What should we call you?
                <input name="name" required autoComplete="given-name" />
              </label>
              <label>
                Your email
                <input name="email" type="email" required autoComplete="email" />
              </label>
            </div>
            <p className={s.hint}>
              Please do not write about health here. That can wait for the talk.
            </p>
            <button type="submit">Ask for this hour</button>
          </form>
        )}
      </section>
    </>
  );
}
