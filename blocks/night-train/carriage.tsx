"use client";

import { type CSSProperties, useState } from "react";
import { berthId, type KindId, kindOf, kinds, priceOf, rooms } from "./journey";
import s from "./night-train.module.css";
import { useTrip } from "./trip";

export function Carriage() {
  const { berths, toggleBerth } = useTrip();
  const [kind, setKind] = useState<KindId>("solo");
  const sum = berths.reduce((n, b) => n + priceOf(b), 0);

  return (
    <section className={s.carriage} id="berths" aria-labelledby="berths-title">
      <div className={s.carriageTop}>
        <h2 id="berths-title">Pick the bed you will wake up in</h2>
        <p role="status">
          {berths.length
            ? `Berth ${berths.map((b) => b.toUpperCase()).join(", ")} for €${sum}`
            : "No berth chosen yet"}
        </p>
      </div>

      <div className={s.car}>
        <div className={s.rooms}>
          {rooms.map((r) => {
            const k = kindOf(r.kind);
            return (
              <fieldset
                key={r.no}
                className={s.room}
                data-kind={r.kind}
                data-lit={r.kind === kind}
                style={{ "--wide": { shared: 1.6, pair: 1.25, solo: 1 }[r.kind] } as CSSProperties}
                onPointerEnter={() => setKind(r.kind)}
              >
                <legend className={s.hidden}>
                  Room {r.no}, {k.name.toLowerCase()}
                </legend>
                {Array.from({ length: k.beds }, (_, i) => {
                  const id = berthId(r.no, i + 1);
                  const gone = r.taken.includes(i + 1);
                  return (
                    <button
                      key={id}
                      type="button"
                      className={s.bed}
                      aria-pressed={berths.includes(id)}
                      aria-label={`Berth ${id.toUpperCase()}, €${k.price}${gone ? ", taken" : ""}`}
                      disabled={gone}
                      onFocus={() => setKind(r.kind)}
                      onClick={() => {
                        setKind(r.kind);
                        toggleBerth(id);
                      }}
                    >
                      <i />
                      <span>{id.toUpperCase()}</span>
                    </button>
                  );
                })}
              </fieldset>
            );
          })}
        </div>
        <div className={s.corridor} aria-hidden="true">
          Corridor
        </div>
      </div>

      <ul className={s.kinds}>
        {kinds.map((k) => (
          <li key={k.id} data-lit={k.id === kind}>
            <button type="button" onClick={() => setKind(k.id)} aria-pressed={k.id === kind}>
              <span>{k.name}</span>
              <b>€{k.price}</b>
            </button>
            <p>{k.what}</p>
            <p className={s.has}>{k.has.join(", ")}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
