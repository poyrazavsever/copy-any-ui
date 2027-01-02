"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import { Bottle, labelAt } from "./bottle";
import { bowlPath, footPath, RIM, sizeOf, surface, wineIn, wineInGlass } from "./shapes";
import { calm, useBar } from "./shop";
import s from "./wine-bar.module.css";
import { FIRST, pounds, wines } from "./wines";

/** Nine places on the counter: eight bottles and one glass. */
const PLACE = 100 / 9;
const TILT = 100;
const MOUTH = RIM + 26;
/** When things happen after a pick, in milliseconds. */
const T = { lift: 260, over: 860, stop: 1640, down: 2260 };

/** Bottles on the left pour to the left, the others to the right, so none leaves the picture. */
const sideOf = (i: number) => (i < 4 ? -1 : 1);
const glassPlace = (picked: number) => (picked < 4 ? picked : picked + 1);
const placeOf = (i: number, picked: number) => (i >= glassPlace(picked) ? i + 1 : i);

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => {
  const t = clamp(v);
  return t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
};
const easeOut = (v: number) => 1 - (1 - clamp(v)) ** 3;

/** Where a bottle is held: t from standing to pouring, f from waiting to stepped forward. */
function hold(i: number, t: number, f: number) {
  const { height } = sizeOf(wines[i].shape);
  const dir = sideOf(i);
  const scale = 1 + 0.07 * f;
  const a = (TILT * Math.PI) / 180;
  const x = -dir * (height * scale * Math.sin(a) + 5) * t;
  const y = 7 * (1 - f) + (MOUTH - height * scale * Math.cos(a)) * t;
  return `translate(calc(${(dir * PLACE * t).toFixed(3)}cqw + ${x.toFixed(2)}em), ${(-y).toFixed(2)}em) rotate(${(dir * TILT * t).toFixed(2)}deg) scale(${scale.toFixed(4)})`;
}

type Live = { t: number; f: number; v: number };

