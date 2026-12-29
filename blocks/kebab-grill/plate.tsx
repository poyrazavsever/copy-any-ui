"use client";

import { Minus, Plus } from "lucide-react";
import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import {
  bill,
  pounds,
  room,
  SIZES,
  type Size,
  SKEWERS,
  type SkewerId,
  START,
  skewer,
  WORD,
} from "./food";
import s from "./kebab-grill.module.css";
import { Food } from "./mangal";

type Pick = { key: number; id: SkewerId };
type Plate = {
  size: Size;
  picks: Pick[];
  resize: (size: Size) => void;
  add: (id: SkewerId) => void;
  drop: (key: number) => void;
};

const PlateContext = createContext<Plate | null>(null);

export function usePlate() {
  const plate = useContext(PlateContext);
  if (!plate) throw new Error("usePlate needs a PlateProvider");
  return plate;
}

export function PlateProvider({ children }: { children: ReactNode }) {
  const [size, setSize] = useState<Size>(2);
  const [picks, setPicks] = useState<Pick[]>(() => START.map((id, key) => ({ key, id })));

  const plate = useMemo<Plate>(() => {
    const next = (list: Pick[]) => list.reduce((m, p) => Math.max(m, p.key), -1) + 1;
    return {
      size,
      picks,
      // a bigger plate repeats the mix you already chose, a smaller one keeps the first ones
      resize: (to) => {
        setSize(to);
        setPicks((old) => {
          const list = old.slice(0, room(to));
          const first = next(list);
          for (let i = 0; old.length && list.length < room(to); i++)
            list.push({ key: first + i, id: old[i % old.length].id });
          return list;
        });
      },
      add: (id) =>
        setPicks((old) => (old.length < room(size) ? [...old, { key: next(old), id }] : old)),
      drop: (key) => setPicks((old) => old.filter((p) => p.key !== key)),
    };
  }, [size, picks]);

  return <PlateContext.Provider value={plate}>{children}</PlateContext.Provider>;
}

