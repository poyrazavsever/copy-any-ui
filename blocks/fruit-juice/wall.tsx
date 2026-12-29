"use client";

import type { CSSProperties } from "react";
import { useBar } from "./bar";
import s from "./fruit-juice.module.css";
import { BY_KEY, type FruitKey, HOUSE, mixColour, type SizeKey, tally, wear } from "./juice";

type Stripe = {
  no: number;
  name: string;
  parts: [FruitKey, number][];
  yoghurt?: boolean;
  size?: SizeKey;
};

const inkOn = (colour: string) => {
  const look = wear(colour);
  return { "--c": look.bg, "--i": look.ink } as CSSProperties;
};

/** Nine stripes. Eight are ours, number 7 waits for the visitor. */
export function Wall() {
  const bar = useBar();
  const mine: Stripe | null = bar.saved && {
    no: 7,
    name: "Yours",
    parts: tally(bar.saved.keys),
    yoghurt: bar.saved.yoghurt,
    size: bar.saved.size,
  };
  const stripes: (Stripe | null)[] = [...HOUSE.slice(0, 6), mine, ...HOUSE.slice(6)];

  function pour(m: Stripe) {
    // Heaviest colour at the bottom, the way the recipe is written from the top down.
    const keys = [...m.parts].reverse().flatMap(([key, n]) => Array<FruitKey>(n).fill(key));
    bar.pour(keys, m.yoghurt, m.size);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document
      .getElementById("mix")
      ?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  }

  return (
    <ol className={s.stripes}>
      {stripes.map((m) =>
        m ? (
          <li key={m.no}>
            <button
              type="button"
              className={s.stripe}
              style={
                {
                  "--mix": wear(mixColour(spreadOf(m), m.yoghurt)).bg,
                  "--mix-ink": wear(mixColour(spreadOf(m), m.yoghurt)).ink,
                } as CSSProperties
              }
              onClick={() => pour(m)}
              aria-label={`Pour number ${m.no}, ${m.name}: ${m.parts.map(([k, n]) => `${n} ${BY_KEY[k].name.toLowerCase()}`).join(", ")}${m.yoghurt ? ", with yoghurt" : ""}`}
            >
              <span className={s.stripeHead}>
                <b>{m.no}</b>
                <span>{m.name}</span>
              </span>
              <span className={s.stripeParts}>
                {m.parts.map(([key, n]) => (
                  <span key={key} style={{ ...inkOn(BY_KEY[key].juice), flexGrow: n }}>
                    <em>
                      <b>{n}</b> {BY_KEY[key].name}
                    </em>
                  </span>
                ))}
              </span>
            </button>
          </li>
        ) : (
          <li key={7}>
            <a className={s.free} href="#mix">
              <b>7</b>
              <span>Free. Mix yours above and it goes here.</span>
            </a>
          </li>
        ),
      )}
    </ol>
  );
}

const spreadOf = (m: Stripe) => m.parts.flatMap(([key, n]) => Array<FruitKey>(n).fill(key));
