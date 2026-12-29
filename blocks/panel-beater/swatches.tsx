"use client";

import { useState } from "react";
import s from "./panel-beater.module.css";

const CARDS = [
  {
    id: "A",
    title: "Too yellow.",
    text: "Fine under the workshop lamp, wrong in the car park. We add a drop of red and spray another card.",
  },
  {
    id: "B",
    title: "Too red.",
    text: "Straight from the paint code, before the sun had its years with your car. We tone it down.",
  },
  {
    id: "C",
    title: "That is the one.",
    text: "You can hardly find its edge. This mix goes in the gun, and the lacquer runs over the whole panel.",
  },
];

export function Swatches() {
  const [picked, setPicked] = useState<string | null>(null);
  const answer = CARDS.find((card) => card.id === picked);

  return (
    <section className={s.colour} id="colour" aria-labelledby="colour-title">
      <div className={s.colourText}>
        <h2 id="colour-title">Three mixes, one is your car</h2>
        <p>
          The background is your door. The cards share its paint code, but code and car drift apart
          with age, so we spray test cards and hold them up in daylight. Which one would you choose?
        </p>
      </div>
      <div className={s.cards}>
        {CARDS.map((card) => (
          <button
            key={card.id}
            type="button"
            data-card={card.id}
            aria-pressed={picked === card.id}
            onClick={() => setPicked(card.id)}
          >
            Card {card.id}
          </button>
        ))}
      </div>
      <p className={s.colourAnswer} aria-live="polite">
        {answer ? (
          <>
            <strong>{answer.title}</strong> {answer.text}
          </>
        ) : (
          <>
            <strong>Tap a card.</strong> Tip: look at the edges, not at the middle.
          </>
        )}
      </p>
    </section>
  );
}
