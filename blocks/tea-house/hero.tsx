"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { GLASS_BODY, GlassBack, GlassFront } from "./glass";
import { places } from "./shop";
import { useHouse } from "./store";
import s from "./tea-house.module.css";
import { bitterAt, clock, LONGEST, strengthAt, teaById, teaColour, verdict, words } from "./teas";
import { useBrew } from "./use-brew";

const poured = ["sencha", "jasmine", "assam", "rooibos"].map(teaById);
const START = 1.4;
/** The curve under the clock: strength as a line, bitterness as the hill that follows. */
const steps = Array.from({ length: 41 }, (_, i) => (i / 40) * LONGEST);

export function Hero() {
  const { pick } = useHouse();
  const canvas = useRef<HTMLCanvasElement>(null);
  const cup = useRef<HTMLDivElement>(null);
  const [tea, setTea] = useState(teaById("assam"));
  const [minutes, setMinutes] = useState(START);
  const { brew, live, spoon } = useBrew({
    canvas,
    shape: "glass",
    tea,
    right: tea.minutes,
    minutes,
    pace: 1 / 5,
    // A quarter of a minute at a time is enough for the words around the cup.
    onMinutes: (m) => setMinutes(Math.round(m * 30) / 30),
    onColour: (light) => {
      cup.current?.style.setProperty(
        "--light",
        `rgb(${light.map((v) => Math.round(v * 255)).join(" ")})`,
      );
    },
  });
  // With less motion, or without a canvas, the cup opens at its best moment.
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setMinutes(tea.minutes);
    brew.current?.to(tea.minutes, false);
  }, [tea, brew]);

  const serve = (id: string) => {
    const next = teaById(id);
    setTea(next);
    setMinutes(brew.current ? 0 : next.minutes);
    brew.current?.serve(next, next.minutes, true);
  };
  const bitter = bitterAt(tea, minutes, tea.minutes);
  const says = verdict(tea, minutes, tea.minutes);
  const line = steps
    .map(
      (m, i) =>
        `${i ? "L" : "M"}${i * 10} ${(65 - Math.min(1.4, strengthAt(m, tea.minutes)) * 43).toFixed(1)}`,
    )
    .join("");
  const hill = `M0 66${steps
    .map((m, i) => `L${i * 10} ${(66 - bitterAt(tea, m, tea.minutes) * 44).toFixed(1)}`)
    .join("")}L400 66Z`;

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <h1 id="hero-title">
        <span key={tea.minutes} className={s.count}>
          {words[tea.minutes]}
        </span>{" "}
        <span>minutes</span>
      </h1>

      <div ref={cup} className={s.cup} style={{ "--light": teaColour(tea, 0.6) } as CSSProperties}>
        <div className={s.glow} aria-hidden="true" />
        <GlassBack />
        {!live && tea.id !== "assam" && (
          <svg className={s.still} viewBox="0 0 400 520" aria-hidden="true">
            <path d={GLASS_BODY} fill={teaColour(tea, strengthAt(minutes, tea.minutes))} />
          </svg>
        )}
        {!live && tea.id === "assam" && (
          // biome-ignore lint/performance/noImgElement: a plain picture under the canvas
          <img src="/blocks/tea-house/assam.webp" alt="" className={s.still} />
        )}
        <canvas ref={canvas} data-live={live || undefined} />
        <GlassFront />
        <button
          type="button"
          className={s.stir}
          onClick={(e) => e.detail === 0 && brew.current?.swirl()}
          aria-label={`A glass of ${tea.name}. Press to stir it.`}
          {...spoon}
        />
      </div>

      <div className={s.intro}>
        <p>
          Halfpast is a tea house in Bath with twelve teas and one rule: take the leaves out in
          time.
        </p>
        <a className={s.button} href="#tastings">
          Book a tasting
        </a>
      </div>

      <div className={s.pour}>
        <fieldset className={s.pourPick}>
          <legend className={s.hidden}>Tea in the glass</legend>
          {poured.map((t) => (
            <label key={t.id}>
              <input
                type="radio"
                name="poured"
                value={t.id}
                checked={t.id === tea.id}
                onChange={() => serve(t.id)}
              />
              <span>{t.name.split(" ")[0]}</span>
            </label>
          ))}
        </fieldset>
        <p className={s.says}>
          <b>{clock(minutes * 60)}</b>
          <span data-bitter={bitter > 0.2 || undefined}>{says}</span>
        </p>
        <div className={s.curve} style={{ "--at": minutes / LONGEST } as CSSProperties}>
          <svg viewBox="0 0 400 68" preserveAspectRatio="none" aria-hidden="true">
            <path className={s.hill} d={hill} />
            <path className={s.line} d={line} vectorEffect="non-scaling-stroke" />
            <path className={s.floor} d="M0 67H400" vectorEffect="non-scaling-stroke" />
          </svg>
          <i className={s.best} style={{ left: `${tea.minutes * 10}%` }} aria-hidden="true" />
          <i className={s.now} aria-hidden="true" />
          <input
            type="range"
            min={0}
            max={LONGEST}
            step={0.1}
            value={minutes}
            onChange={(e) => {
              const m = Number(e.target.value);
              setMinutes(m);
              brew.current?.to(m, false);
            }}
            aria-label="Minutes in the water"
            aria-valuetext={`${clock(minutes * 60)}. ${says}`}
          />
        </div>
        <p className={s.pourFoot}>
          <button type="button" onClick={() => serve(tea.id)}>
            Pour it again
          </button>
          <a href={places.timer} onClick={() => pick(tea.id)}>
            Time a real cup
          </a>
        </p>
      </div>
    </section>
  );
}
