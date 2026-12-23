"use client";

import { useState } from "react";
import { AREAS } from "./data";
import { Doors } from "./doors";
import s from "./hotel.module.css";

/** Three rooms of the house: one open in the middle, the other two waiting at the edges. */
export function House() {
  const [at, setAt] = useState(1);
  const a = AREAS[at];
  const side = [(at + 2) % 3, (at + 1) % 3];

  return (
    <div className={s.house}>
      {side.map((i, n) => (
        <button
          key={n === 0 ? "left" : "right"}
          type="button"
          className={s.sidePhoto}
          data-side={n === 0 ? "left" : "right"}
          aria-label={`Show ${AREAS[i].lines.join(" ").toLowerCase()}`}
          onClick={() => setAt(i)}
        >
          {/* biome-ignore lint/performance/noImgElement: local webp sized for the open photo */}
          <img
            key={AREAS[i].id}
            src={`/blocks/hotel/${AREAS[i].photo}.webp`}
            alt=""
            width={1400}
            height={1321}
            loading="lazy"
          />
        </button>
      ))}
      <Doors
        id={a.id}
        className={s.areaDoors}
        title={
          <h2 id="hotel-house">
            <span>{a.lines[0]}</span>
            <em>{a.lines[1]}</em>
          </h2>
        }
        photo={
          // biome-ignore lint/performance/noImgElement: local webp sized for this photo
          <img
            key={a.id}
            src={`/blocks/hotel/${a.photo}.webp`}
            alt={a.alt}
            width={1400}
            height={1321}
            loading="lazy"
          />
        }
      />
      <div className={s.areaText}>
        <p aria-live="polite">{a.text}</p>
        <button type="button" className={s.pill} onClick={() => setAt((at + 1) % 3)}>
          Next room
        </button>
      </div>
    </div>
  );
}
