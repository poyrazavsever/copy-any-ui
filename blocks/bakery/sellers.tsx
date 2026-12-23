"use client";

import { type MouseEvent, useState } from "react";
import s from "./bakery.module.css";
import { FULL, pastries, pounds, useBox } from "./box-context";

export function Sellers() {
  const { items, add } = useBox();
  const [said, setSaid] = useState("");

  function drop(e: MouseEvent<HTMLButtonElement>, id: string, name: string) {
    if (!add(id)) {
      setSaid(`The box is full. ${FULL} is the most it holds.`);
      return;
    }
    setSaid(`${name} added, ${items.length + 1} in the box`);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const plate = e.currentTarget.closest("li")?.querySelector("img[data-cut]");
    // The one you chose jumps down into the box; its neighbour from the oven takes the plinth.
    const box = document.querySelector("[data-dock]")?.getBoundingClientRect();
    if (!plate) return;
    const from = plate.getBoundingClientRect();
    const copy = plate.cloneNode() as HTMLImageElement;
    copy.className = s.flying;
    copy.style.cssText = `left:${from.left}px;top:${from.top}px;width:${from.width}px;height:auto`;
    e.currentTarget.closest("main")?.append(copy);
    const dx = (box ? box.left + 58 : innerWidth / 2) - (from.left + from.width / 2);
    const dy = (box ? box.top + 26 : innerHeight - 60) - (from.top + from.height / 2);
    copy
      .animate(
        [
          { transform: "none", easing: "cubic-bezier(.2,.7,.5,1)" },
          {
            transform: `translate(${dx * 0.3}px, ${Math.min(-70, dy * 0.1 - 70)}px) rotate(-10deg) scale(.9)`,
            offset: 0.36,
            easing: "cubic-bezier(.5,0,.9,.7)",
          },
          { transform: `translate(${dx}px, ${dy}px) rotate(14deg) scale(.2)` },
        ],
        { duration: 720 },
      )
      .finished.then(
        () => copy.remove(),
        () => copy.remove(),
      );
    plate.animate(
      [
        { opacity: 0, transform: "translateY(-46%)" },
        { opacity: 1, transform: "none", offset: 0.7 },
        { transform: "translateY(-3%)", offset: 0.85 },
        { transform: "none" },
      ],
      { duration: 460, delay: 420, fill: "backwards", easing: "ease-in" },
    );
  }

  return (
    <section className={s.sellers} id="menu" aria-labelledby="menu-title">
      <h2 id="menu-title">
        <span className={s.narrow}>Gone by eleven</span>
      </h2>
      <ul>
        {pastries.map((p) => (
          <li key={p.id}>
            <div className={s.plinth}>
              {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
              <img
                data-cut
                src={`/blocks/bakery/cut-${p.id}.webp`}
                alt={p.name}
                width={p.w}
                height={p.h}
                loading="lazy"
              />
            </div>
            <h3>{p.name}</h3>
            <p>{p.text}</p>
            <button
              type="button"
              className={s.pill}
              aria-label={`Add ${p.name} to the box, ${pounds(p.price)}`}
              onClick={(e) => drop(e, p.id, p.name)}
            >
              Add for {pounds(p.price)}
            </button>
          </li>
        ))}
      </ul>
      <p className={s.said} role="status">
        {said}
      </p>
    </section>
  );
}
