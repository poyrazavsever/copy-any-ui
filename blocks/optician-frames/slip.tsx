"use client";

import { type CSSProperties, useState } from "react";
import s from "./optician-frames.module.css";

const TICKS = Array.from({ length: 12 }, (_, i) => i * 30);

const signed = (v: number) => `${v > 0 ? "+" : v < 0 ? "\u2212" : ""}${Math.abs(v).toFixed(2)}`;

function sphereText(v: number) {
  if (v === 0) return "Zero: no correction for short or long sight.";
  if (v > 0) return "Plus: for long sight, where close things usually blur first.";
  const cm = Math.round(100 / -v);
  const far = cm >= 100 ? `${(cm / 100).toFixed(1)} m` : `${cm} cm`;
  return `Minus: for short sight. Without glasses, things get soft beyond roughly ${far}.`;
}

function cylinderText(v: number) {
  if (v === 0) return "Zero or blank: no astigmatism to correct.";
  return "Extra power in one direction, for an eye that curves more one way than the other. That is astigmatism.";
}

function axisText(axis: number, cylinder: number) {
  if (cylinder === 0)
    return "Without a cylinder there is nothing to turn, so this box stays empty.";
  const flat = axis <= 10 || axis >= 170;
  const way = flat ? "Lying flat" : axis >= 80 && axis <= 100 ? "Standing upright" : "Leaning";
  return `${way}. The angle the cylinder sits at, from 1 to 180. It is a direction, not a strength.`;
}

export function Slip() {
  const [sphere, setSphere] = useState(-2.25);
  const [cylinder, setCylinder] = useState(-0.75);
  const [axis, setAxis] = useState(30);
  const rows = [
    {
      id: "sphere",
      name: "Sphere",
      short: "SPH",
      shown: signed(sphere),
      text: sphereText(sphere),
      input: { min: -8, max: 6, step: 0.25, value: sphere },
      set: setSphere,
    },
    {
      id: "cylinder",
      name: "Cylinder",
      short: "CYL",
      shown: signed(cylinder),
      text: cylinderText(cylinder),
      input: { min: -4, max: 0, step: 0.25, value: cylinder },
      set: setCylinder,
    },
    {
      id: "axis",
      name: "Axis",
      short: "AXIS",
      shown: cylinder === 0 ? "\u2013" : `${axis}°`,
      text: axisText(axis, cylinder),
      input: { min: 1, max: 180, step: 1, value: axis, disabled: cylinder === 0 },
      set: setAxis,
    },
  ];
  return (
    <section className={s.slip} aria-labelledby="slip-title">
      <div className={s.slipHead}>
        <h2 id="slip-title">Read your own prescription</h2>
        <p>Copy the numbers for one eye from your slip. Each box says one thing.</p>
      </div>
      <svg className={s.dial} viewBox="-122 -122 244 244" aria-hidden="true">
        <circle r="100" className={s.dialLens} />
        {TICKS.map((a) => (
          <path key={a} d="M108 0H118" transform={`rotate(${-a})`} className={s.dialTick} />
        ))}
        <g transform={`rotate(${-axis})`} className={s.dialAxis}>
          <path
            d="M-100 0H100"
            strokeWidth={6 + Math.abs(cylinder) * 9}
            opacity={cylinder === 0 ? 0 : 1}
          />
        </g>
      </svg>
      <div className={s.slipRows}>
        {rows.map((r) => {
          const share = (r.input.value - r.input.min) / (r.input.max - r.input.min);
          return (
            <div key={r.id} className={s.slipRow}>
              <label htmlFor={`slip-${r.id}`}>
                {r.name} <span>{r.short}</span>
              </label>
              <output htmlFor={`slip-${r.id}`}>{r.shown}</output>
              <input
                id={`slip-${r.id}`}
                type="range"
                {...r.input}
                aria-valuetext={r.shown}
                style={{ "--share": share } as CSSProperties}
                onChange={(e) => r.set(Number(e.target.value))}
              />
              <p>{r.text}</p>
            </div>
          );
        })}
        <p>
          This explains the paper, it does not check it. If a number surprises you, ask the
          optometrist who wrote it.
        </p>
      </div>
    </section>
  );
}
