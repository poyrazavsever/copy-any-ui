import type { ProductId } from "./data";

/** Width and height of one unit, in the same scale for all six. */
export const SIZE: Record<ProductId, [number, number]> = {
  sardines: [72, 34],
  tea: [60, 50],
  jam: [56, 60],
  soap: [46, 32],
  matches: [70, 30],
  twine: [54, 50],
};

const INK = "#05303a";
const ORANGE = "#ff6a1f";
const RUST = "#d9480a";
const TEAL = "#1d6a72";
const PALE = "#c5dcdb";
const PAPER = "#fffefa";

/** Six drawings, defined once. Light comes from the left, so the right edge is darker. */
export function GoodsDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <symbol id="ss-sardines" viewBox="0 0 72 34">
        <rect x="1" y="1" width="70" height="32" rx="7" fill={ORANGE} />
        <path d="M60 1h4a7 7 0 0 1 7 7v18a7 7 0 0 1-7 7h-4z" fill={RUST} />
        <path d="M1 8h70M1 26h70" stroke={INK} strokeWidth="2" />
        <path d="M14 17c7-7 21-7 29 0l8-5v10l-8-5c-8 7-22 7-29 0z" fill={PAPER} />
        <circle cx="21" cy="16" r="1.6" fill={INK} />
      </symbol>
      <symbol id="ss-tea" viewBox="0 0 60 50">
        <path d="M1 1h58v48H1z" fill={INK} />
        <path d="M50 1h9v48h-9z" fill="#021f26" />
        <path d="M1 12h49" stroke={ORANGE} strokeWidth="3" />
        <path d="M25 43c-10-6-10-18 0-25 10 7 10 19 0 25z" fill={PALE} />
        <path d="M25 24v22" stroke={INK} strokeWidth="2" />
      </symbol>
      <symbol id="ss-jam" viewBox="0 0 56 60">
        <path
          d="M6 13h44a5 5 0 0 1 4 5v34a7 7 0 0 1-7 7H9a7 7 0 0 1-7-7V18a5 5 0 0 1 4-5z"
          fill="#7d2440"
        />
        <path d="M46 13h4a5 5 0 0 1 4 5v34a7 7 0 0 1-7 7h-1z" fill="#5c152c" />
        <rect x="5" y="1" width="46" height="12" rx="2" fill={PALE} />
        <path d="M44 1h5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-5z" fill="#93b7b7" />
        <path d="M2 25h44v23H2z" fill={PAPER} />
        <circle cx="24" cy="37" r="7" fill="#7d2440" />
        <path d="M24 31c1-3 3-4 6-4" stroke={TEAL} strokeWidth="2" fill="none" />
      </symbol>
      <symbol id="ss-soap" viewBox="0 0 46 32">
        <rect x="1" y="1" width="44" height="30" rx="4" fill={PALE} />
        <path d="M38 1h3a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4h-3z" fill="#93b7b7" />
        <path d="M11 1h18v30H11z" fill={TEAL} />
        <path d="M20 7l6 9h-3l4 7H13l4-7h-3z" fill={PAPER} />
      </symbol>
      <symbol id="ss-matches" viewBox="0 0 70 30">
        <path d="M1 1h68v28H1z" fill="#ffc9a8" />
        <path d="M60 1h9v28h-9z" fill="#eda57c" />
        <path d="M1 22h59v7H1z" fill={INK} />
        <path d="M12 11.500h34" stroke={PAPER} strokeWidth="4" />
        <circle cx="47" cy="11.500" r="4.500" fill={RUST} />
      </symbol>
      <symbol id="ss-twine" viewBox="0 0 54 50">
        <path d="M8 8h38v34H8z" fill={ORANGE} />
        <path d="M38 8h8v34h-8z" fill={RUST} />
        <path
          d="M8 16l38-5M8 23l38-5M8 30l38-5M8 37l38-5M12 42l34-3"
          stroke={INK}
          strokeWidth="1.500"
        />
        <rect x="1" y="1" width="52" height="8" rx="2" fill={TEAL} />
        <rect x="1" y="41" width="52" height="8" rx="2" fill={TEAL} />
      </symbol>
    </svg>
  );
}
