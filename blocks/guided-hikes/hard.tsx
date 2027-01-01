"use client";

import { useChoice } from "./choice";
import { steepest, WALKS } from "./data";
import s from "./guided-hikes.module.css";

const LEVELS = [
  {
    id: "easy",
    say: "You talk the whole way.",
    text: "Good paths and trainers will do. If you walk to work, you can walk this.",
  },
  {
    id: "middle",
    say: "You talk in short sentences.",
    text: "Boots, please. An hour or two uphill without a flat piece to rest on.",
  },
  {
    id: "hard",
    say: "You stop talking.",
    text: "A full day, loose stones and a few steps where you use your hands. Do a middle one first.",
  },
] as const;

export function Hard() {
  const { walk } = useChoice();
  return (
    <section className={s.hard} id="hard" aria-labelledby="hard-title">
      <h2 id="hard-title">How hard is hard?</h2>
      <ol>
        {LEVELS.map((l) => {
          const walks = WALKS.filter((w) => w.level === l.id);
          const steep = Math.max(...walks.map(steepest));
          return (
            <li key={l.id} data-on={l.id === walk.level}>
              {/* A true wedge: 100 wide and as many high as the path climbs */}
              <svg viewBox="0 0 100 22" aria-hidden="true">
                <path d={`M0 22L100 ${22 - steep}V22Z`} />
              </svg>
              <p className={s.steep}>{steep} m up in the steepest 100</p>
              <h3>{l.say}</h3>
              <p>{l.text}</p>
              <p className={s.which}>{walks.map((w) => w.name).join(", ")}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
