"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import s from "./campsite.module.css";
import { GEAR } from "./gear";
import { TentIcon } from "./hero";
import { useStay } from "./stay";
import { SEASONS, type Season } from "./sun";

interface Item {
  id: string;
  name: string;
  grams: number;
  why: string;
}

const always: Item[] = [
  { id: "tent", name: "Tent", grams: 2900, why: "With all its poles" },
  { id: "bag", name: "Sleeping bag", grams: 1100, why: "Ours are for hire at £5" },
  { id: "mat", name: "Mat", grams: 480, why: "The ground is colder than you" },
  { id: "torch", name: "Torch", grams: 90, why: "No lights on the meadow" },
  { id: "mug", name: "Mug", grams: 120, why: "Tea is free at the gate" },
  { id: "stove", name: "Stove", grams: 420, why: "Or use the fire bowls" },
  { id: "jacket", name: "Rain jacket", grams: 350, why: "It is Cumbria" },
  { id: "towel", name: "Towel", grams: 300, why: "Dries on a guy line" },
];

const extra: Record<Season["id"], Item[]> = {
  may: [
    { id: "hat", name: "Wool hat", grams: 80, why: "For sleeping, really" },
    { id: "jumper", name: "Jumper", grams: 520, why: "Nights near five degrees" },
    { id: "bottle", name: "Hot water bottle", grams: 330, why: "We fill it until ten" },
    { id: "wellies", name: "Wellies", grams: 1600, why: "Dew up to the ankle" },
  ],
  june: [
    { id: "swimsuit", name: "Swimsuit", grams: 150, why: "Ladder at the jetty" },
    { id: "sunhat", name: "Sun hat", grams: 90, why: "Little shade at noon" },
    { id: "mask", name: "Eye mask", grams: 30, why: "It is light before five" },
    { id: "book", name: "Long book", grams: 400, why: "See half past two" },
  ],
  september: [
    { id: "jumper", name: "Jumper", grams: 520, why: "Dark by half past eight" },
    { id: "hat", name: "Wool hat", grams: 80, why: "For the last swim" },
    { id: "wellies", name: "Wellies", grams: 1600, why: "The path gets soft" },
    { id: "pegs", name: "Spare pegs", grams: 160, why: "First autumn wind" },
  ],
};

export function Packing() {
  const { tent } = useStay();
  const [season, setSeason] = useState(SEASONS[1]);
  const [packed, setPacked] = useState<ReadonlySet<string>>(new Set(["torch", "mug"]));
  const items = [...always, ...extra[season.id]];
  const hired = tent !== "own";
  const isIn = (item: Item) => (item.id === "tent" && hired) || packed.has(item.id);
  const done = items.filter(isIn);
  const grams = done.reduce((sum, item) => sum + (item.id === "tent" && hired ? 0 : item.grams), 0);

  const toggle = (id: string) => {
    const next = new Set(packed);
    if (!next.delete(id)) next.add(id);
    setPacked(next);
  };

  return (
    <section className={s.packing} id="packing" aria-labelledby="packing-title">
      <div className={s.packingHead}>
        <h2 id="packing-title">Twelve things, one rucksack</h2>
        <fieldset className={s.seasons}>
          <legend className={s.hidden}>Season</legend>
          {SEASONS.map((item) => (
            <label key={item.id}>
              <input
                type="radio"
                name="pack-season"
                checked={season === item}
                onChange={() => setSeason(item)}
              />
              <span>{item.label.replace(/^\d+ /, "")}</span>
            </label>
          ))}
        </fieldset>
        <p className={s.weight} aria-live="polite">
          <b>{(grams / 1000).toFixed(1)}</b> kg on your back
          <span>{done.length === 12 ? "That is everything" : `${done.length} of 12 packed`}</span>
        </p>
      </div>
      <ul className={s.gear}>
        {items.map((item) => {
          const ours = item.id === "tent" && hired;
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={isIn(item)}
                disabled={ours}
                onClick={() => toggle(item.id)}
              >
                <span className={s.thing}>
                  {item.id === "tent" ? (
                    <TentIcon kind={tent === "own" ? "tunnel" : tent} />
                  ) : (
                    <svg viewBox="0 0 120 120" aria-hidden="true">
                      {GEAR[item.id]}
                    </svg>
                  )}
                  <i>
                    <Check aria-hidden="true" />
                  </i>
                </span>
                <b>{item.name}</b>
                <small>{ours ? "Ours is up already" : item.why}</small>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
