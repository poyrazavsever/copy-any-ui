"use client";

import { type Filling, pounds } from "./data";
import { useShop } from "./shop";
import s from "./upholsterer.module.css";

const LEFT = "M40 190Q50 88 180 62Q380 28 592 24";
const RIGHT = "M608 24Q820 28 1020 62Q1150 88 1160 190";
const PORES = [
  [110, 170],
  [170, 130],
  [220, 190],
  [260, 120],
  [310, 160],
  [350, 210],
  [390, 110],
  [430, 170],
  [470, 230],
  [500, 130],
  [550, 180],
  [560, 90],
  [150, 230],
  [290, 235],
  [410, 245],
  [90, 220],
];
const HAIR = [640, 700, 760, 820, 880, 940, 1000, 1060];
const COILS = [690, 830, 970, 1100];

/** One seat sawn through the middle: foam on the left, springs and hair on the right. */
function Section() {
  return (
    <svg viewBox="0 0 1200 330" className={s.section} aria-hidden="true">
      <path d={`${LEFT}V272H40Z`} fill="#edc552" />
      <g fill="#c79b2c">
        {PORES.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={3 + (x % 4)} />
        ))}
      </g>
      <path d={`${RIGHT}V272H608Z`} fill="#fbfbf7" />
      <path d="M608 52Q820 56 1006 86Q1118 106 1130 150V166H608Z" fill="#4a3024" />
      <g fill="none" stroke="#a07a62" strokeWidth="3" strokeLinecap="round">
        {HAIR.map((x, i) => (
          <g key={x}>
            <path
              d="M-28 6C-18 -18 10 -14 4 4S-24 12 -12 -6S26 -20 34 6"
              transform={`translate(${x} ${[84, 88, 88, 92, 98, 106, 118, 130][i]}) rotate(${i * 31})`}
            />
            <path
              d="M-28 6C-18 -18 10 -14 4 4S-24 12 -12 -6S26 -20 34 6"
              transform={`translate(${x + 20} ${138}) rotate(${i * 57 + 20}) scale(.8)`}
            />
          </g>
        ))}
      </g>
      <path d="M608 170H1130" stroke="#b98d4c" strokeWidth="8" />
      <g fill="none" stroke="#66727a" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
        {COILS.map((x) => (
          <path
            key={x}
            d={`M${x - 38} 180H${x + 38}L${x - 28} 200L${x + 24} 220L${x - 28} 242L${x + 38} 264H${x - 38}`}
          />
        ))}
      </g>
      <path d="M40 276H592M608 276H1160" stroke="#a8132f" strokeWidth="9" />
      <g fill="none" stroke="#4f6e1a" strokeWidth="11" strokeLinecap="butt">
        <path d={`${LEFT}`} />
        <path d={`${RIGHT}`} />
        <path d="M40 188V300M1160 188V300" />
      </g>
      <path d="M34 282H88V324H34ZM1112 282H1166V324H1112Z" fill="#a87440" />
    </svg>
  );
}

const ROWS = [
  ["Sits", "Even and springy", "Firm, then it gives"],
  ["Lasts", "10 to 15 years", "30 years and more"],
  ["After that", "Replaced", "Washed, teased, used again"],
  ["Suits", "Square, modern shapes", "Anything built before 1950"],
];

export function Fillings() {
  const { piece, filling, setFilling } = useShop();
  const pick = (id: Filling, label: string) => (
    <button
      type="button"
      className={s.pick}
      aria-pressed={filling === id}
      onClick={() => setFilling(id)}
    >
      {filling === id ? "In your quote" : `Use ${label}`}
    </button>
  );
  return (
    <section className={s.filling} aria-labelledby="filling-title">
      <h2 id="filling-title">Foam or horsehair?</h2>
      <Section />
      <table>
        <thead>
          <tr>
            <th scope="col">Foam</th>
            <td />
            <th scope="col">Horsehair</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([label, foam, hair]) => (
            <tr key={label}>
              <td>{foam}</td>
              <th scope="row">{label}</th>
              <td>{hair}</td>
            </tr>
          ))}
          <tr>
            <td>{pounds(piece.foam)}</td>
            <th scope="row">{piece.name}</th>
            <td>{pounds(piece.hair)}</td>
          </tr>
          <tr>
            <td>{pick("foam", "foam")}</td>
            <th scope="row">
              <span className={s.hidden}>Your choice</span>
            </th>
            <td>{pick("hair", "horsehair")}</td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}
