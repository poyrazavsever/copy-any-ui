"use client";

import { useEffect, useRef, useState } from "react";
import { FEEL, firmness, HEATS, ideal, POSES, reason, type Sleeper, WEIGHTS } from "./data";
import { draw, type Vector, vector } from "./geometry";
import s from "./mattress-shop.module.css";
import { useShop } from "./shop";

const aim = (p: Sleeper) => vector(p.pose, p.weight, firmness(p) - ideal(p), firmness(p));

/** Springs a drawing vector towards its target and hands every frame to paint. */
function useSpring(target: Vector, paint: (v: Vector) => void, hello = false) {
  const now = useRef<Vector>([...target]);
  const speed = useRef<Vector>([0, 0, 0, 0, 0, 0]);
  const goal = useRef(target);
  const frame = useRef(0);
  const painter = useRef(paint);
  painter.current = paint;

  const start = useRef(() => {
    if (frame.current) return;
    let last = performance.now();
    const tick = (time: number) => {
      let left = Math.min(0.05, (time - last) / 1000);
      last = time;
      while (left > 0) {
        const dt = Math.min(left, 1 / 120);
        left -= dt;
        for (let i = 0; i < 6; i++) {
          // Turning over is calm; sinking in has a little life left in it.
          const [k, c] = i < 4 ? [70, 16] : [58, 9.5];
          speed.current[i] += (k * (goal.current[i] - now.current[i]) - c * speed.current[i]) * dt;
          now.current[i] += speed.current[i] * dt;
        }
      }
      const moving = now.current.some(
        (n, i) => Math.abs(n - goal.current[i]) > 0.002 || Math.abs(speed.current[i]) > 0.01,
      );
      if (!moving) now.current = [...goal.current];
      painter.current(now.current);
      frame.current = moving ? requestAnimationFrame(tick) : 0;
    };
    frame.current = requestAnimationFrame(tick);
  });

  const key = target.join();
  useEffect(() => {
    goal.current = key.split(",").map(Number) as Vector;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      now.current = [...goal.current];
      painter.current(now.current);
    } else start.current();
  }, [key]);

  useEffect(() => {
    // One breath after opening: the body lifts off and settles in again.
    const timer =
      hello && !matchMedia("(prefers-reduced-motion: reduce)").matches
        ? setTimeout(() => {
            speed.current[4] += 16;
            start.current();
          }, 900)
        : undefined;
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [hello]);
}

function Stage() {
  const { people, two, active, change } = useShop();
  const me = people[active];
  const other = people[1 - active] ?? me;
  const svg = useRef<SVGSVGElement>(null);
  const [first] = useState(() => draw(aim(me)));

  const set = (name: string, values: Record<string, string | number>) => {
    const node = svg.current?.querySelector(`[data-part="${name}"]`);
    for (const key in values) node?.setAttribute(key, String(values[key]));
  };
  useSpring(
    aim(me),
    (v) => {
      const d = draw(v);
      for (const part of ["body", "spine", "straight", "cover", "upper", "lower"] as const)
        set(part, { d: d[part] });
      set("straight", { opacity: Math.min(1, Math.max(0, (d.bend - 4) / 12)) });
      set("head", d.head);
      set("pillow", d.pillow);
    },
    true,
  );
  useSpring(aim(other), (v) => {
    const d = draw(v);
    set("body2", { d: d.body });
    set("head2", d.head);
  });

  const firm = firmness(me);
  const best = ideal(me);
  return (
    <div className={s.stage}>
      <svg
        ref={svg}
        className={s.cut}
        viewBox="0 60 1200 430"
        role="img"
        aria-label={`A sleeper on their ${me.pose} on a mattress cut open. ${
          firm === best
            ? "Shoulder and hip sink in and the spine is straight."
            : firm > best
              ? "The bed is too firm and the spine bends at the waist."
              : "The bed is too soft and the spine sags at the hip."
        }`}
      >
        <defs>
          <linearGradient
            id="ms-body"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="90"
            x2="0"
            y2="350"
          >
            <stop offset="0" stopColor="#7c9ae6" />
            <stop offset="1" stopColor="#33509f" />
          </linearGradient>
        </defs>
        <g className={two ? s.partner : s.partnerAway} transform="translate(46 -6)">
          <ellipse data-part="head2" cx="168" rx="66" {...first.head} />
          <path data-part="body2" d={first.body} />
        </g>
        <path data-part="cover" d={first.cover} fill="#fff4e4" />
        <path data-part="upper" d={first.upper} fill="#f9b98a" />
        <path data-part="lower" d={first.lower} fill="#a8bff0" />
        <rect x="-3000" y="398" width="7200" height="92" fill="#e4ecfc" />
        <rect data-part="pillow" x="82" width="196" rx="26" fill="#fff4e4" {...first.pillow} />
        <g fill="url(#ms-body)">
          <ellipse data-part="head" cx="168" rx="66" {...first.head} />
          <path data-part="body" d={first.body} />
        </g>
        <path data-part="straight" d={first.straight} className={s.straight} opacity="0" />
        <path data-part="spine" d={first.spine} className={s.spine} />
      </svg>
      <fieldset className={s.scale}>
        <legend className={s.hidden}>Try a firmness, 1 is soft and 5 is very firm</legend>
        <span aria-hidden="true">Soft</span>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n}>
            <input
              type="radio"
              name="firmness"
              checked={firm === n}
              onChange={() => change({ pick: n === best ? null : n })}
            />
            <b>
              {n}
              {n === best && <i className={s.hidden}>, our advice</i>}
            </b>
          </label>
        ))}
        <span aria-hidden="true">Firm</span>
      </fieldset>
    </div>
  );
}

