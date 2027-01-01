"use client";

import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react";
import { Bottle } from "./bottle";
import { BOXES, bottle, DELIVERY, euro, euroFull, FREE_FROM, order, SIZES, WEEKS } from "./harvest";
import s from "./olive-oil.module.css";

const FOOD = [
  {
    name: "Salad",
    week: 1,
    text: "Leaves, tomato, cucumber. A sharp green oil does half the work of the vinegar.",
    photo: "garden",
  },
  {
    name: "Fish",
    week: 3,
    text: "A spoonful over the plate when it leaves the pan, so the fish stays the loudest thing.",
    photo: "cod",
  },
  {
    name: "Bread",
    week: 0,
    text: "Toast, a clove of garlic, salt, the first week. In October that is dinner here.",
    photo: "bread",
  },
  {
    name: "Frying",
    week: 5,
    text: "The mild last week costs least, and a careful medium heat suits it well.",
    photo: "",
  },
] as const;

export function Shop() {
  const [week, setWeek] = useState(2);
  const [size, setSize] = useState(1);
  const [box, setBox] = useState(1);
  const [ordered, setOrdered] = useState(false);
  const oil = useRef<SVGGElement>(null);
  const stream = useRef<SVGRectElement>(null);
  const thanks = useRef<HTMLParagraphElement>(null);
  const w = WEEKS[week];
  const sum = order(week, size, box);
  const { count, off } = BOXES[box];

  const pick = (next: number) => {
    setOrdered(false);
    if (next === week) return;
    setWeek(next);
    if (!oil.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const now = new DOMMatrixReadOnly(getComputedStyle(oil.current).transform).f;
    for (const a of [...oil.current.getAnimations(), ...(stream.current?.getAnimations() ?? [])]) {
      a.cancel();
    }
    const low = Math.max(now, 330);
    oil.current.animate(
      [
        { transform: `translateY(${now}px)`, easing: "cubic-bezier(0.5, 0, 0.6, 1)" },
        {
          transform: `translateY(${low}px)`,
          offset: 0.22,
          easing: "cubic-bezier(0.35, 0, 0.3, 1)",
        },
        { transform: "translateY(0)" },
      ],
      { duration: 2100 },
    );
    stream.current?.animate(
      [
        { transform: "translateY(-820px)", opacity: 1, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)" },
        { transform: "translateY(0)", opacity: 1, offset: 0.24 },
        {
          transform: "translateY(0)",
          opacity: 1,
          offset: 0.72,
          easing: "cubic-bezier(0.5, 0, 0.9, 0.6)",
        },
        { transform: "translateY(1500px)", opacity: 1, offset: 0.97 },
        { transform: "translateY(1500px)", opacity: 0 },
      ],
      { duration: 2000 },
    );
  };

  useEffect(() => {
    if (ordered) thanks.current?.focus({ preventScroll: true });
  }, [ordered]);

  const send = (e: FormEvent) => {
    e.preventDefault();
    setOrdered(true);
  };

  return (
    <div style={{ "--oil": w.oil } as CSSProperties}>
      <section className={s.hero} id="top">
        <div className={s.heroText}>
          <h1>
            Pressed in the <br />
            same night
          </h1>
          <p>
            Olive oil from 640 trees above Pietrafona, in Umbria. Slide through the six weeks of the
            harvest and watch green turn to gold.
          </p>
          <a className={s.button} href="#box">
            Fill a box
          </a>
        </div>
        <Bottle
          id="hero"
          className={s.heroBottle}
          label={`Week ${week + 1}`}
          note={`${w.date} 2026`}
          oilRef={oil}
          streamRef={stream}
        />
        <div className={s.tasting} aria-live="polite">
          <p className={s.taste}>{w.taste}</p>
          <p>{w.feel}</p>
          <p className={s.pepper}>
            Peppery
            <span role="img" aria-label={`${w.pepper} out of 5`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <i key={n} data-on={n <= w.pepper || undefined} />
              ))}
            </span>
          </p>
          <p className={s.heroPrice}>
            <b>{euro(bottle(week, 1))}</b> for 500 ml
          </p>
        </div>
        <div className={s.scale}>
          <input
            type="range"
            min={0}
            max={5}
            step={1}
            value={week}
            aria-label="Harvest week"
            aria-valuetext={`Week ${week + 1}, ${w.date}. ${w.taste}`}
            onChange={(e) => pick(+e.target.value)}
          />
          <ol aria-hidden="true">
            {WEEKS.map((v, i) => (
              <li key={v.date} data-on={i === week || undefined}>
                <b>
                  <span>Week </span>
                  {i + 1}
                </b>
                <em>{v.date}</em>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={s.box} id="box" aria-labelledby="box-title">
        <h2 id="box-title">
          Week {week + 1}, {count} bottles
        </h2>
        <fieldset className={s.sizes}>
          <legend>Size of the bottle</legend>
          {SIZES.map((v, i) => (
            <label key={v.ml}>
              <input
                type="radio"
                name="size"
                checked={size === i}
                onChange={() => {
                  setSize(i);
                  setOrdered(false);
                }}
              />
              <span className={s.stand} style={{ "--scale": v.scale } as CSSProperties}>
                <Bottle id={`size-${v.ml}`} label={`${v.ml}`} note="" />
              </span>
              <b>{v.ml} ml</b>
              <span>{euro(bottle(week, i))}</span>
              <small>{v.cm} cm tall</small>
            </label>
          ))}
        </fieldset>

        <form className={s.order} onSubmit={send}>
          <fieldset className={s.counts}>
            <legend>Bottles in the box</legend>
            {BOXES.map((b, i) => (
              <label key={b.count}>
                <input
                  type="radio"
                  name="count"
                  checked={box === i}
                  onChange={() => {
                    setBox(i);
                    setOrdered(false);
                  }}
                />
                <span>{b.count}</span>
              </label>
            ))}
          </fieldset>
          <div className={s.crate} data-count={count} aria-hidden="true">
            {Array.from({ length: count }, (_, i) => `b${i}`).map((k) => (
              <i key={k} />
            ))}
          </div>
          <dl className={s.sum}>
            <div>
              <dt>
                {count} bottles at {euro(sum.each)}
              </dt>
              <dd>{euroFull(sum.goods)}</dd>
            </div>
            {off > 0 && (
              <div>
                <dt>
                  {off}% off for a box of {count}
                </dt>
                <dd>-{euroFull(sum.less)}</dd>
              </div>
            )}
            <div>
              <dt>Delivery in Europe</dt>
              <dd>{sum.delivery ? euroFull(sum.delivery) : "Free"}</dd>
            </div>
            <div>
              <dt>Total</dt>
              <dd>{euroFull(sum.total)}</dd>
            </div>
          </dl>
          {ordered ? (
            <p className={s.thanks} ref={thanks} tabIndex={-1}>
              Your box of {count} is put aside. It leaves the mill on Thursday.
            </p>
          ) : (
            <button className={s.button} type="submit">
              Put this box aside
            </button>
          )}
          <p className={s.small}>
            Delivery is {euro(DELIVERY * 100)}, and free from {euro(FREE_FROM * 100)}. Packed in
            pressed paper, no foam.
          </p>
        </form>
      </section>

      <section className={s.food} aria-labelledby="food-title">
        <h2 id="food-title">Which week for what</h2>
        <ul>
          {FOOD.map((f) => (
            <li key={f.name} style={{ "--mine": WEEKS[f.week].oil } as CSSProperties}>
              <div className={s.plate} data-drawn={f.photo ? undefined : ""}>
                {f.photo === "garden" && (
                  // biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand
                  <img
                    src="/blocks/olive-oil/garden.webp"
                    alt="A salad of leaves, tomatoes and cucumber on a speckled plate"
                    width={1000}
                    height={1000}
                    loading="lazy"
                  />
                )}
                {f.photo === "cod" && (
                  // biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand
                  <img
                    src="/blocks/olive-oil/cod.webp"
                    alt="White fish with a crisp top on sweetcorn and peas"
                    width={1000}
                    height={1000}
                    loading="lazy"
                  />
                )}
                {f.photo === "bread" && (
                  // biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand
                  <img
                    className={s.loaf}
                    src="/blocks/olive-oil/bread.webp"
                    alt="Dark round loaves with seeds on a floured table"
                    width={520}
                    height={280}
                    loading="lazy"
                  />
                )}
                {!f.photo && (
                  <svg
                    viewBox="0 0 200 200"
                    role="img"
                    aria-label="Drawing of a pan with oil in it"
                  >
                    <rect x="91" y="0" width="18" height="80" rx="9" fill="#2f1630" />
                    <circle cx="100" cy="128" r="72" fill="#2f1630" />
                    <circle cx="100" cy="128" r="63" fill="#4a2e4b" />
                    <circle cx="100" cy="128" r="57" fill="var(--mine)" />
                    <path
                      d="M58 116A44 44 0 0 1 90 85"
                      fill="none"
                      stroke="#ffffff"
                      strokeOpacity="0.6"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </div>
              <h3>{f.name}</h3>
              <p>{f.text}</p>
              <button
                type="button"
                onClick={() => {
                  pick(f.week);
                  document.getElementById("top")?.scrollIntoView({
                    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                      ? "auto"
                      : "smooth",
                  });
                }}
              >
                Pour week {f.week + 1}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
