"use client";

import { type KeyboardEvent, useState } from "react";
import s from "./charity.module.css";

/*
 * Photos, all Unsplash, turned black and white: pump photo-1604981338911-b7e37bcd3899,
 * winch photo-1638863444828-de11f874886c, tools photo-1503789146722-cf137a3c0fea,
 * gear photo-1583723708994-a4a9d2173b54, pulley photo-1631475606351-7091f30c42b8,
 * bucket photo-1732191943171-55e663434f5c, handpump photo-1643790451164-42f1d8272941.
 */
const work = [
  {
    name: "Pumps",
    text: "New seals, new rods, and a handle that lifts.",
    photo: "pump",
    alt: "Water running from an old hand pump into a barrel",
    line: "Most dry pumps are one leather washer away from working.",
  },
  {
    name: "Shafts",
    text: "Cleared, relined and covered again.",
    photo: "winch-wide",
    alt: "A stone well with a wooden winch and lid",
    line: "We go down on a rope so that nobody has to again.",
  },
  {
    name: "Winding gear",
    text: "Cast wheels freed, greased and rehung.",
    photo: "gear",
    alt: "The cast iron wheel and gear of a well head",
    line: "Iron this old was made to be taken apart.",
  },
  {
    name: "Spare parts",
    text: "A toolbox left behind, and somebody taught to use it.",
    photo: "tools",
    alt: "Two worn wrenches on black",
    line: "The best repair is the one we are not called for.",
  },
];

const prices: [string, string][] = [
  ["£12", "a set of pump seals"],
  ["£45", "ten metres of rising pipe"],
  ["£180", "a two-person crew, one day"],
];

export function Opening() {
  const [on, setOn] = useState(0);

  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = (on + step + work.length) % work.length;
    setOn(next);
    e.currentTarget.querySelectorAll<HTMLElement>("[role=tab]")[next].focus();
  };

  return (
    <section className={s.opening} id="work" aria-labelledby="opening-title">
      <h1 id="opening-title">The water is still down there</h1>
      <div className={s.duo}>
        <div className={s.screen} role="tabpanel" id="work-panel" aria-labelledby={`work-${on}`}>
          {work.map((w, i) => (
            // biome-ignore lint/performance/noImgElement: fixed local asset
            <img
              key={w.photo}
              src={`/blocks/charity/${w.photo}.webp`}
              width={1360}
              height={700}
              alt={i === on ? w.alt : ""}
              data-on={i === on || undefined}
              loading={i ? "lazy" : undefined}
            />
          ))}
          <p key={on}>{work[on].line}</p>
          <a href="#give">Help mend one</a>
        </div>
        <div className={s.buys}>
          <h2>What things cost</h2>
          <dl>
            {prices.map(([sum, what]) => (
              <div key={sum}>
                <dt>{sum}</dt>
                <dd>{what}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className={s.tabs} role="tablist" aria-label="What we repair" onKeyDown={key}>
        {work.map((w, i) => (
          <button
            key={w.name}
            type="button"
            role="tab"
            id={`work-${i}`}
            aria-controls="work-panel"
            aria-selected={i === on}
            tabIndex={i === on ? 0 : -1}
            onClick={() => setOn(i)}
          >
            <strong>{w.name}</strong>
            {w.text}
          </button>
        ))}
      </div>
    </section>
  );
}