function Choice<T extends string | number>(props: {
  legend: string;
  name: string;
  options: { id: T; label: string }[];
  value: T;
  onPick: (id: T) => void;
}) {
  return (
    <fieldset className={s.choice}>
      <legend>{props.legend}</legend>
      <div>
        {props.options.map((o) => (
          <label key={o.id}>
            <input
              type="radio"
              name={props.name}
              checked={props.value === o.id}
              onChange={() => props.onPick(o.id)}
            />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Hero() {
  const { people, two, active, setTwo, setActive, change, wantsSplit } = useShop();
  const me = people[active];
  const firm = firmness(me);
  const whose = two ? `${active ? "Right" : "Left"}: ${firm}` : `Firmness ${firm}`;
  return (
    <section className={s.hero} aria-labelledby="ms-title">
      <h1 id="ms-title">
        Lie down for <span>ten minutes</span>
      </h1>
      <p className={s.intro}>
        Tell us how you sleep and we will tell you how firm your bed should be. Then come and lie on
        it.
      </p>
      <Stage />
      <div className={s.result} aria-live="polite">
        <p className={s.verdict}>
          {whose}, {FEEL[firm]}
        </p>
        <p>{reason(me)}</p>
      </div>
      <div className={s.questions}>
        <Choice
          legend="I sleep on my"
          name="pose"
          options={POSES}
          value={me.pose}
          onPick={(pose) => change({ pose, pick: null })}
        />
        <Choice
          legend="I weigh, in kg"
          name="weight"
          options={WEIGHTS}
          value={me.weight}
          onPick={(weight) => change({ weight, pick: null })}
        />
        <Choice
          legend="At night I am"
          name="heat"
          options={HEATS}
          value={me.heat}
          onPick={(heat) => change({ heat })}
        />
        <Choice
          legend="The bed is for"
          name="count"
          options={[
            { id: 1, label: "One" },
            { id: 2, label: "Two" },
          ]}
          value={two ? 2 : 1}
          onPick={(n) => {
            setTwo(n === 2);
            setActive(n === 2 ? 1 : 0);
          }}
        />
        {two && (
          <div className={s.sides}>
            <fieldset>
              <legend className={s.hidden}>Whose side are you answering for?</legend>
              {people.map((p, i) => (
                <label key={i ? "right" : "left"}>
                  <input
                    type="radio"
                    name="who"
                    checked={active === i}
                    onChange={() => setActive(i)}
                  />
                  <span>
                    {i ? "Right side" : "Left side"} <b>{firmness(p)}</b>
                  </span>
                </label>
              ))}
            </fieldset>
            <p>
              {wantsSplit
                ? "Two firmnesses in one bed. We split it down the middle, under one cover."
                : "You both need the same firmness, so there is nothing to split."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
