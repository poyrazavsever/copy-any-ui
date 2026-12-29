"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { AddButton, Stepper, useBag } from "./bag";
import { DRAWERS, type Drawer, money, type Shape } from "./data";
import s from "./hardware-store.module.css";

const idOf = (d: Drawer) => `${d.name} ${d.size}`;
const matches = (d: Drawer, query: string) => {
  const text = `${d.name} ${d.size} ${d.use}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every(
      (word) => text.includes(word) || (word.endsWith("s") && text.includes(word.slice(0, -1))),
    );
};
/** A hit in the name counts before a hit in the description. */
const best = (query: string) => {
  const hits = DRAWERS.filter((d) => matches(d, query));
  return hits.find((d) => matches({ ...d, use: "" }, query)) ?? hits[0];
};

/** Plain silhouettes, one light, cut out with the evenodd rule. */
const SHAPES: Record<Shape, string> = {
  screw:
    "M14 4H34L28 11V15L30 17L28 19V21L30 23L28 25V27L30 29L28 31V33L29 35L24 45L19 35L20 33L18 31L20 29V27L18 25L20 23V21L18 19L20 17V11Z",
  nail: "M15 4H33V8H26.500V38L24 45L21.500 38V8H15Z",
  bolt: "M12 4H36V14H29V44H19V14H12ZM19 22V24H29V22ZM19 28V30H29V28ZM19 34V36H29V34Z",
  nut: "M24 5L40.500 14.500V33.500L24 43L7.500 33.500V14.500ZM24 15A9 9 0 1 0 24 33A9 9 0 1 0 24 15Z",
  washer: "M24 6A18 18 0 1 0 24 42A18 18 0 1 0 24 6ZM24 16A8 8 0 1 1 24 32A8 8 0 1 1 24 16Z",
  hook: "M21.500 3H26.500V17H31V21H28A11.500 11.500 0 1 1 12.500 31H17.500A6.500 6.500 0 1 0 24 25H21.500V21H17V17H21.500Z",
  hinge:
    "M5 8H21V40H5ZM27 8H43V40H27ZM22 6H26V42H22ZM13 13A2.500 2.500 0 1 0 13 18A2.500 2.500 0 1 0 13 13ZM13 30A2.500 2.500 0 1 0 13 35A2.500 2.500 0 1 0 13 30ZM35 13A2.500 2.500 0 1 0 35 18A2.500 2.500 0 1 0 35 13ZM35 30A2.500 2.500 0 1 0 35 35A2.500 2.500 0 1 0 35 30Z",
  plug: "M15 4H33V8H31V14L33 17H31V22L33 25H31V30L33 33H31L29 44H25V16H23V44H19L17 33H15L17 30V25H15L17 22V17H15L17 14V8H15Z",
  disc: "M24 7A17 17 0 1 0 24 41A17 17 0 1 0 24 7Z",
  ring: "M24 5A19 19 0 1 0 24 43A19 19 0 1 0 24 5ZM24 10A14 14 0 1 1 24 38A14 14 0 1 1 24 10Z",
  clip: "M8 40V24A16 16 0 0 1 40 24V40H33V24A9 9 0 0 0 15 24V40Z",
  anchor:
    "M13 4H35V8H29V16L40 25L29 34V44H19V34L8 25L19 16V8H13ZM21 19L14 25L21 31ZM27 19V31L34 25Z",
  knob: "M12 6H36L38 18L30 25V29H34V34H27V44H21V34H14V29H18V25L10 18Z",
  spring:
    "M12 4H36V9H17L36 14V19L17 18L36 23V28L17 27L36 32V37L17 36L36 39V44H12V39L31 38L12 34V29L31 30L12 25V20L31 21L12 16V11L31 12L12 9Z",
};

function Piece({ shape }: { shape: Shape }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <use href={`#hs-${shape}`} />
    </svg>
  );
}

export function Drawers() {
  const { add } = useBag();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(idOf(DRAWERS[9]));
  const [count, setCount] = useState(1);
  const drawer = DRAWERS.find((d) => idOf(d) === open) ?? DRAWERS[0];
  const hits = DRAWERS.filter((d) => matches(d, query));

  const pull = (d: Drawer) => {
    setOpen(idOf(d));
    setCount(1);
  };

  return (
    <section className={s.drawers} id="drawers" aria-labelledby="drawers-title">
      <svg width="0" height="0" className={s.defs} aria-hidden="true">
        {Object.entries(SHAPES).map(([shape, path]) => (
          <symbol key={shape} id={`hs-${shape}`} viewBox="0 0 48 48">
            <path d={path} fillRule="evenodd" />
          </symbol>
        ))}
      </svg>

      <div className={s.drawersTop}>
        <h2 id="drawers-title">Forty drawers. Take one&nbsp;screw.</h2>
        <search className={s.search}>
          <label htmlFor="hs-search">Which drawer?</label>
          <div>
            <Search size={22} aria-hidden="true" />
            <input
              id="hs-search"
              type="search"
              value={query}
              placeholder="hinge, tap, M8"
              autoComplete="off"
              onChange={(e) => {
                const next = e.target.value;
                setQuery(next);
                const found = next.trim() ? best(next) : undefined;
                if (found) pull(found);
              }}
            />
          </div>
          <p role="status">
            {!query.trim()
              ? "Everything is sold singly."
              : hits.length
                ? `${hits.length} ${hits.length === 1 ? "drawer" : "drawers"}. ${drawer.name} is open.`
                : "Not in the wall. Ask, there is a back room."}
          </p>
        </search>
      </div>

      <div className={s.cabinet}>
        <ul className={s.wall}>
          {DRAWERS.map((d) => {
            const id = idOf(d);
            return (
              <li
                key={id}
                data-open={id === open || undefined}
                data-dim={!matches(d, query) || undefined}
              >
                <span className={s.inside} aria-hidden="true">
                  <Piece shape={d.shape} />
                  <Piece shape={d.shape} />
                  <Piece shape={d.shape} />
                </span>
                <button type="button" aria-pressed={id === open} onClick={() => pull(d)}>
                  <span className={s.card}>
                    <b>{d.name}</b>
                    <span>{d.size}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className={s.detail}>
          <div className={s.sample}>
            <Piece shape={drawer.shape} />
          </div>
          <div className={s.detailText} aria-live="polite">
            <h3>
              {drawer.name} <span>{drawer.size}</span>
            </h3>
            <p>{drawer.use}</p>
          </div>
          <p className={s.each}>
            {money(drawer.pence)} <small>each</small>
          </p>
          <div className={s.take}>
            <Stepper value={count} onChange={setCount} label={`How many: ${drawer.name}`} />
            <AddButton
              onAdd={() =>
                add([
                  {
                    line: {
                      id: open,
                      name: drawer.name,
                      detail: drawer.size,
                      pence: drawer.pence,
                    },
                    count,
                  },
                ])
              }
            >
              Bag it, {money(drawer.pence * count)}
            </AddButton>
          </div>
        </div>
      </div>
    </section>
  );
}
