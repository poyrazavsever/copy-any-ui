"use client";

import { type CSSProperties, useState } from "react";
import s from "./fintech.module.css";

type Dot = [x: number, y: number, r: number];
const COUNT = 42;
const round = (n: number) => Math.round(n * 10) / 10;
const fill = (f: (i: number) => Dot): Dot[] =>
  Array.from({ length: COUNT }, (_, i) => f(i).map(round) as Dot);

const arc = (i: number, n: number, r: number, from: number, to: number, size: number): Dot => {
  const a = ((from + ((to - from) * i) / (n - 1)) * Math.PI) / 180;
  return [205 + Math.cos(a) * r, 210 + Math.sin(a) * r, size];
};
const bars = [3, 5, 6, 4, 8, 9, 7].flatMap((h, x) => Array.from({ length: h }, (_, y) => [x, y]));

/** The same 42 dots, arranged five ways. */
const shapes: Dot[][] = [
  fill((i) => (i < 22 ? arc(i, 22, 186, 76, 286, 6) : arc(i - 22, 20, 122, 60, 298, 5.2))),
  fill((i) => {
    const row = Math.floor(i / 7);
    const col = i % 7;
    return [70 + col * 50, 85 + row * 50, (i * 5 + row * 3) % 4 === 0 ? 14 : 5];
  }),
  fill((i) => [70 + bars[i][0] * 50, 372 - bars[i][1] * 36, 9]),
  fill((i) => {
    const side = i % 2;
    const k = Math.floor(i / 2);
    const outer = k < 13;
    const a = outer ? (k / 13) * Math.PI * 2 : ((k - 13) / 8) * Math.PI * 2;
    const r = outer ? 82 : 42;
    return [(side ? 316 : 94) + Math.cos(a) * r, 210 + Math.sin(a) * r, outer ? 6 : 5];
  }),
  fill((i) => {
    // A globe: the outline, one meridian, one parallel. The curves stop short of the poles.
    const rad = Math.PI / 180;
    if (i < 20) return arc(i, 21, 170, 9, 369, 6);
    if (i < 32) {
      const a = (i < 26 ? 0 : 180) + ((i - 20) % 6) * 24.8 - 62;
      return [205 + Math.cos(a * rad) * 72, 210 + Math.sin(a * rad) * 170, 6];
    }
    const a = (i < 37 ? 90 : 270) + ((i - 32) % 5) * 31 - 62;
    return [205 + Math.cos(a * rad) * 170, 210 + Math.sin(a * rad) * 60, 6];
  }),
];
/** Where the black coin goes in each arrangement: x, y, scale. */
const coin: Dot[] = [
  [205, 210, 1],
  [395, 385, 0.5],
  [320, 44, 0.42],
  [205, 210, 0.25],
  [205, 210, 0.36],
];

const powers = [
  {
    name: "Freeze it",
    text: "Left it in a jacket? Switch it off, look for it, switch it back on.",
  },
  {
    name: "One-time numbers",
    text: "A fresh card number for a shop you do not trust. It dies after one payment.",
  },
  {
    name: "Caps per shop",
    text: "Twenty a week at the bakery, nothing at all at the betting site.",
  },
  {
    name: "Lend it for a day",
    text: "Give the sitter a card on their phone that stops working at midnight.",
  },
  {
    name: "No fee abroad",
    text: "You pay the exchange rate of that minute and not a cent on top.",
  },
];

export function Control() {
  const [on, setOn] = useState(true);
  const [pick, setPick] = useState(0);
  const dots = shapes[pick];
  const c = coin[pick];

  return (
    <section className={s.control} id="control" aria-labelledby="control-title">
      <div className={s.controlInner}>
        <div>
          <h2 id="control-title">
            <span>What changes when</span>{" "}
            <span className={s.toggleLine}>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-label="Card is switched on"
                className={s.toggle}
                onClick={() => {
                  setOn(!on);
                  setPick(0);
                }}
              >
                <span>{on ? "Card on" : "Card off"}</span>
                <i aria-hidden="true" />
              </button>{" "}
              the card is
            </span>{" "}
            <span>
              yours to <em>switch off</em>?
            </span>
          </h2>
          <p className={s.power} aria-live="polite">
            {on
              ? powers[pick].text
              : "Off. Nothing goes through until you switch it back on, and no one asks you why."}
          </p>
          <ol className={s.powers}>
            {powers.map((p, i) => (
              <li key={p.name}>
                <button
                  type="button"
                  aria-pressed={pick === i}
                  onClick={() => {
                    setPick(i);
                    setOn(true);
                  }}
                >
                  <i aria-hidden="true">{i + 1}</i>
                  {p.name}
                </button>
              </li>
            ))}
          </ol>
        </div>

        <svg
          className={s.diagram}
          viewBox="0 0 440 420"
          data-off={!on || undefined}
          data-pick={pick}
          aria-hidden="true"
        >
          {dots.map(([x, y, r], i) => (
            <circle
              // biome-ignore lint/suspicious/noArrayIndexKey: a dot is its position in the list
              key={i}
              className={s.dot}
              r="10"
              style={
                {
                  transform: `translate(${x}px, ${y}px) scale(${r / 10})`,
                  "--i": i % 21,
                } as CSSProperties
              }
            />
          ))}
          <g className={s.rays}>
            <path d="M306 136l80-84M326 182l58-24M326 246l78 22M304 288l66 84" />
            <circle className={s.inkFill} cx="388" cy="50" r="12" />
            <circle className={s.hollow} cx="342" cy="98" r="8" />
            <circle className={s.limeFill} cx="410" cy="146" r="11" />
            <circle className={s.hollow} cx="384" cy="158" r="7" />
            <circle className={s.inkFill} cx="380" cy="261" r="8" />
            <circle className={s.violetFill} cx="350" cy="347" r="11" />
            <circle className={s.violetFill} cx="332" cy="324" r="7" />
          </g>
          <g
            className={s.coin}
            style={{ transform: `translate(${c[0]}px, ${c[1]}px) scale(${c[2]})` }}
          >
            <circle className={s.inkFill} r="56" />
            <g className={s.balls}>
              <circle className={s.limeFill} cx="-44" cy="6" r="7" />
              <circle className={s.violetFill} cx="-24" cy="10" r="11" />
              <circle className={s.violetFill} cx="14" cy="14" r="11" />
              <circle className={s.limeLine} cx="-2" cy="34" r="14" />
              <circle className={s.violetFill} cx="22" cy="40" r="8" />
              <circle className={s.limeLine} cx="36" cy="28" r="8" />
              <circle className={s.limeLine} cx="-36" cy="24" r="6" />
              <circle className={s.violetFill} cx="-24" cy="34" r="6" />
              <circle className={s.violetFill} cx="-5" cy="10" r="5" />
              <circle className={s.limeFill} cx="21" cy="25" r="3.500" />
            </g>
          </g>
        </svg>
      </div>
    </section>
  );
}
