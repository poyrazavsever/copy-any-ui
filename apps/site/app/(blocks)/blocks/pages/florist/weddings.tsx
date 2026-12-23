"use client";

import { useState } from "react";
import { Bunch } from "./bunch";
import s from "./florist.module.css";
import type { Stems } from "./stems";

const buttonhole = (a: Stems["flowers"][number], b: Stems["flowers"][number]): Stems => ({
  flowers: [null, null, null, null, a, null, null, b],
  leaves: 0,
});

const pieces: {
  id: string;
  name: string;
  price: string;
  holder: "ribbon" | "jar";
  stems: Stems[];
}[] = [
  {
    id: "bouquet",
    name: "Bridal bouquet",
    price: "from €140",
    holder: "ribbon",
    stems: [
      {
        flowers: [
          "anemone",
          "ranunculus",
          "anemone",
          "anemone",
          "anemone",
          "ranunculus",
          "ranunculus",
          "ranunculus",
          "anemone",
          "anemone",
          "ranunculus",
          "ranunculus",
          "anemone",
          "anemone",
        ],
        leaves: 6,
      },
    ],
  },
  {
    id: "buttonholes",
    name: "Buttonholes",
    price: "€12 each",
    holder: "ribbon",
    stems: [
      buttonhole("anemone", "butter-ranunculus"),
      buttonhole("ranunculus", "anemone"),
      buttonhole("butter-ranunculus", "ranunculus"),
    ],
  },
  {
    id: "tables",
    name: "Table jars",
    price: "€26 a table",
    holder: "jar",
    stems: [
      { flowers: ["anemone", "ranunculus", "butter-ranunculus", null, "anemone"], leaves: 2 },
      {
        flowers: ["ranunculus", "anemone", "anemone", "butter-ranunculus", "ranunculus", "anemone"],
        leaves: 2,
      },
      { flowers: ["anemone", "butter-ranunculus", "ranunculus", null, "anemone"], leaves: 2 },
    ],
  },
];

export function Weddings() {
  const [on, setOn] = useState("bouquet");
  const piece = pieces.find((p) => p.id === on) ?? pieces[0];
  return (
    <div className={s.weddings}>
      <div className={s.weddingArt} data-many={piece.stems.length > 1} data-piece={on}>
        {piece.stems.map((stems, i) => (
          <Bunch
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed list
            key={`${on}-${i}`}
            stems={stems}
            holder={piece.holder}
            label={i ? undefined : piece.name}
          />
        ))}
      </div>
      <div>
        <h2 id="weddings-title">Four weddings a month. Yours could be one.</h2>
        <p>
          Come and sit in the shop eight weeks before. We talk colours, you smell things, and we
          build it the morning of.
        </p>
        <fieldset className={s.plans}>
          <legend className={s.srOnly}>What we make</legend>
          {pieces.map((p) => (
            <label key={p.id}>
              <input
                type="radio"
                name="piece"
                value={p.id}
                checked={on === p.id}
                onChange={() => setOn(p.id)}
              />
              <span>
                {p.name}
                <b>{p.price}</b>
              </span>
            </label>
          ))}
        </fieldset>
        <a className={s.button} data-red href="mailto:weddings@brambleandtwine.example">
          Ask about a date
        </a>
      </div>
    </div>
  );
}
