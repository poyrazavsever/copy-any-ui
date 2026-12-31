"use client";

import type { CSSProperties } from "react";
import s from "./dog-food.module.css";
import { KINDS } from "./food";
import { useDog } from "./store";

function Bag({ kind }: { kind: number }) {
  const k = KINDS[kind];
  return (
    <svg
      viewBox="0 0 320 460"
      className={s.bag}
      style={{ "--bag": `var(${k.bag})`, "--ink": `var(${k.ink})` } as CSSProperties}
      aria-hidden="true"
    >
      <path d="M22 44H298L306 446Q306 456 296 456H24Q14 456 14 446Z" className={s.paper} />
      <path d="M298 44L306 446Q306 456 296 456H262L256 44Z" className={s.gusset} />
      <path d="M20 8H300V58H20Z" className={s.paper} />
      <path d="M20 8H300V58H20Z" className={s.fold} />
      <text x="40" y="142" className={s.bagName}>
        {k.name}
      </text>
      <text x="40" y="176" className={s.bagWith}>
        {k.with}
      </text>
      <text x="40" y="424" className={s.bagWith}>
        8 kg
      </text>
    </svg>
  );
}

export function Kinds() {
  const dog = useDog();
  const kind = KINDS[dog.kind];
  return (
    <>
      <section className={s.kinds} id="kinds" aria-labelledby="kinds-title">
        <h2 id="kinds-title">Three kinds, one recipe idea</h2>
        <fieldset className={s.shelf}>
          <legend className={s.hidden}>Choose a kind</legend>
          {KINDS.map((k, i) => (
            <label key={k.name} className={s.kind}>
              <input
                type="radio"
                name="kind"
                checked={dog.kind === i}
                onChange={() => dog.set({ kind: i })}
              />
              <Bag kind={i} />
              <span className={s.kindName}>
                {k.name} {k.with}
              </span>
              <span className={s.kindPrice}>£{k.kilo.toFixed(2)} a kilo</span>
            </label>
          ))}
        </fieldset>
      </section>

      <section className={s.list} id="list" aria-labelledby="list-title">
        <div className={s.listText}>
          <h2 id="list-title">The whole list, by weight</h2>
          <p>
            Seven things and they add up to a hundred. The taller the row, the more of it is in the{" "}
            {kind.name.toLowerCase()} bag. Weighed before cooking.
          </p>
          {/* biome-ignore lint/performance/noImgElement: plain local webp */}
          <img
            src="/blocks/dog-food/ears.webp"
            alt="Cream coloured dog with big ears looking up"
            width={1180}
            height={1297}
            loading="lazy"
          />
        </div>
        <ol className={s.parts}>
          {kind.parts.map(([name, share]) => (
            <li key={name} style={{ "--share": share } as CSSProperties}>
              <span>{name}</span>
              <b className={s.share}>{share}%</b>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
