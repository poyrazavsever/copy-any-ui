"use client";

import { Minus, Plus } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { InCounter, Pile } from "./art";
import s from "./butcher-counter.module.css";
import { cutLine, hourText, useOrder } from "./order";
import { CUTS, gramsOf, pounds, priceOf, sizeText, weight } from "./shop";

const START = gramsOf(CUTS[0], CUTS[0].start, CUTS[0].pieces);
const TICKS = Array.from({ length: 41 }, (_, i) => i * 100);
const KILOS = [0, 1, 2, 3, 4];

/** The dial runs from 0 to 4 kg over 300 degrees. */
const angle = (grams: number) => -150 + (grams / 1000) * 75;
const dip = (grams: number) => Math.max(0, grams) / 400;

export function Counter() {
  const { cut, pick } = useOrder();
  return (
    <section className={s.counter} aria-labelledby="counter-title">
      <h1 id="counter-title">Say how thick. We cut it.</h1>
      <p className={s.where}>
        Family butcher, 14 Tanner Row, Wexcombe. Tuesday to Friday 8:00 to 17:30, Saturday 7:30 to
        14:00.
      </p>
      <ul className={s.shelf}>
        {CUTS.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              className={s.cut}
              aria-pressed={c.id === cut.id}
              onClick={(e) => pick(c.id, e.currentTarget.querySelector("svg"))}
            >
              <InCounter id={c.id} />
              <span className={s.sign}>
                <span>{c.name}</span>
                <span className={s.signPrice}>
                  <b>{pounds(c.perKilo)}</b> a kilo
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className={s.apron} aria-hidden="true" />
    </section>
  );
}

/** The needle is a damped spring; weight and price are read from it while it swings. */
function useScale() {
  const { cut, size, pieces, picks, origin } = useOrder();
  const grams = gramsOf(cut, size, pieces);
  const panel = useRef<HTMLElement>(null);
  const needle = useRef<SVGGElement>(null);
  const pan = useRef<SVGGElement>(null);
  const load = useRef<SVGGElement>(null);
  const price = useRef<HTMLParagraphElement>(null);
  const reading = useRef<HTMLParagraphElement>(null);
  const sim = useRef({
    x: START,
    v: 0,
    target: START,
    goal: START,
    rate: CUTS[0].perKilo,
    nextRate: CUTS[0].perKilo,
    flying: false,
    frame: 0,
    last: 0,
  });

  const show = useRef(() => {
    const { x, rate } = sim.current;
    const read = Math.max(0, Math.round(x));
    if (needle.current) needle.current.style.transform = `rotate(${angle(Math.max(-60, x))}deg)`;
    if (pan.current) pan.current.style.transform = `translateY(${dip(x)}px)`;
    if (price.current) price.current.textContent = pounds(priceOf(read, rate));
    if (reading.current) reading.current.textContent = weight(read);
  });

  const run = useRef(() => {
    const m = sim.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      m.x = m.target;
      m.v = 0;
      show.current();
      return;
    }
    if (m.frame) return;
    m.last = performance.now();
    const step = (t: number) => {
      let left = Math.min(0.05, Math.max(0, (t - m.last) / 1000));
      m.last = t;
      while (left > 0) {
        const dt = Math.min(left, 1 / 240);
        m.v += ((m.target - m.x) * 100 - m.v * 8) * dt;
        m.x += m.v * dt;
        left -= dt;
      }
      if (Math.abs(m.target - m.x) < 3 && Math.abs(m.v) < 40) {
        m.x = m.target;
        m.v = 0;
        m.frame = 0;
      } else {
        m.frame = requestAnimationFrame(step);
      }
      show.current();
    };
    m.frame = requestAnimationFrame(step);
  });

  useLayoutEffect(() => {
    const g = load.current;
    if (!picks || !g || !panel.current) return;
    const m = sim.current;
    const land = () => {
      m.flying = false;
      m.rate = m.nextRate;
      m.target = m.goal;
      run.current();
    };
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stacked = matchMedia("(max-width: 1099px)").matches;
    const from = origin.current?.getBoundingClientRect();
    if (stacked || !from) {
      panel.current.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    }
    if (calm) {
      m.flying = false;
      return;
    }
    m.flying = true;
    m.target = 0;
    run.current();

    const to = g.getBoundingClientRect();
    const unit = g.ownerSVGElement?.getScreenCTM()?.a ?? 1;
    const beside = `translate(-150px, -10px) scale(1)`;
    const start =
      stacked || !from
        ? "translate(-460px, -10px) scale(1)"
        : `translate(${(from.left + from.width / 2 - to.left - to.width / 2) / unit}px, ${
            (from.top + from.height / 2 - to.top - to.height / 2) / unit
          }px) scale(${from.width / to.width})`;
    const fly = g.animate(
      [
        { transform: start, easing: "cubic-bezier(0.45, 0, 0.35, 1)" },
        { transform: beside, offset: 0.52, easing: "cubic-bezier(0.15, 0.6, 0.3, 1)" },
        { transform: "none" },
      ],
      { duration: 760, delay: stacked || !from ? 320 : 0, fill: "backwards" },
    );
    const timer = setTimeout(land, stacked || !from ? 740 : 420);
    return () => {
      clearTimeout(timer);
      fly.cancel();
    };
  }, [picks, origin]);

  useEffect(() => {
    const m = sim.current;
    m.goal = grams;
    m.nextRate = cut.perKilo;
    if (m.flying) return;
    m.rate = cut.perKilo;
    m.target = grams;
    run.current();
  }, [grams, cut.perKilo]);

  // One small swing when the page opens, and no frames left behind when it closes.
  useEffect(() => {
    const m = sim.current;
    m.v = 2600;
    run.current();
    return () => {
      cancelAnimationFrame(m.frame);
      m.frame = 0;
    };
  }, []);

  return { panel, needle, pan, load, price, reading, grams };
}