export function PlateBuilder() {
  const { size, picks, resize, add, drop } = usePlate();
  const sum = bill(picks.map((p) => p.id));
  const free = room(size) - picks.length;

  return (
    <section className={s.plate} id="plate" aria-labelledby="plate-title">
      <div className={s.plateHead}>
        <h2 id="plate-title">
          A mixed plate <span>for {WORD[size]}</span>
        </h2>
        <fieldset className={s.sizes}>
          <legend>How many are eating?</legend>
          {SIZES.map((n) => (
            <label key={n}>
              <input
                type="radio"
                name="size"
                value={n}
                checked={n === size}
                onChange={() => resize(n)}
              />
              <span>{n}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className={s.tray} data-size={size}>
        <ul aria-label="On the plate">
          {picks.map((p) => (
            <li key={p.key} className={s.laid}>
              <button
                type="button"
                aria-label={`Take one ${skewer(p.id).name} off the plate`}
                onClick={() => drop(p.key)}
              >
                <span className={s.blade}>
                  <i />
                </span>
                <Food of={skewer(p.id)} />
              </button>
            </li>
          ))}
          {Array.from({ length: free }, (_, i) => `gap-${i}`).map((key) => (
            <li key={key} className={s.gap} aria-hidden="true">
              <span />
            </li>
          ))}
        </ul>
      </div>

      <div className={s.choose}>
        <p className={s.left} role="status">
          {free
            ? `Room for ${free} more ${free === 1 ? "skewer" : "skewers"}.`
            : `${room(size)} skewers, the plate is full. Take one off to swap it.`}
        </p>
        <ul>
          {SKEWERS.map((k) => {
            const mine = picks.filter((p) => p.id === k.id);
            return (
              <li key={k.id}>
                <span>{k.name}</span>
                <span className={s.price}>{pounds(k.pence)}</span>
                <span className={s.step}>
                  <button
                    type="button"
                    aria-label={`One ${k.name} less`}
                    disabled={!mine.length}
                    onClick={() => drop(mine[mine.length - 1].key)}
                  >
                    <Minus size={18} aria-hidden="true" />
                  </button>
                  <output aria-label={`${k.name} skewers`}>{mine.length}</output>
                  <button
                    type="button"
                    aria-label={`One ${k.name} more`}
                    disabled={!free}
                    onClick={() => add(k.id)}
                  >
                    <Plus size={18} aria-hidden="true" />
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className={s.bill}>
        <dl>
          <div>
            <dt>Skewers at menu price, {sum.grams.toLocaleString("en-GB")} g</dt>
            <dd>{pounds(sum.full)}</dd>
          </div>
          <div>
            <dt>Plate price, a tenth off</dt>
            <dd>−{pounds(sum.off)}</dd>
          </div>
          <div>
            <dt>Salads, bread and tea</dt>
            <dd>Free</dd>
          </div>
        </dl>
        <p className={s.total} data-total="">
          <b>{pounds(sum.total)}</b>
          <span>about {pounds(Math.round(sum.total / size))} each</span>
        </p>
        <a className={s.button} href="#table">
          {picks.length ? "Book it with a table" : "Book a table"}
        </a>
      </div>
    </section>
  );
}

const FREE: { name: string; note: string; each: 1 | 2; one: string; many: string }[] = [
  {
    name: "Flatbread",
    note: "Off the same fire. Ask and more comes.",
    each: 1,
    one: "piece",
    many: "pieces",
  },
  {
    name: "Shepherd’s salad",
    note: "Tomato, cucumber, parsley, lemon.",
    each: 2,
    one: "bowl",
    many: "bowls",
  },
  { name: "Onions with sumac", note: "Sharp, for the lamb.", each: 2, one: "dish", many: "dishes" },
  { name: "Bulgur", note: "Cooked with tomato and butter.", each: 2, one: "dish", many: "dishes" },
  {
    name: "Black tea",
    note: "Afterwards, as long as you sit.",
    each: 1,
    one: "glass",
    many: "glasses",
  },
];

export function Free() {
  const { size } = usePlate();
  return (
    <section className={s.free} aria-labelledby="free-title">
      <h2 id="free-title">Free with every plate</h2>
      <ul>
        {FREE.map((f) => {
          const n = size / f.each;
          return (
            <li key={f.name}>
              <h3>{f.name}</h3>
              <p>{f.note}</p>
              <span>
                {n} {n === 1 ? f.one : f.many}
              </span>
            </li>
          );
        })}
      </ul>
      <TeaGlass />
    </section>
  );
}

/** A waisted tea glass on its saucer, light from the left. */
function TeaGlass() {
  const glass =
    "M92 20 C92 92 128 118 128 166 C128 214 84 236 84 296 C84 350 116 376 160 376 C204 376 236 350 236 296 C236 236 192 214 192 166 C192 118 228 92 228 20 Z";
  return (
    <svg className={s.tea} viewBox="0 0 320 450" aria-hidden="true">
      <defs>
        <clipPath id="kg-glass">
          <path d={glass} />
        </clipPath>
        <linearGradient id="kg-tea" x1="0" x2="1">
          <stop offset="0" stopColor="#c8380c" />
          <stop offset="0.45" stopColor="#a3240a" />
          <stop offset="1" stopColor="#6e1408" />
        </linearGradient>
      </defs>
      <ellipse cx="160" cy="398" rx="150" ry="34" fill="#c9a673" />
      <ellipse cx="160" cy="390" rx="150" ry="34" fill="#fffaf0" />
      <ellipse cx="160" cy="388" rx="98" ry="20" fill="#e8d3ab" />
      <path d={glass} fill="#fffaf0" />
      <g clipPath="url(#kg-glass)">
        <rect x="70" y="66" width="180" height="320" fill="url(#kg-tea)" />
        <ellipse cx="160" cy="66" rx="70" ry="9" fill="#e2622a" />
        <rect x="70" y="358" width="180" height="24" fill="#fffaf0" opacity="0.55" />
        <path
          d="M106 24 C108 96 142 122 142 168 C142 218 100 240 100 298 C100 318 104 330 112 340"
          fill="none"
          stroke="#fff"
          strokeWidth="9"
          strokeLinecap="round"
          opacity="0.6"
        />
      </g>
      <ellipse cx="160" cy="20" rx="68" ry="8" fill="#f3e3c2" stroke="#fff" strokeWidth="4" />
    </svg>
  );
}
