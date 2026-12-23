"use client";

import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react";
import s from "./bakery.module.css";
import { FULL, pastries, pounds, useBox } from "./box-context";

const TIMES = ["7.00", "7.30", "8.00", "9.00", "10.30", "12.00"];

/** Where the six places in the box are, in percent of the picture. Back row first. */
const PLACES = [
  { x: 34, y: 60, w: 25, turn: -8 },
  { x: 58, y: 61, w: 25, turn: 6 },
  { x: 80, y: 60, w: 25, turn: -4 },
  { x: 28, y: 73, w: 28, turn: 7 },
  { x: 55, y: 74, w: 28, turn: -6 },
  { x: 81, y: 73, w: 28, turn: 9 },
];

export function Collect() {
  const { items, total, add, remove } = useBox();
  const [time, setTime] = useState("7.30");
  const [name, setName] = useState("");
  const [hint, setHint] = useState("");
  const [done, setDone] = useState(false);
  const [seen, setSeen] = useState(false);
  const picture = useRef<HTMLDivElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);

  // Everything chosen further up lands when the box itself comes into view.
  useEffect(() => {
    if (!picture.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), {
      threshold: 0.35,
    });
    io.observe(picture.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (done) thanks.current?.focus({ preventScroll: true });
  }, [done]);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!items.length) return setHint("The box is still empty. Add something first.");
    if (!name.trim()) return setHint("Add a name, so we can write it on the lid.");
    setHint("");
    setDone(true);
  }

  return (
    <section className={s.collect} id="collect" aria-labelledby="collect-title">
      <div className={s.order}>
        {done ? (
          <div className={s.thanks}>
            <h2 id="collect-title" ref={thanks} tabIndex={-1}>
              <span className={s.narrow}>
                See you at
                <br />
                {time}, <i>{name.trim().split(" ")[0]}</i>
              </span>
            </h2>
            <p>
              Your box is under the counter tomorrow with your name on the lid. Pay {pounds(total)}{" "}
              when you collect it.
            </p>
            <button type="button" className={s.pill} onClick={() => setDone(false)}>
              Change the order
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <h2 id="collect-title">
              <span className={s.narrow}>
                Come and collect
                <br />
                your box
              </span>
            </h2>
            <p>Order before eight tonight and it is warm when you arrive. A box holds six.</p>
            <fieldset>
              <legend>Tomorrow at</legend>
              {TIMES.map((t) => (
                <label key={t}>
                  <input
                    type="radio"
                    name="time"
                    value={t}
                    checked={t === time}
                    onChange={() => setTime(t)}
                  />
                  <span>{t}</span>
                </label>
              ))}
            </fieldset>
            <label className={s.name}>
              Name on the lid
              <input
                value={name}
                autoComplete="given-name"
                maxLength={24}
                onChange={(e) => {
                  setName(e.target.value);
                  setHint("");
                }}
              />
            </label>
            <button type="submit" className={s.submit}>
              {items.length ? `Order for ${pounds(total)}` : "Order the box"}
            </button>
            <p className={s.hint} role="alert">
              {hint}
            </p>
          </form>
        )}
      </div>

      <div className={s.picture} ref={picture} data-closed={done}>
        <svg viewBox="0 0 900 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <ellipse className={s.boxShade} cx="470" cy="742" rx="430" ry="46" />
          <path className={s.boxDark} d="M96 372L150 84Q152 70 166 70H748Q762 70 764 84L818 372Z" />
          <path className={s.boxLid} d="M120 372L172 98H742L794 372Z" />
          <path className={s.boxDark} d="M84 372H830L858 660H56Z" />
          <path className={s.boxBack} d="M84 372H830L752 452H162Z" />
          <path className={s.boxFloor} d="M162 452H752L820 700H94Z" />
        </svg>
        <ul className={s.inside} aria-label="In your box">
          {items.map((item, n) => {
            const p = pastries.find((x) => x.id === item.id);
            const at = PLACES[n];
            if (!p || !at) return null;
            return (
              <li
                key={item.key}
                data-in={seen}
                style={
                  {
                    left: `${at.x}%`,
                    top: `${at.y}%`,
                    width: `${at.w}%`,
                    "--turn": `${at.turn}deg`,
                    "--wait": `${n * 90}ms`,
                  } as CSSProperties
                }
              >
                <button
                  type="button"
                  aria-label={`Take the ${p.name} out`}
                  disabled={done}
                  onClick={() => remove(item.key)}
                >
                  {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
                  <img src={`/blocks/bakery/cut-${p.id}.webp`} alt="" width={p.w} height={p.h} />
                </button>
              </li>
            );
          })}
        </ul>
        <svg
          className={s.front}
          viewBox="0 0 900 800"
          preserveAspectRatio="xMidYMax slice"
          aria-hidden="true"
        >
          <path className={s.boxFace} d="M50 640H864L838 756Q836 764 826 764H88Q78 764 76 756Z" />
          <path className={s.boxEdge} d="M50 640H864" />
          <text className={s.boxName} x="457" y="720" textAnchor="middle">
            Twenty Seven
          </text>
        </svg>
        {!items.length && (
          <div className={s.empty}>
            <p>Nothing in here yet.</p>
            <button type="button" className={s.pill} onClick={() => add("butter")}>
              Start with a croissant
            </button>
          </div>
        )}
        <p className={s.srOnly} aria-live="polite">
          {items.length} of {FULL} places filled
        </p>
      </div>

      <svg className={s.seal} viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <path id="seal-ring" d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1 -148 0" />
        </defs>
        <circle cx="100" cy="100" r="100" className={s.sealDisc} />
        <g className={s.sealText}>
          <text textLength="452" lengthAdjust="spacing">
            <textPath href="#seal-ring" textLength="452" lengthAdjust="spacing">
              OUT OF THE OVEN AT SEVEN · FOLDED BY HAND ·{" "}
            </textPath>
          </text>
        </g>
        <foreignObject x="48" y="62" width="104" height="76">
          <div className={s.sealInk} />
        </foreignObject>
      </svg>
    </section>
  );
}
