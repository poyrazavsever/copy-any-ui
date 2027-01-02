"use client";

import { useState } from "react";
import { euros, LEVELS, type Level, shoeSize, skiLength } from "./data";
import s from "./ski-resort.module.css";

const RULER = [0, 50, 100, 150, 200];

/** A ski from above in true proportion: ten units are one centimetre, 12 cm wide at the shovel. */
function ski(length: number, y: number) {
  const wide = 0.55 + (length / 185) * 0.45;
  const w = (half: number) => Math.round(half * wide);
  const end = length * 10;
  const mid = end * 0.46;
  return [
    `M6 ${y - w(44)}Q0 ${y} 6 ${y + w(44)}`,
    `Q14 ${y + w(52)} 30 ${y + w(52)}`,
    `C${mid * 0.6} ${y + w(36)} ${mid * 1.3} ${y + w(30)} ${end - 190} ${y + w(60)}`,
    `C${end - 90} ${y + w(62)} ${end - 20} ${y + w(40)} ${end} ${y}`,
    `C${end - 20} ${y - w(40)} ${end - 90} ${y - w(62)} ${end - 190} ${y - w(60)}`,
    `C${mid * 1.3} ${y - w(30)} ${mid * 0.6} ${y - w(36)} 30 ${y - w(52)}`,
    `Q14 ${y - w(52)} 6 ${y - w(44)}Z`,
  ].join("");
}

export function Hire() {
  const [height, setHeight] = useState(168);
  const [foot, setFoot] = useState(26);
  const [level, setLevel] = useState<Level>("blue");
  const length = skiLength(height, level);
  const small = height < 140;
  const mid = length * 4.6;

  return (
    <section className={s.hire} id="hire" aria-labelledby="hire-title">
      <div className={s.hireHead}>
        <h2 id="hire-title">Skis that fit, without the queue</h2>
        <p>
          Set your height and your foot. We put your pair aside, and the bench by the gondola checks
          the bindings with you.
        </p>
      </div>

      <div className={s.rack}>
        <svg viewBox="0 0 2000 290" aria-hidden="true">
          {[72, 214].map((y) => (
            <g key={y}>
              <path className={s.ski} d={ski(length, y)} />
              <path className={s.skiLine} d={`M${length * 10 - 150} ${y}H${mid + 170}`} />
              <rect className={s.binding} x={mid - 130} y={y - 26} width="270" height="52" rx="8" />
              <rect
                className={s.bindingTop}
                x={mid - 118}
                y={y - 20}
                width="62"
                height="40"
                rx="6"
              />
              <rect
                className={s.bindingTop}
                x={mid + 74}
                y={y - 20}
                width="54"
                height="40"
                rx="6"
              />
            </g>
          ))}
        </svg>
        <div className={s.ruler} aria-hidden="true">
          {RULER.map((cm) => (
            <span key={cm} style={{ left: `${cm / 2}%` }}>
              {cm}
            </span>
          ))}
          <i style={{ left: `${height / 2}%` }}>You</i>
        </div>
      </div>

      <div className={s.fit}>
        <div className={s.dials}>
          <label>
            <span>
              Height <b>{height} cm</b>
            </span>
            <input
              type="range"
              min={95}
              max={200}
              value={height}
              onChange={(event) => setHeight(Number(event.target.value))}
              aria-valuetext={`${height} centimetres`}
            />
          </label>
          <label>
            <span>
              Foot, heel to toe <b>{foot} cm</b>
            </span>
            <input
              type="range"
              min={16}
              max={31}
              step={0.5}
              value={foot}
              onChange={(event) => setFoot(Number(event.target.value))}
              aria-valuetext={`${foot} centimetres`}
            />
          </label>
          <fieldset className={s.levels}>
            <legend>How do you ski?</legend>
            {LEVELS.map((item) => (
              <label key={item.id}>
                <input
                  type="radio"
                  name="ski-level"
                  checked={item.id === level}
                  onChange={() => setLevel(item.id)}
                />
                <span>{item.label}</span>
              </label>
            ))}
          </fieldset>
        </div>
        <dl className={s.sizes} aria-live="polite">
          <div>
            <dt>Skis</dt>
            <dd>{length}</dd>
            <dd>centimetres</dd>
          </div>
          <div>
            <dt>Boots</dt>
            <dd>{foot.toFixed(1)}</dd>
            <dd>about EU {shoeSize(foot)}</dd>
          </div>
          <div>
            <dt>A day</dt>
            <dd>{euros(small ? 16 : 29)}</dd>
            <dd>{small ? "under 140 cm, helmet free" : "skis, boots and poles"}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
