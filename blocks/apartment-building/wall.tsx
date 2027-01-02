"use client";

import s from "./apartment-building.module.css";
import { sizeOf } from "./flats";
import { useFlat } from "./home";

/** From the street inwards, in millimetres. */
const layers = [
  { id: "brick", mm: 102, name: "Brick", text: "Laid by hand in lime mortar. It needs no paint." },
  { id: "air", mm: 50, name: "Air", text: "Lets rain run down and out." },
  { id: "wool", mm: 200, name: "Mineral wool", text: "Keeps the warmth in. It does not burn." },
  { id: "timber", mm: 120, name: "Solid timber", text: "Spruce panels that carry the floors." },
  { id: "plaster", mm: 28, name: "Plaster", text: "Easy to mend." },
];
const total = layers.reduce((sum, l) => sum + l.mm, 0);
const HEAT = 25;

export function Wall() {
  const { flat } = useFlat();
  const size = sizeOf(flat.kind);
  return (
    <section className={s.house} id="house" aria-labelledby="house-title">
      <div className={s.houseHead}>
        <h2 id="house-title">Half a metre between you and the weather</h2>
        <p>
          This is the outside wall, cut through: {total} mm from the street to your picture hook.
        </p>
      </div>
      <div className={s.cut}>
        {layers.map((l) => (
          <div key={l.id} className={s.layer} data-layer={l.id} style={{ flexGrow: l.mm }}>
            <div className={s.stuff} aria-hidden="true" />
            <div className={s.layerText}>
              <h3>{l.name}</h3>
              <b>{l.mm} mm</b>
              <p>{l.text}</p>
            </div>
          </div>
        ))}
      </div>
      <dl className={s.energy}>
        <div>
          <dt>Heating need, by design</dt>
          <dd>
            {HEAT} kWh <span>for each m² in a year</span>
          </dd>
        </div>
        <div>
          <dt>
            For flat {flat.id}, with {size} m²
          </dt>
          <dd>
            {(HEAT * size).toLocaleString("en-GB")} kWh <span>of heat in a year</span>
          </dd>
        </div>
        <div>
          <dt>Warmth and hot water</dt>
          <dd>
            One heat pump <span>in the cellar, shared by the house</span>
          </dd>
        </div>
      </dl>
      <p className={s.small}>
        These are the engineer’s design figures. How you live changes the real ones, and the energy
        certificate is only issued when the house is finished.
      </p>
    </section>
  );
}
