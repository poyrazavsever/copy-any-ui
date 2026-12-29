"use client";

import { type CSSProperties, useState } from "react";
import { money, pounds, TRAY, trayPrice } from "./data";
import s from "./sweet-shop-baklava.module.css";

const EACH = [2, 3, 4];
const MIN = 20;
const MAX = 400;

const CUTS = [
  [41, 68],
  [0, 0],
  [82, 0],
  [0, 136],
  [82, 136],
];

/** A round tray in the old diamond cut. */
export function TrayDrawing() {
  return (
    <svg
      className={s.tray}
      viewBox="-456 -456 922 932"
      role="img"
      aria-label="A round tray of baklava from above, cut into diamonds"
    >
      <defs>
        <pattern id="bk-cut" width="82" height="136" patternUnits="userSpaceOnUse" x="-41" y="-68">
          <rect width="82" height="136" fill="#8f4510" />
          {CUTS.map(([x, y]) => (
            <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
              <path d="M0-62L38 0L0 62L-38 0Z" fill="#f0a52e" />
              <path d="M0-62L38 0H0Z" fill="#ffc558" />
              <path d="M0-62L-38 0H0Z" fill="#ffd77d" />
              <circle r="11" fill="#6f8f22" />
              <circle cx="-2" cy="-2" r="7" fill="#b3cb4d" />
            </g>
          ))}
        </pattern>
      </defs>
      <circle cx="10" cy="20" r="446" fill="#4d0520" opacity="0.35" />
      <circle r="446" fill="#ffffff" />
      <circle r="424" fill="#d9bcc7" />
      <circle cx="4" cy="6" r="416" fill="#f3e6eb" />
      <circle r="402" fill="url(#bk-cut)" />
      <circle r="402" fill="none" stroke="#8f4510" strokeWidth="6" />
    </svg>
  );
}

export function Trays() {
  const [guests, setGuests] = useState(120);
  const [each, setEach] = useState(3);
  const [done, setDone] = useState(false);
  const need = guests * each;
  const trays = Math.ceil(need / TRAY.pieces);
  const spare = trays * TRAY.pieces - need;

  return (
    <div className={s.reckon}>
      <label className={s.guests} htmlFor="bk-guests">
        <span>
          Guests <b>{guests}</b>
        </span>
        <input
          id="bk-guests"
          type="range"
          aria-label="Guests"
          min={MIN}
          max={MAX}
          step={10}
          value={guests}
          style={{ "--at": (guests - MIN) / (MAX - MIN) } as CSSProperties}
          onChange={(e) => setGuests(Number(e.target.value))}
        />
      </label>
      <fieldset className={s.choice}>
        <legend>Pieces for each guest</legend>
        {EACH.map((n) => (
          <label key={n}>
            <input type="radio" name="each" checked={each === n} onChange={() => setEach(n)} />
            <span>{n}</span>
          </label>
        ))}
      </fieldset>
      <p className={s.answer} aria-live="polite">
        <strong>
          {trays} {trays === 1 ? "tray" : "trays"}, {pounds(trays * trayPrice)}
        </strong>
        You need {need} pieces{spare ? ` and have ${spare} to spare` : ""}. One tray is{" "}
        {TRAY.pieces} pieces, {TRAY.grams / 1000} kg, {money(trayPrice)}.
      </p>
      {done ? (
        <p className={s.done} role="status">
          Thank you. We look in the oven book and write back within two days.
        </p>
      ) : (
        <form
          className={s.form}
          onSubmit={(e) => {
            e.preventDefault();
            setDone(true);
          }}
        >
          <label>
            Wedding day
            <input type="date" name="date" min="2027-01-12" required />
          </label>
          <label>
            Email
            <input type="email" name="email" autoComplete="email" required />
          </label>
          <button type="submit" className={`${s.main} ${s.wide}`}>
            Ask for the day
          </button>
        </form>
      )}
    </div>
  );
}
