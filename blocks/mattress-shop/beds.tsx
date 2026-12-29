"use client";

import { BEDS, pounds, SIZES, SPLIT, TAKE_AWAY, thickness } from "./data";
import s from "./mattress-shop.module.css";
import { useShop } from "./shop";

export function Beds() {
  const { advised, two, feel } = useShop();
  return (
    <section className={s.beds} id="beds" aria-labelledby="ms-beds">
      <div className={s.bedsHead}>
        <h2 id="ms-beds">Three beds, not forty</h2>
        <p>
          The difference is what is inside. Each one is made in all five firmnesses, by the same six
          people in our workshop behind the shop.
        </p>
      </div>
      <svg className={s.defs} aria-hidden="true">
        <pattern id="ms-coil" width="38" height="18" patternUnits="userSpaceOnUse">
          <path
            d="M6 -9L32 0L6 9L32 18L6 27"
            fill="none"
            stroke="#33509f"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </pattern>
      </svg>
      <ul>
        {BEDS.map((bed) => (
          <li key={bed.id} data-advised={bed.id === advised}>
            <div className={s.bedText}>
              <h3>{bed.name}</h3>
              <p className={s.bedLine}>{bed.line}</p>
              <p>{bed.text}</p>
              <p className={s.fits}>
                {bed.id === advised
                  ? `This one for ${two ? "the two of you" : "you"}, ${feel}`
                  : `From ${pounds(bed.prices[0])}`}
              </p>
            </div>
            <ol
              className={s.layers}
              aria-label={`${bed.name}, ${thickness(bed)} cm, top to bottom`}
            >
              {bed.layers.map((layer, i) => (
                <li
                  key={`${layer.name}-${i ? "in" : "top"}-${layer.cm}-${i > 2 ? "base" : ""}`}
                  data-kind={layer.kind}
                  style={{ height: `calc(${layer.cm} * var(--cm))` }}
                >
                  <span>{layer.name}</span>
                  <span>{layer.cm} cm</span>
                  {layer.kind === "springs" && (
                    <svg aria-hidden="true">
                      <rect width="100%" height="100%" fill="url(#ms-coil)" />
                    </svg>
                  )}
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Prices() {
  const { bed, size, choose, feel, split, wantsSplit, total, takeAway, setTakeAway } = useShop();
  const chosen = BEDS.find((b) => b.id === bed) ?? BEDS[0];
  return (
    <section className={s.prices} id="prices" aria-labelledby="ms-prices">
      <h2 id="ms-prices">What it costs</h2>
      <table>
        <caption className={s.hidden}>
          Mattress prices by size. Choose one to see the total.
        </caption>
        <thead>
          <tr>
            <th scope="col">
              Size <small>in cm</small>
            </th>
            {BEDS.map((b) => (
              <th scope="col" key={b.id}>
                {b.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SIZES.map((row, i) => (
            <tr key={row.name}>
              <th scope="row">
                {row.name} <small>{row.cm}</small>
              </th>
              {BEDS.map((b) => (
                <td key={b.id}>
                  <button
                    type="button"
                    aria-pressed={b.id === bed && i === size}
                    aria-label={`${b.name}, ${row.name}, ${pounds(b.prices[i])}`}
                    onClick={() => choose(b.id, i)}
                  >
                    {pounds(b.prices[i])}
                  </button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className={s.sum}>
        <h3>
          {chosen.name}, {SIZES[size].name.toLowerCase()}
        </h3>
        <p>
          In {feel}.{" "}
          {wantsSplit && !split && "Only king and super king are wide enough to split in two."}
        </p>
        <dl>
          <div>
            <dt>Mattress</dt>
            <dd>{pounds(chosen.prices[size])}</dd>
          </div>
          {split && (
            <div>
              <dt>Split down the middle</dt>
              <dd>{pounds(SPLIT)}</dd>
            </div>
          )}
          <div>
            <dt>Delivery to your bedroom</dt>
            <dd>£0</dd>
          </div>
          <div>
            <dt>
              <label>
                <input
                  type="checkbox"
                  checked={takeAway}
                  onChange={(e) => setTakeAway(e.target.checked)}
                />
                Take my old mattress away
              </label>
            </dt>
            <dd>{takeAway ? pounds(TAKE_AWAY) : `+ ${pounds(TAKE_AWAY)}`}</dd>
          </div>
          <div className={s.total}>
            <dt>Together</dt>
            <dd aria-live="polite">{pounds(total)}</dd>
          </div>
        </dl>
        <a className={s.button} href="#visit">
          Try it before you buy it
        </a>
      </div>
    </section>
  );
}
