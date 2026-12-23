"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { useBasket } from "./basket";
import { Bunch } from "./bunch";
import s from "./florist.module.css";
import { type Bloom, blooms, euros, LEAVES, PLACES } from "./stems";

const SHELF: Bloom[] = [
  "poppy",
  "butter-ranunculus",
  "orange-tulip",
  "anemone",
  "ranunculus",
  "eucalyptus",
];
const LEAST = 5;
const START: (Bloom | null)[] = ["anemone", "poppy", "orange-tulip", "butter-ranunculus", "poppy"];

/** Every stem you add is a real cut-out with its own place in the jar. */
export function Picker() {
  const { add } = useBasket();
  const [flowers, setFlowers] = useState(START);
  const [leaves, setLeaves] = useState(2);
  const [tied, setTied] = useState(false);

  const picked = flowers.filter((f): f is Bloom => f !== null);
  const count = picked.length + leaves;
  const total = picked.reduce((n, f) => n + blooms[f].price, leaves * blooms.eucalyptus.price);
  const short = LEAST - count;
  const stemsWord = count === 1 ? "stem" : "stems";

  const have = (b: Bloom) => (b === "eucalyptus" ? leaves : picked.filter((f) => f === b).length);
  const full = (b: Bloom) =>
    b === "eucalyptus" ? leaves >= LEAVES.length : picked.length >= PLACES.length;

  function more(b: Bloom) {
    if (b === "eucalyptus") return setLeaves(leaves + 1);
    const next = [...flowers];
    const gap = next.indexOf(null);
    if (gap < 0) next.push(b);
    else next[gap] = b;
    setFlowers(next);
  }

  function less(b: Bloom) {
    if (b === "eucalyptus") return setLeaves(leaves - 1);
    const next = [...flowers];
    next[next.lastIndexOf(b)] = null;
    setFlowers(next);
  }

  function tie() {
    if (short > 0 || tied) return;
    setTied(true);
    add(`Your bunch, ${count} stems`, total);
  }

  return (
    <div className={s.bench}>
      <div className={s.vase}>
        <p className={s.tag} aria-live="polite">
          {tied ? "Tied and wrapped" : "Your bunch"}
          <b key={total}>
            {count} {stemsWord}, {euros(total)}
          </b>
        </p>
        <Bunch
          stems={{ flowers, leaves }}
          holder={tied ? "kraft" : "jar"}
          sway
          label={
            count
              ? `Your bunch: ${SHELF.filter(have)
                  .map((b) => `${have(b)} ${blooms[b].name.toLowerCase()}`)
                  .join(", ")}`
              : "An empty jar"
          }
        />
      </div>

      <ul className={s.shelf} inert={tied}>
        {SHELF.map((b) => {
          const f = blooms[b];
          return (
            <li key={b}>
              <div className={s.tile} data-bloom={b}>
                <span className={s.tileStalk} />
                {/* biome-ignore lint/performance/noImgElement: small local cut-outs */}
                <img
                  src={`/blocks/florist/${b}.webp`}
                  alt=""
                  width={f.w}
                  height={f.h}
                  loading="lazy"
                />
              </div>
              <h3>{f.name}</h3>
              <span className={s.each}>{euros(f.price)}</span>
              <div className={s.stepper}>
                <button
                  type="button"
                  aria-label={`One ${f.name.toLowerCase()} less`}
                  disabled={!have(b)}
                  onClick={() => less(b)}
                >
                  <Minus aria-hidden />
                </button>
                <output>{have(b)}</output>
                <button
                  type="button"
                  aria-label={`One ${f.name.toLowerCase()} more`}
                  disabled={full(b)}
                  onClick={() => more(b)}
                >
                  <Plus aria-hidden />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <div className={s.till}>
        <p>
          {tied ? "In your basket, ready by noon" : `${count} ${stemsWord}, wrapped in kraft`}
          <b>{euros(total)}</b>
        </p>
        {tied ? (
          <button
            type="button"
            className={s.button}
            onClick={() => {
              setTied(false);
              setFlowers([]);
              setLeaves(0);
            }}
          >
            Start another
          </button>
        ) : (
          <button
            type="button"
            className={s.button}
            data-red
            aria-disabled={short > 0}
            onClick={tie}
          >
            {short > 0 ? `${short} more to tie` : "Tie it"}
          </button>
        )}
      </div>
    </div>
  );
}