export function Scale() {
  const order = useOrder();
  const { cut, size, pieces, cook, setSize, setPieces, setCook, days, day, hours, hour } = order;
  const { panel, needle, pan, load, price, reading, grams } = useScale();
  const [added, setAdded] = useState("");
  const pence = priceOf(grams, cut.perKilo);
  const now = `${cut.id}-${size}-${pieces}-${cook}`;

  return (
    <section className={s.panel} ref={panel} id="scale" aria-label={`Order ${cut.name}`}>
      <div className={s.weighing}>
        <svg className={s.scale} viewBox="0 0 380 424" aria-hidden="true">
          <g ref={pan} style={{ transform: `translateY(${dip(START)}px)` }}>
            <rect x="180" y="142" width="20" height="50" className={s.steel} />
            <g transform="translate(190 130)">
              <g ref={load} className={s.load}>
                <Pile cut={cut} size={size} pieces={pieces} />
              </g>
            </g>
            <path d="M12 128h356l-14 16a8 8 0 0 1-6 3H32a8 8 0 0 1-6-3Z" className={s.pan} />
          </g>
          <path d="M92 408 116 340h148l24 68Z" className={s.casing} />
          <rect x="72" y="404" width="236" height="16" rx="3" className={s.casing} />
          <circle cx="190" cy="284" r="118" className={s.casing} />
          <circle cx="190" cy="284" r="103" className={s.face} />
          <g transform="translate(190 284)">
            {TICKS.map((g) => (
              <line
                key={g}
                y1="-96"
                y2={g % 500 ? -90 : -83}
                transform={`rotate(${angle(g)})`}
                className={g % 500 ? s.tick : s.tickBold}
              />
            ))}
            {KILOS.map((k) => (
              <text
                key={k}
                transform={`rotate(${angle(k * 1000)}) translate(0 -64) rotate(${-angle(k * 1000)})`}
                y="8"
                className={s.numeral}
              >
                {k}
              </text>
            ))}
            <text y="66" className={s.kg}>
              kg
            </text>
            <g ref={needle} style={{ transform: `rotate(${angle(START)}deg)` }}>
              <path d="M-4 24-1.5-90h3L4 24Z" className={s.needle} />
            </g>
            <circle r="9" className={s.needle} />
          </g>
        </svg>
        <div className={s.readout}>
          <h2>{cut.name}</h2>
          <div aria-hidden="true">
            <p className={s.price} ref={price}>
              {pounds(priceOf(START, CUTS[0].perKilo))}
            </p>
            <p className={s.grams} ref={reading}>
              {weight(START)}
            </p>
          </div>
          <p className={s.rate}>at {pounds(cut.perKilo)} a kilo</p>
          <p className={s.hidden} aria-live="polite">
            {weight(grams)}, {pounds(pence)}
          </p>
        </div>
      </div>

      <div className={s.controls}>
        <div className={s.two}>
          <div className={s.field}>
            <label htmlFor="bc-size">
              {cut.question} <output htmlFor="bc-size">{sizeText(cut, size)}</output>
            </label>
            <input
              id="bc-size"
              type="range"
              min={cut.min}
              max={cut.max}
              step={cut.step}
              value={size}
              aria-valuetext={sizeText(cut, size)}
              style={
                {
                  "--at": `${((size - cut.min) / (cut.max - cut.min)) * 100}%`,
                } as React.CSSProperties
              }
              onChange={(e) => setSize(Number(e.target.value))}
            />
          </div>
          <fieldset className={s.field}>
            <legend>Pieces</legend>
            <div className={s.stepper}>
              <button
                type="button"
                aria-label="One piece less"
                disabled={pieces <= 1}
                onClick={() => setPieces(pieces - 1)}
              >
                <Minus size={20} aria-hidden="true" />
              </button>
              <output>{pieces}</output>
              <button
                type="button"
                aria-label="One piece more"
                disabled={pieces >= cut.most}
                onClick={() => setPieces(pieces + 1)}
              >
                <Plus size={20} aria-hidden="true" />
              </button>
            </div>
          </fieldset>
        </div>

        <fieldset className={s.field}>
          <legend>How you will cook it</legend>
          <div className={s.cooks}>
            {cut.cooks.map((c, i) => (
              <label key={c.name}>
                <input
                  type="radio"
                  name="bc-cook"
                  checked={i === cook}
                  onChange={() => setCook(i)}
                />
                <span>{c.name}</span>
              </label>
            ))}
          </div>
          <p className={s.advice}>{cut.cooks[cook].how(size)}</p>
        </fieldset>

        <div className={s.pickup}>
          <div className={s.field}>
            <label htmlFor="bc-day">Collect on</label>
            <select id="bc-day" value={day.key} onChange={(e) => order.setDay(e.target.value)}>
              {days.map((d) => (
                <option key={d.key} value={d.key}>
                  {d.short}
                </option>
              ))}
            </select>
          </div>
          <div className={s.field}>
            <label htmlFor="bc-hour">Between</label>
            <select
              id="bc-hour"
              value={hour}
              onChange={(e) => order.setHour(Number(e.target.value))}
            >
              {hours.map((h) => (
                <option key={h} value={h}>
                  {hourText(h)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          className={s.main}
          onClick={() => {
            order.put(cutLine(order));
            setAdded(now);
          }}
        >
          Add to the order
        </button>
        <p className={s.added} role="status">
          {added === now ? (
            <>
              Added. <a href="#order">See the order</a>
            </>
          ) : (
            "You pay at the counter, for what it weighs."
          )}
        </p>
      </div>
    </section>
  );
}
