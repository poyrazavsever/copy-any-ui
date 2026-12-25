import type { CSSProperties } from "react";
import s from "./checkout-card.module.css";
import { inPieces, isNote, money } from "./order";

/** A phone with the house wallet open. */
export function Phone({ total }: { total: number }) {
  return (
    <div className={s.phone} data-goes="phone" aria-hidden="true">
      <div className={s.screen}>
        <svg aria-hidden="true" viewBox="0 0 150 96">
          <rect width="150" height="96" rx="9" fill="#17503d" />
          <clipPath id="pay-mini">
            <rect width="150" height="96" rx="9" />
          </clipPath>
          <g clipPath="url(#pay-mini)">
            <circle cx="126" cy="15" r="59" fill="#f5b83d" />
            <circle cx="126" cy="15" r="41" fill="#e4532f" />
            <circle cx="126" cy="15" r="24" fill="#fdf6e6" />
          </g>
        </svg>
        <b>{money(total)}</b>
        <span>Small Hours</span>
        <svg aria-hidden="true" className={s.near} viewBox="0 0 40 26">
          <path d="M8 20a17 17 0 0 0 24 0M13 13a10 10 0 0 0 14 0M18 6.500a3.500 3.500 0 0 0 4 0" />
        </svg>
      </div>
    </div>
  );
}

const paper: Record<number, [string, string]> = {
  500: ["#7fa79a", "#0f4031"],
  1000: ["#e98467", "#5e1a0a"],
  2000: ["#86a8d6", "#14305c"],
  5000: ["#eeb355", "#5b3602"],
  10000: ["#93bd72", "#1f4310"],
};

/** What lies on the counter: notes at the back, coins in front of them. */
export function Cash({ amount }: { amount: number }) {
  const all = amount === 10000 ? [10000] : inPieces(amount);
  const notes = all.filter(isNote);
  const coins = all.filter((p) => !isNote(p));
  return (
    <div className={s.cash} aria-hidden="true">
      <div className={s.notes}>
        {notes.map((n, i) => {
          const [ground, ink] = paper[n];
          return (
            <svg
              aria-hidden="true"
              // biome-ignore lint/suspicious/noArrayIndexKey: two notes of one value are the same
              key={`${n}-${i}`}
              data-goes="note"
              viewBox="0 0 300 150"
              style={{ "--i": i - (notes.length - 1) / 2 } as CSSProperties}
            >
              <rect width="300" height="150" rx="6" fill={ground} />
              <rect
                x="9"
                y="9"
                width="282"
                height="132"
                rx="3"
                fill="none"
                stroke={ink}
                opacity="0.45"
              />
              <g fill="none" stroke={ink} opacity="0.55">
                {[14, 22, 30, 38, 46, 54].map((r) => (
                  <ellipse key={r} cx="212" cy="75" rx={r * 1.15} ry={r} />
                ))}
              </g>
              <text x="26" y="66" fill={ink} fontSize="54" fontWeight="700" letterSpacing="-3">
                {n / 100}
              </text>
              <text x="27" y="126" fill={ink} fontSize="15">
                play money
              </text>
            </svg>
          );
        })}
      </div>
      <div className={s.coins}>
        {coins.map((c, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: two coins of one value are the same
            key={`${c}-${i}`}
            data-goes="coin"
            data-gold={c < 100 || undefined}
            style={
              { "--d": `${{ 200: 62, 100: 56, 50: 58, 20: 52, 10: 46 }[c]}px` } as CSSProperties
            }
          >
            {c >= 100 ? c / 100 : c}
          </span>
        ))}
      </div>
    </div>
  );
}
