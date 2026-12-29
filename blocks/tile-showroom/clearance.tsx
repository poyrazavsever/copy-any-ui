"use client";

import { useState } from "react";
import { useFloor } from "./floor-context";
import s from "./tile-showroom.module.css";
import { BOX_CM2, pounds, squareMetres } from "./tiles";

/** Counted in full boxes of 0.96 m². */
const ENDS = [
  {
    name: "Slipway",
    about: "oxide green, rough, R11",
    colour: "#5c8a70",
    boxes: 33,
    was: 50,
    now: 30,
  },
  { name: "Pier", about: "petrol, matt, R10", colour: "#1f7480", boxes: 16, was: 40, now: 22 },
  { name: "Rhubarb", about: "pink, matt, R10", colour: "#e493a6", boxes: 10, was: 35, now: 18 },
  { name: "Gooseberry", about: "green, glossy, R9", colour: "#86a98f", boxes: 7, was: 45, now: 20 },
  {
    name: "Thimble",
    about: "deep pink, glossy, R9",
    colour: "#c65a79",
    boxes: 3,
    was: 45,
    now: 15,
  },
];

export function Clearance() {
  const { sum } = useFloor();
  const [onlyMine, setOnlyMine] = useState(false);
  const need = Math.ceil(sum.withSpare / BOX_CM2);
  const rows = ENDS.filter((e) => !onlyMine || e.boxes >= need);

  return (
    <section className={s.clearance} id="clearance" aria-labelledby="clearance-title">
      <div className={s.clearHead}>
        <h2 id="clearance-title">Last boxes</h2>
        <p>
          When these are gone, they are gone. One square is one box of 0.96 m². Your floor needs{" "}
          {need === 1 ? "1 box" : `${need} boxes`} with the spare.
        </p>
        <label className={s.switch}>
          <input
            type="checkbox"
            role="switch"
            aria-checked={onlyMine}
            checked={onlyMine}
            onChange={(e) => setOnlyMine(e.target.checked)}
          />
          <span aria-hidden="true" />
          Only what covers my floor
        </label>
      </div>
      <table className={s.table}>
        <thead>
          <tr>
            <th scope="col">Tile</th>
            <th scope="col">Boxes on the shelf</th>
            <th scope="col">Left</th>
            <th scope="col">A square metre</th>
            <th scope="col">Your floor</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((e) => (
            <tr key={e.name}>
              <th scope="row">
                {e.name}
                <span>{e.about}</span>
              </th>
              <td className={s.shelf}>
                <svg
                  viewBox="0 0 330 58"
                  role="img"
                  aria-label={`${e.boxes} boxes`}
                  preserveAspectRatio="xMinYMid meet"
                >
                  {Array.from({ length: e.boxes }, (_, i) => `${i % 17}-${Math.floor(i / 17)}`).map(
                    (at) => {
                      const [col, row] = at.split("-").map(Number) as [number, number];
                      return (
                        <rect
                          key={at}
                          x={col * 19.4}
                          y={(e.boxes > 17 ? 10 : 20) + row * 19.4}
                          width="17.4"
                          height="17.4"
                          fill={e.colour}
                        />
                      );
                    },
                  )}
                </svg>
              </td>
              <td className={s.left}>{squareMetres(e.boxes * BOX_CM2)} m²</td>
              <td className={s.now}>
                <b>£{e.now}</b> <s>£{e.was}</s>
              </td>
              <td className={s.mine}>
                {e.boxes >= need
                  ? pounds(need * e.now * 96)
                  : `${need - e.boxes} ${need - e.boxes === 1 ? "box" : "boxes"} short`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && (
        <p className={s.none}>Nothing here is enough for {need} boxes. The ten tiles above are.</p>
      )}
      <p className={s.fine}>
        Sold as counted, in full boxes, no returns. Ring{" "}
        <a href="tel:+441632960587">01632 960587</a> and we put them aside until the evening.
      </p>
    </section>
  );
}
