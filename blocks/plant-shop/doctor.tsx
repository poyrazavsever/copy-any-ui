"use client";

import { useState } from "react";
import s from "./plant-shop.module.css";
import { PlantView } from "./plant-view";
import type { Wish } from "./stage";

type Sign = {
  id: string;
  name: string;
  ill?: Wish["ill"];
  wilt?: number;
  reach?: number;
  still: string;
  dry: [title: string, text: string];
  damp: [title: string, text: string];
};

const signs: Sign[] = [
  {
    id: "yellow",
    name: "Lower leaves turn yellow",
    ill: [1, 0, 0, 0],
    still: "/blocks/plant-shop/ill-yellow.webp",
    damp: [
      "Too much water",
      "Roots breathe, and yours are holding their breath. Leave the can alone until the top half of the soil is dry, and empty the saucer.",
    ],
    dry: [
      "Thirst, or simply age",
      "Give it one thorough watering, until it runs out below. If only the oldest leaf goes, that is how plants make room.",
    ],
  },
  {
    id: "tips",
    name: "Tips go brown and crisp",
    ill: [0, 1, 0, 0],
    still: "/blocks/plant-shop/ill-tips.webp",
    damp: [
      "Hard water or dry air",
      "Salts from tap water and feed gather in the tips. Rinse the soil through once with rainwater and keep the pot away from the radiator.",
    ],
    dry: [
      "It dried out once too often",
      "The brown will not turn green again, so trim it if it bothers you. Then water a little before the soil is bone dry.",
    ],
  },
  {
    id: "wilt",
    name: "Everything hangs",
    wilt: 1,
    still: "/blocks/plant-shop/ill-wilt.webp",
    damp: [
      "Trouble at the roots",
      "Wet soil and limp leaves mean the roots have stopped drinking. Take it out, cut off whatever is brown and soft, and use fresh, dry soil.",
    ],
    dry: [
      "It is only thirsty",
      "Water it well and go for a walk. A peace lily is usually upright again within a few hours.",
    ],
  },
  {
    id: "patches",
    name: "Pale, papery patches",
    ill: [0, 0, 1, 0],
    still: "/blocks/plant-shop/ill-patches.webp",
    damp: [
      "Sunburn",
      "Midday sun through glass did this. Move it a step back from the window. The marks stay, new leaves come without them.",
    ],
    dry: [
      "Sunburn, and thirst with it",
      "Midday sun through glass did this. Move it a step back from the window, then water it properly. New leaves come without marks.",
    ],
  },
  {
    id: "reach",
    name: "Long stalks, small pale leaves",
    ill: [0, 0, 0, 1],
    reach: 1,
    still: "/blocks/plant-shop/ill-reach.webp",
    damp: [
      "It is looking for a window",
      "Too little light, and in the dark it drinks less, too. Move it closer to the glass and water less often until it grows again.",
    ],
    dry: [
      "It is looking for a window",
      "Too little light. Move it closer to the glass, a step a week, so the leaves can get used to it.",
    ],
  },
];

export function Doctor({ glaze }: { glaze: string }) {
  const [at, setAt] = useState(2);
  const [damp, setDamp] = useState(false);
  const sign = signs[at];
  const [title, text] = damp ? sign.damp : sign.dry;

  return (
    <section className={s.doctor} id="doctor" aria-labelledby="doctor-title">
      <h2 id="doctor-title">What is it trying to say?</h2>
      <fieldset className={s.signs}>
        <legend>What you see</legend>
        {signs.map((one, i) => (
          <label key={one.id}>
            <input type="radio" name="flatleaf-sign" checked={at === i} onChange={() => setAt(i)} />
            <span>{one.name}</span>
          </label>
        ))}
      </fieldset>
      <PlantView
        className={s.patient}
        plant="lily"
        up
        pot="round"
        glaze={glaze}
        sun={-0.22}
        ill={sign.ill}
        wilt={sign.wilt}
        reach={sign.reach}
        box={[-1.9, 1.9, -1.62, 2.45]}
        stills={[sign.still, sign.still]}
      />
      <div className={s.answer}>
        <fieldset>
          <legend>Push a finger into the soil. It feels</legend>
          <div className={s.soil}>
            {["dry", "damp"].map((name, i) => (
              <label key={name}>
                <input
                  type="radio"
                  name="flatleaf-soil"
                  checked={damp === Boolean(i)}
                  onChange={() => setDamp(Boolean(i))}
                />
                <span>{name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div role="status">
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
      </div>
    </section>
  );
}
