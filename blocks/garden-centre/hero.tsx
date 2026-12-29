"use client";

import { ShoppingCart } from "lucide-react";
import type { CSSProperties } from "react";
import s from "./garden-centre.module.css";
import { BED, money, PLANTS, plant, QUESTIONS } from "./plants";
import { inWords, useGarden } from "./store";

export function Header() {
  const { total } = useGarden();
  return (
    <header className={s.header}>
      <a href="#top" className={s.brand}>
        Mossop’s
      </a>
      <nav aria-label="Page">
        <a href="#month">This month</a>
        <a href="#tools">Tools</a>
        <a href="#compost">Compost</a>
        <a href="#cafe">Café</a>
        <a href="#hours">Hours</a>
      </nav>
      <a href="#trolley" className={s.trolleyLink} aria-label={`Trolley, ${money(total)}`}>
        <ShoppingCart size={19} aria-hidden="true" />
        <span>{money(total)}</span>
      </a>
    </header>
  );
}

function Questions() {
  const { answers, answer } = useGarden();
  return (
    <form className={s.questions} aria-label="Three questions about your garden">
      {QUESTIONS.map((q) => (
        <fieldset key={q.id}>
          <legend>{q.ask}</legend>
          <div>
            {q.options.map((o) => (
              <label key={o.id}>
                <input
                  type="radio"
                  name={`gc-${q.id}`}
                  value={o.id}
                  checked={answers[q.id] === o.id}
                  onChange={() => answer(q.id, o.id)}
                />
                <span>{o.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </form>
  );
}

function Growing() {
  const { bed, answers } = useGarden();
  return (
    <div className={s.stage} data-light={answers.light} aria-hidden="true">
      <div className={s.shadow} />
      {[150, 100, 50].map((cm) => (
        <span key={cm} className={s.tick} style={{ "--cm": cm } as CSSProperties}>
          <i>{cm} cm</i>
        </span>
      ))}
      <div className={s.row}>
        {PLANTS.map((p) => {
          const standing = bed[p.id];
          const pair = p.wide <= 60;
          const style = {
            "--slot": standing?.slot ?? 0,
            "--wide": p.wide,
            "--tall": p.tall,
          } as CSSProperties;
          return (
            <div
              key={p.id}
              className={s.plant}
              data-mode={standing?.mode ?? "none"}
              data-pair={pair || undefined}
              data-plant={p.id}
              style={style}
            >
              <div className={s.grow}>
                {pair && (
                  <svg className={s.second} aria-hidden="true">
                    <use href={`#gc-${p.id}`} />
                  </svg>
                )}
                <svg className={s.first} aria-hidden="true">
                  <use href={`#gc-${p.id}`} />
                </svg>
              </div>
              <b className={s.height}>
                <span>{p.tall} cm</span>
              </b>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** What the ground is made of, a strip just under the plants. */
function Ground() {
  return (
    <svg className={s.ground} aria-hidden="true">
      <defs>
        <pattern id="gc-sand" width="46" height="34" patternUnits="userSpaceOnUse">
          <path
            d="M4 7h2M15 4h2M27 9h2M38 5h2M9 15h2M21 18h2M33 15h2M43 20h2M3 25h2M16 28h2M29 26h2M39 30h2"
            stroke="#fff"
            strokeOpacity=".5"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </pattern>
        <pattern id="gc-loam" width="88" height="34" patternUnits="userSpaceOnUse">
          <path
            d="M6 9l6-3 5 4-3 5-7-1ZM30 6l5-2 3 4-5 3ZM52 12l7-3 5 5-5 5-6-2ZM76 7l5-1 2 4-5 2ZM20 22l5-2 4 4-5 3ZM42 24l4-2 3 3-4 3ZM68 25l6-2 3 4-6 2ZM2 27l4-1 2 3-4 1Z"
            fill="#fff"
            fillOpacity=".17"
          />
        </pattern>
        <pattern id="gc-clay" width="180" height="34" patternUnits="userSpaceOnUse">
          <path
            d="M22 0l5 11-6 9 7 14M27 11l38 3M74 0l-9 14 6 20M65 14l49 2M120 0l-6 16 8 18M114 16l46-4M156 0l4 12-7 22M160 12l20 3M0 15l21 5"
            fill="none"
            stroke="#1f0d06"
            strokeOpacity=".5"
            strokeWidth="2"
          />
        </pattern>
      </defs>
      <rect className={s.sand} width="100%" height="34" fill="url(#gc-sand)" />
      <rect className={s.loam} width="100%" height="34" fill="url(#gc-loam)" />
      <rect className={s.clay} width="100%" height="34" fill="url(#gc-clay)" />
    </svg>
  );
}

export function Hero() {
  const { ids, answers, cost, bedTaken, setBedTaken } = useGarden();
  return (
    <section className={s.hero} aria-labelledby="hero-title" id="top">
      <div className={s.ask}>
        <div>
          <h1 id="hero-title">Plants that will survive you</h1>
          <p>Answer honestly. The bed below replants itself.</p>
        </div>
        <Questions />
      </div>
      <Growing />
      <div className={s.soil} data-soil={answers.soil}>
        <Ground />
        <ol className={s.names} aria-live="polite" aria-label="Five plants that suit you">
          {ids.map((id) => {
            const p = plant(id);
            return (
              <li key={id}>
                <strong>{p.name}</strong>
                <span>{p.why}</span>
                <span className={s.nameTall}>
                  <span className={s.hidden}>Grows to </span>
                  {p.tall} cm
                </span>
              </li>
            );
          })}
        </ol>
        <div className={s.offer}>
          <p>
            <strong>{money(cost.total)}</strong>
            <span>
              {cost.count} plants, enough for a bed {BED.long / 100} m by {BED.deep / 100} m
            </span>
          </p>
          <button
            type="button"
            className={s.button}
            aria-pressed={bedTaken}
            onClick={() => setBedTaken(!bedTaken)}
          >
            {bedTaken ? "On your trolley" : "Put the bed on my trolley"}
          </button>
          <a href="#plan">Where each one goes</a>
        </div>
      </div>
    </section>
  );
}

export function Plan() {
  const { ids, answers, cost, bedTaken, setBedTaken } = useGarden();
  return (
    <section className={s.plan} id="plan" aria-labelledby="plan-title">
      <div className={s.planText}>
        <h2 id="plan-title">The same bed, from above</h2>
        <p>
          {inWords(answers)}. Tall ones at the back, each with the room it needs when it has grown.
          Lay the pots out first, then dig.
        </p>
      </div>
      <figure className={s.planArt}>
        <svg
          viewBox={`0 0 ${BED.long} ${BED.deep}`}
          role="img"
          aria-label={`Planting plan, ${cost.count} plants in a bed 3 m by 1.5 m`}
        >
          {cost.spots.map((spot) => (
            <g key={`${spot.key}-${spot.id}`} className={s.spot} data-r={spot.r}>
              <use
                href="#gc-rosette"
                x={spot.x - spot.r}
                y={spot.y - spot.r}
                width={spot.r * 2}
                height={spot.r * 2}
                color={plant(spot.id).leaf}
              />
              <use
                href="#gc-blooms"
                x={spot.x - spot.r}
                y={spot.y - spot.r}
                width={spot.r * 2}
                height={spot.r * 2}
                color={plant(spot.id).bloom}
              />
              <circle cx={spot.x} cy={spot.y} r="8.500" fill="var(--sec-bg)" />
              <text x={spot.x} y={spot.y} dy="0.35em" textAnchor="middle">
                {ids.indexOf(spot.id) + 1}
              </text>
            </g>
          ))}
        </svg>
        <figcaption>
          <span>3 m along the front</span>
          <span>1.5 m deep</span>
        </figcaption>
      </figure>
      <table className={s.bill}>
        <caption className={s.hidden}>Plants in the bed and their prices</caption>
        <thead className={s.hidden}>
          <tr>
            <th scope="col">Number in the plan</th>
            <th scope="col">Plant</th>
            <th scope="col">How many</th>
            <th scope="col">Price</th>
          </tr>
        </thead>
        <tbody>
          {cost.lines.map((l, i) => {
            const p = plant(l.id);
            return (
              <tr key={l.id}>
                <td>{i + 1}</td>
                <th scope="row">
                  {p.name}
                  <span>{p.latin}</span>
                </th>
                <td>
                  {l.count} × {money(p.price)}
                </td>
                <td>{money(l.sum)}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={3}>
              The whole bed
            </th>
            <td>{money(cost.total)}</td>
          </tr>
        </tfoot>
      </table>
      <button
        type="button"
        className={`${s.button} ${s.planButton}`}
        aria-pressed={bedTaken}
        onClick={() => setBedTaken(!bedTaken)}
      >
        {bedTaken ? "On your trolley" : "Put the bed on my trolley"}
      </button>
    </section>
  );
}