export function Hero() {
  const { picked, pour, pick } = useBar();
  const wine = wines[picked];
  const stage = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLFieldSetElement>(null);
  const live = useRef<Live[]>(
    wines.map((w, i) => ({
      t: 0,
      f: i === FIRST ? 1 : 0,
      v: i === FIRST ? w.left - 1 : w.left,
    })),
  );

  // The signature: the picked bottle steps forward, turns its label to you and pours.
  // biome-ignore lint/correctness/useExhaustiveDependencies: pour repeats the scene for the same bottle
  useEffect(() => {
    const box = stage.current;
    if (!box || !pour) return;
    const still = calm();
    const row = scroller.current;
    if (row && row.scrollWidth > row.clientWidth + 4) {
      const pair = (placeOf(picked, picked) + glassPlace(picked) + 1) / 2 / 9;
      row.scrollTo({
        left: pair * row.scrollWidth - row.clientWidth / 2,
        behavior: still ? "auto" : "smooth",
      });
    }
    const bottles = wines.map((_, i) => {
      const el = box.querySelector<HTMLElement>(`[data-bottle="${i}"]`);
      return {
        el,
        wine: el?.querySelector("[data-part=wine]"),
        label: el?.querySelector("[data-part=label]"),
      };
    });
    const glass = box.querySelector<HTMLElement>("[data-glass]");
    const fill = glass?.querySelector("[data-part=fill]");
    const stream = glass?.querySelector("[data-part=stream]");
    const from = live.current.map((l) => ({ ...l }));
    const dir = sideOf(picked);
    let moved = false;

    const draw = (e: number) => {
      wines.forEach((w, i) => {
        const mine = i === picked;
        const start = from[i];
        const pose = mine
          ? e < T.stop
            ? ease((e - T.lift) / (T.over - T.lift))
            : 1 - ease((e - T.stop) / (T.down - T.stop))
          : 0;
        const t = Math.max(pose, start.t * (1 - easeOut(e / 480)));
        const f = start.f + ((mine ? 1 : 0) - start.f) * easeOut(e / 520);
        const poured = (e - T.over) / (T.stop - T.over);
        const v =
          mine && e > T.over
            ? w.left - clamp(poured)
            : start.v + (w.left - start.v) * easeOut(e / 420);
        const old = live.current[i];
        if (e > 0 && old.t === t && old.f === f && old.v === v) return;
        live.current[i] = { t, f, v };
        const b = bottles[i];
        if (b.el) {
          b.el.style.transform = hold(i, t, f);
          b.el.parentElement?.style.setProperty("--lifted", String(clamp(t * 2)));
        }
        b.wine?.setAttribute("d", wineIn(w.shape, v, sideOf(i) * TILT * t));
        b.label?.setAttribute("transform", labelAt(w.shape, w.turned * (1 - f)));
      });
      if (!glass || !fill || !stream) return;
      if (e >= 150 && !moved) {
        moved = true;
        glass.style.setProperty("--x", String(glassPlace(picked)));
        glass.style.setProperty("--wine", wines[picked].look.wine);
      }
      glass.style.opacity = String(e < 150 ? 1 - e / 150 : clamp((e - 170) / 260));
      if (e < 150) return;
      const part = clamp((e - T.over - 90) / (T.stop - T.over));
      const calmDown = clamp((T.down + 300 - e) / 900);
      const wobble = part > 0 ? Math.sin(e / 85) * 5 * calmDown : 0;
      fill.setAttribute("d", wineInGlass(part, wobble));
      const head = clamp((e - T.over + 60) / 130);
      const tail = clamp((e - T.stop) / 130);
      const end = surface(part);
      const y1 = MOUTH - 5 - (MOUTH - 5 - end) * tail ** 2;
      const y2 = MOUTH - 5 - (MOUTH - 5 - end) * head ** 2;
      stream.setAttribute(
        "d",
        head > 0 && tail < 1
          ? `M${-dir * 5 * (1 - tail)} ${-y1}Q0 ${-y1 + 5} 0 ${-Math.max(y2, end)}`
          : "M0 0",
      );
    };

    const last = T.down + 320;
    if (still) {
      draw(last);
      return;
    }
    let frame = 0;
    let begin = 0;
    const tick = (now: number) => {
      begin ||= now;
      const e = Math.min(last, now - begin);
      draw(e);
      if (e < last) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [picked, pour]);

  const after = wine.left - 1;
  return (
    <section className={s.hero} aria-labelledby="wb-title">
      <div className={s.intro}>
        <h1 id="wb-title">Eight bottles are open tonight</h1>
        <div className={s.told} aria-live="polite">
          <h2>{wine.grape}</h2>
          <p className={s.origin}>
            {wine.maker.join(" ")}, {wine.place}
          </p>
          <p className={s.words}>{wine.words}</p>
          <p className={s.price}>
            <b>{pounds(wine.glass)}</b> a glass
            <span>{after === 1 ? "1 glass" : `${after} glasses`} left after yours</span>
          </p>
        </div>
      </div>

      <fieldset className={s.scroller} ref={scroller}>
        <legend className={s.hidden}>Pick a bottle and we pour</legend>
        <div className={s.stage} ref={stage}>
          <div className={s.counter} aria-hidden="true" />
          {wines.map((w, i) => (
            <label
              className={s.slot}
              key={w.id}
              data-picked={i === picked || undefined}
              style={{ "--x": placeOf(i, picked) } as CSSProperties}
            >
              <input
                type="radio"
                name="wb-bottle"
                className={s.hidden}
                checked={i === picked}
                onChange={() => {}}
                onClick={() => pick(i)}
              />
              <i className={s.shadow} />
              <span
                className={s.bottle}
                data-bottle={i}
                style={{ transform: hold(i, 0, i === FIRST ? 1 : 0) }}
              >
                <svg viewBox="-45 -335 90 335" aria-hidden="true">
                  <Bottle
                    wine={w}
                    glasses={i === FIRST ? w.left - 1 : w.left}
                    turn={i === FIRST ? 0 : w.turned}
                  />
                </svg>
              </span>
              <span className={s.ticket}>
                {w.short}
                <b>{pounds(w.glass)}</b>
              </span>
            </label>
          ))}
          <div
            className={s.glass}
            data-glass
            aria-hidden="true"
            style={{ "--x": glassPlace(FIRST), "--wine": wines[FIRST].look.wine } as CSSProperties}
          >
            <i className={s.shadow} />
            <svg viewBox="-45 -260 90 260" aria-hidden="true">
              <path d={footPath} className={s.foot} />
              <path data-part="stream" d="M0 0" className={s.stream} />
              <path d={bowlPath} className={s.bowl} />
              <path data-part="fill" d={wineInGlass(1)} className={s.fill} />
              <path d="M-33 -128C-35 -150 -32 -180 -28 -200" className={s.glint} />
            </svg>
            <span className={s.ticket}>
              Your glass<b>125 ml</b>
            </span>
          </div>
        </div>
      </fieldset>
    </section>
  );
}
