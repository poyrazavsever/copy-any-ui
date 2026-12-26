"use client";

import { Minus, Plus, X } from "lucide-react";
import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react";
import s from "./dash-loom.module.css";
import {
  type Cloth,
  days,
  fullDay,
  hours,
  people,
  picksIn,
  projects,
  thisWeek,
  today,
} from "./data";

type Entry = { person: number; project: number; day: number; picks: number };

export function LogTime({
  cloth,
  onLog,
  onUndo,
  onClose,
}: {
  cloth: Cloth;
  onLog: (e: Entry) => void;
  onUndo: (before: Cloth) => void;
  onClose: () => void;
}) {
  const [person, setPerson] = useState(2);
  const [project, setProject] = useState(3);
  const [day, setDay] = useState(today);
  const [picks, setPicks] = useState(2);
  const [done, setDone] = useState<{ text: string; before: Cloth } | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const room = fullDay - picksIn(cloth[thisWeek][person][day]);
  const n = Math.min(picks, room);

  useEffect(() => {
    form.current?.querySelector<HTMLElement>("input:checked")?.focus({ preventScroll: true });
  }, []);

  function send(e: FormEvent) {
    e.preventDefault();
    if (!n) return;
    setDone({
      text: `${people[person].name} now has ${hours((fullDay - room + n) / 2)} hours on ${days[day]}.`,
      before: cloth,
    });
    onLog({ person, project, day, picks: n });
  }

  return (
    <form className={s.form} onSubmit={send} ref={form}>
      <header>
        <h2>Log time</h2>
        <button type="button" onClick={onClose} aria-label="Close">
          <X aria-hidden="true" />
        </button>
      </header>
      <fieldset>
        <legend>Who</legend>
        {people.map((p, i) => (
          <label key={p.name}>
            <input
              type="radio"
              name="person"
              checked={person === i}
              onChange={() => setPerson(i)}
              aria-label={p.name}
            />
            <span>{p.initials}</span>
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Yarn</legend>
        {projects.map((p, i) => (
          <label key={p.key} style={{ "--yarn": `var(${p.yarn})` } as CSSProperties}>
            <input
              type="radio"
              name="project"
              checked={project === i}
              onChange={() => setProject(i)}
              aria-label={p.name}
            />
            <span className={s.dye} />
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Day</legend>
        {days.map((d, i) => (
          <label key={d}>
            <input
              type="radio"
              name="day"
              checked={day === i}
              onChange={() => setDay(i)}
              aria-label={d}
            />
            <span>{d.slice(0, 2)}</span>
          </label>
        ))}
      </fieldset>
      <div className={s.much}>
        <button
          type="button"
          aria-label="Half an hour less"
          disabled={n <= 1}
          onClick={() => setPicks(n - 1)}
        >
          <Minus aria-hidden="true" />
        </button>
        <output aria-label="Hours">{hours(n / 2)} h</output>
        <button
          type="button"
          aria-label="Half an hour more"
          disabled={n >= room}
          onClick={() => setPicks(n + 1)}
        >
          <Plus aria-hidden="true" />
        </button>
        <button type="submit" disabled={!n}>
          Weave it in
        </button>
      </div>
      <p aria-live="polite">
        {done ? (
          <>
            {done.text}{" "}
            <button
              type="button"
              onClick={() => {
                onUndo(done.before);
                setDone(null);
              }}
            >
              Undo
            </button>
          </>
        ) : room ? (
          `${people[person].name} has room for ${hours(room / 2)} hours on ${days[day]}.`
        ) : (
          `${people[person].name}’s ${days[day]} is full.`
        )}
      </p>
    </form>
  );
}
