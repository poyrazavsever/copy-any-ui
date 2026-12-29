"use client";

import { byId, DAYS } from "./data";
import s from "./saas-crm-small.module.css";
import { useBook } from "./store";

const HISTORY = [
  ["Thu 4 March", "Halima measured the porch. Promised a price by Monday."],
  ["Tue 2 March", "Rang us. Two slates in the flower bed, one more loose."],
  ["May 2024", "Chimney pointed. £860, paid in four days."],
];

/** A porch from the front: one wall line, one roof, two measures. */
function Porch() {
  return (
    <svg className={s.porch} viewBox="14 8 408 298" role="img" aria-labelledby="porch-title">
      <title id="porch-title">
        Sketch of the porch roof, 3.2 metres wide with a slope of 1.5 metres
      </title>
      <path className={s.porchRoof} d="M96 74h208l46 92H50z" />
      <path
        className={s.porchSlate}
        d="M84.5 97h231M73 120h254M61.5 143h277M148 74v23M200 74v23M252 74v23M122 97v23M174 97v23M226 97v23M278 97v23M148 120v23M200 120v23M252 120v23M96 120v23M304 120v23M122 143v23M174 143v23M226 143v23M278 143v23M74 143v23M326 143v23"
      />
      <path className={s.porchWall} d="M76 166v136M324 166v136M148 302V198h104v104M20 302h360" />
      <path className={s.porchWall} d="M234 250v12" />
      <path
        className={s.porchMeasure}
        d="M50 40h300M50 32v16M350 32v16M326 68l46 92M319 71.500l14-7M365 163.500l14-7"
      />
      <text x="200" y="28" textAnchor="middle">
        3.2 m
      </text>
      <text x="364" y="108">
        1.5 m
      </text>
    </svg>
  );
}

export function Card() {
  const { done, drafts } = useBook().state;
  const called = done.includes("lindqvist");
  const draft = drafts.lindqvist;
  const step = byId("lindqvist").outcomes[draft.outcome].next;

  return (
    <section className={s.card} id="card" aria-labelledby="card-title">
      <h2 id="card-title">She rings, and you already know about the gate.</h2>
      <article className={s.sheet} aria-label="Customer card of Mrs Lindqvist">
        <div className={s.person}>
          <h3>Mrs Lindqvist</h3>
          <address>
            22 Larkfield Rise
            <br />
            Ravensey
          </address>
          <p>
            <a href="tel:+441632960921">01632 960921</a>
            <a href="mailto:a.lindqvist@post.example">a.lindqvist@post.example</a>
          </p>
          <p className={s.know}>
            The side gate sticks. Lift it, then push. Ring before noon, she sings in the afternoon.
          </p>
        </div>

        <div className={s.history}>
          <h4>What was said</h4>
          <ol>
            <li data-now>
              <span>Today</span>
              {called ? (
                <p>
                  {draft.note || "Called."}{" "}
                  <b>
                    Next: {step.toLowerCase()}, {DAYS[draft.day].long}.
                  </b>
                </p>
              ) : (
                <p>
                  <b>Owed: a price for the porch roof.</b> Tick her off at the top of the page and
                  read this line again.
                </p>
              )}
            </li>
            {HISTORY.map(([when, what]) => (
              <li key={when}>
                <span>{when}</span>
                <p>{what}</p>
              </li>
            ))}
          </ol>
        </div>

        <figure className={s.sketch}>
          <Porch />
          <figcaption>4.8 m² of slate. Halima’s sketch, 4 March.</figcaption>
        </figure>
      </article>
    </section>
  );
}
