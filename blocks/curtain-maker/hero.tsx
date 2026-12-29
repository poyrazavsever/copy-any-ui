"use client";

import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import s from "./curtain-maker.module.css";
import { useOrder } from "./order";
import { Range } from "./range";
import { clear, type Pull, Room } from "./room";
import {
  CLOTHS,
  type Cloth,
  canBeSheer,
  clock,
  clothOf,
  LININGS,
  type LiningId,
  luminance,
  metresText,
  mix,
  PLEATS,
  type PleatId,
  pounds,
  quote,
  sun,
} from "./shop";

const REST = 0.46;
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The rings follow the hand, the hem follows the rings and swings once before it hangs. */
function useDrawnCloth() {
  const [goal, setGoal] = useState(REST);
  const [pull, setPull] = useState<Pull>({ top: REST, hem: REST, speed: 0 });
  const sim = useRef({ top: REST, topV: 0, hem: REST, hemV: 0, goal: REST, frame: 0, last: 0 });

  const run = useCallback(() => {
    const m = sim.current;
    if (m.frame) return;
    m.last = performance.now();
    const tick = (now: number) => {
      let left = Math.min(0.05, (now - m.last) / 1000);
      m.last = now;
      while (left > 0) {
        const dt = Math.min(left, 0.008);
        left -= dt;
        m.topV += ((m.goal - m.top) * 26 - m.topV * 10.2) * dt;
        m.top += m.topV * dt;
        m.hemV += ((m.top - m.hem) * 62 - (m.hemV - m.topV * 0.35) * 7) * dt;
        m.hem += m.hemV * dt;
      }
      const rest =
        Math.abs(m.goal - m.top) + Math.abs(m.top - m.hem) < 0.0008 &&
        Math.abs(m.topV) + Math.abs(m.hemV) < 0.002;
      if (rest) {
        m.top = m.goal;
        m.hem = m.goal;
        m.topV = 0;
        m.hemV = 0;
      }
      setPull({ top: m.top, hem: m.hem, speed: m.topV });
      m.frame = rest ? 0 : requestAnimationFrame(tick);
    };
    m.frame = requestAnimationFrame(tick);
  }, []);

  const drawTo = useCallback(
    (to: number) => {
      const m = sim.current;
      m.goal = Math.min(1, Math.max(0, to));
      setGoal(m.goal);
      if (still()) {
        m.top = m.goal;
        m.hem = m.goal;
        setPull({ top: m.goal, hem: m.goal, speed: 0 });
      } else run();
    },
    [run],
  );

  useEffect(() => {
    const m = sim.current;
    return () => {
      cancelAnimationFrame(m.frame);
      m.frame = 0;
    };
  }, []);

  return { goal, pull, drawTo, sim };
}

const PLEAT_LINES: Record<PleatId, string> = {
  pencil: "M4 3V21M9 3V21M14 3V21M19 3V21M24 3V21M29 3V21M34 3V21M39 3V21M2 9H41",
  pinch: "M4 3L8 10L12 3M8 3V21M18 3L22 10L26 3M22 3V21M32 3L36 10L40 3M36 3V21",
  wave: "M2 12C5 4 9 4 12 12S19 20 22 12S29 4 32 12S39 20 42 12",
};

