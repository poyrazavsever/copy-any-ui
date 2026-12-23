"use client";

import { ArrowUpRight } from "lucide-react";
import { type CSSProperties, useState } from "react";
import s from "./fintech.module.css";

const services = [
  { title: "Pays now, sorts itself after", art: <Rings /> },
  { title: "Works with the accounts you keep", art: <Switches /> },
  { title: "Locked by you, not by a call centre", art: <Vault /> },
  { title: "One salary, as many pots as you like", art: <Pots /> },
];

/** White panel with four line drawings. The grey tile follows whichever one you are on. */
export function Services() {
  const [on, setOn] = useState(0);
  return (
    <section className={s.panel} id="services" aria-labelledby="services-title">
      <h2 id="services-title">One account that does the dull parts of money</h2>
      <div className={s.panelText}>
        <p>
          Your salary comes in, rent and savings leave the same minute, and what is left on the card
          is yours to spend. You set it up once, in about ten minutes, with your passport and a
          phone.
        </p>
        <a href="#accounts" className={s.black}>
          See the accounts <ArrowUpRight aria-hidden="true" />
        </a>
      </div>
      <ul className={s.services} style={{ "--on": on } as CSSProperties}>
        {services.map((x, i) => (
          <li key={x.title} data-on={on === i || undefined} onPointerEnter={() => setOn(i)}>
            <button type="button" onClick={() => setOn(i)} aria-pressed={on === i}>
              <h3>{x.title}</h3>
              {x.art}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Rings() {
  return (
    <svg viewBox="0 0 180 150" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <circle
          key={i}
          className={s.ring}
          style={{ "--i": i } as CSSProperties}
          cx={52 + i * 25}
          cy={100 - i * 18}
          r="37"
        />
      ))}
    </svg>
  );
}

function Switches() {
  return (
    <svg viewBox="0 0 180 150" aria-hidden="true">
      {[24, 75, 126].map((y, i) => (
        <g key={y} className={s.switch} data-mid={i === 1 || undefined}>
          <rect x="8" y={y - 14} width="164" height="28" rx="14" />
          <rect className={s.track} x="130" y={y - 6} width="32" height="12" rx="6" />
          <rect className={s.knob} x="130" y={y - 6} width="17" height="12" rx="6" />
        </g>
      ))}
    </svg>
  );
}

function Vault() {
  return (
    <svg viewBox="0 0 180 150" aria-hidden="true">
      {[62, 50, 38, 27].map((r, i) => (
        <circle
          key={r}
          className={s.shell}
          style={{ "--i": i } as CSSProperties}
          cx="90"
          cy={140 - r}
          r={r}
        />
      ))}
      <circle className={s.violetFill} cx="90" cy="123" r="17" />
      <circle className={s.inkFill} cx="90" cy="134" r="5.5" />
      <path className={s.shield} d="M90 6l8 3v6c0 5-3 8-8 10-5-2-8-5-8-10V9z" />
    </svg>
  );
}

function Pots() {
  return (
    <svg viewBox="0 0 180 150" aria-hidden="true">
      <circle className={s.source} cx="90" cy="34" r="27" />
      <path
        className={s.dots}
        d="M90 34v104M40 142V88q0-10 10-10h80q10 0 10 10v54M64 78v40M116 78v40"
      />
      <circle className={s.inkFill} cx="90" cy="34" r="6" />
      {[
        [40, 142],
        [64, 118],
        [116, 118],
        [140, 142],
      ].map(([x, y], i) => (
        <rect
          key={x}
          className={s.pot}
          style={{ "--i": i } as CSSProperties}
          x={x - 6}
          y={y - 6}
          width="12"
          height="12"
        />
      ))}
    </svg>
  );
}
