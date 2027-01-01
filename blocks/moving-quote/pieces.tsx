import type { ReactNode } from "react";
import type { Kind } from "./model";

/** Every piece is drawn in its own box, in tenths of a metre, from the same five colours. */
const WHITE = "#ffffff";
const PALE = "#c9ecea";
const AQUA = "#6cc5c3";
const TEAL = "#2f8f93";
const SUN = "#ffc91f";
const DARK = "#0a1733";

function Box({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x} ${y}h1.95v1.7h-1.95z`} fill={SUN} />
      <path d={`M${x + 0.72} ${y}h.5v.75h-.5z`} fill={WHITE} />
    </g>
  );
}

const SHAPES: Record<Kind, ReactNode> = {
  boxes: (
    <>
      <Box x={0} y={0} />
      <Box x={2.02} y={0} />
      <Box x={4.04} y={0} />
      <Box x={0} y={1.8} />
      <Box x={2.02} y={1.8} />
      <Box x={4.04} y={1.8} />
    </>
  ),
  sofa: (
    <>
      <rect x="1" width="11" height="3.6" rx=".7" fill={AQUA} />
      <path d="M6.45 0h.1v3h-.1z" fill={TEAL} />
      <rect x="1.4" y="2.6" width="10.2" height="1.7" rx=".4" fill={PALE} />
      <rect y="1.6" width="2" height="3.5" rx=".7" fill={AQUA} />
      <rect x="11" y="1.6" width="2" height="3.5" rx=".7" fill={AQUA} />
      <path d="M1 4.2h11v.9H1z" fill={TEAL} />
      <path d="M1 5h.7v.5H1zM11.3 5h.7v.5h-.7z" fill={WHITE} />
    </>
  ),
  armchair: (
    <>
      <rect x=".9" width="4.2" height="4" rx="1" fill={WHITE} />
      <rect x="1.2" y="3" width="3.6" height="1.5" rx=".4" fill={PALE} />
      <rect y="2.2" width="1.5" height="3.2" rx=".6" fill={WHITE} />
      <rect x="4.5" y="2.2" width="1.5" height="3.2" rx=".6" fill={WHITE} />
      <path d="M1.2 4.4h3.6v1H1.2z" fill={AQUA} />
      <path d="M.6 5.4h.6V6H.6zM4.8 5.4h.6V6h-.6z" fill={SUN} />
    </>
  ),
  table: (
    <>
      <path d="M.9 1.1h9.6V5h-.9V2H1.8v3H.9z" fill={AQUA} />
      <rect width="10.5" height="1.1" rx=".25" fill={WHITE} />
    </>
  ),
  chairs: (
    <>
      {[0, 1.1, 2.2, 3.3].map((y) => (
        <path key={y} d={`M.2 ${y}h.6v2.2h3v.55h-3v.4H.2z`} fill={y % 2.2 ? PALE : WHITE} />
      ))}
      <path d="M.2 6h.6v1.5H.2zM3.2 6h.6v1.5h-.6z" fill={WHITE} />
    </>
  ),
  double: (
    <>
      <rect width="1" height="6" rx=".3" fill={TEAL} />
      <rect x="12.2" y="2.2" width=".8" height="3.8" rx=".25" fill={TEAL} />
      <rect x="1" y="1.9" width="11.2" height="2.1" rx=".5" fill={WHITE} />
      <rect x="1.3" y=".9" width="3" height="1.2" rx=".5" fill={PALE} />
      <path d="M1 3.9h11.2v1.2H1z" fill={AQUA} />
    </>
  ),
  single: (
    <>
      <rect width=".9" height="4" rx=".25" fill={SUN} />
      <rect x="11.2" y="1.2" width=".8" height="2.8" rx=".25" fill={SUN} />
      <rect x=".9" y=".9" width="10.3" height="1.6" rx=".4" fill={WHITE} />
      <path d="M.9 2.4h10.3v.9H.9z" fill={AQUA} />
    </>
  ),
  wardrobe: (
    <>
      <rect width="6.5" height="9.1" rx=".25" fill={WHITE} />
      <path d="M3.2.5h.1v8.1h-.1z" fill={AQUA} />
      <path d="M2.5 3.9h.35v1.6H2.5zM3.65 3.9H4v1.6h-.35z" fill={TEAL} />
      <path d="M.4 9.1h1v.4h-1zM5.1 9.1h1v.4h-1z" fill={AQUA} />
    </>
  ),
  chest: (
    <>
      <rect width="5.5" height="3.7" rx=".2" fill={AQUA} />
      <path d="M.3.35h4.9v.95H.3zM.3 1.45h4.9v.95H.3zM.3 2.55h4.9v.85H.3z" fill={PALE} />
      <path d="M2.3.7h.9v.25h-.9zM2.3 1.8h.9v.25h-.9zM2.3 2.85h.9v.25h-.9z" fill={TEAL} />
      <path d="M.3 3.7h.7V4H.3zM4.5 3.7h.7V4h-.7z" fill={TEAL} />
    </>
  ),
  bookcase: (
    <>
      <rect width="3.5" height="7" rx=".15" fill={SUN} />
      <path
        d="M.35.4h2.8v1.3H.35zM.35 2.05h2.8v1.3H.35zM.35 3.7h2.8V5H.35zM.35 5.35h2.8v1.3H.35z"
        fill={DARK}
      />
    </>
  ),
  desk: (
    <>
      <path d="M.4.7H1v3.8H.4zM5.2.7h2.9v3.8H5.2z" fill={AQUA} />
      <path d="M5.5 1h2.3v1H5.5zM5.5 2.2h2.3v2H5.5z" fill={PALE} />
      <rect width="8.5" height=".8" rx=".2" fill={WHITE} />
    </>
  ),
  tv: (
    <>
      <rect width="5" height="2.6" rx=".2" fill={AQUA} />
      <path d="M.25.25h4.5v2.1H.25z" fill={TEAL} />
      <path d="M1.5 2.6h2V3h-2z" fill={WHITE} />
    </>
  ),
  fridge: (
    <>
      <rect width="4" height="8.3" rx=".35" fill={PALE} />
      <path d="M0 3h4v.15H0z" fill={TEAL} />
      <path d="M.45 1.3h.3v1.2h-.3zM.45 3.7h.3v1.8h-.3z" fill={TEAL} />
      <path d="M.4 8.3h.8v.2H.4zM2.8 8.3h.8v.2h-.8z" fill={AQUA} />
    </>
  ),
  washer: (
    <>
      <rect width="4" height="4" rx=".25" fill={WHITE} />
      <path d="M0 .85h4v.12H0z" fill={AQUA} />
      <circle cx="2" cy="2.35" r="1.15" fill={AQUA} />
      <circle cx="2" cy="2.35" r=".75" fill={TEAL} />
      <path d="M2.7.3h.8v.3h-.8z" fill={AQUA} />
    </>
  ),
  bike: (
    <g fill="none" strokeWidth=".38" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="1.9" cy="3.6" r="1.65" stroke={PALE} />
      <circle cx="7.1" cy="3.6" r="1.65" stroke={PALE} />
      <path
        d="m1.9 3.6 1.5-2.1h2.8L4.4 3.6H1.9M4.4 3.6 3.2.9M7.1 3.6 6 .7h-.9M2.6.9h1.3"
        stroke={SUN}
      />
    </g>
  ),
};

export const Shape = ({ kind }: { kind: Kind }) => SHAPES[kind];
