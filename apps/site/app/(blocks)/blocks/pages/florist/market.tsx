"use client";

import { useState } from "react";
import { useBasket } from "./basket";
import { Bunch } from "./bunch";
import s from "./florist.module.css";
import { euros, type Stems } from "./stems";

const bunches: { name: string; text: string; price: number; tone: string; stems: Stems }[] = [
  {
    name: "The Jam Jar",
    text: "Tulips and one ranunculus",
    price: 24,
    tone: "butter",
    stems: {
      flowers: [
        "orange-tulip",
        "yellow-tulip",
        "orange-tulip",
        "red-tulip",
        "butter-ranunculus",
        "yellow-tulip",
      ],
      leaves: 2,
    },
  },
  {
    name: "The Kitchen Table",
    text: "Anemones, ranunculus, eucalyptus",
    price: 42,
    tone: "red",
    stems: {
      flowers: [
        "anemone",
        "ranunculus",
        "butter-ranunculus",
        "anemone",
        "ranunculus",
        "anemone",
        "anemone",
        "butter-ranunculus",
        "ranunculus",
      ],
      leaves: 4,
    },
  },
  {
    name: "The Show-off",
    text: "Poppies and everything else",
    price: 65,
    tone: "green",
    stems: {
      flowers: [
        "poppy",
        "orange-tulip",
        "anemone",
        "poppy",
        "butter-ranunculus",
        "ranunculus",
        "poppy",
        "anemone",
        "butter-ranunculus",
        "ranunculus",
        "yellow-tulip",
        "poppy",
        "orange-tulip",
      ],
      leaves: 6,
    },
  },
];

export function Market() {
  const { add } = useBasket();
  const [last, setLast] = useState("");
  return (
    <ul className={s.bunches}>
      {bunches.map((b) => (
        <li key={b.name}>
          <div className={s.photo} data-tone={b.tone}>
            <Bunch stems={b.stems} label={`${b.name}: ${b.text.toLowerCase()} in a glass jar`} />
          </div>
          <h3>{b.name}</h3>
          <p>{b.text}</p>
          <span className={s.price}>{euros(b.price)}</span>
          <button
            type="button"
            className={s.button}
            aria-label={`Add ${b.name}, ${euros(b.price)}`}
            onClick={() => {
              add(b.name, b.price);
              setLast(b.name);
            }}
          >
            {last === b.name ? "Added" : "Add"}
          </button>
        </li>
      ))}
    </ul>
  );
}
