import type { ReactNode } from "react";
import s from "./barber.module.css";

const PLAQUE =
  "M170 4C150 22 110 26 62 24C60 40 46 50 28 50C36 66 36 104 28 120C46 120 60 130 62 146C110 144 150 148 170 166C190 148 230 144 278 146C280 130 294 120 312 120C304 104 304 66 312 50C294 50 280 40 278 24C230 26 190 22 170 4Z";

/** Leaves along an arc, for the left half of the wreath. */
const leaves = Array.from({ length: 11 }, (_, i) => {
  const a = Math.PI * (0.62 + i * 0.078);
  const x = 78 + Math.cos(a) * 66;
  const y = 74 + Math.sin(a) * 66;
  const turn = (a * 180) / Math.PI + 90;
  return { x: x.toFixed(1), y: y.toFixed(1), turn: turn.toFixed(1), k: (1 - i * 0.035).toFixed(2) };
});

function Laurel({ flip }: { flip?: boolean }) {
  return (
    <svg className={s.laurel} data-flip={flip} viewBox="0 0 80 148" aria-hidden="true">
      <path d="M53 135A66 66 0 0 1 48 15" fill="none" stroke="currentColor" strokeWidth="1.6" />
      {leaves.map((l) => (
        <g key={l.turn} transform={`translate(${l.x} ${l.y}) rotate(${l.turn}) scale(${l.k})`}>
          <path d="M0 0C5 -8 14 -10 21 -8C17 -1 9 3 0 0Z" fill="currentColor" />
          <path d="M0 0C5 8 14 10 21 8C17 1 9 -3 0 0Z" fill="currentColor" />
        </g>
      ))}
    </svg>
  );
}

export function Plaque(props: {
  id: string;
  children: ReactNode;
  dark?: boolean;
  laurel?: boolean;
}) {
  return (
    <div className={s.plaque} data-dark={props.dark}>
      <span className={s.rays} />
      <div className={s.plate}>
        <svg viewBox="22 0 296 170" preserveAspectRatio="none" aria-hidden="true">
          <path className={s.plateFill} d={PLAQUE} />
          <path
            className={s.plateLine}
            d={PLAQUE}
            transform="translate(170 85) scale(.955 .915) translate(-170 -85)"
          />
        </svg>
        {props.laurel && <Laurel />}
        <h2 id={props.id} className={s.tuscan}>
          {props.children}
        </h2>
        {props.laurel && <Laurel flip />}
      </div>
      <span className={s.rays} />
    </div>
  );
}

/** The shop badge: rings, a name plate and lettering set on a circle. */
export function Badge() {
  return (
    <svg viewBox="0 0 220 220" className={s.badge} aria-hidden="true">
      <defs>
        <path id="badge-top" d="M38 110A72 72 0 0 1 182 110" />
        <path id="badge-bottom" d="M25 110A85 85 0 0 0 195 110" />
      </defs>
      <circle className={s.badgeDisc} cx="110" cy="110" r="101" />
      <circle className={s.badgeRing} cx="110" cy="110" r="101" strokeWidth="3" />
      <circle className={s.badgeRing} cx="110" cy="110" r="95" strokeWidth="1.2" />
      {[60, 54, 48].map((r) => (
        <circle key={r} className={s.badgeRing} cx="110" cy="110" r={r} strokeWidth="1" />
      ))}
      <text className={s.badgeSmall}>
        <textPath href="#badge-top" startOffset="50%" textAnchor="middle">
          BARBERS
        </textPath>
      </text>
      <text className={s.badgeSmall}>
        <textPath href="#badge-bottom" startOffset="50%" textAnchor="middle">
          TANNER STREET
        </textPath>
      </text>
      <path
        className={s.badgePlate}
        d="M4 82Q12 80 14 72H206Q208 80 216 82V138Q208 140 206 148H14Q12 140 4 138Z"
      />
      <path
        className={s.badgeRing}
        strokeWidth="1.2"
        d="M10 86Q17 84 19 78H201Q203 84 210 86V134Q203 136 201 142H19Q17 136 10 134Z"
      />
      <text
        className={s.badgeName}
        x="110"
        y="125"
        textAnchor="middle"
        textLength="176"
        lengthAdjust="spacingAndGlyphs"
      >
        Pike & Son
      </text>
    </svg>
  );
}
