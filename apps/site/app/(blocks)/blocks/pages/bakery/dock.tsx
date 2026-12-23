"use client";

import { useEffect, useState } from "react";
import s from "./bakery.module.css";
import { FULL, pounds, useBox } from "./box-context";

/** The small box at the foot of the screen. It bows out when the real one is in view. */
export function Dock() {
  const { items, total } = useBox();
  const [away, setAway] = useState(false);

  useEffect(() => {
    const big = document.getElementById("collect");
    if (!big) return;
    const io = new IntersectionObserver(
      ([e]) => setAway(e.isIntersecting || e.boundingClientRect.top < 0),
      {
        threshold: 0.15,
      },
    );
    io.observe(big);
    return () => io.disconnect();
  }, []);

  const shown = items.length > 0 && !away;
  return (
    <a className={s.dock} href="#collect" data-dock data-shown={shown} inert={!shown}>
      <svg key={items.length} viewBox="0 0 76 48" aria-hidden="true">
        <path className={s.boxDark} d="M8 14L18 2H58L68 14Z" />
        {items.map((i, n) => (
          <circle
            key={i.key}
            className={s.bun}
            cx={17 + (n % FULL) * 8.4}
            cy={14 - (n % 2) * 3}
            r="8"
          />
        ))}
        <path className={s.boxFace} d="M4 14H72L67 46H9Z" />
      </svg>
      <span>
        {items.length === FULL ? "Box full" : `${items.length} of ${FULL} in the box`}
        <b>{pounds(total)}</b>
      </span>
    </a>
  );
}
