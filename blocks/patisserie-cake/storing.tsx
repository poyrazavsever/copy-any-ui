"use client";

import { Plus } from "lucide-react";
import { EDGES, FILLINGS, needsFridge } from "./cakes";
import s from "./patisserie-cake.module.css";
import { useShop } from "./shop";

const QUESTIONS = [
  {
    q: "Fridge or not?",
    a: "Cakes with fresh raspberries or lemon curd go in the fridge, in their box. The others like a cool room, out of the sun, below about 20 degrees.",
  },
  {
    q: "It was in the fridge. When do I take it out?",
    a: "One to two hours before you cut it. Cold buttercream is hard and tastes of little. Leave it in the box while it warms, so any damp settles on the card and not on the icing.",
  },
  {
    q: "How do I get it home?",
    a: "Flat in the boot or the footwell, never on a seat, because seats slope. Keep the car cool and drive as if there were a full bowl of soup next to you.",
  },
  {
    q: "Can I freeze what is left?",
    a: "Yes, without the fresh raspberries. Wrap each slice well, freeze it the day you cut the cake and eat it within a month. Let it thaw overnight in the fridge.",
  },
  {
    q: "Somebody has an allergy. Is it safe?",
    a: "Tell us before you order. We list what goes into every cake, but wheat, egg, milk, soya and nuts are all used in one kitchen, so we cannot promise a cake free from any of them.",
  },
];

export function Storing() {
  const { cake } = useShop();
  const cold = needsFridge(cake);
  return (
    <section className={s.storing} id="storing" aria-labelledby="storing-title">
      <div>
        <h2 id="storing-title">Until the candles</h2>
        <p>
          The cake on your stand, {FILLINGS[cake.filling].name.toLowerCase()} with{" "}
          {cake.edge === "smooth" ? "a smooth edge" : EDGES[cake.edge].name.toLowerCase()}:
        </p>
        <p className={s.keeps}>{cold ? "Fridge, two days" : "Cool room, three days"}</p>
      </div>
      <div className={s.questions}>
        {QUESTIONS.map(({ q, a }, i) => (
          <details key={q} open={i === 0}>
            <summary>
              {q}
              <Plus aria-hidden="true" />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
