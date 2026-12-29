"use client";

import { type ReactNode, useState } from "react";
import s from "./laundrette.module.css";

const RED = "var(--sec-accent)";
const NAVY = "var(--sec-navy)";
const WHITE = "var(--sec-white)";
const PINK = "var(--sec-pink)";
const SKY = "var(--sec-drum)";

const SHAPE = "M22 6H78V96Q78 108 92 114L122 126Q146 137 140 158 135 174 114 174H70Q22 170 22 122Z";

const SOCKS: { id: string; where: string; says: string; fill: string; art: ReactNode }[] = [
  {
    id: "striped",
    where: "Behind dryer 9",
    says: "Very good at waiting.",
    fill: WHITE,
    art: (
      <path d="M0 48H150M0 74H150M0 100H150M0 126H150M0 152H150" stroke={RED} strokeWidth="11" />
    ),
  },
  {
    id: "navy",
    where: "Stuck in machine 2",
    says: "Office type. Misses Mondays.",
    fill: NAVY,
    art: (
      <>
        <path d="M100 180Q94 140 150 124V180Z" fill={RED} />
        <path d="M10 180V112Q52 122 58 180Z" fill={RED} />
      </>
    ),
  },
  {
    id: "dots",
    where: "In the change machine",
    says: "We have questions too.",
    fill: PINK,
    art: (
      <g fill={RED}>
        <circle cx="36" cy="50" r="7" />
        <circle cx="64" cy="66" r="7" />
        <circle cx="36" cy="84" r="7" />
        <circle cx="64" cy="102" r="7" />
        <circle cx="38" cy="120" r="7" />
        <circle cx="66" cy="138" r="7" />
        <circle cx="96" cy="130" r="7" />
        <circle cx="92" cy="158" r="7" />
        <circle cx="122" cy="148" r="7" />
      </g>
    ),
  },
  {
    id: "hole",
    where: "On the bench",
    says: "Has a hole. Calls it air.",
    fill: RED,
    art: <ellipse cx="121" cy="150" rx="10" ry="8" fill="var(--sec-bg)" />,
  },
  {
    id: "wide",
    where: "Inside a pillowcase",
    says: "Slept through everything.",
    fill: SKY,
    art: <path d="M0 62H150M0 100H150M0 138H150" stroke={WHITE} strokeWidth="19" />,
  },
];

export function Socks() {
  const [home, setHome] = useState<string[]>([]);
  const left = SOCKS.length - home.length;
  return (
    <section className={s.socks} aria-labelledby="socks-title">
      <h2 id="socks-title">Single, and looking</h2>
      <p aria-live="polite">
        {left === 0
          ? "Every sock went home. We are a little bit proud and a little bit lonely."
          : `${left} lost ${left === 1 ? "sock" : "socks"} on the wall. If you have the other one at home, come and get it.`}
      </p>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a row that scrolls needs the keyboard */}
      <ul tabIndex={0} aria-label="Lost socks">
        {SOCKS.map((k) => {
          const gone = home.includes(k.id);
          return (
            <li key={k.id} data-gone={gone}>
              <div className={s.peg}>
                <svg viewBox="0 0 150 180" aria-hidden="true">
                  <clipPath id={`ld-${k.id}`}>
                    <path d={SHAPE} />
                  </clipPath>
                  <g clipPath={`url(#ld-${k.id})`}>
                    <path d={SHAPE} fill={k.fill} />
                    {k.art}
                    <path d="M22 6H78V30H22Z" fill={k.fill === RED ? WHITE : RED} />
                  </g>
                </svg>
              </div>
              <h3>{k.where}</h3>
              <p>{gone ? "Back with its other half." : k.says}</p>
              <button
                type="button"
                aria-label={`${gone ? "Not mine after all" : "That is mine"}: ${k.where}`}
                onClick={() => setHome(gone ? home.filter((h) => h !== k.id) : [...home, k.id])}
              >
                {gone ? "Not mine after all" : "That is mine"}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
