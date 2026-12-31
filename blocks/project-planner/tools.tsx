"use client";

import { Minus, Plus } from "lucide-react";
import { type CSSProperties, useState } from "react";
import s from "./project-planner.module.css";

const EACH = 8;
const FREE = 3;

export function Seats() {
  const [n, setN] = useState(7);
  const [year, setYear] = useState(false);
  const paid = Math.max(0, n - FREE);
  const sum = paid * EACH * (year ? 10 : 1);
  return (
    <>
      <div className={s.seats}>
        <p className={s.stepper}>
          <button
            type="button"
            aria-label="One person less"
            disabled={n === 1}
            onClick={() => setN(n - 1)}
          >
            <Minus aria-hidden="true" />
          </button>
          <strong>{n}</strong>
          <button
            type="button"
            aria-label="One person more"
            disabled={n === 40}
            onClick={() => setN(n + 1)}
          >
            <Plus aria-hidden="true" />
          </button>
          <span>{n === 1 ? "person" : "people"}</span>
        </p>
        <p className={s.sum} role="status">
          <strong>£{sum}</strong>
          <span>a {year ? "year" : "month"}</span>
        </p>
      </div>
      <div className={s.terms}>
        <p>
          The first three are free, for good.{" "}
          {paid ? `${paid} more at £${EACH}` : `Then it is £${EACH} a person`}
          {year ? ", twelve months for the price of ten" : ""}. Without VAT.
        </p>
        <label className={s.year}>
          <input type="checkbox" checked={year} onChange={() => setYear(!year)} />
          <span aria-hidden="true" />
          Pay by the year
        </label>
        <a className={s.solid} href="mailto:start@shuntly.example">
          Start with three
        </a>
      </div>
    </>
  );
}

const first = "Book the van, 1\nPack the shop, 3\nDrive, 1\nUnpack, 2";

export function Paste() {
  const [text, setText] = useState(first);
  let at = 0;
  const rows = text
    .split("\n")
    .map((l) => l.match(/^\s*(.+?)[,;\t]\s*(\d{1,2})\s*$/))
    .filter((m) => m !== null)
    .slice(0, 6)
    .map((m, i) => {
      const days = Math.min(20, Math.max(1, Number(m[2])));
      const row = { key: `${i}${m[1]}`, name: m[1], days, at };
      at += days;
      return row;
    });
  return (
    <div className={s.paste}>
      <label htmlFor="rows">Try it: a job, a comma, the days it takes</label>
      <textarea
        id="rows"
        rows={6}
        spellCheck={false}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className={s.pasted} role="status" aria-label={`${rows.length} jobs, ${at} days`}>
        {rows.map((r) => (
          <p
            key={r.key}
            style={
              { "--at": r.at / Math.max(at, 1), "--len": r.days / Math.max(at, 1) } as CSSProperties
            }
          >
            <i />
            <span>{r.name}</span>
          </p>
        ))}
        <strong>
          {at} {at === 1 ? "day" : "days"}
        </strong>
      </div>
    </div>
  );
}
