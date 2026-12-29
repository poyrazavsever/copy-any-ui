"use client";

import { useState } from "react";
import { clock, FINGERPRINTS, ORDER, type Total } from "./data";
import s from "./saas-signature.module.css";
import { useSample } from "./sample";

const TOTALS = Object.keys(FINGERPRINTS) as Total[];

export function RecordOfSigning() {
  const { signed } = useSample();
  const [total, setTotal] = useState<Total>("£1,080");
  const print = FINGERPRINTS[total];
  const same = total === "£1,080";
  const strokes = signed?.strokes.length ?? 0;

  return (
    <section className={s.record} id="record" aria-labelledby="record-title">
      <div className={s.recordHead}>
        <h2 id="record-title">What the record contains</h2>
        <p>
          Every signed page comes with a second one: who did what, and when. This is the record of
          the sample above.
        </p>
      </div>
      <table>
        <caption className={s.hidden}>Record of work order {ORDER.number}</caption>
        <thead>
          <tr>
            <th scope="col">6 April</th>
            <th scope="col">What happened</th>
            <th scope="col">What we keep</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>07:51:20</td>
            <th scope="row">{ORDER.painter} signed</th>
            <td>Drawn with a finger, on a phone</td>
          </tr>
          <tr>
            <td>07:52:04</td>
            <th scope="row">Sent to you</th>
            <td>The email address it went to</td>
          </tr>
          <tr>
            <td>07:58:00</td>
            <th scope="row">You opened it</th>
            <td>Time, browser and network address</td>
          </tr>
          <tr data-now="">
            {signed ? (
              <>
                <td>{clock(signed.after, true)}</td>
                <th scope="row">You signed</th>
                <td>
                  {signed.how === "drawn"
                    ? `Drawn by hand, ${strokes} ${strokes === 1 ? "stroke" : "strokes"}`
                    : `Typed as “${signed.name}”`}
                </td>
              </>
            ) : (
              <>
                <td>--:--:--</td>
                <th scope="row">Not signed yet</th>
                <td>
                  <a href="#sample">Sign the sample and this line fills in</a>
                </td>
              </>
            )}
          </tr>
        </tbody>
      </table>
      <div className={s.print}>
        <div>
          <h3>One changed digit shows</h3>
          <p>
            The page gets a fingerprint, a long number worked out from every letter on it. Alter the
            total and the number no longer matches.
          </p>
          <fieldset className={s.switch}>
            <legend className={s.hidden}>Total on the page</legend>
            {TOTALS.map((t) => (
              <button key={t} type="button" aria-pressed={t === total} onClick={() => setTotal(t)}>
                Total {t}
              </button>
            ))}
          </fieldset>
        </div>
        <div aria-live="polite">
          <p className={s.code}>
            {print.match(/.{8}/g)?.map((bit) => (
              <span key={bit}>{bit}</span>
            ))}
          </p>
          <p className={s.match}>
            {same
              ? "Matches the page that was signed."
              : "Does not match the page that was signed."}
          </p>
        </div>
      </div>
    </section>
  );
}
