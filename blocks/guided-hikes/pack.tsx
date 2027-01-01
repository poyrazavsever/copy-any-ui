"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { EMPTY_PACK, PACK } from "./data";
import s from "./guided-hikes.module.css";

const kilos = (g: number) => (g / 1000).toFixed(1);

export function Pack() {
  const [picked, setPicked] = useState<string[]>(["Walking poles", "Spare socks"]);
  const carried = PACK.filter((i) => i.must || picked.includes(i.name));
  const grams = EMPTY_PACK + carried.reduce((sum, i) => sum + i.grams, 0);
  const word =
    grams < 5000
      ? "You will forget it is there."
      : grams < 6000
        ? "Fine for a day. Not a gram more, though."
        : "You will know about it by the second hour.";

  return (
    <section className={s.packing} id="pack" aria-labelledby="pack-title">
      <h2 id="pack-title">What to put on your back</h2>
      <div className={s.total}>
        <p aria-live="polite">
          <b>{kilos(grams)}</b> kg
        </p>
        <p>{word}</p>
        <p className={s.soft}>
          With the empty pack, {EMPTY_PACK} g. Rope, first aid and the shelter are on ours.
        </p>
      </div>
      <ul>
        {PACK.map((i) => (
          <li key={i.name}>
            <label data-must={i.must}>
              <input
                type="checkbox"
                checked={i.must || picked.includes(i.name)}
                disabled={i.must}
                onChange={() =>
                  setPicked((p) =>
                    p.includes(i.name) ? p.filter((n) => n !== i.name) : [...p, i.name],
                  )
                }
              />
              <span className={s.tick}>
                <Check aria-hidden="true" />
              </span>
              <span>
                {i.name}
                {i.must && <em> always</em>}
              </span>
              <span className={s.grams}>{i.grams.toLocaleString("en-GB")} g</span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
