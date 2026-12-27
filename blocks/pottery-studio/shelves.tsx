"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import s from "./pottery-studio.module.css";

const RENT = 9;
/** Shelf by shelf: what stands on it, or nothing when it is free. Six in a row, four rows. */
const rack = [
  ["jug", "deep"],
  ["bowls", "sage"],
  ["mug", "clay"],
  ["vase", "white"],
  null,
  ["plates", "deep"],
  ["vase", "clay"],
  null,
  ["bottle", "sage"],
  ["bowls", "white"],
  ["jug", "red"],
  ["mug", "deep"],
  ["plates", "white"],
  ["bottle", "deep"],
  ["vase", "sage"],
  null,
  ["mug", "white"],
  ["bowls", "clay"],
  null,
  ["mug", "red"],
  ["jug", "white"],
  ["plates", "sage"],
  ["bottle", "clay"],
  null,
] as const;

const tones = {
  deep: ["var(--pot-deep)", "var(--pot-deep-shade)"],
  sage: ["var(--pot-sage)", "var(--pot-sage-shade)"],
  clay: ["var(--pot-clay)", "var(--pot-clay-shade)"],
  white: ["var(--pot-white)", "var(--pot-white-shade)"],
  red: ["var(--pot-red)", "var(--pot-red-shade)"],
};

/** Outlines of the pots, all standing on y = 100. The dark side is the same outline, cut in half. */
const shapes = {
  jug: "M38 28H64C63 40 74 48 74 68C74 86 67 100 62 100H36C31 100 24 86 24 68C24 48 39 40 38 28ZM68 42C86 38 92 74 70 80L71 73C81 68 78 47 69 50Z",
  bowls:
    "M16 54H84C82 68 72 76 64 77H84C82 91 70 100 60 100H40C30 100 18 91 16 77H36C28 76 18 68 16 54Z",
  mug: "M26 50H70V56C90 54 90 88 69 86C68 94 66 100 60 100H36C28 100 26 86 26 50ZM70 63V79C80 80 80 62 70 63Z",
  vase: "M42 14H58C57 34 74 44 74 66C74 86 64 100 60 100H40C36 100 26 86 26 66C26 44 43 34 42 14Z",
  bottle:
    "M45 20H55V48C68 52 70 62 70 72V96C70 99 68 100 66 100H34C32 100 30 99 30 96V72C30 62 32 52 45 48Z",
  plates:
    "M10 74H90C88 80 80 82 72 82H90C88 88 80 90 72 90H90C88 97 78 100 68 100H32C22 100 12 97 10 90H28C20 90 12 88 10 82H28C20 82 12 80 10 74Z",
};

export function Shelves() {
  const [mine, setMine] = useState<number[]>([5]);
  const [held, setHeld] = useState(false);
  const list = [...mine].sort((a, b) => a - b);
  const free = rack.filter((r) => !r).length;
  const toggle = (n: number) =>
    setMine((m) => (m.includes(n) ? m.filter((k) => k !== n) : [...m, n]));
  const spoken = list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list.at(-1)}` : list[0];

  return (
    <section className={s.shelves} id="shelves" aria-labelledby="shelves-title">
      <div className={s.shelfText}>
        <h2 id="shelves-title">Rent a shelf, leave your pots</h2>
        <p>
          £{RENT} a month for 60 by 45 centimetres, with your name on it and nobody else’s mugs.{" "}
          {free} of {rack.length} are free, tap the ones you want.
        </p>
        {held ? (
          <div className={s.booked} role="status">
            <Check aria-hidden="true" />
            <p>
              Shelf {spoken} {list.length > 1 ? "are" : "is"} yours until Sunday. Put a pot on{" "}
              {list.length > 1 ? "them" : "it"} by then and we write the label.
            </p>
            <button type="button" className={s.quiet} onClick={() => setHeld(false)}>
              Pick again
            </button>
          </div>
        ) : (
          <div className={s.rent}>
            <p aria-live="polite">
              <span>£{list.length * RENT}</span>
              {list.length ? `a month for shelf ${spoken}` : "No shelf picked yet"}
            </p>
            <button
              type="button"
              className={s.button}
              disabled={!list.length}
              onClick={() => setHeld(true)}
            >
              Hold {list.length > 1 ? "them" : "it"} for me
            </button>
          </div>
        )}
      </div>

      <svg className={s.defs} aria-hidden="true">
        <defs>
          {Object.entries(shapes).map(([name, d]) => (
            <symbol key={name} id={`footring-${name}`} viewBox="0 0 100 100">
              <clipPath id={`footring-${name}-cut`}>
                <path d={d} clipRule="evenodd" />
              </clipPath>
              <path d={d} fill="var(--lit)" fillRule="evenodd" />
              <rect
                x="56"
                width="44"
                height="100"
                fill="var(--dim)"
                clipPath={`url(#footring-${name}-cut)`}
              />
            </symbol>
          ))}
        </defs>
      </svg>
      <ul className={s.rack}>
        {rack.map((pot, i) => {
          const n = i + 1;
          if (pot) {
            const [lit, dim] = tones[pot[1]];
            return (
              <li key={`shelf-${n}`}>
                <svg
                  viewBox="0 0 100 100"
                  role="img"
                  aria-label={`Shelf ${n}, taken`}
                  style={{ "--lit": lit, "--dim": dim } as React.CSSProperties}
                >
                  <use href={`#footring-${pot[0]}`} />
                </svg>
              </li>
            );
          }
          return (
            <li key={`shelf-${n}`}>
              <button
                type="button"
                aria-pressed={mine.includes(n)}
                aria-label={`Shelf ${n}, free`}
                disabled={held}
                onClick={() => toggle(n)}
              >
                <span>{n}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
