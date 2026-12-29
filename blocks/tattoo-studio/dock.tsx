"use client";

import { RotateCcw } from "lucide-react";
import { type CSSProperties, useEffect, useState } from "react";
import { ARTISTS, byId, DRAWINGS, hoursFor, priceFor, type Style } from "./drawings";
import { Flash, type Placed, useStudio } from "./studio";
import s from "./tattoo-studio.module.css";

const STYLES: Style[] = ["fine", "black", "dots"];
const STORE = "sennight-kept";
const DAY = 86_400_000;

type Kept = Placed & { since: number };

const midnight = (time: number) => new Date(time).setHours(12, 0, 0, 0);
const later = (time: number, days: number) => new Date(midnight(time) + days * DAY);
const long = (date: Date) =>
  date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

function read(): Kept | null {
  try {
    const kept = JSON.parse(localStorage.getItem(STORE) ?? "null");
    if (!kept || typeof kept.since !== "number") return null;
    const d = DRAWINGS.find((one) => one.id === kept.id);
    return d && kept.cm >= d.min && kept.cm <= d.max && Number.isFinite(kept.turn) ? kept : null;
  } catch {
    return null;
  }
}

function write(kept: Kept | null) {
  try {
    if (kept) localStorage.setItem(STORE, JSON.stringify(kept));
    else localStorage.removeItem(STORE);
  } catch {
    // Private windows may refuse; the page still remembers until it is closed.
  }
}

export function Dock() {
  const { placed, setPlaced, pick, again, over } = useStudio();
  const drawing = byId(placed.id);
  const artist = ARTISTS[drawing.style];
  const [today, setToday] = useState<number | null>(null);
  const [kept, setKept] = useState<Kept | null>(null);

  useEffect(() => {
    setToday(Date.now());
    const old = read();
    if (old) {
      setKept(old);
      setPlaced({ id: old.id, cm: old.cm, turn: old.turn });
    }
  }, [setPlaced]);

  const start = kept?.since ?? today;
  const passed =
    kept && today ? Math.max(0, Math.round((midnight(today) - midnight(kept.since)) / DAY)) : 0;
  const ready = start === null ? "in seven days" : long(later(start, 7));
  const same = kept?.id === placed.id && kept.cm === placed.cm && kept.turn === placed.turn;

  return (
    <div className={s.dock}>
      <section className={s.tray} aria-label="Twelve flash drawings">
        {STYLES.map((style) => (
          <fieldset key={style}>
            <legend>{ARTISTS[style].style}</legend>
            {DRAWINGS.filter((d) => d.style === style).map((d) => (
              <button
                type="button"
                key={d.id}
                aria-pressed={d.id === placed.id}
                aria-label={d.name}
                title={d.name}
                onClick={() => pick(d.id)}
              >
                <Flash drawing={d} weight={1.7} square />
              </button>
            ))}
          </fieldset>
        ))}
      </section>

      <div className={s.adjust}>
        <div className={s.named}>
          <p>
            <b>{drawing.name}</b> by {artist.first}
          </p>
          <button type="button" onClick={again} aria-label="Draw it again" title="Draw it again">
            <RotateCcw size={18} aria-hidden="true" />
          </button>
        </div>
        <label>
          <span>Size</span>
          <input
            type="range"
            min={drawing.min}
            max={drawing.max}
            step={0.5}
            value={placed.cm}
            aria-valuetext={`${placed.cm} centimetres`}
            style={
              {
                "--at": (placed.cm - drawing.min) / (drawing.max - drawing.min),
              } as CSSProperties
            }
            onChange={(e) => setPlaced({ ...placed, cm: Number(e.target.value) })}
          />
          <output>{placed.cm} cm</output>
        </label>
        <label>
          <span>Turn</span>
          <input
            type="range"
            min={-180}
            max={180}
            step={1}
            value={placed.turn}
            aria-valuetext={`${placed.turn} degrees`}
            style={{ "--at": (placed.turn + 180) / 360 } as CSSProperties}
            onChange={(e) => setPlaced({ ...placed, turn: Number(e.target.value) })}
          />
          <output>{placed.turn}°</output>
        </label>
        <p className={s.over} aria-live="polite">
          {over ? `Runs round the side. ${artist.first} traces it on you first.` : ""}
        </p>
      </div>

      <div className={s.sum}>
        <dl aria-live="polite">
          <div>
            <dt>Chair time</dt>
            <dd>
              {hoursFor(drawing, placed.cm)} <small>h</small>
            </dd>
          </div>
          <div>
            <dt>Price from</dt>
            <dd>£{priceFor(drawing, placed.cm)}</dd>
          </div>
        </dl>
        <div className={s.nights}>
          <ol aria-label="Seven nights">
            {[0, 1, 2, 3, 4, 5, 6].map((night) => {
              const day = start === null ? null : later(start, night);
              const state = !kept ? "open" : night < passed ? "slept" : "ahead";
              return (
                <li key={night} data-state={kept && night === passed ? "tonight" : state}>
                  <i aria-hidden="true" />
                  <span>
                    {day ? day.toLocaleDateString("en-GB", { weekday: "short" }) : night + 1}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
        {kept && same ? (
          <p className={s.kept} role="status">
            {passed >= 7 ? (
              <>
                <b>Seven nights done.</b> Still like it? <a href="#visit">Book it in.</a>
              </>
            ) : (
              <>
                <b>Kept until {ready}.</b> It waits on this device.{" "}
                <button
                  type="button"
                  onClick={() => {
                    setKept(null);
                    write(null);
                  }}
                >
                  Let it go
                </button>
              </>
            )}
          </p>
        ) : (
          <button
            type="button"
            className={s.keep}
            onClick={() => {
              const now = Date.now();
              const next = { ...placed, since: now };
              setToday(now);
              setKept(next);
              write(next);
            }}
          >
            <b>Keep it for seven days</b>
            <span>{start === null || kept ? "Starts tonight" : `Book from ${ready}`}</span>
          </button>
        )}
      </div>
    </div>
  );
}
