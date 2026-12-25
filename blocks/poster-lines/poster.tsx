"use client";

import { useCallback, useState } from "react";
import s from "./poster-lines.module.css";
import { Rail } from "./rail";
import { shows } from "./shows";

const layouts = [
  { key: "wide", title: 4, rails: 6 },
  { key: "tall", title: 5, rails: 8 },
] as const;

export function Poster() {
  const [show, setShow] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  // The rail that is being read in each layout, and whether its note had to go below the word.
  const [open, setOpen] = useState<{ wide: number; tall: number }>(shows[0].lead);
  const [below, setBelow] = useState(false);

  const read = useCallback((layout: "wide" | "tall", rail: number) => {
    setOpen((o) => (o[layout] === rail ? o : { ...o, [layout]: rail }));
  }, []);

  function choose(next: number) {
    if (next === show) return;
    setDir(next > show ? 1 : -1);
    setShow(next);
    setOpen(shows[next].lead);
  }

  /** Rails of the title make room downwards, the two or three under it upwards: the pause between takes it. */
  function shift(layout: (typeof layouts)[number], rail: number) {
    const o = open[layout.key];
    if (!below) return 0;
    if (o < layout.title) return rail > o && rail < layout.title ? 1 : 0;
    return rail >= layout.title && rail <= o ? -1 : 0;
  }

  return (
    <>
      <header className={s.bar}>
        <a href="#museum" className={s.brand}>
          Veldry Museum
        </a>
        <fieldset className={s.months}>
          <legend className={s.hidden}>Exhibitions by month</legend>
          {shows.map((x, i) => (
            <label key={x.id} className={s.month}>
              <input
                type="radio"
                name="poster-lines-month"
                className={s.radio}
                checked={i === show}
                onChange={() => choose(i)}
                aria-label={`${x.month}: ${x.name}`}
              />
              <span>{x.month}</span>
            </label>
          ))}
        </fieldset>
        <a href="#visit" className={s.link}>
          Plan a visit
        </a>
      </header>

      <div className={s.board}>
        {layouts.map((l) => {
          const rails = Array.from({ length: l.rails }, (_, i) => i).map((i) => (
            <Rail
              key={i}
              index={i}
              layout={l.key}
              lines={shows.map((x) => x[l.key][i])}
              show={show}
              dir={dir}
              open={open[l.key] === i}
              shift={shift(l, i)}
              onRead={read}
              onBelow={setBelow}
            />
          ));
          return (
            <div key={l.key} className={s.sheet} data-layout={l.key}>
              <h1 className={s.group} aria-label={shows[show].name}>
                {rails.slice(0, l.title)}
              </h1>
              <div className={s.group}>{rails.slice(l.title)}</div>
            </div>
          );
        })}
      </div>
    </>
  );
}
