"use client";

import { useState } from "react";
import s from "./scooter-rental.module.css";
import { type FamilySet, SETS } from "./shop";
import { useTrip } from "./trip";
import { ChildSeat, TagAlong, Trailer, Vehicle } from "./vehicles";

const NAVY = "var(--sec-navy)";
const SUN = "var(--sec-sun)";
const SAND = "var(--sec-sand)";
const first = { shirt: SUN, helmet: "#fff", trousers: NAVY };
const second = { shirt: "#fff", helmet: SUN, trousers: NAVY };

function Convoy({ id }: { id: FamilySet["id"] }) {
  return (
    <svg className={s.convoy} viewBox="0 0 760 270" aria-hidden="true">
      <rect x={-2000} y={236} width={4760} height={12} fill={SAND} />
      <g color={NAVY} key={id} className={s.arrive}>
        {id === "trailer" && (
          <>
            <g transform="translate(16 86) scale(1.92)">
              <Trailer cover={SUN} />
            </g>
            <g transform="translate(214 86) scale(1.92)">
              <Vehicle kind="bike" frame={NAVY} rider={second} />
            </g>
            <g transform="translate(500 86) scale(1.92)">
              <Vehicle kind="bike" frame={NAVY} rider={first} />
            </g>
          </>
        )}
        {id === "tag" && (
          <>
            <g transform="translate(16 86) scale(1.92)">
              <TagAlong frame={SUN} shirt={SAND} helmet="#fff" />
            </g>
            <g transform="translate(168 86) scale(1.92)">
              <Vehicle kind="bike" frame={NAVY} rider={second} />
            </g>
            <g transform="translate(490 86) scale(1.92)">
              <Vehicle
                kind="bike"
                frame={NAVY}
                rider={first}
                seat={<ChildSeat shirt={SAND} helmet={SUN} />}
              />
            </g>
          </>
        )}
        {id === "small" && (
          <>
            <g transform="translate(0 86) scale(1.92)">
              <Vehicle kind="bike" frame={NAVY} rider={second} />
            </g>
            <g transform="translate(238 146.500) scale(1.145)">
              <Vehicle kind="bike" frame={SUN} rider={{ ...first, shirt: SAND }} />
            </g>
            <g transform="translate(382 134) scale(1.305)">
              <Vehicle kind="bike" frame={SUN} rider={{ ...second, shirt: SAND }} />
            </g>
            <g transform="translate(534 86) scale(1.88)">
              <Vehicle kind="bike" frame={NAVY} rider={first} />
            </g>
          </>
        )}
      </g>
    </svg>
  );
}

export function Families() {
  const { takeSet } = useTrip();
  const [id, setId] = useState<FamilySet["id"]>("trailer");
  const set = SETS.find((x) => x.id === id) ?? SETS[0];

  return (
    <section className={s.families} id="families" aria-labelledby="families-title">
      <div className={s.familyHead}>
        <h2 id="families-title">Bring the small ones</h2>
        <p>Set prices are for the whole day. Helmets, a lock and a puncture kit come along.</p>
      </div>
      <Convoy id={id} />
      <div className={s.familyFoot}>
        <fieldset>
          <legend className={s.hidden}>Family set</legend>
          {SETS.map((x) => (
            <label key={x.id}>
              <input
                type="radio"
                name="family-set"
                checked={x.id === id}
                onChange={() => setId(x.id)}
              />
              <b>{x.name}</b>
              <span>{x.who}</span>
              <strong>£{x.price}</strong>
            </label>
          ))}
        </fieldset>
        <div className={s.familyTake}>
          <p aria-live="polite">
            {set.holds}. £{set.apart} if you hired them one by one.
          </p>
          <button className={s.buttonNavy} type="button" onClick={() => takeSet(set)}>
            Book this set
          </button>
        </div>
      </div>
    </section>
  );
}
