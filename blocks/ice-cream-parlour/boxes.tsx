"use client";

import { Minus, Plus } from "lucide-react";
import { type CSSProperties, useState } from "react";
import { BAG, BOXES, pounds } from "./data";
import s from "./ice-cream-parlour.module.css";

const LONGEST = 90;

export function Boxes() {
  const [trip, setTrip] = useState(30);
  const [bag, setBag] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({ three: 1 });
  const [done, setDone] = useState(false);

  const many = BOXES.reduce((sum, b) => sum + (counts[b.id] ?? 0), 0);
  const total =
    BOXES.reduce((sum, b) => sum + (counts[b.id] ?? 0) * b.price, 0) +
    (bag && many ? BAG.price : 0);

  function set(id: string, n: number) {
    setCounts({ ...counts, [id]: n });
    setDone(false);
  }

  return (
    <section
      className={s.boxes}
      id="take-home"
      aria-labelledby="icp-boxes"
      style={{ "--trip": trip / LONGEST } as CSSProperties}
    >
      <h2 id="icp-boxes">Will it make it home?</h2>

      <div className={s.trip}>
        <label htmlFor="icp-trip">
          The way home takes <output htmlFor="icp-trip">{trip} min</output>
        </label>
        <input
          id="icp-trip"
          type="range"
          min={0}
          max={LONGEST}
          step={5}
          value={trip}
          aria-valuetext={`${trip} minutes`}
          onChange={(e) => setTrip(Number(e.target.value))}
        />
      </div>

      <ul className={s.carry}>
        {BOXES.map((b) => {
          const holds = b.holds + (bag ? BAG.adds : 0);
          const n = counts[b.id] ?? 0;
          const verdict =
            trip <= holds - 10 ? "Arrives firm" : trip <= holds ? "Soft at the edges" : "Too far";
          return (
            <li key={b.id}>
              <div className={s.box}>
                <h3>{b.name}</h3>
                <p>
                  {pounds(b.price)}, {b.fits}
                </p>
              </div>
              <div className={s.road} aria-hidden="true">
                <span style={{ "--holds": holds / LONGEST } as CSSProperties} />
              </div>
              <p className={s.arrives} data-far={trip > holds}>
                <strong>{verdict}</strong>
                <span>Lasts {holds} min</span>
              </p>
              <div className={s.stepper}>
                <button
                  type="button"
                  aria-label={`One ${b.name} box less`}
                  disabled={!n}
                  onClick={() => set(b.id, n - 1)}
                >
                  <Minus size={18} aria-hidden="true" />
                </button>
                <output aria-label={`${b.name} boxes`}>{n}</output>
                <button
                  type="button"
                  aria-label={`One ${b.name} box more`}
                  disabled={n >= 9}
                  onClick={() => set(b.id, n + 1)}
                >
                  <Plus size={18} aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <div className={s.till}>
        <label className={s.bag}>
          <input
            type="checkbox"
            checked={bag}
            onChange={(e) => {
              setBag(e.target.checked);
              setDone(false);
            }}
          />
          <span>
            Add a cool bag, {pounds(BAG.price)}. It buys you {BAG.adds} more minutes.
          </span>
        </label>
        <p className={s.sum}>{pounds(total)}</p>
        <button
          type="button"
          className={s.button}
          disabled={!many || done}
          onClick={() => setDone(true)}
        >
          {done ? "Set aside" : "Set aside for today"}
        </button>
        <p className={s.tillNote} aria-live="polite">
          {done
            ? `${many} ${many === 1 ? "box is" : "boxes are"} in the freezer for you until we close. Choose the flavours and pay when you come.`
            : "Pick the flavours at the counter. We pack it as you leave."}
        </p>
      </div>
    </section>
  );
}
