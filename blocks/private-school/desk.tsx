"use client";

import { type CSSProperties, useLayoutEffect, useRef } from "react";
import { AgeSwitch, useAge } from "./age";
import {
  type Age,
  AWAY_SQUARE,
  AWAY_WIDE,
  DESK_LINE,
  type Pose,
  SQUARE,
  type ThingId,
  WIDE,
} from "./data";
import s from "./private-school.module.css";
import { THINGS, ThingArt, ThingShadow } from "./things";

const IDS = Object.keys(THINGS) as ThingId[];
const move = ([x, y]: Pose) => `calc(var(--u) * ${x}) calc(var(--u) * ${y})`;
const turn = (pose: Pose) => `${pose[2]}deg`;

const STEP = 75;
const REST = "calc(var(--u) * 0.9) calc(var(--u) * 1)";
const LIFTED = "calc(var(--u) * 3.6) calc(var(--u) * 4.2)";

/** Lifts a thing, carries it over and sets it down softly. Starts from wherever it is now. */
function carry(el: HTMLElement, from: Pose | null, to: Pose | null, away: Pose, delay: number) {
  const [shade, body] = el.children as unknown as HTMLElement[];
  const turns = [shade.firstElementChild, body] as HTMLElement[];
  const busy = el.getAnimations().length > 0;
  const now = getComputedStyle(el);
  const start = busy
    ? { translate: now.translate, opacity: now.opacity }
    : { translate: move(from ?? away), opacity: from ? "1" : "0" };
  const startTurn = busy ? getComputedStyle(body).rotate : turn(from ?? away);
  const startShade = busy ? getComputedStyle(shade).translate : REST;
  for (const a of el.getAnimations({ subtree: true })) a.cancel();

  const duration = to ? 820 : 520;
  const timing: KeyframeAnimationOptions = { duration, delay, fill: "backwards" };
  const glide = to ? "cubic-bezier(0.45, 0, 0.12, 1)" : "cubic-bezier(0.5, 0, 0.8, 0.5)";
  const end = { translate: move(to ?? away), opacity: to ? "1" : "0" };
  el.animate(
    [
      { ...start, visibility: "visible", easing: glide },
      { ...end, visibility: "visible" },
    ],
    timing,
  );
  for (const t of turns)
    t.animate([{ rotate: startTurn, easing: glide }, { rotate: turn(to ?? away) }], timing);
  body.animate(
    [
      { scale: 1, easing: "cubic-bezier(0.3, 0, 0.3, 1)" },
      { scale: 1.1, offset: 0.34, easing: "cubic-bezier(0.5, 0, 0.3, 1)" },
      { scale: to ? 0.985 : 1.1, offset: 0.84, easing: "ease-out" },
      { scale: to ? 1 : 1.1 },
    ],
    timing,
  );
  shade.animate(
    [
      { translate: startShade, easing: "cubic-bezier(0.3, 0, 0.3, 1)" },
      { translate: LIFTED, offset: 0.34, easing: "cubic-bezier(0.5, 0, 0.3, 1)" },
      { translate: to ? REST : LIFTED, offset: 0.84 },
      { translate: to ? REST : LIFTED },
    ],
    timing,
  );
}

export function Desk() {
  const { age } = useAge();
  const stage = useRef<HTMLDivElement>(null);
  const before = useRef<Age>(age);

  useLayoutEffect(() => {
    const was = before.current;
    before.current = age;
    if (was === age || !stage.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const narrow = matchMedia("(max-width: 900px)").matches;
    const layout = narrow ? SQUARE : WIDE;
    const away = narrow ? AWAY_SQUARE : AWAY_WIDE;
    const from = layout[was];
    const to = layout[age];
    const things = [...stage.current.children] as HTMLElement[];
    const across = (id: ThingId) => (to[id] ?? from[id] ?? away[id])[0];
    const rank = (id: ThingId) => (to[id] ? (from[id] ? 1 : 2) : 0);
    // First what goes, then what changes place, then what comes: each from left to right.
    const order = IDS.filter(
      (id, n) => from[id] || to[id] || things[n].getAnimations().length > 0,
    ).sort((a, b) => rank(a) - rank(b) || across(a) - across(b));
    order.forEach((id, n) => {
      carry(things[IDS.indexOf(id)], from[id] ?? null, to[id] ?? null, away[id], n * STEP);
    });
  }, [age]);

  return (
    <section className={s.hero} id="top" aria-labelledby="hero-title">
      <div className={s.heroText}>
        <h1 id="hero-title">
          What goes to school <span>on a Wednesday</span>
        </h1>
        <div className={s.heroSide}>
          <p>
            Hollinsey is a day school in the middle of town for ages 6 to 16.{" "}
            <span aria-live="polite">{DESK_LINE[age]}</span>
          </p>
          <AgeSwitch legend="Pick an age" big />
        </div>
      </div>
      <div className={s.stage} ref={stage} aria-hidden="true">
        {IDS.map((id) => {
          const wide = WIDE[age][id];
          const square = SQUARE[age][id];
          return (
            <div
              key={id}
              className={s.thing}
              data-away={!wide}
              data-thing={id}
              style={
                {
                  "--wide": move(wide ?? AWAY_WIDE[id]),
                  "--wide-turn": turn(wide ?? AWAY_WIDE[id]),
                  "--square": move(square ?? AWAY_SQUARE[id]),
                  "--square-turn": turn(square ?? AWAY_SQUARE[id]),
                  "--w": THINGS[id].w / 10,
                } as CSSProperties
              }
            >
              <div className={s.shade}>
                <ThingShadow id={id} />
              </div>
              <ThingArt id={id} className={s.body} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
