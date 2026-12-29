"use client";

import { type CSSProperties, useEffect, useState } from "react";
import s from "./bakery-preorder.module.css";
import { BREADS, pounds } from "./bread";
import { BagBack, BagFront, BreadArt } from "./drawings";
import { useOrder } from "./order-context";

/** Where the first six stick out: middle in percent, how far out, how far turned. */
const PLACES = [
  [50, 34, -4],
  [24, 27, -16],
  [76, 28, 14],
  [38, 42, 9],
  [63, 44, -10],
  [50, 52, 5],
];

function Bag({ mini }: { mini?: boolean }) {
  const { pieces, count, total, day } = useOrder();
  return (
    <div className={mini ? `${s.bag} ${s.miniBag}` : s.bag}>
      <BagBack className={s.bagBack} />
      <div className={s.mouth} data-mouth aria-hidden="true">
        {pieces.slice(0, PLACES.length).map((p, i) => {
          const [x, out, turn] = PLACES[i];
          return (
            <span
              key={p.key}
              className={s.piece}
              style={
                {
                  "--x": `${x}%`,
                  // Never so far out that its foot shows above the paper.
                  "--out": Math.min(out, BREADS[p.id].h * 0.2067 - 3),
                  "--turn": `${turn}deg`,
                  "--w": BREADS[p.id].w,
                  "--z": PLACES.length - i,
                } as CSSProperties
              }
            >
              <BreadArt id={p.id} />
            </span>
          );
        })}
      </div>
      <div className={s.bagFront} data-front>
        <BagFront />
        {mini ? (
          <b key={count}>{count}</b>
        ) : count ? (
          <p>
            <b key={count}>{count}</b>
            <span>for {day.name}</span>
            <strong>{pounds(total)}</strong>
          </p>
        ) : (
          <p className={s.bagEmpty}>
            Your bag
            <span>Tap a bread and it hops in.</span>
          </p>
        )}
      </div>
    </div>
  );
}

export function BigBag() {
  const { count, leftOut, day } = useOrder();
  return (
    <aside className={s.bagColumn} aria-label="Your paper bag">
      <div className={s.bagSticky}>
        <Bag />
        <a className={s.button} href="#collect">
          {count ? "Choose a time" : "See the pickup times"}
        </a>
        <p className={s.leftOut} role="status">
          {leftOut.length > 0 &&
            `Not baked on ${day.name}, so left out: ${leftOut.map((b) => b.name).join(", ")}.`}
        </p>
      </div>
    </aside>
  );
}

/** The bag on phones and tablets, at the foot of the screen until the order form is in view. */
export function Dock() {
  const { count, total, leftOut } = useOrder();
  const [away, setAway] = useState(false);

  useEffect(() => {
    const form = document.getElementById("collect");
    if (!form) return;
    const io = new IntersectionObserver(
      ([e]) => setAway(e.isIntersecting || e.boundingClientRect.top < 0),
      { rootMargin: "0px 0px -25% 0px" },
    );
    io.observe(form);
    return () => io.disconnect();
  }, []);

  return (
    <div className={s.dock} data-away={away} inert={away}>
      <Bag mini />
      <p>
        {count ? <b>{pounds(total)}</b> : <b>Your bag</b>}
        <span>
          {leftOut.length
            ? `Without ${leftOut[0].name}`
            : count
              ? "Pay in the shop"
              : "Tap a bread"}
        </span>
      </p>
      <a className={s.button} href="#collect">
        Pick a time
      </a>
    </div>
  );
}
