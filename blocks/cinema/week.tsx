"use client";

import { type CSSProperties, useState } from "react";
import { goTo, useBooth } from "./booth";
import s from "./cinema.module.css";
import { clock, days, endOf, filmById, films, type Showing, showings } from "./data";
import { Round } from "./round";

const OPEN = 11 * 60;
const CLOSE = 24 * 60;
const HOURS = Array.from({ length: 13 }, (_, i) => 11 + i);

function Slot({ x, onPick }: { x: Showing; onPick: (id: string) => void }) {
  const { film, showing } = useBooth();
  const f = filmById(x.film);
  const lit = films[film].id === x.film;
  return (
    <button
      type="button"
      className={`${s.slot} ${lit ? s.slotLit : ""}`}
      aria-current={showing === x.id ? "true" : undefined}
      aria-label={`${f.title}, ${days[x.day].name} ${clock(x.start)}, ends ${clock(endOf(x))}. Choose seats`}
      style={
        {
          "--film": f.light,
          "--from": (x.start - OPEN) / (CLOSE - OPEN),
          "--long": f.minutes / (CLOSE - OPEN),
        } as CSSProperties
      }
      onClick={() => onPick(x.id)}
    >
      <b>{clock(x.start)}</b>
      <span>{f.short}</span>
      <i>{f.title}</i>
      <em>until {clock(endOf(x))}</em>
    </button>
  );
}

export function Week() {
  const { film, pickFilm, pickShowing } = useBooth();
  const [day, setDay] = useState(0);
  const pick = (id: string) => {
    pickShowing(id);
    goTo("seats");
  };

  return (
    <section className={s.week} id="week" tabIndex={-1} aria-labelledby="week-title">
      <div className={s.weekHead}>
        <h2 id="week-title">
          One screen,
          <br />
          so nothing overlaps
        </h2>
        <ul className={s.legend} aria-label="Light up the showings of one film">
          {films.map((f, i) => (
            <li key={f.id}>
              <button type="button" aria-pressed={i === film} onClick={() => pickFilm(f.id)}>
                <Round film={f.id} />
                <span>
                  <b>{f.title}</b>
                  {f.minutes} min, {f.ages}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className={s.dayTabs} role="tablist" aria-label="Day">
        {days.map((d, i) => (
          <button
            key={d.short}
            type="button"
            role="tab"
            id={`day-${i}`}
            aria-selected={i === day}
            aria-controls="cinema-table"
            tabIndex={i === day ? 0 : -1}
            onClick={() => setDay(i)}
            onKeyDown={(e) => {
              const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (!by) return;
              const n = (day + by + days.length) % days.length;
              setDay(n);
              document.getElementById(`day-${n}`)?.focus();
            }}
          >
            {d.short}
            <b>{d.date.split(" ")[0]}</b>
          </button>
        ))}
      </div>

      <div className={s.table} id="cinema-table">
        <div className={s.hours} aria-hidden="true">
          {HOURS.map((h) => (
            <span key={h} style={{ "--from": (h * 60 - OPEN) / (CLOSE - OPEN) } as CSSProperties}>
              {h}
            </span>
          ))}
        </div>
        {days.map((d, i) => {
          const list = showings.filter((x) => x.day === i);
          return (
            <div key={d.short} className={s.day} data-open={i === day || undefined}>
              <h3>
                {i ? d.name : "Tonight"}
                <span>{i ? d.date : `Friday ${d.date}`}</span>
              </h3>
              <div className={s.track}>
                {list.length ? (
                  list.map((x) => <Slot key={x.id} x={x} onPick={pick} />)
                ) : (
                  <p>Dark. The lamp gets Mondays off.</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
