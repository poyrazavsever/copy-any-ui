"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { SIGNERS } from "./data";
import s from "./saas-signature.module.css";

const first = (name: string) => name.split(" ")[0];

export function Order() {
  const [people, setPeople] = useState(SIGNERS);
  const [inTurn, setInTurn] = useState(true);
  const list = useRef<HTMLOListElement>(null);
  const tops = useRef(new Map<string, number>());

  // Rows glide to their new place.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the order changes
  useLayoutEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const row of list.current?.children ?? []) {
      const el = row as HTMLElement;
      const id = el.dataset.id ?? "";
      const before = tops.current.get(id);
      if (!still && before !== undefined && before !== el.offsetTop)
        el.animate(
          [{ transform: `translateY(${before - el.offsetTop}px)` }, { transform: "none" }],
          { duration: 320, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
        );
      tops.current.set(id, el.offsetTop);
    }
  }, [people]);

  const move = (index: number, by: number) => {
    const next = [...people];
    const [person] = next.splice(index, 1);
    next.splice(index + by, 0, person);
    setPeople(next);
  };

  const [a, b, c] = people.map((p) => first(p.name));

  return (
    <section className={s.order} id="order" aria-labelledby="order-title">
      <div className={s.orderText}>
        <h2 id="order-title">Nobody signs out of turn</h2>
        <p>
          A kitchen contract with two owners and a fitter. Put them in the order you need. The page
          travels by itself.
        </p>
        <fieldset className={s.switch}>
          <legend className={s.hidden}>When do they get it?</legend>
          <button type="button" aria-pressed={inTurn} onClick={() => setInTurn(true)}>
            One by one
          </button>
          <button type="button" aria-pressed={!inTurn} onClick={() => setInTurn(false)}>
            All at once
          </button>
        </fieldset>
      </div>
      <div>
        <ol ref={list} className={s.people}>
          {people.map((person, i) => (
            <li key={person.id} data-id={person.id}>
              <span className={s.turn}>{inTurn ? i + 1 : 1}</span>
              <div>
                <h3>{person.name}</h3>
                <p>{person.role}</p>
              </div>
              {inTurn && (
                <div className={s.arrows}>
                  <button
                    type="button"
                    aria-label={`Move ${person.name} up`}
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUp size={20} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${person.name} down`}
                    disabled={i === people.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDown size={20} aria-hidden="true" />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ol>
        <p className={s.travel} aria-live="polite">
          {inTurn
            ? `${a} gets it first. ${b} hears nothing until ${a} has signed, and ${c} signs last. Then all three get the same copy.`
            : "All three get it in the same minute and sign in any order. The copy goes out when the last one is done."}
        </p>
      </div>
    </section>
  );
}
