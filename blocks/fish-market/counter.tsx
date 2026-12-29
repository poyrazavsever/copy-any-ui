"use client";

import { Minus, Plus } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { FishArt, Ice, Imprint } from "./art";
import s from "./fish-market.module.css";
import { lineCost, MAX_PEOPLE, useParcel } from "./parcel";
import { byId, type FishId, pounds, weight } from "./shop";

type Pose = { x: number; y: number; width: number; turn: number };

/** Where an element is on screen this very moment, also in the middle of a slide. */
function poseOf(el: HTMLElement): Pose {
  const box = el.getBoundingClientRect();
  const m = new DOMMatrix(getComputedStyle(el).transform);
  return {
    x: box.left + box.width / 2,
    y: box.top + box.height / 2,
    width: el.offsetWidth * Math.hypot(m.a, m.b),
    turn: (Math.atan2(m.b, m.a) * 180) / Math.PI,
  };
}

/** Slide an element from an old pose to the place where it now lives. */
function slide(el: HTMLElement, from: Pose, flick: boolean) {
  for (const a of el.getAnimations()) a.cancel();
  const home = poseOf(el);
  const dx = from.x - home.x;
  const dy = from.y - home.y;
  const size = from.width / home.width;
  const side = dx > 0 ? -1 : 1;
  const steps = 40;
  const frames = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    // The flick: a short pull back against the slide, with the tail swinging out.
    const wind = flick ? 0.16 : 0;
    const back = t < wind ? Math.sin((t / wind) * Math.PI * 0.5) : Math.max(0, 1 - (t - wind) * 7);
    const q = Math.max(0, (t - wind) / (1 - wind));
    const glide = 1 - (1 - q) ** 4;
    const drop = 1 - (1 - q) ** 3;
    const swing = Math.sin(q * Math.PI * 3) * (1 - q) ** 2 * (flick ? 15 : 6);
    const x = dx * (1 - glide) - (flick ? side * back * 20 : 0);
    const y = dy * (1 - drop);
    const k = size + (1 - size) * drop;
    const turn = from.turn * (1 - q) + side * (swing - (flick ? back * 9 : 0));
    return { transform: `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${k})` };
  });
  el.animate(frames, { duration: flick ? 950 : 620, easing: "linear" });
}

const LEFT: FishId[] = ["bass", "bream", "mackerel"];
const RIGHT: FishId[] = ["squid", "mullet", "sardine"];

export function Counter() {
  const { now, setNow, add } = useParcel();
  const fish = byId(now.id);
  const cut = fish.cuts[now.cut];
  const spots = useRef<Partial<Record<FishId, HTMLSpanElement | null>>>({});
  const paper = useRef<HTMLSpanElement>(null);
  const tray = useRef<HTMLDivElement>(null);
  const flight = useRef<{ out: Pose; back: Pose; old: FishId } | null>(null);
  const [touched, setTouched] = useState(false);
  const [added, setAdded] = useState("");

  const pick = (id: FishId) => {
    const spot = spots.current[id];
    if (id !== now.id && spot && paper.current) {
      flight.current = { out: poseOf(spot), back: poseOf(paper.current), old: now.id };
      setTouched(true);
      setAdded("");
      setNow({ id });
    }
    if (matchMedia("(max-width: 900px)").matches) {
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      tray.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    }
  };

  useLayoutEffect(() => {
    const f = flight.current;
    flight.current = null;
    if (!f || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const old = spots.current[f.old];
    const next = spots.current[now.id];
    if (next) for (const a of next.getAnimations()) a.cancel();
    if (paper.current) slide(paper.current, f.out, true);
    if (old) slide(old, f.back, false);
  }, [now.id]);

  const place = (id: FishId) => {
    const f = byId(id);
    return (
      <button
        key={id}
        type="button"
        className={s.spot}
        data-fish={id}
        aria-pressed={id === now.id}
        aria-label={`${f.name}, ${pounds(f.price)} a kilo`}
        onClick={() => pick(id)}
      >
        <span className={s.bed}>
          <Imprint id={id} className={s.imprint} />
          <span
            className={s.lying}
            ref={(el) => {
              spots.current[id] = el;
            }}
          >
            <FishArt id={id} />
          </span>
        </span>
        <span className={s.tag}>
          <span>{f.name}</span>
          <b>{pounds(f.price)}</b>
        </span>
      </button>
    );
  };

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <div className={s.iceWrap}>
        <Ice className={s.ice} />
        <h1 id="hero-title">What came in this morning</h1>
        <p className={s.intro}>
          Thursday 15 October, landed at Polgarrow before six. Prices are for a kilo. Pick one and
          we clean it the way you ask.
        </p>
        <div className={s.field}>
          <div className={s.group}>{LEFT.map(place)}</div>
          {place("turbot")}
          <div className={s.group}>{RIGHT.map(place)}</div>
        </div>
      </div>

      <div className={s.tray} ref={tray} data-touched={touched || undefined}>
        <div className={s.sheet}>
          <span className={s.paper} />
          <span className={s.landed} data-fish={now.id} ref={paper}>
            <FishArt id={now.id} />
          </span>
        </div>

        <div className={s.facts} key={now.id} aria-live="polite">
          <h2>{fish.name}</h2>
          <p className={s.perKilo}>{pounds(fish.price)} a kilo</p>
          <dl>
            <div>
              <dt>Caught</dt>
              <dd>{fish.caught}</dd>
            </div>
            <div>
              <dt>Cook it</dt>
              <dd>{cut.cook}</dd>
            </div>
          </dl>
        </div>

        <div className={s.choose}>
          <fieldset className={s.cuts}>
            <legend>Cleaned your way, no charge</legend>
            <div>
              {fish.cuts.map((c, i) => (
                <label key={c.name}>
                  <input
                    type="radio"
                    name="fm-cut"
                    checked={i === now.cut}
                    onChange={() => {
                      setNow({ cut: i });
                      setAdded("");
                    }}
                  />
                  <span>{c.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className={s.people}>
            <div className={s.stepper}>
              <button
                type="button"
                aria-label="One person fewer"
                disabled={now.people === 1}
                onClick={() => setNow({ people: Math.max(1, now.people - 1) })}
              >
                <Minus size={20} aria-hidden="true" />
              </button>
              <output aria-live="polite">
                {now.people} {now.people === 1 ? "person" : "people"}
              </output>
              <button
                type="button"
                aria-label="One person more"
                disabled={now.people === MAX_PEOPLE}
                onClick={() => setNow({ people: Math.min(MAX_PEOPLE, now.people + 1) })}
              >
                <Plus size={20} aria-hidden="true" />
              </button>
            </div>
            <p>
              {fish.grams} g each,
              <br />
              {weight(fish.grams * now.people)} whole
            </p>
          </div>
          <button
            type="button"
            className={s.add}
            onClick={() => {
              add(now);
              setAdded(`${fish.name} is in your parcel.`);
            }}
          >
            Add to parcel <b>{pounds(lineCost(now))}</b>
          </button>
          <p className={s.added} role="status">
            {added && (
              <>
                {added} <a href="#parcel">Choose a pickup time</a>
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
