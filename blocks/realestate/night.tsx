"use client";

import { useState } from "react";
import s from "./realestate.module.css";

// Photos: Unsplash 1596247838521-8b2294dd2b8b, 1685735852762-e1325a20da68, 1685095897415-5855eea5f39a, brightened
const notes = [
  {
    img: "kitchen",
    time: "19.50",
    place: "The kitchen",
    note: "The table sits right under the pendant, so nobody cooks in their own shadow. Hot water in thirty seconds, kettle in four minutes.",
  },
  {
    img: "lamp",
    time: "22.10",
    place: "The living room",
    note: "One lamp is enough. The corner by the shelves stays warm, and with the windows shut you hear the clock and nothing else.",
  },
  {
    img: "street",
    time: "23.40",
    place: "The way in",
    note: "The lantern by the arch goes off by itself at midnight. Two cars in an hour. The gate needs oil and the owner has been told.",
  },
];

/** Three photos from a night in the house. Picking one shows what we wrote down there. */
export function Night() {
  const [at, setAt] = useState(1);
  return (
    <section className={s.night} id="night" aria-labelledby="night-title">
      <ul className={s.nightCards}>
        {notes.map((n, i) => (
          <li key={n.img}>
            <button type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
              {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
              <img
                src={`/blocks/realestate/${n.img}.webp`}
                alt=""
                width={620}
                height={739}
                loading="lazy"
              />
              <span>{n.place}</span>
              <time>{n.time}</time>
            </button>
          </li>
        ))}
      </ul>
      <div className={s.nightText}>
        <h2 id="night-title">We sleep there before you see it</h2>
        <p>
          Before a house goes on this page, one of us spends a night in it and writes down what
          daylight hides.
        </p>
        <blockquote key={at} aria-live="polite">
          {notes[at].note}
        </blockquote>
      </div>
    </section>
  );
}
