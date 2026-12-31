"use client";

import { useState } from "react";
import s from "./interior-studio.module.css";

const ROOMS = [
  {
    name: "Living room",
    text: "Dark wood low down, linen at eye level. The room gets its light from one side, so nothing here shines.",
    lay: [
      ["walnut", "Smoked walnut", "table and shelves"],
      ["linen", "Rough linen", "curtains, unlined"],
      ["oak", "Oak veneer", "wall panels"],
    ],
  },
  {
    name: "Kitchen",
    text: "Stone where it gets wet, oak where you touch it. Both can be sanded or honed again after ten years.",
    lay: [
      ["limestone", "Veined limestone", "worktop, honed"],
      ["oak", "Oak veneer", "drawer fronts"],
      ["walnut", "Smoked walnut", "one long handle"],
    ],
  },
  {
    name: "Bedroom",
    text: "Mostly cloth. A bedroom sounds as good as it looks when the walls and windows are soft.",
    lay: [
      ["linen", "Rough linen", "headboard and curtains"],
      ["walnut", "Smoked walnut", "bedside shelves"],
      ["limestone", "Veined limestone", "window sill"],
    ],
  },
] as const;

const FILES = {
  oak: "/blocks/interior-studio/oak.webp",
  walnut: "/blocks/interior-studio/walnut.webp",
  linen: "/blocks/interior-studio/linen.webp",
  limestone: "/blocks/interior-studio/limestone.webp",
};

/** Three samples a room. The same four boards move to their new places on the table. */
export function Samples() {
  const [room, setRoom] = useState(0);
  const { lay, text } = ROOMS[room];
  return (
    <section className={s.samples} aria-labelledby="samples-title">
      <div className={s.samplesText}>
        <h2 id="samples-title">Three materials to a room</h2>
        <fieldset className={s.rooms}>
          <legend className={s.hidden}>Room</legend>
          {ROOMS.map((r, i) => (
            <label key={r.name}>
              <input type="radio" name="room" checked={room === i} onChange={() => setRoom(i)} />
              <span className={s.roomName}>{r.name}</span>
            </label>
          ))}
        </fieldset>
        <div aria-live="polite">
          <p className={s.roomText}>{text}</p>
          <ol className={s.names}>
            {lay.map(([id, name, use]) => (
              <li key={id}>
                <b>{name}</b> {use}
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className={s.table} aria-hidden="true">
        {(Object.keys(FILES) as (keyof typeof FILES)[]).map((id) => {
          const place = lay.findIndex((m) => m[0] === id);
          return (
            // biome-ignore lint/performance/noImgElement: plain local webp
            <img
              key={id}
              src={FILES[id]}
              alt=""
              width={1024}
              height={1024}
              loading="lazy"
              className={s.board}
              data-place={place}
            />
          );
        })}
      </div>
    </section>
  );
}
