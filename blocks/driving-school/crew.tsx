"use client";

import { useChoice } from "./context";
import s from "./driving-school.module.css";
import { CREW, type Gearbox } from "./school";

const BOXES: { id: Gearbox; label: string; note: string }[] = [
  {
    id: "manual",
    label: "Manual",
    note: "Three pedals and a gear stick. Harder in week one, second nature by week six, and the licence usually covers automatics too.",
  },
  {
    id: "automatic",
    label: "Automatic",
    note: "Two pedals, more attention left for the road. In many countries a test taken in an automatic only covers automatics, so ask us which rule applies to you.",
  },
];

export function GearboxChoice({ name }: { name: string }) {
  const { gearbox, setGearbox } = useChoice();
  return (
    <div className={s.segments}>
      {BOXES.map((b) => (
        <label key={b.id}>
          <input
            type="radio"
            name={name}
            checked={gearbox === b.id}
            onChange={() => setGearbox(b.id)}
          />
          <span>{b.label}</span>
        </label>
      ))}
    </div>
  );
}

export function Crew() {
  const { gearbox, instructor, setInstructor } = useChoice();
  return (
    <>
      <div className={s.gearbox}>
        <fieldset className={s.choice}>
          <legend className={s.hidden}>Gearbox</legend>
          <GearboxChoice name="crew-gearbox" />
        </fieldset>
        <p aria-live="polite">{BOXES.find((b) => b.id === gearbox)?.note}</p>
      </div>
      <ul className={s.crew}>
        {CREW.filter((c) => c.gearbox === gearbox).map((c) => (
          <li key={c.id}>
            <svg viewBox="0 0 60 120" aria-hidden="true" data-paint={c.paint}>
              <use href="#ds-car" />
            </svg>
            <div>
              <h3>{c.name}</h3>
              <p>{c.manner}</p>
            </div>
            <dl>
              <div>
                <dt>Car</dt>
                <dd>{c.car}</dd>
              </div>
              <div>
                <dt>Drives</dt>
                <dd>{c.days}</dd>
              </div>
              <div>
                <dt>Speaks</dt>
                <dd>{c.speaks}</dd>
              </div>
            </dl>
            <button
              type="button"
              className={s.plain}
              aria-pressed={instructor === c.id}
              onClick={() => setInstructor(instructor === c.id ? "" : c.id)}
            >
              {instructor === c.id ? "Chosen" : `Choose ${c.name.split(" ")[0]}`}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
