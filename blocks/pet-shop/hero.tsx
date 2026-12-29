"use client";

import { type CSSProperties, useLayoutEffect, useRef } from "react";
import { Silhouette } from "./animals";
import { ANIMALS, type AnimalId, animalOf, pick, pounds } from "./data";
import { ART_IDS, type ArtId, Good } from "./goods";
import s from "./pet-shop.module.css";
import { useShop } from "./shop";

type Frames = Keyframe[];

/** How each animal covers the ground: x runs from 1 (off stage) to 0 (its place). */
const GAITS: Record<
  AnimalId,
  { time: number; path: { at: number; x: number; y: number; r: number }[] }
> = {
  dog: { time: 1500, path: [] },
  cat: { time: 1800, path: [] },
  rabbit: {
    time: 1450,
    path: [
      { at: 0, x: 1, y: 0, r: 5 },
      { at: 0.18, x: 0.8, y: -24, r: -7 },
      { at: 0.36, x: 0.58, y: 0, r: 5 },
      { at: 0.52, x: 0.4, y: -20, r: -6 },
      { at: 0.68, x: 0.2, y: 0, r: 4 },
      { at: 0.83, x: 0.08, y: -11, r: -3 },
      { at: 1, x: 0, y: 0, r: 0 },
    ],
  },
  budgie: {
    time: 1500,
    path: [
      { at: 0, x: 1, y: -10, r: 12 },
      { at: 0.45, x: 0.42, y: -3, r: 8 },
      { at: 0.75, x: 0.08, y: -10, r: -7 },
      { at: 1, x: 0, y: 0, r: 0 },
    ],
  },
  fish: {
    time: 1900,
    path: [
      { at: 0, x: 1, y: 6, r: -4 },
      { at: 0.3, x: 0.52, y: -7, r: 4 },
      { at: 0.6, x: 0.18, y: 5, r: -2 },
      { at: 1, x: 0, y: 0, r: 0 },
    ],
  },
};

const SWING = [18, -18, 17, -17, 14, -12, 8, -4, 0];

function moveParts(el: Element, id: AnimalId, time: number) {
  const options = { duration: time, easing: "linear" };
  const turn = (degrees: number[]): Frames =>
    degrees.map((d) => ({ transform: `rotate(${d}deg)`, easing: "ease-in-out" }));
  for (const leg of el.querySelectorAll<SVGElement>("[data-leg]")) {
    const phase = Number(leg.dataset.leg);
    const size = id === "cat" ? 0.8 : 1;
    leg.animate(turn(SWING.map((d) => d * phase * size)), options);
  }
  el.querySelector("[data-part=tail]")?.animate(
    turn(id === "dog" ? [-10, 14, -12, 14, -12, 12, -10, 10, -6, 0] : [-6, 6, -4, 0]),
    { ...options, duration: time * 1.25 },
  );
  el.querySelector("[data-part=ears]")?.animate(turn([10, 2, 16, 2, 14, 2, 10, -3, 0]), options);
  el.querySelector("[data-part=wing]")?.animate(
    turn([-70, 10, -74, 10, -70, 8, -62, 4, -46, 0, -20, 0]),
    options,
  );
  // The perch belongs to the shop: it is only there once the bird sits on it.
  el.querySelector("[data-part=perch]")?.animate(
    [{ opacity: 0 }, { opacity: 0, offset: 0.8 }, { opacity: 1 }],
    options,
  );
  el.querySelector("[data-part=fin]")?.animate(
    [1, 0.7, 1.05, 0.72, 1.04, 0.78, 1.02, 0.88, 1].map((x) => ({
      transform: `scaleX(${x})`,
      easing: "ease-in-out",
    })),
    options,
  );
}