export function Hero() {
  const { order, change } = useOrder();
  const { goal, pull, drawTo, sim } = useDrawnCloth();
  const [time, setTime] = useState(10);
  const [note, setNote] = useState("");
  const touched = useRef(false);

  // Once, after the page has settled: draw them a little, so the visitor sees what the page does.
  useEffect(() => {
    if (still()) return;
    const id = setTimeout(() => {
      if (!touched.current && !document.hidden) drawTo(0.66);
    }, 1100);
    return () => clearTimeout(id);
  }, [drawTo]);

  const draw = (to: number) => {
    touched.current = true;
    drawTo(to);
  };

  const sum = quote(order);
  const cloth = clothOf(order.cloth);
  const lining = LININGS[order.lining];
  const pleat = PLEATS[order.pleat];

  const open = clear(order.width, pull.top);
  const share = open + (1 - open) * lining.through;
  const light = Math.min(1, (share * sun(time).day) ** 0.4 * 1.15);
  const wall = mix("#33262f", "#d5cec6", light);
  const daytime = luminance(wall) > 0.2;
  const settled = clear(order.width, goal);
  const letIn = Math.round((settled + (1 - settled) * lining.through) * 100);

  const pickCloth = (next: Cloth) => {
    const heavy = order.lining === "sheer" && !canBeSheer(next);
    setNote(heavy ? `${next.name} is too dense for a sheer, so we set it to dim.` : "");
    change(heavy ? { cloth: next.id, lining: "dim" } : { cloth: next.id });
  };

  return (
    <section
      className={s.hero}
      aria-labelledby="cm-title"
      data-dark={!daytime}
      style={
        {
          "--room-wall": wall,
          "--room-skirt": mix("#40313b", "#e6e1db", light),
          "--room-floor": mix("#241820", "#a99a8d", light),
          "--room-gap": mix("#1b1118", "#94857a", light),
          "--room-frame": mix("#4b3b46", "#ffffff", light),
          "--room-line": mix("#160a13", "#34152f", light),
        } as CSSProperties
      }
    >
      <div className={s.words}>
        <h1 id="cm-title">Morning light, not all of it</h1>
        <p>Curtains and blinds made to measure in Osmerley, ready in ten working days.</p>
      </div>

      <div className={s.scene}>
        <Room
          order={order}
          pull={pull}
          time={time}
          light={light}
          onPull={(by, done) => {
            if (!done) draw(sim.current.goal + by);
          }}
        />
      </div>

      <div className={s.light}>
        <Range
          label="Time of day"
          text={clock(time)}
          min={6}
          max={21}
          step={0.25}
          value={time}
          onChange={setTime}
        />
        <Range
          label="Curtains drawn"
          text={`${Math.round(goal * 100)}%`}
          min={0}
          max={1}
          step={0.01}
          value={goal}
          onChange={draw}
        />
        <div className={s.lightRow}>
          <button type="button" onClick={() => draw(goal > 0.5 ? 0 : 1)}>
            {goal > 0.5 ? "Open them" : "Close them"}
          </button>
          <p>{sun(time).up < 0.001 ? "The sun is down" : `${letIn}% of daylight comes in`}</p>
        </div>
      </div>

      <div className={s.maker}>
        <div className={s.size}>
          <Range
            label="Pole width"
            text={`${order.width} cm`}
            min={100}
            max={320}
            step={5}
            value={order.width}
            onChange={(width) => change({ width })}
          />
          <Range
            label="Drop"
            text={`${order.drop} cm`}
            min={100}
            max={220}
            step={5}
            value={order.drop}
            onChange={(drop) => change({ drop })}
          />
        </div>

        <fieldset className={s.cloths}>
          <legend>
            {cloth.name}, {pounds(cloth.price)} a metre
          </legend>
          <div>
            {CLOTHS.map((c) => (
              <label key={c.id} title={c.name} style={{ "--cloth": c.colour } as CSSProperties}>
                <input
                  type="radio"
                  name="cm-cloth"
                  aria-label={c.name}
                  checked={order.cloth === c.id}
                  onChange={() => pickCloth(c)}
                />
                <i className={s.swatch} />
              </label>
            ))}
          </div>
        </fieldset>

        <div className={s.choices}>
          <fieldset className={s.choice}>
            <legend>Light through the cloth</legend>
            <div>
              {(Object.keys(LININGS) as LiningId[]).map((id) => (
                <label key={id}>
                  <input
                    type="radio"
                    name="cm-lining"
                    checked={order.lining === id}
                    disabled={id === "sheer" && !canBeSheer(cloth)}
                    onChange={() => {
                      setNote("");
                      change({ lining: id });
                    }}
                  />
                  <span>{LININGS[id].name}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className={s.choice}>
            <legend>Pleat</legend>
            <div>
              {(Object.keys(PLEATS) as PleatId[]).map((id) => (
                <label key={id}>
                  <input
                    type="radio"
                    name="cm-pleat"
                    checked={order.pleat === id}
                    onChange={() => change({ pleat: id })}
                  />
                  <span>
                    <svg viewBox="0 0 44 24" aria-hidden="true">
                      <path d={PLEAT_LINES[id]} />
                    </svg>
                    {PLEATS[id].name}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <p className={s.note} role="status">
            {note}
          </p>
        </div>

        <div className={s.sum}>
          <dl>
            <div>
              <dt>
                Cloth, {metresText(sum.metres)} at {pounds(cloth.price)}
              </dt>
              <dd>£{sum.clothSum.toFixed(2)}</dd>
            </div>
            <div>
              <dt>
                {order.lining === "sheer"
                  ? "No lining"
                  : `${lining.name} lining, ${metresText(sum.metres)} at ${pounds(lining.price)}`}
              </dt>
              <dd>£{sum.liningSum.toFixed(2)}</dd>
            </div>
            <div>
              <dt>
                {pleat.name} sewing, {sum.widths} widths at {pounds(pleat.make)}
              </dt>
              <dd>£{sum.makeSum.toFixed(2)}</dd>
            </div>
          </dl>
          <div className={s.total}>
            <p>
              <span>The pair, VAT included</span>
              <strong>£{sum.total.toFixed(2)}</strong>
            </p>
            <a className={s.button} href="#visit">
              Book a measuring visit
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
