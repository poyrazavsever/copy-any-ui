"use client";

import { Check, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { Hole } from "./holes";
import { useKitchen } from "./kitchen";
import {
  type Bowl,
  pounds,
  priceOf,
  type SauceId,
  sauceIds,
  sauces,
  shapeNames,
  sizeIds,
  sizes,
  type ToppingId,
  toppingIds,
  toppings,
} from "./menu";
import s from "./pasta-bar.module.css";
import { type ShapeId, shapeIds } from "./shapes";

const heaps: Record<ShapeId, [string, string]> = {
  rigatoni: ["/blocks/pasta-bar/rigatoni-heap.webp", "/blocks/pasta-bar/rigatoni-coat.webp"],
  fusilli: ["/blocks/pasta-bar/fusilli-heap.webp", "/blocks/pasta-bar/fusilli-coat.webp"],
  radiatori: ["/blocks/pasta-bar/radiatori-heap.webp", "/blocks/pasta-bar/radiatori-coat.webp"],
  bucatini: ["/blocks/pasta-bar/bucatini-heap.webp", "/blocks/pasta-bar/bucatini-coat.webp"],
  orecchiette: ["/blocks/pasta-bar/orecchiette-heap.webp", "/blocks/pasta-bar/orecchiette-coat.webp"],
};

/** Scattered by the golden angle, so every render puts them in the same place. */
const scatter = (count: number, reach: number, seed: number) =>
  Array.from({ length: count }, (_, i) => {
    const a = i * 2.39996 + seed;
    const r = Math.sqrt((i + 0.6) / count) * reach * (0.86 + 0.28 * ((i * 0.618) % 1));
    return {
      id: `${seed}-${i}`,
      x: (Math.cos(a) * r).toFixed(1),
      y: (Math.sin(a) * r).toFixed(1),
      turn: Math.round((i * 137 + seed * 40) % 360),
      size: (0.7 + 0.6 * ((i * 0.382 + seed) % 1)).toFixed(2),
    };
  });

const shavings = scatter(26, 190, 1);
const crumbs = scatter(110, 215, 2);
const flakes = scatter(30, 200, 3);

const tables = (id: SauceId, channel: number) =>
  sauces[id].ramp
    .map((c) => (Number.parseInt(c.slice(1 + channel * 2, 3 + channel * 2), 16) / 255).toFixed(3))
    .join(" ");

function Picture({ bowl }: { bowl: Bowl }) {
  const [heap, coat] = heaps[bowl.shape];
  const has = (t: ToppingId) => bowl.tops.includes(t);
  return (
    <div
      className={s.dish}
      role="img"
      aria-label={`A bowl of ${shapeNames[bowl.shape]} with ${sauces[bowl.sauce].name}${bowl.tops
        .map((t) => `, ${toppings[t].name}`)
        .join("")}`}
    >
      <svg viewBox="0 0 0 0" width="0" height="0" aria-hidden="true">
        {sauceIds.map((id) => (
          <filter key={id} id={`foro-${id}`} colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              <feFuncR type="table" tableValues={tables(id, 0)} />
              <feFuncG type="table" tableValues={tables(id, 1)} />
              <feFuncB type="table" tableValues={tables(id, 2)} />
            </feComponentTransfer>
          </filter>
        ))}
      </svg>
      <div className={s.food} data-size={bowl.size}>
        <div key={bowl.shape} className={s.heap}>
          {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
          <img src={heap} alt="" width={720} height={720} loading="lazy" />
          {/* biome-ignore lint/performance/noImgElement: a plain local webp, tinted by a filter */}
          <img
            key={bowl.sauce}
            className={s.coat}
            src={coat}
            alt=""
            width={600}
            height={600}
            loading="lazy"
            style={{ filter: `url(#foro-${bowl.sauce})` }}
          />
        </div>
        <svg viewBox="-300 -300 600 600" aria-hidden="true">
          <g className={s.top} data-on={has("crumbs")}>
            {crumbs.map((c) => (
              <path
                key={c.id}
                d="M-4-2 1-5 5-1 3 4-3 4Z"
                transform={`translate(${c.x} ${c.y}) rotate(${c.turn}) scale(${c.size})`}
                fill={c.turn % 2 ? "#b06a1c" : "#8d4d12"}
              />
            ))}
          </g>
          <g className={s.top} data-on={has("burrata")}>
            <path
              d="M-8-74C40-80 78-46 74 2 71 46 38 76-6 74-52 72-80 38-76-6-73-46-46-70-8-74Z"
              fill="#e3dccb"
              transform="translate(5 9)"
              opacity=".5"
            />
            <path
              d="M-8-74C40-80 78-46 74 2 71 46 38 76-6 74-52 72-80 38-76-6-73-46-46-70-8-74Z"
              fill="#fffdf6"
            />
            <path d="M-30-22C-12-40 22-36 34-14 44 6 26 30 0 28-30 26-46-4-30-22Z" fill="#efe6d0" />
            <path d="M-22-16C-8-28 16-26 25-10 32 6 18 21 0 20-22 18-33-3-22-16Z" fill="#fffaf0" />
            <path
              d="M-52-34C-44-48-30-56-14-58"
              fill="none"
              stroke="#ffffff"
              strokeWidth="7"
              strokeLinecap="round"
            />
          </g>
          <g className={s.top} data-on={has("pecorino")}>
            {shavings.map((c) => (
              <path
                key={c.id}
                d="M-17 5C-9-8 7-10 18-3 10-3-4 0-10 8Z"
                transform={`translate(${c.x} ${c.y}) rotate(${c.turn}) scale(${c.size})`}
                fill={c.turn % 3 ? "#fff8e2" : "#f3e6c2"}
              />
            ))}
          </g>
          <g className={s.top} data-on={has("chilli")}>
            {flakes.map((c) => (
              <path
                key={c.id}
                d="M-6-2C-2-5 4-4 6 0 3 3-3 4-6-2Z"
                transform={`translate(${c.x} ${c.y}) rotate(${c.turn}) scale(${c.size})`}
                fill={c.turn % 2 ? "#e0200f" : "#a50f0c"}
              />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}

const nameOf = (b: Bowl) => `${shapeNames[b.shape]}, ${sauces[b.sauce].name.toLowerCase()}`;
const extrasOf = (b: Bowl) =>
  [sizes[b.size].name, ...b.tops.map((t) => toppings[t].name.toLowerCase())].join(", ");

export function BowlBuilder() {
  const { bowl, change } = useKitchen();
  const [order, setOrder] = useState<{ key: string; bowl: Bowl; count: number }[]>([]);
  const [sent, setSent] = useState(0);

  const price = priceOf(bowl);
  const best = sauces[bowl.sauce].best;
  const total = order.reduce((sum, l) => sum + priceOf(l.bowl) * l.count, 0);

  const add = () => {
    const key = [bowl.shape, bowl.sauce, bowl.size, ...bowl.tops].join("-");
    setSent(0);
    setOrder((list) =>
      list.some((l) => l.key === key)
        ? list.map((l) => (l.key === key ? { ...l, count: l.count + 1 } : l))
        : [...list, { key, bowl, count: 1 }],
    );
  };
  const step = (key: string, by: number) =>
    setOrder((list) =>
      list.map((l) => (l.key === key ? { ...l, count: l.count + by } : l)).filter((l) => l.count),
    );
  const toggle = (id: ToppingId) =>
    change({ tops: toppingIds.filter((t) => (t === id) !== bowl.tops.includes(t)) });

  return (
    <section className={s.builder} id="bowl" aria-labelledby="bowl-title">
      <Picture bowl={bowl} />
      <div className={s.choices}>
        <h2 id="bowl-title">Build a bowl</h2>

        <fieldset className={s.dies}>
          <legend>{shapeNames[bowl.shape]}</legend>
          {shapeIds.map((id) => (
            <label key={id}>
              <input
                type="radio"
                name="shape"
                checked={bowl.shape === id}
                onChange={() => change({ shape: id })}
              />
              <Hole id={id} />
              <span className={s.hidden}>{shapeNames[id]}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className={s.sauces}>
          <legend>Sauce</legend>
          {sauceIds.map((id) => (
            <label key={id}>
              <input
                type="radio"
                name="sauce"
                checked={bowl.sauce === id}
                onChange={() => change({ sauce: id })}
              />
              <i style={{ background: sauces[id].ramp[1] }} />
              <span>{sauces[id].name}</span>
              <span>{pounds(sauces[id].price)}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className={s.chips}>
          <legend>On top</legend>
          {toppingIds.map((id) => (
            <label key={id}>
              <input type="checkbox" checked={bowl.tops.includes(id)} onChange={() => toggle(id)} />
              {toppings[id].name}
              <span>{toppings[id].price ? `+${pounds(toppings[id].price)}` : "free"}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className={s.chips}>
          <legend>Size</legend>
          {sizeIds.map((id) => (
            <label key={id}>
              <input
                type="radio"
                name="size"
                checked={bowl.size === id}
                onChange={() => change({ size: id })}
              />
              {sizes[id].name}
              <span>{sizes[id].grams} g</span>
            </label>
          ))}
        </fieldset>

        <div className={s.pay}>
          <output className={s.price}>{pounds(price)}</output>
          <button type="button" className={s.button} onClick={add}>
            Add to the order
          </button>
          <p>
            {best === bowl.shape
              ? "That is how we eat it."
              : `Good. ${shapeNames[best]} would hold it better.`}
          </p>
        </div>

        <div className={s.order} aria-live="polite">
          {sent > 0 && (
            <p className={s.sent}>
              <Check aria-hidden="true" />
              In the kitchen. Pick {sent === 1 ? "it" : "them"} up at the hatch in{" "}
              {6 + Math.min(sent, 9) * 2} minutes.
            </p>
          )}
          {order.length > 0 && (
            <>
              <ul>
                {order.map((l) => (
                  <li key={l.key}>
                    <div>
                      <b>{nameOf(l.bowl)}</b>
                      <span>{extrasOf(l.bowl)}</span>
                    </div>
                    <div className={s.stepper}>
                      <button
                        type="button"
                        onClick={() => step(l.key, -1)}
                        aria-label={`One less ${nameOf(l.bowl)}`}
                      >
                        <Minus aria-hidden="true" />
                      </button>
                      <span>{l.count}</span>
                      <button
                        type="button"
                        onClick={() => step(l.key, 1)}
                        aria-label={`One more ${nameOf(l.bowl)}`}
                      >
                        <Plus aria-hidden="true" />
                      </button>
                    </div>
                    <span className={s.sum}>{pounds(priceOf(l.bowl) * l.count)}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className={s.button}
                onClick={() => {
                  setSent(order.reduce((n, l) => n + l.count, 0));
                  setOrder([]);
                }}
              >
                Send to the kitchen, {pounds(total)}
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