/** Sends one animal in from the right or off to the left, from wherever it is now. */
function travel(el: HTMLElement, id: AnimalId, way: "in" | "out") {
  const stage = el.parentElement;
  if (!stage) return;
  const busy = el.getAnimations().length > 0;
  const now = busy ? new DOMMatrix(getComputedStyle(el).transform).m41 : null;
  for (const animation of el.getAnimations({ subtree: true })) animation.cancel();

  const off = stage.clientWidth - el.offsetLeft;
  if (way === "out") {
    const from = now ?? 0;
    const time = 620;
    el.animate(
      [
        { transform: `translateX(${from}px)`, visibility: "visible" },
        { transform: `translateX(${-(el.offsetLeft + el.offsetWidth)}px)`, visibility: "visible" },
      ],
      { duration: time, easing: "cubic-bezier(.5,.05,.8,.6)" },
    );
    moveParts(el, id, time);
    return;
  }

  const start = now !== null && now > 0 ? now : off;
  const { time, path } = GAITS[id];
  const h = el.offsetHeight / 100;
  if (path.length === 0) {
    el.animate([{ transform: `translateX(${start}px)` }, { transform: "translateX(0)" }], {
      duration: time,
      easing: "cubic-bezier(.3,.55,.45,1)",
    });
  } else {
    el.animate(
      path.map((p, index) => ({
        offset: p.at,
        transform: `translate(${p.x * start}px, ${p.y * h}px) rotate(${p.r}deg)`,
        easing: id === "rabbit" ? (index % 2 ? "ease-in" : "ease-out") : "ease-in-out",
      })),
      { duration: time },
    );
  }
  moveParts(el, id, time);
}

export function Hero() {
  const { animal, variant, choose } = useShop();
  const refs = useRef<Partial<Record<AnimalId, HTMLDivElement | null>>>({});
  const before = useRef<AnimalId>(animal);
  const chosen = animalOf(animal);

  useLayoutEffect(() => {
    const last = before.current;
    before.current = animal;
    if (last === animal || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const leaving = refs.current[last];
    const coming = refs.current[animal];
    if (leaving) travel(leaving, last, "out");
    if (coming) travel(coming, animal, "in");
  }, [animal]);

  const slots = new Map<ArtId, { slot: number; price: number }>(
    chosen.must.map((item, slot) => [
      pick(item.art, variant),
      { slot, price: pick(item.price, variant) },
    ]),
  );

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <h1 id="hero-title">
        What does a <span>{chosen.name.toLowerCase()}</span> need?
      </h1>
      <div className={s.under}>
        <p>
          Pick who lives with you and get the right list, not the longest one. We sell everything
          except animals.
        </p>
        <p>
          31 Clover Yard, Thistlemoor
          <br />
          Open Tuesday to Sunday
        </p>
      </div>

      <div className={s.scene} aria-hidden="true">
        <i className={s.board} />
        <i className={s.board} />
        <div className={s.goods}>
          {ART_IDS.map((id, index) => {
            const place = slots.get(id);
            const slot = place?.slot ?? index % 6;
            return (
              <div
                key={id}
                className={s.good}
                data-on={place !== undefined}
                style={
                  {
                    "--col": slot % 3,
                    "--row": Math.floor(slot / 3),
                    "--wait": `${place ? 160 + slot * 55 : 0}ms`,
                  } as CSSProperties
                }
              >
                <Good id={id} />
                <span>{place ? pounds(place.price) : ""}</span>
              </div>
            );
          })}
        </div>
        {ANIMALS.map(({ id }) => (
          <div
            key={id}
            className={s.animal}
            data-kind={id}
            data-on={id === animal}
            ref={(node) => {
              refs.current[id] = node;
            }}
          >
            <Silhouette id={id} />
          </div>
        ))}
      </div>

      <fieldset className={s.picker}>
        <legend className={s.hidden}>Who lives with you?</legend>
        {ANIMALS.map(({ id, name }) => (
          <label key={id}>
            <input
              type="radio"
              name="animal"
              value={id}
              checked={id === animal}
              onChange={() => choose(id)}
            />
            <Silhouette id={id} />
            <span>{name}</span>
          </label>
        ))}
      </fieldset>
    </section>
  );
}
