"use client";

import { useEffect, useRef, useState } from "react";
import s from "./law.module.css";

const steps = [
  {
    from: 0,
    to: 10,
    title: "You talk",
    text: "No forms yet. Tell it in the order it happened, or in no order.",
  },
  {
    from: 10,
    to: 35,
    title: "We read, in front of you",
    text: "With a pencil and a pot of tea. The window has boats in it.",
  },
  {
    from: 35,
    to: 50,
    title: "We draw you the map",
    text: "Where you stand, what can go wrong, and how long each road takes.",
  },
  {
    from: 50,
    to: 60,
    title: "You get the price",
    text: "One figure on paper. Take it home. If you do not need us, we say so.",
  },
];

const at = (min: number, r: number) => {
  const a = (min / 60) * Math.PI * 2 - Math.PI / 2;
  return `${(200 + r * Math.cos(a)).toFixed(2)} ${(200 + r * Math.sin(a)).toFixed(2)}`;
};
const ticks = Array.from(
  { length: 60 },
  (_, i) => `M${at(i, i % 5 ? 178 : 168)}L${at(i, 186)}`,
).join("");
const wedge = (a: number, b: number) => `M200 200L${at(a, 160)}A160 160 0 0 1 ${at(b, 160)}Z`;

/** The hour on a clock face: the slice and the hand follow the step being read. */
export function FirstHour() {
  const [now, setNow] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const items = [...(list.current?.children ?? [])];
    const see = new IntersectionObserver(
      (es) => {
        for (const e of es) if (e.isIntersecting) setNow(items.indexOf(e.target));
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    for (const i of items) see.observe(i);
    return () => see.disconnect();
  }, []);

  return (
    <section className={s.hour} id="hour" aria-labelledby="hour-title">
      <div className={s.hourSide}>
        <h2 id="hour-title">Sixty minutes, no meter running</h2>
        <svg viewBox="0 0 400 400" className={s.clock} aria-hidden="true">
          <circle cx="200" cy="200" r="194" />
          <path d={ticks} />
          {steps.map((x, i) => (
            <path
              key={x.from}
              className={s.wedge}
              data-on={i === now || undefined}
              d={wedge(x.from, x.to)}
            />
          ))}
          <g className={s.hand} style={{ transform: `rotate(${steps[now].to * 6}deg)` }}>
            <path d="M196 214 198 48h4l2 166z" />
          </g>
          <circle className={s.pin2} cx="200" cy="200" r="9" />
        </svg>
      </div>
      <ol ref={list}>
        {steps.map((x, i) => (
          <li key={x.from} data-on={i === now || undefined} onPointerEnter={() => setNow(i)}>
            <span className={s.minute}>
              {x.from}
              <small>min</small>
            </span>
            <div>
              <h3>{x.title}</h3>
              <p>{x.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
