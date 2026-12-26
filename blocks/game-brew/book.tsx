"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import { blend, css, type Pigments } from "./colour";
import { Mark } from "./drawings";
import s from "./game-brew.module.css";
import { essences, type Mix, potionOf, potions } from "./potions";
import { type Brew, grade, heatWord, likeness, mixOf } from "./state";

const total = (m: Mix) => m[0] + m[1] + m[2];

/** The open page: what you want on the left half, what you have on the right. */
export function Page({ brew, pigments }: { brew: Brew; pigments: Pigments }) {
  const p = potionOf(brew.page);
  const known = brew.known.includes(p.id);
  const mix = mixOf(brew.pot);
  const like = Math.round(likeness(mix, p.parts) * 100);
  return (
    <div className={s.page}>
      <h2>{known ? p.name : "A rumour"}</h2>
      <p>{known ? p.does : p.rumour}</p>
      <div className={s.match}>
        <span
          className={s.disc}
          data-known={known}
          style={
            {
              "--want": css(blend(p.parts, pigments)),
              "--have": total(mix) ? css(blend(mix, pigments)) : "var(--sec-raise)",
            } as CSSProperties
          }
          aria-hidden="true"
        >
          {known ? null : "?"}
        </span>
        <p>
          {known ? (
            <>
              <b>{like}%</b> alike: the page, and your pot
            </>
          ) : (
            "The page is blank, but your pot is not"
          )}
        </p>
      </div>
      {known && (
        <dl className={s.recipe}>
          <div>
            <dt>Parts</dt>
            <dd>
              {p.parts.map((n, i) =>
                n ? (
                  <span key={essences[i]}>
                    {n} {essences[i]} <Mark of={i as 0 | 1 | 2} />
                  </span>
                ) : null,
              )}
            </dd>
          </div>
          <div>
            <dt>Fire</dt>
            <dd>
              {p.heat[0]}° to {p.heat[1]}°
            </dd>
          </div>
        </dl>
      )}
    </div>
  );
}

/** What came out, in place of the page. */
export function Outcome({ brew, onCollect }: { brew: Brew; onCollect: () => void }) {
  const box = useRef<HTMLButtonElement>(null);
  useEffect(() => box.current?.focus({ preventScroll: true }), []);
  const r = brew.result;
  if (!r) return null;
  const p = r.potion ? potionOf(r.potion) : null;
  return (
    <div className={s.page} data-result>
      <h2>{p?.name ?? "A puddle"}</h2>
      <p>
        {p
          ? r.fresh
            ? `So that is what it was. ${p.does}`
            : p.does
          : "Warm, wet and good for nothing. The plants liked it."}
      </p>
      <p className={s.grade}>
        <b>{r.quality}%</b> {p ? grade(r.quality) : "Next time"}
      </p>
      <dl className={s.marks}>
        {(
          [
            ["Colour", r.colour],
            ["Fire", r.heat],
            ["Catch", r.caught],
          ] as const
        ).map(([name, v], i) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              <i style={{ "--to": v, "--i": i } as CSSProperties} />
              {Math.round(v * 100)}%
            </dd>
          </div>
        ))}
      </dl>
      <button ref={box} type="button" className={s.main} onClick={onCollect}>
        {p ? "Put it in the cupboard" : "Tip it out"}
      </button>
    </div>
  );
}

/** Ten little bottles: full ones you can make, empty ones you have only heard of. */
export function Cupboard({
  brew,
  pigments,
  onPick,
}: {
  brew: Brew;
  pigments: Pigments;
  onPick: (id: string) => void;
}) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be a grid in every browser
    <div className={s.cupboard} role="group" aria-label="Recipe book">
      {potions.map((p) => {
        const known = brew.known.includes(p.id);
        const made = brew.made[p.id];
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={brew.page === p.id}
            disabled={brew.phase !== "mix"}
            data-known={known}
            style={{ "--of": css(blend(p.parts, pigments)) } as CSSProperties}
            aria-label={`${known ? p.name : "A rumour"}${made ? `, ${made.count} made, best ${made.best}%` : ""}`}
            title={known ? p.name : "A rumour"}
            onClick={() => onPick(p.id)}
          >
            <svg viewBox="0 0 28 34" aria-hidden="true">
              <path d="M10.5 2H17.5V11.5C22 13.5 25 17.5 25 22.5C25 28.5 21.5 32 14 32C6.5 32 3 28.5 3 22.5C3 17.5 6 13.5 10.5 11.5Z" />
              {known && <path d="M4 20H24.5C26 28.5 21 31 14 31C7 31 2.5 28.5 4 20Z" />}
            </svg>
            {made && <span>{made.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export const fireLine = (brew: Brew) => {
  const t = Math.round(brew.temp);
  return { word: heatWord(brew.temp), degrees: t };
};
