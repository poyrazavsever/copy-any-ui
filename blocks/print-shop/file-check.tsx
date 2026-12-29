"use client";

import { useState } from "react";
import { INKS } from "./art";
import s from "./print-shop.module.css";

const LAYERS = [
  {
    id: "bleed",
    name: "Bleed, 3 mm",
    text: "Colour that runs past the edge and gets cut away. Switch it off, cut the card, and look for the white sliver.",
  },
  {
    id: "trim",
    name: "Cut line",
    text: "Where the blade should land. A stack of paper can shift by up to a millimetre under it.",
  },
  {
    id: "safe",
    name: "Safe zone, 4 mm inside",
    text: "Keep names and numbers inside this line, so no letter ends up at the edge.",
  },
] as const;

export function FileCheck() {
  const [on, setOn] = useState({ bleed: true, trim: true, safe: true });
  const [cut, setCut] = useState(false);
  // The blade lands 0.9 mm to the right and below, as it can on a real stack.
  const blade = cut
    ? { x: 3.9, y: 3.9, width: 55, height: 85 }
    : { x: 0, y: 0, width: 61, height: 91 };
  const art = on.bleed
    ? { x: 0, y: 0, width: 61, height: 91 }
    : { x: 3, y: 3, width: 55, height: 85 };

  return (
    <section className={s.check} id="file" aria-labelledby="file-title">
      <div className={s.checkGrid}>
        <svg
          className={s.sample}
          viewBox="-9 -9 79 109"
          role="img"
          aria-label={`Sample business card, ${cut ? "cut to size" : "before cutting"}, ${on.bleed ? "with bleed" : "without bleed, a white sliver shows on two edges once it is cut"}`}
        >
          <defs>
            <clipPath id="print-blade">
              <rect {...blade} />
            </clipPath>
            <clipPath id="print-bleed">
              <rect {...art} />
            </clipPath>
          </defs>
          {!cut && <rect className={s.white} x="-9" y="-9" width="79" height="109" />}
          <g clipPath="url(#print-blade)">
            <rect className={s.white} width="61" height="91" />
            <g clipPath="url(#print-bleed)" className={s.inks}>
              {INKS.map((ink) => (
                <use key={ink} data-ink={ink} href={`#print-card-${ink}`} width="61" height="91" />
              ))}
            </g>
          </g>
          {on.trim && (
            <g className={s.trimLine}>
              {!cut && <path d="M3-7v5M58-7v5M3 93v5M58 93v5M-7 3h5M-7 88h5M63 3h5M63 88h5" />}
              <rect x="3" y="3" width="55" height="85" />
            </g>
          )}
          {on.safe && <rect className={s.safeLine} x="7" y="7" width="47" height="77" />}
        </svg>

        <div className={s.checkText}>
          <h2 id="file-title">Will your file survive the blade?</h2>
          <ul>
            {LAYERS.map((l) => (
              <li key={l.id}>
                <label>
                  <input
                    type="checkbox"
                    role="switch"
                    checked={on[l.id]}
                    aria-checked={on[l.id]}
                    onChange={() => setOn((o) => ({ ...o, [l.id]: !o[l.id] }))}
                    className={s.hidden}
                  />
                  <i aria-hidden="true" />
                  <span>{l.name}</span>
                </label>
                <p>{l.text}</p>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={s.button}
            aria-pressed={cut}
            onClick={() => setCut((c) => !c)}
          >
            {cut ? "Put it back on the sheet" : "Cut the card"}
          </button>
          <p className={s.small}>
            Send a PDF with fonts embedded and pictures at 300 dpi. We open every file before it
            prints and call you if something looks wrong. That part is free.
          </p>
        </div>
      </div>
    </section>
  );
}
