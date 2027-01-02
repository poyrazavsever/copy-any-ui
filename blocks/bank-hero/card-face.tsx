import styles from "./bank-hero.module.css";
import type { Card, CardId } from "./cards";

/** A half slice, cut by the right edge. */
function Slice() {
  const wedge = "M-20 0 L-126 -36 A131 131 0 0 0 -126 36 Z";
  return (
    <g transform="translate(306 228)">
      <circle r="178" fill="#fffbe2" />
      {[-69, -23, 23, 69].map((turn) => (
        <path
          key={turn}
          d={wedge}
          transform={`rotate(${turn})`}
          fill="#f6ab00"
          stroke="#f6ab00"
          strokeWidth="24"
          strokeLinejoin="round"
        />
      ))}
    </g>
  );
}

/** A road that leaves the card, and the sun it goes to. */
function Road() {
  return (
    <>
      <circle cx="92" cy="172" r="50" fill="#ffd83d" />
      <path
        d="M-50 332 H78 C196 332 146 196 262 196 H350"
        fill="none"
        stroke="#ffd9cd"
        strokeWidth="82"
      />
    </>
  );
}

/** Two leaves on one stem, light from the left. */
function Leaves() {
  return (
    <>
      <path d="M150 356 C34 332 -4 214 30 96 C132 134 176 236 150 356Z" fill="#a8e6c6" />
      <path d="M150 356 C266 332 304 214 270 96 C168 134 124 236 150 356Z" fill="#ffd83d" />
      <path d="M150 356 C158 318 159 282 150 246 C141 282 142 318 150 356Z" fill="#f0492e" />
    </>
  );
}

const art: Record<CardId, () => React.ReactNode> = { day: Slice, away: Road, pair: Leaves };

/** The printed side of a card, 300 by 476 like a real card on its short edge. */
export function CardFace({ card }: { card: Card }) {
  const Art = art[card.id];
  return (
    <svg className={styles.print} viewBox="0 0 300 476" aria-hidden="true">
      <Art />
    </svg>
  );
}

/** Name, mark and chip lie above the shine, so they stay crisp. */
export function CardMarks({ name }: { name: string }) {
  return (
    <svg className={styles.marks} viewBox="0 0 300 476" aria-hidden="true">
      <text x="25" y="59" className={styles.cardName}>
        {name}
      </text>
      <g transform="translate(252 45)" fill="currentColor">
        <path d="M-17 0 A17 17 0 0 1 17 0 Z" />
        <path d="M-11 4 H23 A17 17 0 0 1 -11 4 Z" />
      </g>
      {/* chip, where a card on its short edge has it */}
      <g transform="translate(122 396)">
        <rect width="56" height="46" rx="9" fill="#e9eeea" />
        <path
          d="M0 15 H19 V31 H0 M56 15 H37 V31 H56 M19 15 V0 M37 15 V0 M19 31 V46 M37 31 V46"
          fill="none"
          stroke="#8b9c94"
          strokeWidth="1.6"
        />
      </g>
    </svg>
  );
}
