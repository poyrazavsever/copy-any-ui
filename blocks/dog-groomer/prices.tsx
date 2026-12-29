"use client";

import type { CSSProperties } from "react";
import s from "./dog-groomer.module.css";
import { COATS, MAX_KG, MIN_KG, priceOf, SIZES, spell } from "./salon";
import { useSalon } from "./state";

/** Two answers pick the row and the column; where the strips cross is the price. */
export function Prices() {
  const { coat, setCoat, kg, setKg, size, price, minutes } = useSalon();
  const column = COATS.findIndex((item) => item.id === coat);

  return (
    <section className={s.prices} id="prices" aria-labelledby="prices-title">
      <h2 id="prices-title">Two answers, one price</h2>

      <div className={s.answers}>
        <label className={s.weight}>
          <span>
            My dog weighs <b>{kg} kg</b>
          </span>
          <input
            type="range"
            min={MIN_KG}
            max={MAX_KG}
            value={kg}
            aria-valuetext={`${kg} kilograms, ${SIZES[size].name.toLowerCase()}`}
            style={{ "--fill": (kg - MIN_KG) / (MAX_KG - MIN_KG) } as CSSProperties}
            onChange={(event) => setKg(Number(event.target.value))}
          />
        </label>
        <fieldset className={s.coatAnswer}>
          <legend>and the coat is</legend>
          <div>
            {COATS.map(({ id, name }) => (
              <label key={id}>
                <input
                  type="radio"
                  name="price-coat"
                  checked={coat === id}
                  onChange={() => setCoat(id)}
                />
                <span className={s.pick}>{name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div
        className={s.matrix}
        style={{ "--row": size, "--column": Math.max(0, column) } as CSSProperties}
      >
        <i className={s.rowStrip} aria-hidden="true" />
        <i className={s.columnStrip} aria-hidden="true" />
        <i className={s.cross} aria-hidden="true" />
        <table>
          <caption className={s.srOnly}>Price of a full groom by size and coat</caption>
          <thead>
            <tr>
              <td />
              {COATS.map((item) => (
                <th key={item.id} scope="col">
                  {item.name}
                  <small>{item.like}</small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SIZES.map((item, row) => (
              <tr key={item.name}>
                <th scope="row">
                  {item.name}
                  <small>{item.range}</small>
                </th>
                {COATS.map(({ id, name }) => (
                  <td key={id}>
                    <button
                      type="button"
                      aria-pressed={row === size && id === coat}
                      aria-label={`£${priceOf(row, id)}, ${item.name.toLowerCase()}, ${name.toLowerCase()} coat`}
                      onClick={() => {
                        setCoat(id);
                        if (row !== size) setKg(item.typical);
                      }}
                    >
                      £{priceOf(row, id)}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className={s.verdict} aria-live="polite">
        <span>
          £{price} for the full groom, about {spell(minutes)} on the table. Nails, ears and the
          biscuit are in it.
        </span>
        <a className={s.button} href="#book">
          Book this
        </a>
      </p>
    </section>
  );
}
