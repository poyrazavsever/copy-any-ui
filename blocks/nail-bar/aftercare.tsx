"use client";

import { type CSSProperties, useState } from "react";
import { useLook } from "./look-context";
import { nailForm, nailPath } from "./nail";
import s from "./nail-bar.module.css";
import { polishOf, SKINS } from "./studio";

type Note = { word: string; title: string; text: string };

const OIL: Note = {
  word: "Oil",
  title: "Two drops of oil",
  text: "Rub it into the skin around each nail before bed. Any plain cuticle oil will do.",
};

const NOTES: Record<number, Note> = {
  1: {
    word: "Go easy",
    title: "Go easy tonight",
    text: "Skip the sauna and the long hot bath until tomorrow. Everything else is fine.",
  },
  3: OIL,
  5: {
    word: "Gloves",
    title: "Gloves for the washing up",
    text: "Hot water and detergent dry the skin and wear the shine. Rubber gloves fix both.",
  },
  7: OIL,
  10: {
    word: "Look",
    title: "Look at the edges",
    text: "If a corner has lifted, do not pick it. Ring us and we will see to it, free until day 14.",
  },
  12: OIL,
  14: {
    word: "Free fix",
    title: "Last day for a free fix",
    text: "Chipped or lifted? Today is the last day we mend it for nothing.",
  },
  16: OIL,
  18: {
    word: "Book",
    title: "Book the next one",
    text: "Saturdays go first. If you want one, today is a good day to ask.",
  },
  21: {
    word: "Off",
    title: "Time to take it off",
    text: "Come in and we soak it off. Peeling takes a layer of your own nail with it.",
  },
};

const REST: Note = {
  word: "",
  title: "Nothing to do",
  text: "Wave at people. Point at things.",
};

const DAYS = Array.from({ length: 21 }, (_, i) => i + 1);
/** Fingernails grow about a tenth of a millimetre a day; the drawn nail is 14 mm long. */
const PER_DAY = 0.1;
const PX = 13;

export function Aftercare() {
  const { polish, skin, shape } = useLook();
  const [day, setDay] = useState(14);
  const note = NOTES[day] ?? REST;
  const grown = day * PER_DAY;
  const tone = SKINS.find((t) => t.id === skin) ?? SKINS[0];
  const d = nailPath(76, 172, nailForm(76, 172, shape, "short"));

  return (
    <section className={s.after} id="aftercare" aria-labelledby="after-title">
      <h2 id="after-title">Three good weeks</h2>
      <fieldset className={s.calendar}>
        <legend className={s.hidden}>Days after your visit</legend>
        {DAYS.map((n) => (
          <label key={n}>
            <input type="radio" name="nb-day" checked={day === n} onChange={() => setDay(n)} />
            <span className={s.hidden}>Day </span>
            <b>{n}</b>
            {NOTES[n] && <span>{NOTES[n].word}</span>}
          </label>
        ))}
      </fieldset>
      <div className={s.dayNote} aria-live="polite">
        <h3>
          Day {day}. {note.title}
        </h3>
        <p>{note.text}</p>
      </div>
      <figure className={s.growth}>
        <svg
          viewBox="-130 -60 260 340"
          role="img"
          aria-label={`Your nail on day ${day}, grown by about ${grown.toFixed(1)} millimetres`}
          style={
            {
              "--skin": tone.base,
              "--shade": tone.shade,
              "--grown": `${(-grown * PX).toFixed(1)}px`,
            } as CSSProperties
          }
        >
          <path d="M-118 300V96C-118 30 -72 -14 0 -14S118 30 118 96V300Z" fill="var(--shade)" />
          <path d="M-118 300V96C-118 30 -72 -14 -8 -14S104 30 104 96V300Z" fill="var(--skin)" />
          <path d={d} className={s.bare} stroke="var(--shade)" strokeWidth="7" />
          <clipPath id="nb-grown">
            <path d={d} />
            <path d="M-90 -160H90V20H-90Z" />
          </clipPath>
          <g clipPath="url(#nb-grown)">
            <g className={s.polish}>
              <path d={d} fill={polishOf(polish).hex} />
              <path
                d="M-34 118V34"
                stroke="#fff"
                strokeOpacity=".4"
                strokeWidth="17"
                strokeLinecap="round"
              />
            </g>
          </g>
        </svg>
        <figcaption>
          <strong>{grown.toFixed(1)} mm</strong> grown. Nails move about a tenth of a millimetre a
          day, so the gap is normal.
        </figcaption>
      </figure>
      <p className={s.careful}>
        Itching, swelling or soreness is not normal. Have the gel taken off and ask a pharmacist or
        doctor.
      </p>
    </section>
  );
}
