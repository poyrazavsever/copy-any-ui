"use client";

import { X } from "lucide-react";
import { type RefObject, useMemo } from "react";
import { clock, FINGERPRINTS, ORDER, pounds, TOTAL } from "./data";
import { outline } from "./ink";
import s from "./saas-signature.module.css";
import type { Signed } from "./sample";

type Props = { ref: RefObject<HTMLDialogElement | null>; signed: Signed | null };

/** The finished page as both sides receive it. */
export function SignedCopy({ ref, signed }: Props) {
  const drawn = useMemo(
    () => (signed?.how === "drawn" && signed.strokes.length ? outline(signed.strokes) : null),
    [signed],
  );
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape closes a dialog by itself
    <dialog
      ref={ref}
      className={s.copy}
      aria-labelledby="copy-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      {signed && (
        <div className={s.copyPage}>
          <button
            type="button"
            className={s.close}
            aria-label="Close the signed copy"
            onClick={() => ref.current?.close()}
          >
            <X size={22} aria-hidden="true" />
          </button>
          <svg className={s.copyCheck} viewBox="0 0 120 100" aria-hidden="true">
            <path d="M10 54 L42 86 L110 12" pathLength="1" />
          </svg>
          <h2 id="copy-title">Work order {ORDER.number}, signed</h2>
          <p>
            {ORDER.painter}, painter and decorator
            <br />
            {ORDER.place}
            <br />
            {ORDER.dates}
          </p>
          <table className={s.lines}>
            <caption className={s.hidden}>The work and what it costs</caption>
            <tbody>
              {ORDER.lines.map((line) => (
                <tr key={line.what}>
                  <th scope="row">{line.what}</th>
                  <td>{pounds(line.pence)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Total</th>
                <td>{pounds(TOTAL)}</td>
              </tr>
            </tfoot>
          </table>
          <div className={s.copySigns}>
            <div>
              <p className={s.script}>{ORDER.painter}</p>
              <p className={s.under}>{ORDER.painter}, 07:51</p>
            </div>
            <div>
              {drawn ? (
                <svg viewBox={drawn.box} role="img" aria-label="Your signature">
                  <path d={drawn.d} />
                </svg>
              ) : (
                <p className={s.script}>{signed.name}</p>
              )}
              <p className={s.under}>You, {clock(signed.after)}</p>
            </div>
          </div>
          <p className={s.copyFoot}>
            Tuesday 6 April. Fingerprint {FINGERPRINTS["£1,080"].slice(0, 16)}. Sample page, not an
            agreement.
          </p>
        </div>
      )}
    </dialog>
  );
}
