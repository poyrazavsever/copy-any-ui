"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { wholePounds } from "./data";
import s from "./saas-pos.module.css";

const KIT = [
  { id: "tablet", name: "A tablet", need: "Nine inches or more, from 2019 or later.", cost: 120 },
  {
    id: "printer",
    name: "A receipt printer",
    need: "Paper 58 or 80 mm wide, with a network or USB socket.",
    cost: 140,
  },
  { id: "drawer", name: "A cash drawer", need: "It plugs into the printer.", cost: 45 },
  {
    id: "reader",
    name: "A card reader",
    need: "Keep your contract. Linked readers get the amount by themselves, with any other you type it in.",
    cost: 30,
  },
  {
    id: "screen",
    name: "A kitchen screen",
    need: "The old tablet from the drawer at home will do.",
    cost: 80,
  },
];

export function Hardware() {
  const [have, setHave] = useState(["tablet", "drawer", "reader"]);
  const cost = KIT.filter((k) => !have.includes(k.id)).reduce((n, k) => n + k.cost, 0);
  return (
    <section className={s.hardware} id="hardware" aria-labelledby="hardware-title">
      <h2 id="hardware-title">You probably own it already</h2>
      <fieldset className={s.kit}>
        <legend>
          Tick what is on your counter. The rest is a guide price for a used or simple one.
        </legend>
        {KIT.map((k) => (
          <label key={k.id}>
            <input
              type="checkbox"
              checked={have.includes(k.id)}
              onChange={() =>
                setHave((h) => (h.includes(k.id) ? h.filter((x) => x !== k.id) : [...h, k.id]))
              }
            />
            <i aria-hidden="true">
              <Check size={26} strokeWidth={3} />
            </i>
            <span className={s.kitName}>{k.name}</span>
            <span className={s.kitNeed}>{k.need}</span>
            <span className={s.kitCost}>
              {have.includes(k.id) ? "Yours" : `About ${wholePounds(k.cost)}`}
            </span>
          </label>
        ))}
      </fieldset>
      <p className={s.kitSum} aria-live="polite">
        <b>{cost ? `About ${wholePounds(cost)} to buy` : "Nothing to buy"}</b>
        <span>We do not sell hardware, so we never have a reason to talk you into some.</span>
      </p>
    </section>
  );
}
