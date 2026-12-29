"use client";

import { X } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { FIRST, useBar } from "./bar";
import s from "./fruit-juice.module.css";
import { FruitHalf } from "./fruits";
import {
  BY_KEY,
  FRUIT,
  type FruitKey,
  facts,
  MAX_PARTS,
  pounds,
  rgb,
  SIZES,
  sizeOf,
  taste,
  YOGHURT,
} from "./juice";
import { Liquid, SLOTS, stillLayer, stillTop } from "./liquid";

const FLIGHT = 700;
const DROPS = [-62, -38, -14, 12, 36, 60];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** What the server paints: the opening mix, topmost layer first. */
const STILL = Array.from({ length: SLOTS }, (_, slot) => {
  const index = FIRST.length - 1 - slot;
  return index >= 0
    ? { slot, d: stillLayer(index), fill: BY_KEY[FIRST[index].key].juice }
    : { slot, d: "", fill: "none" };
});

export function Mixer() {
  const bar = useBar();
  const { parts, keys, blended, juice, size, yoghurt } = bar;
  const hero = useRef<HTMLElement>(null);
  const glass = useRef<SVGSVGElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const layers = useRef<(SVGPathElement | null)[]>([]);
  const top = useRef<SVGPathElement>(null);
  const drops = useRef<SVGGElement>(null);
  const liquid = useRef<Liquid | null>(null);
  const frame = useRef(0);
  const waits = useRef(new Map<number, number>());
  const timers = useRef(new Set<number>());
  const [note, setNote] = useState("");

  /** Runs only while something moves, then stops by itself. */
  const run = useRef(() => {
    if (frame.current) return;
    let before = performance.now();
    const tick = (now: number) => {
      const juiceNow = liquid.current;
      if (!juiceNow) return;
      let left = Math.min(0.05, (now - before) / 1000);
      before = now;
      let busy = true;
      while (left > 0) {
        busy = juiceNow.step(Math.min(left, 1 / 120));
        left -= 1 / 120;
      }
      juiceNow.draw();
      frame.current = busy ? requestAnimationFrame(tick) : 0;
    };
    frame.current = requestAnimationFrame(tick);
  });

  useEffect(() => {
    const paths = layers.current.filter((p) => p !== null);
    if (!top.current || paths.length < SLOTS) return;
    liquid.current = new Liquid(paths, top.current);
    const pending = timers.current;
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      liquid.current = null;
      for (const t of pending) clearTimeout(t);
    };
  }, []);

  const fresh = useRef(true);
  useEffect(() => {
    const now = liquid.current;
    if (!now) return;
    const jump = fresh.current || calm();
    fresh.current = false;
    now.sync(
      parts.map((p) => ({
        id: p.id,
        colour: rgb(BY_KEY[p.key].juice),
        wait: waits.current.get(p.id) ?? 0,
      })),
      rgb(juice),
      blended,
      jump,
    );
    if (jump) now.draw();
    else run.current();
  }, [parts, juice, blended]);

  function splash(side: number) {
    const now = liquid.current;
    if (!now || !drops.current) return;
    now.kick(side);
    run.current();
    const y = now.surface;
    [...drops.current.children].forEach((drop, i) => {
      const x = DROPS[i];
      const lift = 70 + ((i * 37) % 50);
      drop.animate(
        Array.from({ length: 9 }, (_, k) => {
          const t = k / 8;
          return {
            transform: `translate(${160 + x * (0.35 + t)}px, ${y - lift * 4 * t * (1 - t)}px) scale(${1 - t * 0.6})`,
            opacity: t < 0.85 ? 1 : 0,
          };
        }),
        { duration: 520, easing: "linear" },
      );
    });
  }

  /** The half leaves the counter, tops out over the rim and falls in under its own weight. */
  function throwIn(key: FruitKey, button: HTMLElement) {
    const half = button.querySelector("svg");
    if (!half || !sky.current || !glass.current || !hero.current) return;
    const room = hero.current.getBoundingClientRect();
    const from = half.getBoundingClientRect();
    const to = glass.current.getBoundingClientRect();
    const x0 = from.left - room.left;
    const y0 = from.top - room.top;
    const x1 = to.left + to.width / 2 - from.width / 2 - room.left;
    const y1 = to.top + to.height * 0.52 - from.height / 2 - room.top;
    const peak = Math.max(to.top - room.top - from.height * 0.9, 4);
    const rise = Math.sqrt(Math.max(1, y0 - peak));
    const mid = rise / (rise + Math.sqrt(Math.max(1, y1 - peak)));
    const turn = x1 > x0 ? 1 : -1;

    const flyer = half.cloneNode(true) as SVGElement;
    flyer.setAttribute("class", s.flyer);
    flyer.style.width = `${from.width}px`;
    sky.current.append(flyer);
    const flight = flyer.animate(
      Array.from({ length: 25 }, (_, i) => {
        const t = i / 24;
        const p = t < mid ? 1 - t / mid : (t - mid) / (1 - mid);
        const y = peak + ((t < mid ? y0 : y1) - peak) * p * p;
        const sink = Math.max(0, (t - 0.88) / 0.12);
        return {
          transform: `translate(${x0 + (x1 - x0) * Math.min(1, t * 1.12)}px, ${y}px) rotate(${turn * 250 * t}deg) scale(${1 - sink * 0.45})`,
          opacity: 1 - sink,
        };
      }),
      { duration: FLIGHT },
    );
    flight.finished.finally(() => flyer.remove()).catch(() => {});
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      splash(turn);
    }, FLIGHT * 0.86);
    timers.current.add(timer);
    waits.current.set(bar.next, (FLIGHT * 0.86) / 1000);
    setNote(`${BY_KEY[key].name} added.`);
  }

  const full = parts.length >= MAX_PARTS;

  function add(key: FruitKey, button: HTMLElement) {
    if (full) {
      setNote("Five parts is a full glass. Tap a name beside the glass to take one out.");
      if (!calm()) {
        liquid.current?.kick(1, 0.7);
        run.current();
      }
      return;
    }
    if (calm()) setNote(`${BY_KEY[key].name} added.`);
    else throwIn(key, button);
    bar.add(key);
  }

  const shape = sizeOf(size);
  const price = shape.pence + (yoghurt ? YOGHURT : 0);
  const { kcal, sugars } = facts(keys, size, yoghurt);
  const each = blended && parts.length ? 1 / parts.length : 0.2;

  function main() {
    if (bar.isSaved || parts.length === 0) return;
    if (blended) {
      bar.save();
      setNote("Saved as your number 7.");
      return;
    }
    bar.blend();
    setNote("Blended.");
    const box = glass.current?.getBoundingClientRect();
    if (box && box.top < 0)
      glass.current?.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" });
  }

  return (
    <section className={s.hero} ref={hero} aria-labelledby="mix-title" id="mix">
      <div className={s.title}>
        <h1 id="mix-title">
          <span>Three of these,</span> <span>one of those.</span>
        </h1>
        <p>
          A juice bar in Brindlecote, two kiosks. Pick up to five parts and the page turns the
          colour of your glass.
        </p>
      </div>

      <div className={s.stand}>
        <div
          className={s.glassBox}
          style={{ "--size": shape.scale } as CSSProperties}
          data-blended={blended}
        >
          <svg
            ref={glass}
            className={s.glass}
            viewBox="0 0 320 440"
            role="img"
            aria-label={
              parts.length
                ? `A ${shape.name.toLowerCase()} glass, ${blended ? "blended" : "in layers"}: ${keys.map((k) => BY_KEY[k].name.toLowerCase()).join(", ")}`
                : "An empty glass"
            }
          >
            <clipPath id="fj-inside">
              <path d="M22 10H298L262 382Q260.600 396 246 396H74Q59.400 396 58 382Z" />
            </clipPath>
            <path className={s.straw} d="M196 330L232 -22" />
            <path
              className={s.pane}
              d="M22 10H298L262 382Q260.600 396 246 396H74Q59.400 396 58 382Z"
            />
            <g clipPath="url(#fj-inside)">
              {STILL.map((l) => (
                <path
                  key={l.slot}
                  ref={(el) => {
                    layers.current[l.slot] = el;
                  }}
                  d={l.d}
                  fill={l.fill}
                />
              ))}
              <path ref={top} className={s.surface} d={stillTop(FIRST.length)} />
            </g>
            <path className={s.shine} d="M58 60L83 340" />
            <path className={s.wall} d="M16 6L55 408Q57 432 80 432H240Q263 432 265 408L304 6" />
            <g ref={drops} fill={juice}>
              {DROPS.map((x) => (
                <circle key={x} r="7" opacity="0" />
              ))}
            </g>
          </svg>
          <ul className={s.labels} aria-label="In the glass, from the bottom up">
            {parts.map((p, i) => (
              <li
                key={p.id}
                style={
                  {
                    "--at": (i + 0.5) * each,
                    "--wait": `${waits.current.get(p.id) ?? 0}s`,
                  } as CSSProperties
                }
              >
                <button
                  type="button"
                  onClick={() => {
                    bar.remove(p.id);
                    setNote(`${BY_KEY[p.key].name} taken out.`);
                  }}
                  aria-label={`Take out ${BY_KEY[p.key].name.toLowerCase()}, part ${i + 1}`}
                >
                  {BY_KEY[p.key].name}
                  <X size={16} strokeWidth={2.5} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={s.panel}>
        <fieldset className={s.sizes}>
          <legend className={s.hidden}>Size</legend>
          {SIZES.map((x) => (
            <label key={x.key}>
              <input
                type="radio"
                name="size"
                value={x.key}
                checked={size === x.key}
                onChange={() => bar.setSize(x.key)}
              />
              <span>
                <b>{x.name}</b>
                {x.ml} ml
              </span>
            </label>
          ))}
        </fieldset>
        <div className={s.pay}>
          <p className={s.price}>{pounds(price)}</p>
          <button
            type="button"
            className={s.main}
            onClick={main}
            aria-disabled={parts.length === 0 || bar.isSaved}
          >
            {bar.isSaved ? "Saved as number 7" : blended ? "Save as your number 7" : "Blend it"}
          </button>
        </div>
        <label className={s.switch}>
          <input
            type="checkbox"
            role="switch"
            aria-checked={yoghurt}
            checked={yoghurt}
            onChange={(e) => bar.setYoghurt(e.target.checked)}
          />
          <i aria-hidden="true" />
          <span>Make it a smoothie, with yoghurt (milk), {pounds(YOGHURT)}</span>
        </label>
        <p className={s.facts}>
          {parts.length === 0
            ? "Nothing in the glass yet. Start with whatever looks good."
            : bar.isSaved
              ? "Say “my number 7” and show this page at either kiosk. We will make the same glass."
              : `${taste(keys)} About ${kcal} kcal and ${sugars} g of sugars, ${yoghurt ? "from the fruit and the milk" : "all from what you picked"}.`}
        </p>
      </div>

      <div className={s.counter}>
        <ul>
          {FRUIT.map((f) => {
            const count = keys.filter((k) => k === f.key).length;
            return (
              <li key={f.key}>
                <button
                  type="button"
                  onClick={(e) => add(f.key, e.currentTarget)}
                  aria-disabled={full}
                  aria-label={`Add ${f.name.toLowerCase()}${count ? `, ${count} in the glass` : ""}`}
                >
                  <FruitHalf name={f.key} />
                  <span className={s.fruitName}>{f.name}</span>
                  <b className={s.count} data-on={count > 0}>
                    {count || ""}
                  </b>
                </button>
              </li>
            );
          })}
        </ul>
        <p className={s.tip}>
          {full
            ? "That is five parts, a full glass. Tap a name beside it to take one out."
            : `Tap a half to add a part. ${MAX_PARTS - parts.length} to go. We press until the glass is full, so you pay by size.`}
        </p>
      </div>

      <div className={s.sky} ref={sky} aria-hidden="true" />
      <p className={s.hidden} role="status">
        {note}
      </p>
    </section>
  );
}
