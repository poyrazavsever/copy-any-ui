"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { byId, type ProductId, pounds } from "./data";
import s from "./saas-stock.module.css";

type Who = "front" | "back";
type Line = { id: ProductId; front: number | null; back: number | null; book: number };

const PEOPLE: Record<Who, { name: string; place: string }> = {
  front: { name: "Yolanda", place: "shop floor" },
  back: { name: "Bashir", place: "back room" },
};

const LINES: Line[] = [
  { id: "sardines", front: 8, back: 12, book: 20 },
  { id: "tea", front: 9, back: 24, book: 35 },
  { id: "jam", front: 7, back: 6, book: 13 },
  { id: "soap", front: 11, back: null, book: 23 },
];

const WORDS = ["No shelf", "One shelf", "Two shelves"];

export function Count() {
  const [lines, setLines] = useState(LINES);
  const [closed, setClosed] = useState(false);

  const change = (id: ProductId, who: Who, by: number) => {
    setClosed(false);
    setLines((all) =>
      all.map((l) => (l.id === id ? { ...l, [who]: Math.max(0, (l[who] ?? 0) + by) } : l)),
    );
  };

  const open = lines.filter((l) => l.front === null || l.back === null).length;
  const gaps = lines
    .filter((l) => l.front !== null && l.back !== null)
    .map((l) => ({ id: l.id, gap: (l.front ?? 0) + (l.back ?? 0) - l.book }))
    .filter((g) => g.gap);
  const missing = gaps.reduce((t, g) => t + Math.max(0, -g.gap), 0);
  const extra = gaps.reduce((t, g) => t + Math.max(0, g.gap), 0);
  const worth = gaps.reduce((t, g) => t + Math.max(0, -g.gap) * byId(g.id).cost, 0);

  const summary = open
    ? `${WORDS[open]} still to count. Bashir has not reached the soap.`
    : !missing && !extra
      ? "Everything is where it should be."
      : [
          missing && `${missing} missing, ${pounds(worth)} at cost`,
          extra && `${extra} more than expected`,
        ]
          .filter(Boolean)
          .join(". ")
          .concat(".");

  const stepper = (l: Line, who: Who) => {
    const name = `${byId(l.id).name}, ${PEOPLE[who].place}`;
    return (
      <span className={s.stepper}>
        <button
          type="button"
          aria-label={`One less: ${name}`}
          onClick={() => change(l.id, who, -1)}
        >
          <Minus size={18} aria-hidden="true" />
        </button>
        <output aria-label={name}>{l[who] ?? "?"}</output>
        <button type="button" aria-label={`One more: ${name}`} onClick={() => change(l.id, who, 1)}>
          <Plus size={18} aria-hidden="true" />
        </button>
      </span>
    );
  };

  return (
    <section className={s.count} id="count" aria-labelledby="count-title">
      <div className={s.countHead}>
        <h2 id="count-title">Two people count. Nobody counts twice.</h2>
        <p>
          One takes the shop floor, one takes the back room, each with their own phone. The shop can
          stay open: what you sell meanwhile is taken off.
        </p>
      </div>

      <table className={s.countTable}>
        <thead>
          <tr>
            <th scope="col">Product</th>
            {(["front", "back"] as const).map((who) => (
              <th scope="col" key={who}>
                {PEOPLE[who].name}, <span>{PEOPLE[who].place}</span>
              </th>
            ))}
            <th scope="col">Together</th>
            <th scope="col">Expected</th>
            <th scope="col">Difference</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((l) => {
            const done = l.front !== null && l.back !== null;
            const sum = (l.front ?? 0) + (l.back ?? 0);
            const gap = sum - l.book;
            return (
              <tr key={l.id}>
                <th scope="row">{byId(l.id).name}</th>
                <td data-label="Yolanda, floor">{stepper(l, "front")}</td>
                <td data-label="Bashir, back">{stepper(l, "back")}</td>
                <td data-label="Together">{sum}</td>
                <td data-label="Expected">{l.book}</td>
                <td data-label="Difference">
                  <b data-gap={(done && gap !== 0) || undefined}>
                    {done ? (gap === 0 ? "None" : gap > 0 ? `+${gap}` : `−${-gap}`) : "Not yet"}
                  </b>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className={s.countEnd}>
        <p role="status">{closed ? `Count closed. ${summary}` : summary}</p>
        <button type="button" disabled={open > 0 || closed} onClick={() => setClosed(true)}>
          {closed ? "Closed" : "Close the count"}
        </button>
      </div>
    </section>
  );
}
