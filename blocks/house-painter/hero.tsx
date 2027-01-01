"use client";

import { Check } from "lucide-react";
import { type CSSProperties, useState } from "react";
import { daylight, lit, onColour, PAINTS } from "./data";
import s from "./house-painter.module.css";
import { type Part, usePaint } from "./paint-pot";
import { Room } from "./room";

const PARTS: { id: Part; name: string }[] = [
  { id: "walls", name: "Walls" },
  { id: "ceiling", name: "Ceiling" },
  { id: "woodwork", name: "Woodwork" },
];
const HOURS = ["Morning", "Noon", "Late sun", "Lamp on"];

export function Hero() {
  const pot = usePaint();
  const [part, setPart] = useState<Part>("walls");
  const [light, setLight] = useState(0.35);
  const { tint, sky } = daylight(light);
  const picked = pot[part];
  const hour = HOURS[light < 0.2 ? 0 : light < 0.55 ? 1 : light < 0.85 ? 2 : 3];

  return (
    <section className={s.hero}>
      <div
        className={s.scene}
        style={
          {
            "--top": lit(pot.ceiling.hex, tint),
            "--on-wall": onColour(lit(pot.walls.hex, tint)),
            "--on-ceiling": onColour(lit(pot.ceiling.hex, tint)),
          } as CSSProperties
        }
      >
        <Room
          wall={pot.walls.hex}
          before={pot.before.hex}
          turn={pot.turn}
          ceiling={pot.ceiling.hex}
          wood={pot.woodwork.hex}
          tint={tint}
          sky={sky}
          light={light}
        />
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Hallam, painter
          </a>
          <nav aria-label="Main">
            <a href="#week">The week</a>
            <a href="#price">Your price</a>
            <a href="#light">North and south</a>
            <a href="#free">Free weeks</a>
          </nav>
        </header>
        <h1>
          Two coats
          <br />
          and gone
          <br />
          by Thursday
        </h1>
      </div>

      <div className={s.tools}>
        <fieldset className={s.parts}>
          <legend className={s.hide}>What to paint</legend>
          {PARTS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={part === p.id}
              onClick={() => setPart(p.id)}
            >
              {p.name}
            </button>
          ))}
        </fieldset>
        <fieldset className={s.card}>
          <legend className={s.hide}>Colour for the {part}</legend>
          {PAINTS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-label={p.name}
              aria-pressed={picked.id === p.id}
              style={{ background: p.hex, color: onColour(p.hex) }}
              onClick={() => pot.brush(part, p.id)}
            >
              {picked.id === p.id && <Check aria-hidden="true" />}
            </button>
          ))}
        </fieldset>
        <p className={s.picked} role="status">
          {picked.name}
        </p>
        <label className={s.light}>
          <span>{hour}</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(light * 100)}
            aria-label="Light, from morning to lamp"
            aria-valuetext={hour}
            onChange={(e) => setLight(Number(e.target.value) / 100)}
          />
        </label>
        <a className={s.button} href="#free">
          Ask for a week
        </a>
      </div>
    </section>
  );
}
