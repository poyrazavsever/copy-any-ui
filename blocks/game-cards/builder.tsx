"use client";

import { ArrowRight, RotateCcw } from "lucide-react";
import { type CSSProperties, useState } from "react";
import s from "./builder.module.css";
import { BUDGET, cards, costOf, DECK, label, starter } from "./rules";
import { place } from "./table";

const costs = [0, 1, 2, 3, 4];

export function Builder({
  deck,
  change,
  play,
}: {
  deck: number[];
  change: (d: number[]) => void;
  play: () => void;
}) {
  const [seen, setSeen] = useState(4);
  const [note, setNote] = useState("");
  const card = cards[seen];
  const cost = costOf(deck);
  const ready = deck.length === DECK && cost <= BUDGET;

  const toggle = (id: number) => {
    setSeen(id);
    if (deck.includes(id)) {
      change(deck.filter((c) => c !== id));
      setNote("");
    } else if (deck.length === DECK) setNote("Twelve is full. Take one out first.");
    else if (cost + cards[id].cost > BUDGET)
      setNote(`That would be ${cost + cards[id].cost - BUDGET} over.`);
    else {
      change([...deck, id].sort((a, b) => a - b));
      setNote("");
    }
  };

  return (
    <div className={s.builder}>
      <div className={s.plan}>
        <dl className={s.sums}>
          <div>
            <dt>Cards</dt>
            <dd>
              {deck.length}
              <span> of {DECK}</span>
            </dd>
          </div>
          <div>
            <dt>Cost</dt>
            <dd>
              {cost}
              <span> of {BUDGET}</span>
            </dd>
          </div>
        </dl>

        <ul className={s.curve} aria-label="How many cards of each cost">
          {costs.map((c) => {
            const n = deck.filter((id) => cards[id].cost === c).length;
            return (
              <li key={c} aria-label={`Cost ${c}: ${n}`}>
                <i style={{ "--n": n } as CSSProperties} />
                <b>{n}</b>
                <span>{c}</span>
              </li>
            );
          })}
        </ul>

        <div className={s.about}>
          <h2>{card.name}</h2>
          <p>{card.power ?? "Plain and honest. Counts what it says."}</p>
        </div>

        <div className={s.acts}>
          <p role="status">
            {note ||
              (deck.length < DECK
                ? `${DECK - deck.length} more to choose.`
                : "Ready for the table.")}
          </p>
          <button type="button" className={s.play} disabled={!ready} onClick={play}>
            Play this deck
            <ArrowRight aria-hidden />
          </button>
          <button
            type="button"
            className={s.back}
            aria-label="Back to the first deck"
            onClick={() => {
              change(starter);
              setNote("");
            }}
          >
            <RotateCcw aria-hidden />
          </button>
        </div>
      </div>

      <ul className={s.grid}>
        {cards.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              aria-pressed={deck.includes(c.id)}
              aria-label={`${label(c.id)}, cost ${c.cost}. ${c.power ?? ""}`}
              onClick={() => toggle(c.id)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setSeen(c.id)}
              onFocus={() => setSeen(c.id)}
            >
              <i style={{ backgroundPosition: place(c.id) }} />
              <span aria-hidden="true">{c.cost}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
