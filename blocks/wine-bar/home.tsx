"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { Bottle } from "./bottle";
import s from "./wine-bar.module.css";
import { pounds, wines } from "./wines";

const MOST = 12;

export function Home() {
  const [count, setCount] = useState<Record<string, number>>({ gamay: 2, albarino: 1 });
  const [done, setDone] = useState(false);
  const many = wines.reduce((all, w) => all + (count[w.id] ?? 0), 0);
  const full = wines.reduce((all, w) => all + (count[w.id] ?? 0) * w.home, 0);
  const off = many >= 6 ? Math.round(full / 10) : 0;
  const change = (id: string, by: number) => {
    setDone(false);
    setCount((old) => ({ ...old, [id]: Math.min(MOST, Math.max(0, (old[id] ?? 0) + by)) }));
  };
  const more = 6 - many;

  return (
    <section className={s.home} id="home" aria-labelledby="wb-home">
      <div className={s.homeHead}>
        <h2 id="wb-home">Liked it? Take a bottle home</h2>
        <p>
          The same eight lie on the shelf by the door, unopened. Six bottles or more, in any mix,
          cost ten per cent less.
        </p>
      </div>
      <ul className={s.rack}>
        {wines.map((w) => {
          const n = count[w.id] ?? 0;
          return (
            <li key={w.id} data-on={n > 0 || undefined}>
              <svg viewBox="0 -42 335 84" aria-hidden="true">
                <g transform="rotate(90)">
                  <Bottle wine={w} glasses={5.9} tilt={90} sealed />
                </g>
              </svg>
              <p>
                <b>{w.grape}</b>
                {w.place}
              </p>
              <span className={s.sum}>{pounds(w.home)}</span>
              <div className={s.stepper}>
                <button
                  type="button"
                  aria-label={`One ${w.grape} fewer`}
                  disabled={n === 0}
                  onClick={() => change(w.id, -1)}
                >
                  <Minus aria-hidden="true" />
                </button>
                <output aria-label={`Bottles of ${w.grape}`}>{n}</output>
                <button
                  type="button"
                  aria-label={`One ${w.grape} more`}
                  disabled={n === MOST}
                  onClick={() => change(w.id, 1)}
                >
                  <Plus aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className={s.till}>
        <dl>
          <div>
            <dt>{many === 1 ? "1 bottle" : `${many} bottles`}</dt>
            <dd>{pounds(full)}</dd>
          </div>
          {off > 0 && (
            <div>
              <dt>Ten per cent off</dt>
              <dd>−{pounds(off)}</dd>
            </div>
          )}
          <div className={s.total}>
            <dt>To pay at the bar</dt>
            <dd>{pounds(full - off)}</dd>
          </div>
        </dl>
        <p role="status">
          {done
            ? "Put aside until Sunday evening. Ask for your bag at the bar."
            : many > 0 && more > 0
              ? `${more} more and the ten per cent comes off.`
              : ""}
        </p>
        <button
          type="button"
          className={s.button}
          disabled={many === 0 || done}
          onClick={() => setDone(true)}
        >
          {done ? "Put aside" : "Put them aside for me"}
        </button>
      </div>
    </section>
  );
}
