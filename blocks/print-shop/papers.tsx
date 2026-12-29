"use client";

import { type CSSProperties, useState } from "react";
import s from "./print-shop.module.css";

/** Thickness in mm, rounded; one mm is drawn 48 px tall. */
const PAPERS = [
  {
    name: "Silk 150",
    mm: 0.12,
    tone: "#dfe4ea",
    feel: "Smooth with a low shine. Flyers, booklets.",
  },
  {
    name: "Recycled 140",
    mm: 0.17,
    tone: "#cfc9b8",
    feel: "Grey-white with visible fibres. Takes a pen.",
  },
  {
    name: "Silk 350",
    mm: 0.34,
    tone: "#dfe4ea",
    feel: "The everyday card. Bright colour, clean edge.",
  },
  {
    name: "Uncoated 350",
    mm: 0.45,
    tone: "#ebe4cf",
    feel: "Dry and warm to touch. Colours print softer.",
  },
  {
    name: "Cotton 600",
    mm: 1,
    tone: "#ebe4cf",
    feel: "Thick as a beer mat. People turn it over twice.",
  },
];
const MAX = 3;

export function Papers() {
  const [picked, setPicked] = useState<string[]>(["Uncoated 350"]);
  const [done, setDone] = useState(false);
  const toggle = (name: string) => {
    setDone(false);
    setPicked((p) => (p.includes(name) ? p.filter((n) => n !== name) : [...p, name]));
  };
  return (
    <section className={s.papers} id="paper" aria-labelledby="paper-title">
      <h2 id="paper-title">Feel it before you print on it</h2>
      <p className={s.lead}>
        Five papers seen from the edge, all at the same scale. Tick up to three and we put free
        samples behind the counter for you.
      </p>
      <ul>
        {PAPERS.map((p) => {
          const on = picked.includes(p.name);
          return (
            <li key={p.name}>
              <label>
                <input
                  type="checkbox"
                  checked={on}
                  disabled={!on && picked.length === MAX}
                  onChange={() => toggle(p.name)}
                />
                <span className={s.paperName}>
                  <b>{p.name} gsm</b>
                  <small>{p.feel}</small>
                </span>
                <span
                  className={s.edge}
                  aria-hidden="true"
                  style={{ "--mm": p.mm, "--tone": p.tone } as CSSProperties}
                />
                <span className={s.mm}>{p.mm.toFixed(2)} mm</span>
              </label>
            </li>
          );
        })}
      </ul>
      <div className={s.papersEnd}>
        <button
          type="button"
          className={s.button}
          disabled={picked.length === 0}
          onClick={() => setDone(true)}
        >
          Put {picked.length || "no"} {picked.length === 1 ? "sample" : "samples"} aside
        </button>
        <p role="status">
          {done
            ? `Done. Ask for ${picked.join(", ")} at the counter, any day this week.`
            : `${picked.length} of ${MAX} picked`}
        </p>
      </div>
    </section>
  );
}
