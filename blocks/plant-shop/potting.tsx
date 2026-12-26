"use client";

import { type CSSProperties, useState } from "react";
import { useBasket } from "./basket";
import type { PotShape } from "./greenhouse";
import type { PlantId } from "./grow";
import s from "./plant-shop.module.css";
import { PlantView } from "./plant-view";
import { glazes, plantOf, plants, pots, pounds } from "./plants";

export function Potting() {
  const { add } = useBasket();
  const [plant, setPlant] = useState<PlantId>("pilea");
  const [pot, setPot] = useState<PotShape>("round");
  const [glaze, setGlaze] = useState(glazes[0]);
  const [said, setSaid] = useState("");
  const chosen = plantOf(plant);
  const vessel = pots.find((p) => p.id === pot) ?? pots[0];

  return (
    <section
      className={s.potting}
      id="pots"
      aria-labelledby="pots-title"
      style={{ "--glaze": glaze.hex } as CSSProperties}
    >
      <div className={s.bench}>
        <PlantView
          plant={plant}
          up
          pot={pot}
          glaze={glaze.hex}
          sun={0.55}
          box={[-1.75, 1.75, -1.4, 2.2]}
        />
      </div>
      <div className={s.choices}>
        <h2 id="pots-title">Give it something to stand in</h2>
        <fieldset className={s.names}>
          <legend>Plant</legend>
          <div>
            {plants.map((p) => (
              <label key={p.id}>
                <input
                  type="radio"
                  name="flatleaf-plant"
                  checked={plant === p.id}
                  onChange={() => setPlant(p.id)}
                />
                <span>{p.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className={s.pair}>
          <fieldset className={s.shapes}>
            <legend>Pot</legend>
            <div>
              {pots.map((p) => (
                <label key={p.id}>
                  <input
                    type="radio"
                    name="flatleaf-pot"
                    checked={pot === p.id}
                    onChange={() => setPot(p.id)}
                  />
                  <span>
                    <svg viewBox="0 0 40 38" aria-hidden="true">
                      <path d={p.path} />
                    </svg>
                    {p.name}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className={s.glazes}>
            <legend>Glaze, {glaze.name.toLowerCase()}</legend>
            <div>
              {glazes.map((g) => (
                <label key={g.id} style={{ "--dot": g.hex } as CSSProperties}>
                  <input
                    type="radio"
                    name="flatleaf-glaze"
                    aria-label={g.name}
                    checked={glaze.id === g.id}
                    onChange={() => setGlaze(g)}
                  />
                  <span />
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <div className={s.take}>
          <p>
            <b>{pounds(chosen.price + vessel.price)}</b>
            Plant {pounds(chosen.price)}, pot {pounds(vessel.price)}. We pot it up for you.
          </p>
          <button
            type="button"
            className={s.button}
            onClick={() => {
              add({
                id: `${plant}-${pot}-${glaze.id}`,
                name: `${chosen.name}, potted`,
                note: `${vessel.name} pot in ${glaze.name.toLowerCase()}`,
                price: chosen.price + vessel.price,
              });
              setSaid(`${chosen.name} in its pot is in your basket.`);
            }}
          >
            Add both
          </button>
          <span className={s.srOnly} role="status">
            {said}
          </span>
        </div>
      </div>
    </section>
  );
}
