"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { ROOMS } from "./data";
import { Doors } from "./doors";
import s from "./hotel.module.css";
import { useStay } from "./stay";

export function Rooms() {
  const [at, setAt] = useState(0);
  const { setRoom } = useStay();
  const r = ROOMS[at];

  // The other rooms load early, so the doors never open onto an empty wall.
  useEffect(() => {
    for (const room of ROOMS) new Image().src = `/blocks/hotel/${room.photo}.webp`;
  }, []);

  const go = (n: number) => setAt((v) => (v + n + ROOMS.length) % ROOMS.length);

  return (
    <div className={s.roomGrid}>
      <Doors
        id={r.id}
        className={s.roomDoors}
        tone={r.tone}
        title={
          <h2 id="hotel-rooms">
            <span>{r.lines[0]}</span>
            <em>
              {r.lines[1].split(" ").map((w) => (
                <b key={w}>{w} </b>
              ))}
            </em>
          </h2>
        }
        photo={
          // biome-ignore lint/performance/noImgElement: local webp sized for this photo
          <img
            key={r.id}
            src={`/blocks/hotel/${r.photo}.webp`}
            alt={r.alt}
            width={1400}
            height={1284}
            loading="lazy"
          />
        }
      />
      <div className={s.pager}>
        <button type="button" aria-label="Previous room" onClick={() => go(-1)}>
          <ArrowLeft size={22} strokeWidth={1.1} aria-hidden />
        </button>
        <span aria-live="polite">
          {at + 1} of {ROOMS.length}
        </span>
        <button type="button" aria-label="Next room" onClick={() => go(1)}>
          <ArrowRight size={22} strokeWidth={1.1} aria-hidden />
        </button>
      </div>
      <p className={s.roomText}>{r.text}</p>
      <button type="button" className={s.next} onClick={() => go(1)}>
        <span>Next</span>
      </button>
      <ul className={s.facts}>
        {r.facts.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      <button
        type="button"
        className={`${s.pill} ${s.roomPrice}`}
        aria-label={`€${r.price} a night, choose this room`}
        onClick={() => {
          setRoom(r.id);
          const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
          document.getElementById("stay")?.scrollIntoView({ behavior: still ? "auto" : "smooth" });
        }}
      >
        €{r.price} a night
      </button>
    </div>
  );
}
