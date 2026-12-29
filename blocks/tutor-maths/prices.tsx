"use client";

import { type CSSProperties, useState } from "react";
import { BLOCK, BLOCK_SIZE, pounds, quote, SIBLING_OFF, SINGLE } from "./maths";
import s from "./tutor-maths.module.css";

const MOST = 20;

export function Prices() {
  const [lessons, setLessons] = useState(7);
  const [children, setChildren] = useState(1);
  const { blocks, singles, perChild, off, total, each } = quote(lessons, children);
  return (
    <section className={s.prices} id="prices" aria-labelledby="prices-title">
      <div>
        <h2 id="prices-title">What it costs</h2>
        <dl className={s.rates}>
          <div>
            <dt>One lesson, one hour</dt>
            <dd>{pounds(SINGLE)}</dd>
          </div>
          <div>
            <dt>
              Five lessons
              <small>{pounds(BLOCK / BLOCK_SIZE)} each, use them within a school term</small>
            </dt>
            <dd>{pounds(BLOCK)}</dd>
          </div>
          <div>
            <dt>
              Brother or sister
              <small>off each of their lessons</small>
            </dt>
            <dd>
              <span className={s.hidden}>minus </span>
              <span aria-hidden="true">−</span>
              {pounds(SIBLING_OFF)}
            </dd>
          </div>
        </dl>
        <p>At home or online costs the same. Paper, printing and marking are included.</p>
      </div>

      <div className={s.sum}>
        <div className={s.dials}>
          <label className={s.slide}>
            <span>
              Lessons for each child <b>{lessons}</b>
            </span>
            <input
              type="range"
              min={1}
              max={MOST}
              value={lessons}
              style={{ "--fill": `${((lessons - 1) / (MOST - 1)) * 100}%` } as CSSProperties}
              onChange={(e) => setLessons(Number(e.target.value))}
            />
          </label>
          <fieldset>
            <legend>Children</legend>
            <div>
              {[1, 2, 3].map((n) => (
                <label key={n}>
                  <input
                    type="radio"
                    name="children"
                    checked={children === n}
                    onChange={() => setChildren(n)}
                  />
                  {n}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <output className={s.total}>{pounds(total)}</output>
        <ul className={s.bill}>
          {blocks > 0 && (
            <li>
              <span>
                {blocks} {blocks === 1 ? "block" : "blocks"} of five
              </span>
              <span>{pounds(blocks * BLOCK)}</span>
            </li>
          )}
          {singles > 0 && (
            <li>
              <span>
                {singles} single {singles === 1 ? "lesson" : "lessons"}
              </span>
              <span>{pounds(singles * SINGLE)}</span>
            </li>
          )}
          {children > 1 && (
            <>
              <li>
                <span>The same for {children === 2 ? "a second child" : "two more children"}</span>
                <span>{pounds(perChild * (children - 1))}</span>
              </li>
              <li>
                <span>Brother or sister, {(children - 1) * lessons} lessons</span>
                <span>−{pounds(off)}</span>
              </li>
            </>
          )}
          <li>
            <span>One lesson works out at</span>
            <span>{pounds(each)}</span>
          </li>
        </ul>
      </div>
    </section>
  );
}
