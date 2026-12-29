"use client";

import { type ReactNode, useState } from "react";
import { useShop } from "./bag";
import s from "./greengrocer-season.module.css";
import { BANANA_PENCE, type Item, pounds } from "./shop";

type When = "today" | "later";
type Fruit = {
  id: string;
  name: string;
  pence: number;
  today: string;
  later: string;
  art: ReactNode;
};

const PEAR_SHAPE =
  "M150 22C122 22 112 50 102 82C92 112 66 128 66 172C66 216 104 242 150 242C196 242 234 216 234 172C234 128 208 112 198 82C188 50 178 22 150 22Z";
const PEAR_SHADE =
  "M168 27C182 38 190 58 198 82C208 112 234 128 234 172C234 216 196 242 150 242C206 216 214 160 184 112C168 86 172 52 168 27Z";

/* data-ripe parts show for today, data-raw parts for in two days. */
const FRUITS: Fruit[] = [
  {
    id: "avocado",
    name: "Avocado",
    pence: 110,
    today: "Nearly black, and it gives a little when you press beside the stalk.",
    later: "Still green and firm. Leave it out of the fridge, next to a banana.",
    art: (
      <>
        <path d={PEAR_SHAPE} fill="#4d8238" />
        <path d={PEAR_SHADE} fill="#33602b" />
        <g data-ripe="">
          <path d={PEAR_SHAPE} fill="#47324a" />
          <path d={PEAR_SHADE} fill="#2b1a30" />
        </g>
        <path d="M144 26V10H158V26Z" fill="#8a6a3c" />
        <path
          d="M96 146C88 156 85 168 87 182"
          fill="none"
          stroke="#ffffff"
          strokeOpacity=".38"
          strokeWidth="10"
          strokeLinecap="round"
        />
      </>
    ),
  },
  {
    id: "banana",
    name: "Banana",
    pence: BANANA_PENCE,
    today: "Yellow from end to end, with the first brown freckles.",
    later: "Yellow with green ends. Keep it on the table, not in the fridge.",
    art: (
      <>
        <path
          d="M224 34L248 28C286 128 218 236 86 230C62 229 44 220 40 208C38 200 44 196 52 196C150 192 214 130 224 34Z"
          fill="#fbd22e"
        />
        <path
          d="M248 28C286 128 218 236 86 230C62 229 44 220 40 208C168 222 252 146 240 30Z"
          fill="#e0a516"
        />
        <g data-raw="">
          <path
            d="M224 34L248 28C256 50 260 72 260 92L219 82C222 66 223 50 224 34Z"
            fill="#8dbb3b"
          />
          <path
            d="M84 194L92 230C62 230 44 220 40 208C38 200 44 196 52 196C62 196 74 195 84 194Z"
            fill="#8dbb3b"
          />
        </g>
        <path
          data-ripe=""
          d="M206 128h0M190 158h0M214 150h0M162 178h0M176 192h0M132 198h0M226 116h0M150 206h0M108 208h0"
          stroke="#8a5418"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path d="M223 38L220 12L240 8L249 32Z" fill="#7c7a2c" />
        <path d="M52 196C44 196 38 200 40 208C42 214 46 218 52 221Z" fill="#5b3a22" />
      </>
    ),
  },
  {
    id: "mango",
    name: "Mango",
    pence: 180,
    today: "Gives like a peach and smells sweet at the stalk. Colour tells you nothing.",
    later: "Firm, with hardly any smell yet. Some stay green even when they are ripe.",
    art: (
      <>
        <path
          d="M176 42C226 40 262 84 256 136C250 196 196 236 134 232C78 228 40 194 44 150C48 104 90 96 122 72C142 56 154 43 176 42Z"
          fill="#f39a2b"
        />
        <path
          d="M176 42C154 43 142 56 122 72C90 96 48 104 44 150C43 164 46 177 53 188C96 176 172 130 176 42Z"
          fill="#a9b838"
        />
        <path
          d="M220 56C246 74 259 104 256 136C250 196 196 236 134 232C112 230 92 224 77 214C176 222 238 150 220 56Z"
          fill="#d8541f"
        />
        <path d="M170 44L166 26L182 22L186 43Z" fill="#6b4a26" />
        <path
          d="M84 126C76 132 71 140 69 150"
          fill="none"
          stroke="#ffffff"
          strokeOpacity=".5"
          strokeWidth="10"
          strokeLinecap="round"
        />
      </>
    ),
  },
];

const WHEN: { id: When; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "later", label: "In two days" },
];

export function Ripe() {
  const { add, lines } = useShop();
  const [when, setWhen] = useState<Record<string, When>>({
    avocado: "today",
    banana: "later",
    mango: "today",
  });

  return (
    <section className={s.ripe} id="ripe" aria-labelledby="ripe-title">
      <div className={s.ripeHead}>
        <h2 id="ripe-title">When will you eat it?</h2>
        <p>
          Tell us the day and we press, sniff and choose for you. These three come by ship, all year
          round.
        </p>
      </div>
      <ul className={s.fruits}>
        {FRUITS.map((f) => {
          const w = when[f.id];
          const day = w === "today" ? "today" : "in two days";
          const item: Item = {
            id: `${f.id}-${w}`,
            name: `${f.name}, ripe ${day}`,
            step: f.pence,
            unit: "each",
          };
          const qty = lines.find((l) => l.id === item.id)?.qty ?? 0;
          return (
            <li key={f.id}>
              <svg viewBox="30 0 240 250" aria-hidden="true" data-when={w}>
                {f.art}
              </svg>
              <h3>
                {f.name} <span>{pounds(f.pence)} each</span>
              </h3>
              <fieldset className={s.when}>
                <legend className={s.hidden}>{f.name}, ready to eat</legend>
                {WHEN.map((o) => (
                  <label key={o.id}>
                    <input
                      type="radio"
                      name={`ripe-${f.id}`}
                      checked={w === o.id}
                      onChange={() => setWhen((all) => ({ ...all, [f.id]: o.id }))}
                    />
                    <span>{o.label}</span>
                  </label>
                ))}
              </fieldset>
              <p aria-live="polite">{f[w]}</p>
              <button type="button" className={s.button} onClick={() => add([{ item, qty: 1 }])}>
                {qty ? `${qty} in the bag. Add one more` : "Add one"}
                <span className={s.hidden}>
                  {f.name}, ripe {day}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
