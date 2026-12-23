"use client";

import { type CSSProperties, type KeyboardEvent, useRef, useState } from "react";
import s from "./big-quote.module.css";

// The portraits are AI generated; nobody in them is a real person.
const speakers = [
  {
    id: "tomas",
    name: "Tomas Lind",
    role: "Bike mechanic",
    img: "/sections/big-quote/person-1.jpg",
    quote:
      "I have fixed other people’s bikes for thirty years. This is the first one I bought for myself and left exactly as it came.",
  },
  {
    id: "isla",
    name: "Isla Renwick",
    role: "Rides all year",
    img: "/sections/big-quote/person-2.jpg",
    quote:
      "It rained for eleven days straight in November. I rode through every one of them, and the chain never made a sound.",
  },
  {
    id: "esi",
    name: "Esi Owusu",
    role: "New commuter",
    img: "/sections/big-quote/person-3.jpg",
    quote:
      "I told myself I would try it for one week. That was in March. My bus pass ran out in April and I never noticed.",
  },
  {
    id: "sami",
    name: "Sami Haddad",
    role: "Courier",
    img: "/sections/big-quote/person-4.jpg",
    quote:
      "Forty drops a day, six days a week. The battery still has some left when I don’t. That is the whole review.",
  },
];

export function Speakers() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKey(e: KeyboardEvent, i: number) {
    const last = speakers.length - 1;
    const next = {
      ArrowRight: i === last ? 0 : i + 1,
      ArrowLeft: i === 0 ? last : i - 1,
      Home: 0,
      End: last,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className={s.body}>
      <svg viewBox="0 0 60 40" className={s.mark} aria-hidden="true">
        <path
          fill="currentColor"
          d="M22.5 1.5C10.6 5.6 1 15.2 1 27.2 1 34.6 5.900 39 12.200 39c6 0 10.500-4.400 10.500-10.200 0-5.700-4-9.700-9.300-9.900 1.200-4.600 5.300-8.400 11.300-10.900zM56.500 1.500C44.600 5.600 35 15.200 35 27.200 35 34.600 39.900 39 46.200 39c6 0 10.500-4.400 10.500-10.200 0-5.700-4-9.700-9.300-9.900 1.200-4.600 5.300-8.400 11.300-10.900z"
        />
      </svg>

      {/* All four quotes share one grid cell, so the tallest sets the height and nothing jumps. */}
      <div className={s.quotes}>
        {speakers.map((p, i) => (
          <blockquote
            key={p.id}
            id={`quote-panel-${p.id}`}
            role="tabpanel"
            aria-labelledby={`quote-tab-${p.id}`}
            aria-hidden={i !== active}
            className={s.quote}
            data-active={i === active || undefined}
          >
            {p.quote.split(" ").map((w, n) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed text, words never reorder
              <span key={n} className={s.word} style={{ "--i": n } as CSSProperties}>
                {w}{" "}
              </span>
            ))}
          </blockquote>
        ))}
      </div>

      <div className={s.speakers} role="tablist" aria-label="Choose a rider">
        {speakers.map((p, i) => (
          <button
            key={p.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`quote-tab-${p.id}`}
            aria-label={`${p.name}, ${p.role}`}
            aria-selected={i === active}
            aria-controls={`quote-panel-${p.id}`}
            tabIndex={i === active ? 0 : -1}
            className={s.speaker}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {/* biome-ignore lint/performance/noImgElement: small static avatar */}
            <img src={p.img} alt="" className={s.avatar} />
            <span className={s.label}>
              <span className={s.labelIn}>
                <span className={s.name}>{p.name}</span>
                <span className={s.role}>{p.role}</span>
              </span>
            </span>
          </button>
        ))}
      </div>

      <div className={s.portrait} aria-hidden="true">
        {speakers.map((p, i) => (
          // biome-ignore lint/performance/noImgElement: static portrait, cross-faded by CSS
          <img key={p.id} src={p.img} alt="" data-active={i === active || undefined} />
        ))}
      </div>
    </div>
  );
}
