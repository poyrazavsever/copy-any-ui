"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import s from "./lake-cabins.module.css";
import { CABINS, type Cabin, type CabinId, pounds, propose, SEASONS, type Season } from "./stay";

type Stay = {
  cabin: Cabin;
  season: Season;
  month: number;
  from: number;
  to: number | null;
  guests: number;
  setCabin: (id: CabinId) => void;
  setSeason: (season: Season) => void;
  setMonth: (month: number) => void;
  setDates: (from: number, to: number | null) => void;
  setGuests: (n: number) => void;
};

const StayContext = createContext<Stay | null>(null);
export function useStay() {
  const stay = useContext(StayContext);
  if (!stay) throw new Error("useStay needs a StayProvider");
  return stay;
}

export function StayProvider({ children }: { children: ReactNode }) {
  const [cabin, putCabin] = useState(CABINS[0]);
  const [season, putSeason] = useState<Season>("summer");
  const [month, setMonth] = useState(6);
  const [dates, putDates] = useState<{ from: number; to: number | null }>(() =>
    propose(CABINS[0], 6),
  );
  const [guests, setGuests] = useState(2);

  const value: Stay = {
    cabin,
    season,
    month,
    guests: Math.min(guests, cabin.sleeps),
    ...dates,
    setCabin: (id) => {
      const next = CABINS.find((c) => c.id === id) ?? CABINS[0];
      putCabin(next);
      putDates(propose(next, month));
    },
    setSeason: (id) => {
      const next = SEASONS.find((x) => x.id === id) ?? SEASONS[2];
      putSeason(id);
      setMonth(next.month);
      putDates(propose(cabin, next.month));
    },
    setMonth,
    setDates: (from, to) => putDates({ from, to }),
    setGuests,
  };
  return <StayContext.Provider value={value}>{children}</StayContext.Provider>;
}

const PHOTOS: Record<CabinId, { src: string; alt: string }> = {
  jetty: {
    src: "/blocks/lake-cabins/jetty.webp",
    alt: "A long wooden cabin on stilts over a green lake, grey cliffs behind it",
  },
  pines: {
    src: "/blocks/lake-cabins/forest.webp",
    alt: "A small log cabin between tall pines, moss on the ground",
  },
  red: {
    src: "/blocks/lake-cabins/moor.webp",
    alt: "A red wooden house with white windows, alone on a grassy hill",
  },
  lantern: {
    src: "/blocks/lake-cabins/snow.webp",
    alt: "A big timber cabin with lit windows, mirrored in a half frozen lake",
  },
};

export function SeasonSwitch({ label }: { label: string }) {
  const { season, setSeason } = useStay();
  return (
    <fieldset className={s.seasons}>
      <legend className={s.hidden}>{label}</legend>
      {SEASONS.map((x) => (
        <button
          key={x.id}
          type="button"
          aria-pressed={season === x.id}
          onClick={() => setSeason(x.id)}
        >
          {x.name}
        </button>
      ))}
    </fieldset>
  );
}

export function Doors() {
  const { cabin, season, setCabin } = useStay();
  return (
    <div className={s.doorsBox}>
      <div className={s.doors} data-open={cabin.id}>
        {CABINS.map((c) => {
          const open = c.id === cabin.id;
          return (
            <article key={c.id} className={s.door} data-id={c.id} data-open={open}>
              {/* biome-ignore lint/performance/noImgElement: plain local webp */}
              <img src={PHOTOS[c.id].src} alt={PHOTOS[c.id].alt} width={1400} height={1100} />
              <button
                type="button"
                className={s.doorButton}
                aria-pressed={open}
                onClick={() => setCabin(c.id)}
              >
                <span className={s.doorName}>{c.name}</span>
                <span className={s.doorPrice}>
                  <span>from </span>
                  {pounds(c.price[season][0])}
                  <span> a night</span>
                </span>
              </button>
              <div className={s.doorMore} inert={!open}>
                <p>{c.line}</p>
                <a href="#nights">See free nights</a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
