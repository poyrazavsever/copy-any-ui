"use client";

import { Plus } from "lucide-react";
import type { CSSProperties } from "react";
import { useShop } from "./bag";
import s from "./greengrocer-season.module.css";
import {
  amount,
  isKept,
  MONTHS,
  NOW,
  PRODUCE,
  type Produce,
  type ProduceId,
  per,
  pounds,
  produceItem,
  STALL,
} from "./shop";
import { useTipping } from "./tipping";

type Spot = { k: string; x: number; y: number; scale: number; turn: number };
type Row = [y: number, count: number, gap: number];

/** Small fixed turns, so a pile looks tipped in and is the same on every render. */
const TURNS = [-14, 9, 22, -6, 15, -20, 4, 12, -10, 18, -3, -17, 7];

const pile = (rows: Row[], scale: number, wild: number): Spot[] =>
  rows.flatMap(([y, count, gap], r) =>
    Array.from({ length: count }, (_, i) => ({
      k: `${"abcd"[r]}${i}`,
      x: Math.round(150 + (i - (count - 1) / 2) * gap),
      y: y + ((i * 5 + r * 3) % 7) - 3,
      scale,
      turn: Math.round(TURNS[(i * 3 + r * 5) % TURNS.length] * wild),
    })),
  );

const PACKS: Record<Produce["pack"], Spot[]> = {
  big: pile(
    [
      [58, 2, 98],
      [96, 3, 90],
    ],
    0.95,
    0.5,
  ),
  heap: pile(
    [
      [48, 4, 56],
      [78, 5, 55],
      [108, 4, 58],
    ],
    0.68,
    1,
  ),
  small: pile(
    [
      [54, 5, 40],
      [74, 6, 41],
      [94, 7, 39],
      [114, 6, 42],
    ],
    0.5,
    1.6,
  ),
  slim: pile(
    [
      [68, 9, 27],
      [84, 9, 28],
    ],
    0.9,
    0.35,
  ),
  row: pile(
    [
      [66, 5, 48],
      [84, 5, 50],
    ],
    0.9,
    0.4,
  ),
};

function Crate({ id, slot }: { id: ProduceId; slot: number }) {
  const { month, lines, add } = useShop();
  const { shown, box } = useTipping(id, slot);
  const p: Produce = PRODUCE[shown];
  const item = produceItem(shown);
  const qty = lines.find((l) => l.id === shown)?.qty ?? 0;
  const price = (
    <>
      <span className={s.tagName}>{p.name}</span>
      <span className={s.tagPrice}>
        <b>{pounds(p.pence)}</b> {per(p.unit)}
      </span>
    </>
  );
  const label = `${p.name}, ${pounds(p.pence)} ${per(p.unit)}. Add ${amount(item, 1)}`;

  return (
    <li className={s.crate}>
      <div className={s.tilt} ref={box}>
        <svg viewBox="0 0 300 226" aria-hidden="true">
          <path d="M14 66H286V150H14Z" fill="#174428" />
          <path d="M14 66H286V74H14Z" fill="#23633a" />
          {PACKS[p.pack].map((o) => (
            <g key={o.k} transform={`translate(${o.x} ${o.y})`}>
              <g data-piece="">
                <use href={`#gs-${shown}`} transform={`rotate(${o.turn}) scale(${o.scale})`} />
              </g>
            </g>
          ))}
          <path d="M4 122H296V171H4ZM4 177H296V226H4Z" fill="#2f8447" />
          <path d="M4 122H296V127H4ZM4 177H296V182H4Z" fill="#4ba35c" />
          <path d="M4 56H20V226H4ZM280 56H296V226H280Z" fill="#236b39" />
        </svg>
        {month === NOW ? (
          <button
            type="button"
            className={s.tag}
            data-in={qty > 0 || undefined}
            aria-label={qty ? `${label}, ${amount(item, qty)} in your bag` : label}
            onClick={() => {
              if (shown === id) add([{ item, qty: 1 }]);
            }}
          >
            {price}
            <i className={s.tagAdd}>
              {qty ? amount(item, qty) : <Plus size={20} strokeWidth={2.5} aria-hidden="true" />}
            </i>
          </button>
        ) : (
          <div className={s.tag}>{price}</div>
        )}
      </div>
    </li>
  );
}

const list = (names: string[]) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

export function Stall() {
  const { month, setMonth } = useShop();
  const crates = STALL[month];
  const kept = crates.filter((id) => isKept(id, month)).map((id) => PRODUCE[id].name.toLowerCase());

  return (
    <section className={s.hero} aria-labelledby="stall-title">
      <div className={s.top}>
        <h1 id="stall-title">
          <span>What is good in</span> <b className={s.month}>{MONTHS[month]}</b>
        </h1>
        <div className={s.note}>
          {month === NOW ? (
            <p>In the crates this week. Press a price to put some in your bag.</p>
          ) : (
            <>
              <p>
                {kept.length
                  ? `From the cold store: ${list(kept)}.`
                  : "All freshly picked, nothing from the cold store."}
              </p>
              <button type="button" onClick={() => setMonth(NOW)}>
                Back to this week
              </button>
            </>
          )}
        </div>
        <div className={s.slider}>
          <input
            type="range"
            min={0}
            max={11}
            step={1}
            value={month}
            aria-label="Month"
            aria-valuetext={`${MONTHS[month]}: ${list(crates.map((id) => PRODUCE[id].name))}`}
            onChange={(e) => setMonth(Number(e.target.value))}
          />
          <ol aria-hidden="true">
            {MONTHS.map((m, i) => (
              <li
                key={m}
                data-on={i === month || undefined}
                style={{ "--i": i / 11 } as CSSProperties}
              >
                {m[0]}
                <span>{m.slice(1, 3)}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className={s.stall}>
        {[0, 4].map((from) => (
          <ul className={s.step} key={from} aria-label={from ? "Front step" : "Back step"}>
            {crates.slice(from, from + 4).map((id, i) => (
              <Crate key={`${from}${"abcd"[i]}`} id={id} slot={from + i} />
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
