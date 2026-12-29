"use client";

import { Check } from "lucide-react";
import { COPY_OFF, type Quality } from "./data";
import s from "./phone-repair.module.css";
import { useShop } from "./state";

const ROWS: [string, string, string][] = [
  ["In the sun", "As bright as the day you bought it", "A little dimmer"],
  ["Colours", "Match what you are used to", "Slightly cooler and paler"],
  ["Edge", "Same thin border", "Border about 1 mm wider"],
  ["Battery", "The maker's rated capacity", "Rated the same, tends to fade sooner"],
  ["Our guarantee", "12 months", "6 months"],
  ["Price", "As listed", `£${COPY_OFF.screen} less on a screen, £${COPY_OFF.battery} on a battery`],
];

function Scene() {
  return (
    <>
      <rect width="1200" height="420" fill="#c8ff1f" />
      <circle cx="600" cy="212" r="132" fill="#fff" />
      <path d="M0 262 250 150 520 296 760 214 1200 330v90H0Z" fill="#8a6bff" />
      <path d="M0 350 330 262 700 366 960 250 1200 330v90H0Z" fill="#4a22e8" />
    </>
  );
}

/** One phone on its side: the left half has the original screen, the right half the copy. */
function TwoHalves() {
  return (
    <svg
      className={s.halves}
      viewBox="0 0 1240 460"
      role="img"
      aria-label="The same landscape on two screens. The compatible one on the right is paler, with a wider border."
    >
      <defs>
        <clipPath id="pr-original">
          <path d="M620 12H56a42 42 0 0 0-42 42v352a42 42 0 0 0 42 42h564Z" />
        </clipPath>
        <clipPath id="pr-copy">
          <path d="M620 28h552a34 34 0 0 1 34 34v336a34 34 0 0 1-34 34H620Z" />
        </clipPath>
      </defs>
      <rect width="1240" height="460" rx="54" fill="#0f062e" />
      <g clipPath="url(#pr-original)">
        <g transform="translate(20 20)">
          <rect x="-20" y="-20" width="1240" height="100" fill="#c8ff1f" />
          <Scene />
          <rect x="-20" y="410" width="700" height="40" fill="#4a22e8" />
          <rect x="-20" y="80" width="21" height="260" fill="#c8ff1f" />
          <rect x="-20" y="262" width="21" height="90" fill="#8a6bff" />
          <rect x="-20" y="350" width="21" height="90" fill="#4a22e8" />
        </g>
      </g>
      <g clipPath="url(#pr-copy)">
        <g transform="translate(20 20)">
          <Scene />
        </g>
        <rect x="620" width="620" height="460" fill="#aebfe6" opacity=".42" />
      </g>
      <path d="M620 0v460" stroke="#1d0f4e" strokeWidth="6" />
    </svg>
  );
}

export function Spares() {
  const { quality, setQuality } = useShop();
  const pick = (id: Quality, label: string) => (
    <button type="button" aria-pressed={quality === id} onClick={() => setQuality(id)}>
      {quality === id && <Check size={20} strokeWidth={2.5} aria-hidden="true" />}
      {label}
    </button>
  );
  return (
    <section className={s.spares} aria-labelledby="spares-title">
      <h2 id="spares-title">Two kinds of spare part. You choose.</h2>
      <TwoHalves />
      <table className={s.versus}>
        <thead>
          <tr>
            <th scope="col">Original grade</th>
            <td />
            <th scope="col">Compatible</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([label, a, b]) => (
            <tr key={label}>
              <td>{a}</td>
              <th scope="row">{label}</th>
              <td>{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className={s.pick}>
        {pick("original", "Use original grade")}
        {pick("copy", "Use compatible")}
      </div>
      <p className={s.sparesNote}>
        Some phones show a parts message after either one. The phone still works. Our guarantee
        comes on top of your legal rights.
      </p>
    </section>
  );
}
