"use client";

import { type CSSProperties, useState } from "react";
import s from "./tyre-shop.module.css";

const NEW = 8;
const LEGAL = 1.6;
const PX = 30;
const BASE = 64;
const H = 320;

function verdict(mm: number) {
  if (mm < LEGAL)
    return {
      title: "Not legal. Leave it parked.",
      text: "The law asks for at least 1.6 mm. Ring us and we will talk through getting it changed.",
    };
  if (mm < 3)
    return {
      title: "Legal, but time to change.",
      text: "Wet roads need longer to stop on now. We would fit new ones at 3 mm.",
    };
  if (mm < 4)
    return {
      title: "Fine for summer, thin for snow.",
      text: "Winter tyres lose much of their bite below 4 mm. Plan the next set.",
    };
  return {
    title: "Plenty left. Drive on.",
    text: "Look again in three months, and before any long trip.",
  };
}

/** Five ribs and four grooves, cut across. 1000 units wide, one unit high is one pixel. */
function section(depth: number) {
  const top = H - BASE - depth * PX;
  const floor = H - BASE;
  let d = `M0 ${H}V${top}`;
  for (const x of [165, 375, 585, 795]) d += `H${x}L${x + 6} ${floor}H${x + 34}L${x + 40} ${top}`;
  return `${d}H1000V${H}Z`;
}

export function Tread() {
  const [mm, setMm] = useState(4.5);
  const v = verdict(mm);
  const floor = H - BASE;
  const bar = floor - Math.min(mm, LEGAL) * PX;
  return (
    <section className={s.tread} id="tread" aria-labelledby="tread-title">
      <div className={s.treadText}>
        <h2 id="tread-title">How deep is your tread?</h2>
        <output className={s.depth} htmlFor="depth">
          {mm.toFixed(1)}
          <span> mm</span>
        </output>
        <div className={s.verdict}>
          <h3>{v.title}</h3>
          <p>{v.text}</p>
        </div>
        <div className={s.slider}>
          <label htmlFor="depth">Measure in the main grooves, then slide to your number</label>
          <input
            id="depth"
            type="range"
            min={0}
            max={NEW}
            step={0.1}
            value={mm}
            aria-valuetext={`${mm.toFixed(1)} millimetres. ${v.title}`}
            onChange={(e) => setMm(Number(e.target.value))}
            style={{ "--at": `${(mm / NEW) * 100}%` } as CSSProperties}
          />
          <div className={s.ends} aria-hidden="true">
            <span>Bald</span>
            <span>New, 8 mm</span>
          </div>
        </div>
      </div>
      <div className={s.cross}>
        <svg viewBox={`0 0 1000 ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <path d={section(NEW)} className={s.worn} />
          <path d={section(mm)} className={s.wall} />
          <path
            d={`M381 ${floor}V${bar}H409V${floor}ZM801 ${floor}V${bar}H829V${floor}Z`}
            className={s.wearBar}
          />
        </svg>
        <p style={{ bottom: BASE + LEGAL * PX }}>
          <span>1.6 mm, the legal minimum</span>
        </p>
      </div>
      <p className={s.law}>
        The minimum counts across the middle three quarters of the tread, all the way round. The
        small bars in the grooves sit at the same height: once the tread is level with them, the
        tyre is done.
      </p>
    </section>
  );
}
