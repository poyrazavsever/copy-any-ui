"use client";

import { useEffect, useRef, useState } from "react";
import s from "./backpack-shop.module.css";
import { BagBack, BagFront } from "./bag";
import { BAG_PRICE, CAPACITY, litres, pounds, sum } from "./data";
import { Flask, Jumper, LunchTin, Mug, PaperMap, SleepingBag } from "./objects";
import { ClothPicker } from "./shop";

/** In the order they leave the bag. x and y are where each one comes to rest. */
const OUT = [
  { id: "map", x: 738, y: 168, Draw: PaperMap },
  { id: "mug", x: 800, y: 716, Draw: Mug },
  { id: "tin", x: 118, y: 486, Draw: LunchTin },
  { id: "flask", x: 812, y: 470, Draw: Flask },
  { id: "jumper", x: 148, y: 246, Draw: Jumper },
  { id: "sleeping", x: 446, y: 112, Draw: SleepingBag },
];
const INSIDE = { x: 450, y: 600 };
const OVER_RIM = 150;

const used = sum(OUT.map((o) => o.id));

const OPENING = 620;
const STEP = 210;
const FLIGHT = 1150;
const TOTAL = OPENING + STEP * (OUT.length - 1) + FLIGHT;

const SOFT = "cubic-bezier(0.45, 0, 0.2, 1)";
const RISE = "cubic-bezier(0.2, 0.7, 0.35, 1)";

/** Builds one timeline out of equally long animations, so it can turn round at any moment. */
function timeline(stage: SVGSVGElement) {
  const all: Animation[] = [];
  const run = (el: Element, frames: Keyframe[], delay: number, duration: number) => {
    const a = el.animate(frames, {
      delay,
      duration,
      endDelay: TOTAL - delay - duration,
      fill: "both",
    });
    a.pause();
    all.push(a);
  };
  for (const el of stage.querySelectorAll('[data-move="clasp"]')) {
    run(el, [{ transform: "scaleY(1)", easing: SOFT }, { transform: "scaleY(0)" }], 0, 260);
  }
  for (const el of stage.querySelectorAll('[data-move="roll"]')) {
    run(
      el,
      [
        { transform: "translateY(0) scaleY(1)", opacity: 1, easing: SOFT },
        { transform: "translateY(-110px) scaleY(0.3)", opacity: 1, offset: 0.86 },
        { transform: "translateY(-124px) scaleY(0.1)", opacity: 0 },
      ],
      160,
      560,
    );
  }
  for (const el of stage.querySelectorAll('[data-move="collar"]')) {
    run(el, [{ transform: "scaleY(0.05)", easing: SOFT }, { transform: "scaleY(1)" }], 160, 540);
  }
  OUT.forEach((o, i) => {
    const el = stage.querySelector(`[data-out="${o.id}"]`);
    const inner = el?.firstElementChild;
    if (!el || !inner) return;
    const delay = OPENING + i * STEP;
    const top = Math.min(OVER_RIM, o.y);
    run(
      el,
      [
        { transform: `translateY(${INSIDE.y}px)`, easing: RISE },
        { transform: `translateY(${top}px)`, offset: 0.5, easing: SOFT },
        { transform: `translateY(${o.y}px)` },
      ],
      delay,
      FLIGHT,
    );
    run(
      inner,
      [
        { transform: `translateX(${INSIDE.x}px) scale(0.55)` },
        { transform: `translateX(${INSIDE.x}px) scale(0.7)`, offset: 0.24, easing: SOFT },
        { transform: `translateX(${o.x}px) scale(1)`, offset: 0.82 },
        { transform: `translateX(${o.x}px) scale(1)` },
      ],
      delay,
      FLIGHT,
    );
  });
  return all;
}

export function Hero() {
  const stage = useRef<SVGSVGElement>(null);
  const moves = useRef<Animation[]>([]);
  const [open, setOpen] = useState(false);

  const play = (next: boolean) => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setOpen(next);
    for (const a of moves.current) {
      if (still) {
        a.pause();
        a.currentTime = next ? TOTAL : 0;
      } else {
        a.updatePlaybackRate(next ? 1 : -1.25);
        a.play();
      }
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: opens once, when the page arrives
  useEffect(() => {
    if (!stage.current) return;
    moves.current = timeline(stage.current);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = setTimeout(() => play(true), still ? 0 : 500);
    return () => {
      clearTimeout(wait);
      for (const a of moves.current) a.cancel();
      moves.current = [];
    };
  }, []);

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <div className={s.heroText}>
        <h1 id="hero-title">One backpack, opened up</h1>
        <p>
          The Bramlow 32 is the only bag we make. Waxed canvas, a top that rolls shut, and every
          part of it can be replaced.
        </p>
        <ClothPicker name="hero-cloth" />
        <div className={s.heroBuy}>
          <a className={s.button} href="#buy">
            Choose yours, {pounds(BAG_PRICE)}
          </a>
        </div>
      </div>

      <div className={s.stage}>
        <svg
          ref={stage}
          viewBox="0 0 900 850"
          role="img"
          aria-label="The Bramlow 32 backpack with a sleeping bag, a jumper, a flask, a lunch tin, a map and a mug"
        >
          <g transform="translate(190 150)">
            <BagBack />
          </g>
          {OUT.map(({ id, Draw }) => (
            <g
              key={id}
              data-out={id}
              style={{ transform: `translateY(${INSIDE.y}px)` }}
              className={s.out}
            >
              <g style={{ transform: `translateX(${INSIDE.x}px) scale(0.55)` }}>
                <Draw />
              </g>
            </g>
          ))}
          <g transform="translate(190 150)">
            <BagFront />
          </g>
        </svg>
        <div className={s.stageNote}>
          <button type="button" className={s.quiet} onClick={() => play(!open)}>
            {open ? "Pack it all back in" : "Open the bag"}
          </button>
          <p>
            {open
              ? `Six things, ${litres(used)}. Room for ${CAPACITY - used} more.`
              : `Closed, with ${litres(used)} inside.`}
          </p>
        </div>
      </div>
    </section>
  );
}
