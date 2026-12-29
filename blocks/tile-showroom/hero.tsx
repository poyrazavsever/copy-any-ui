"use client";

import { Minus, Plus } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { layFloor, pathOf } from "./floor";
import { useFloor } from "./floor-context";
import { Stage } from "./stage";
import s from "./tile-showroom.module.css";
import {
  FEELS,
  JOINTS,
  MAX_SIDE,
  MIN_SIDE,
  metres,
  PATTERNS,
  type Pattern,
  pounds,
  squareMetres,
  TILES,
  tileOf,
} from "./tiles";

function PatternIcon({ pattern }: { pattern: Pattern }) {
  const cells = layFloor(pattern, 60, 40, 1.1);
  const first = cells.filter((c) => !c.second && c.face.length > 0);
  const second = cells.filter((c) => c.second && c.face.length > 0);
  return (
    <svg viewBox="0 0 60 40" aria-hidden="true">
      <path d={first.map((c) => pathOf(c.face, 1)).join("")} />
      <path className={s.iconSecond} d={second.map((c) => pathOf(c.face, 1)).join("")} />
    </svg>
  );
}

function Side({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (cm: number) => void;
}) {
  const id = useId();
  const [draft, setDraft] = useState(metres(value));
  useEffect(() => setDraft(metres(value)), [value]);

  const commit = (cm: number) => {
    const safe = Number.isFinite(cm)
      ? Math.min(MAX_SIDE, Math.max(MIN_SIDE, Math.round(cm)))
      : value;
    onChange(safe);
    setDraft(metres(safe));
  };

  return (
    <div className={s.side}>
      <label htmlFor={id}>{label}</label>
      <div className={s.stepper}>
        <button
          type="button"
          aria-label={`${label}, 10 cm less`}
          disabled={value <= MIN_SIDE}
          onClick={() => commit(value - 10)}
        >
          <Minus size={18} aria-hidden="true" />
        </button>
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => commit(Number.parseFloat(draft.replace(",", ".")) * 100)}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit(Number.parseFloat(draft.replace(",", ".")) * 100);
            if (e.key === "ArrowUp") commit(value + 10);
            if (e.key === "ArrowDown") commit(value - 10);
          }}
        />
        <button
          type="button"
          aria-label={`${label}, 10 cm more`}
          disabled={value >= MAX_SIDE}
          onClick={() => commit(value + 10)}
        >
          <Plus size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function Hero() {
  const floor = useFloor();
  const { tile, pattern, joint, width, length, sum } = floor;
  const partner = tileOf(tile.partner);
  const feel = FEELS[tile.feel];
  const chosenPattern = PATTERNS.find((p) => p.id === pattern);
  const chosenJoint = JOINTS.find((j) => j.id === joint);
  const exact = sum.withSpare / 9600 / sum.lines.length;

  return (
    <section className={s.hero} id="lay" aria-labelledby="hero-title">
      <div className={s.intro}>
        <h1 id="hero-title">Lay the floor before you buy it</h1>
        <p>Ten tiles, four patterns, your own room. We count the boxes.</p>
      </div>

      <div className={s.stage}>
        <Stage />
        <p className={s.stageTotal} aria-hidden="true">
          <span>{sum.boxes} boxes</span>
          <b>{pounds(sum.pence)}</b>
        </p>
      </div>

      <fieldset className={s.strip}>
        <legend className={s.hidden}>Tile</legend>
        {TILES.map((t) => (
          <label key={t.id} className={s.swatch}>
            <input
              type="radio"
              name="tile"
              value={t.id}
              checked={t.id === tile.id}
              onChange={() => floor.setTile(t.id)}
            />
            <span className={s.face} data-feel={t.feel} style={{ backgroundColor: t.colour }} />
            <span className={s.swatchName}>{t.name}</span>
            <span className={s.swatchPrice}>
              £{t.price}
              <span className={s.hidden}> a square metre, {t.feel}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <div className={s.controls}>
        <fieldset className={s.patterns}>
          <legend>
            Pattern <span>{chosenPattern?.size}</span>
          </legend>
          {PATTERNS.map((p) => (
            <label key={p.id}>
              <input
                type="radio"
                name="pattern"
                value={p.id}
                checked={p.id === pattern}
                onChange={() => floor.setPattern(p.id)}
              />
              <PatternIcon pattern={p.id} />
              <span>{p.name}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className={s.joints}>
          <legend>
            Joint <span>{chosenJoint?.name}</span>
          </legend>
          {JOINTS.map((j) => (
            <label key={j.id}>
              <input
                type="radio"
                name="joint"
                value={j.id}
                checked={j.id === joint}
                onChange={() => floor.setJoint(j.id)}
              />
              <span style={{ backgroundColor: j.colour }} />
              <span className={s.hidden}>{j.name}</span>
            </label>
          ))}
        </fieldset>

        <div className={s.sides}>
          <Side label="Width, m" value={width} onChange={floor.setWidth} />
          <Side label="Length, m" value={length} onChange={floor.setLength} />
        </div>
      </div>

      <div className={s.sums}>
        <dl>
          <div>
            <dt>
              {metres(width)} × {metres(length)} m
            </dt>
            <dd>{squareMetres(sum.area)} m²</dd>
          </div>
          <div>
            <dt>plus 10% spare</dt>
            <dd>{squareMetres(sum.withSpare)} m²</dd>
          </div>
          <div>
            <dt>
              {pattern === "chequer" ? "half each, " : ""}÷ 0.96 m² a box = {exact.toFixed(2)}
            </dt>
            <dd>
              {pattern === "chequer"
                ? `${sum.lines[0]?.boxes} + ${sum.lines[1]?.boxes} boxes`
                : `${sum.boxes} ${sum.boxes === 1 ? "box" : "boxes"}`}
            </dd>
          </div>
          <div className={s.price}>
            <dt>
              {sum.lines.map((l) => `${l.boxes} × ${pounds(l.boxPence)}`).join(" + ")}
              <span className={s.hidden}> VAT included</span>
            </dt>
            <dd aria-live="polite">{pounds(sum.pence)}</dd>
          </div>
        </dl>
        <a className={s.button} href="#delivery">
          Get it delivered
        </a>
        <p className={s.slipNote}>
          {tile.name} is {tile.look}, {feel.name.toLowerCase()}, slip class {feel.grade}.
          {pattern === "chequer" &&
            ` The other half is ${partner.name}, ${FEELS[partner.feel].name.toLowerCase()}, ${FEELS[partner.feel].grade}.`}
          {(tile.feel === "glossy" || (pattern === "chequer" && partner.feel === "glossy")) &&
            " Gloss is slippery when wet: we would keep it for walls and dry floors."}{" "}
          Prices include VAT.
        </p>
      </div>
    </section>
  );
}
