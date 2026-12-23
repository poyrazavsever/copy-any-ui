"use client";

import { useState } from "react";
import s from "./tailor.module.css";

const doors = [
  {
    id: "suit",
    title: "The suit",
    price: "from £3,400",
    text: "Two or three pieces. Three fittings, eleven weeks.",
  },
  {
    id: "dinner",
    title: "The dinner jacket",
    price: "from £3,100",
    text: "Barathea, silk facings, one button. Nine weeks.",
  },
  {
    id: "overcoat",
    title: "The overcoat",
    price: "from £3,600",
    text: "Cut to go over a jacket. Order it by August.",
  },
  {
    id: "ties",
    title: "Ties",
    price: "£120",
    text: "Seven folds, made in the back room from cloth ends.",
  },
];

/** Four wardrobe doors: each photo is split down the middle and swings open over its details. */
export function Doors() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <ul className={s.doors}>
      {doors.map((d) => (
        <li key={d.id}>
          <button
            type="button"
            className={s.door}
            aria-expanded={open === d.id}
            onClick={() => setOpen(open === d.id ? null : d.id)}
          >
            <span className={s.inside}>
              <strong>{d.price}</strong>
              <span>{d.text}</span>
            </span>
            {(["left", "right"] as const).map((side) => (
              <span
                key={side}
                className={s.leaf}
                data-side={side}
                style={{ backgroundImage: `url(/blocks/tailor/door-${d.id}.webp)` }}
              />
            ))}
            <span className={s.plate}>{d.title}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
