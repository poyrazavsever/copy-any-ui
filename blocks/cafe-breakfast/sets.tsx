"use client";

import type { CSSProperties } from "react";
import s from "./cafe-breakfast.module.css";
import { PlateArt } from "./crockery";
import { DISH, pounds, SETS, type SetId, separately } from "./table";
import { useTable } from "./table-context";

const COPY: Record<SetId, { title: string; text: string }> = {
  two: {
    title: "Breakfast for two",
    text: "Fried eggs in the pan, sourdough, olives, white cheese, tomatoes, cherry jam and butter.",
  },
  four: {
    title: "Breakfast for four",
    text: "Two pans of eggs and two plates of sourdough, then halloumi, potatoes, white cheese, olives, tomatoes, cucumber, honeycomb, jam and butter.",
  },
};

export function Sets() {
  const { send } = useTable();
  const choose = (set: SetId) => {
    send({ type: "set", set });
    const table = document.getElementById("table");
    table?.focus({ preventScroll: true });
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    table?.scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" });
  };

  return (
    <section className={s.sets} id="sets" aria-labelledby="sets-title">
      <h2 id="sets-title">Or let us choose</h2>
      {(["two", "four"] as const).map((id) => {
        const set = SETS[id];
        return (
          <article key={id} className={s.set} data-set={id}>
            <div className={s.board}>
              {set.plates.map((dish, i) => (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: a fixed row, some plates come twice
                  key={i}
                  style={
                    { "--r": DISH[dish].r, "--turn": `${((i * 47) % 40) - 20}deg` } as CSSProperties
                  }
                >
                  <PlateArt dish={dish} />
                </span>
              ))}
            </div>
            <div className={s.setText}>
              <h3>{COPY[id].title}</h3>
              <p>{COPY[id].text}</p>
              <p className={s.setPrice}>
                <b>{pounds(set.price)}</b> {pounds(separately(set))} plate by plate
              </p>
              <button type="button" className={s.button} onClick={() => choose(id)}>
                Put it on the table
              </button>
            </div>
          </article>
        );
      })}
    </section>
  );
}
