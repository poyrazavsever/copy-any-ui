import type { ReactNode } from "react";
import { BOX_SIZE, drawnSize, KINDS, type KindId, type ProductId } from "./load";

/* Flat side views in centimetres. Light comes from the left: the right edge is one tone darker. */

const W = "var(--ill-white)";
const P = "var(--ill-pale)";
const S = "var(--ill-sky)";
const B = "var(--ill-blue)";
const D = "var(--ill-deep)";
const O = "var(--ill-peach)";
const Q = "var(--ill-coral)";

const box = (x: number, y: number, w: number, h: number, fill: string, rx = 0) => (
  <rect x={x} y={y} width={w} height={h} rx={rx} fill={fill} />
);

const ART: Record<KindId, ReactNode> = {
  sofa: (
    <>
      {box(12, 70, 10, 12, D)}
      {box(178, 70, 10, 12, D)}
      {box(12, 0, 176, 60, S, 12)}
      {box(24, 34, 75, 24, W, 6)}
      {box(101, 34, 75, 24, W, 6)}
      {box(0, 24, 26, 50, W, 10)}
      {box(174, 24, 26, 50, P, 10)}
      {box(14, 56, 172, 18, P)}
    </>
  ),
  armchair: (
    <>
      {box(10, 76, 8, 12, D)}
      {box(67, 76, 8, 12, D)}
      {box(10, 0, 65, 64, Q, 14)}
      {box(18, 40, 49, 24, O, 6)}
      {box(0, 32, 20, 48, O, 9)}
      {box(65, 32, 20, 48, Q, 9)}
      {box(12, 62, 60, 18, O)}
    </>
  ),
  bookcase: (
    <>
      {box(0, 0, 80, 190, W)}
      {box(74, 0, 6, 190, P)}
      {[8, 54, 100, 146].map((y) => (
        <rect key={y} x={8} y={y} width={64} height={38} fill={B} />
      ))}
    </>
  ),
  sideboard: (
    <>
      {box(10, 64, 8, 14, D)}
      {box(132, 64, 8, 14, D)}
      {box(0, 0, 150, 66, P)}
      {box(4, 8, 69, 54, W)}
      {box(77, 8, 69, 54, W)}
      {box(62, 28, 5, 14, B)}
      {box(83, 28, 5, 14, B)}
    </>
  ),
  tv: (
    <>
      {box(4, 0, 122, 66, D, 4)}
      {box(9, 5, 112, 56, B, 2)}
      {box(58, 66, 14, 8, D)}
      {box(0, 72, 130, 28, S)}
      {box(0, 72, 130, 5, W)}
    </>
  ),
  coffee: (
    <>
      {box(8, 8, 8, 34, S)}
      {box(84, 8, 8, 34, S)}
      {box(0, 0, 100, 10, W, 3)}
    </>
  ),
  double: (
    <>
      {box(0, 0, 200, 42, W, 10)}
      {box(0, 30, 200, 12, P, 6)}
      {box(0, 42, 200, 42, O)}
      {box(0, 72, 200, 12, Q)}
      {box(10, 84, 10, 11, D)}
      {box(180, 84, 10, 11, D)}
    </>
  ),
  single: (
    <>
      {box(0, 0, 200, 44, P, 10)}
      {box(0, 44, 200, 34, S)}
      {box(10, 78, 10, 12, D)}
      {box(180, 78, 10, 12, D)}
    </>
  ),
  wardrobe: (
    <>
      {box(8, 188, 12, 12, D)}
      {box(100, 188, 12, 12, D)}
      {box(0, 0, 120, 192, P)}
      {box(5, 8, 53, 178, W)}
      {box(62, 8, 53, 178, W)}
      {box(48, 86, 5, 26, B)}
      {box(67, 86, 5, 26, B)}
    </>
  ),
  chest: (
    <>
      {box(6, 85, 8, 10, D)}
      {box(76, 85, 8, 10, D)}
      {box(0, 0, 90, 88, Q)}
      {[7, 34, 61].map((y) => (
        <g key={y}>
          {box(6, y, 78, 22, O)}
          {box(38, y + 8, 14, 5, D)}
        </g>
      ))}
    </>
  ),
  bedside: (
    <>
      {box(4, 40, 6, 15, D)}
      {box(35, 40, 6, 15, D)}
      {box(0, 0, 45, 44, P)}
      {box(4, 6, 37, 16, W)}
      {box(17, 11, 11, 5, B)}
    </>
  ),
  mirror: (
    <>
      {box(0, 0, 60, 160, W, 6)}
      {box(8, 8, 44, 144, S, 2)}
    </>
  ),
  fridge: (
    <>
      {box(4, 172, 52, 8, D)}
      {box(0, 0, 60, 174, W, 5)}
      {box(52, 4, 8, 166, P)}
      {box(0, 108, 60, 4, S)}
      {box(8, 74, 5, 28, B)}
      {box(8, 118, 5, 28, B)}
    </>
  ),
  washer: (
    <>
      {box(0, 0, 60, 85, W, 4)}
      {box(0, 0, 60, 16, P, 4)}
      {box(8, 5, 18, 6, B)}
      <circle cx={30} cy={48} r={21} fill={S} />
      <circle cx={30} cy={48} r={14} fill={B} />
    </>
  ),
  table: (
    <>
      {box(8, 8, 9, 67, S)}
      {box(123, 8, 9, 67, S)}
      {box(8, 10, 124, 10, S)}
      {box(0, 0, 140, 10, W, 2)}
    </>
  ),
  chair: (
    <>
      {box(2, 0, 7, 90, W)}
      {box(36, 0, 7, 90, P)}
      {box(2, 0, 41, 9, W, 2)}
      {box(9, 18, 27, 7, P)}
      {box(0, 46, 45, 10, W, 2)}
    </>
  ),
  cupboards: (
    <>
      {box(0, 0, 100, 100, P)}
      {box(5, 6, 43, 88, W)}
      {box(52, 6, 43, 88, W)}
      {box(39, 58, 5, 20, B)}
      {box(56, 58, 5, 20, B)}
    </>
  ),
  plant: (
    <>
      <path d="M30 84C27 60 28 40 30 20" stroke={S} strokeWidth={4} fill="none" />
      <path d="M30 60C8 62 0 44 2 28C20 30 30 42 30 60Z" fill={S} />
      <path d="M30 52C52 54 60 36 58 20C40 22 30 34 30 52Z" fill={P} />
      <path d="M30 34C18 24 20 8 30 0C40 8 42 24 30 34Z" fill={W} />
      <path d="M8 80H52L46 120H14Z" fill={O} />
      <path d="M8 80H52L50.500 90H9.500Z" fill={Q} />
    </>
  ),
  desk: (
    <>
      {box(6, 8, 8, 67, S)}
      {box(84, 8, 50, 67, P)}
      {box(89, 14, 40, 16, W)}
      {box(89, 34, 40, 16, W)}
      {box(89, 54, 40, 16, W)}
      {box(0, 0, 140, 10, O, 2)}
    </>
  ),
  officechair: (
    <>
      {box(29, 60, 7, 32, P)}
      {box(8, 88, 49, 7, P, 3)}
      <circle cx={12} cy={99} r={6} fill={D} />
      <circle cx={53} cy={99} r={6} fill={D} />
      {box(10, 0, 45, 48, Q, 10)}
      {box(4, 50, 57, 14, O, 6)}
    </>
  ),
  bike: (
    <g fill="none" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
      <circle cx={33} cy={67} r={30} stroke={P} />
      <circle cx={137} cy={67} r={30} stroke={P} />
      <path d="M33 67L60 28H114L78 67ZM60 28L78 67M54 14L60 28M137 67L110 12H124" stroke={O} />
      <path d="M44 13H64" stroke={W} />
    </g>
  ),
  suitcase: (
    <>
      <path d="M16 14V3H34V14" stroke={W} strokeWidth={5} fill="none" />
      {box(0, 12, 50, 58, O, 6)}
      {box(12, 12, 5, 58, Q)}
      {box(33, 12, 5, 58, Q)}
      {box(6, 70, 8, 5, W)}
      {box(36, 70, 8, 5, W)}
    </>
  ),
  books: (
    <>
      {box(4, 20, 16, 72, W)}
      {box(22, 8, 20, 84, O)}
      {box(44, 28, 14, 64, S)}
      {box(60, 14, 18, 78, P)}
      {box(80, 24, 16, 68, Q)}
      {box(0, 92, 100, 8, W)}
    </>
  ),
  box: (
    <>
      {box(0, 0, 46, 46, O, 1)}
      {box(40, 0, 6, 46, Q)}
      {box(18, 0, 8, 17, W)}
      <path d="M0 .8H46" stroke={Q} strokeWidth={1.6} />
    </>
  ),
};

/** Art in real centimetres, scaled to its place in the van. */
export function PieceArt({ kind }: { kind: KindId }) {
  const { k } = drawnSize(KINDS[kind].size ?? BOX_SIZE);
  return <g transform={`scale(${k.toFixed(4)})`}>{ART[kind]}</g>;
}

export function KindIcon({ kind, className }: { kind: KindId; className?: string }) {
  const [w, h] = KINDS[kind].size ?? (kind === "box" ? BOX_SIZE : [100, 100]);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden="true">
      {ART[kind]}
    </svg>
  );
}

/** Shop goods, all at the same scale: one unit is one centimetre. */
const GOODS: Record<ProductId, { w: number; h: number; art: ReactNode }> = {
  robe: {
    w: 66,
    h: 114,
    art: (
      <>
        <path d="M50 14L66 2V102L50 114Z" fill={Q} />
        <path d="M0 14L16 2H66L50 14Z" fill={W} stroke={O} strokeWidth={1} />
        {box(0, 14, 50, 100, O)}
        {box(10, 34, 30, 46, B)}
        <path d="M10 39H40" stroke={W} strokeWidth={1.5} />
        <path d="M15 39V44L12 72H22L19 44V39M30 39V44L26 76H37L33 44V39" fill={W} />
      </>
    ),
  },
  everyday: {
    w: 62,
    h: 58,
    art: (
      <>
        <path d="M46 11L62 0V47L46 58Z" fill={Q} />
        <path d="M0 11L16 0H62L46 11Z" fill={P} />
        <path d="M18 11L34 0H43L27 11Z" fill={W} />
        {box(0, 11, 46, 47, O)}
        {box(18, 11, 9, 15, W)}
      </>
    ),
  },
  book: {
    w: 47,
    h: 41,
    art: (
      <>
        <path d="M35 8L47 0V33L35 41Z" fill={B} />
        <path d="M0 8L12 0H47L35 8Z" fill={P} />
        {box(0, 8, 35, 33, S)}
        <path d="M13 8L25 0H33L21 8V19H13Z" fill={W} />
      </>
    ),
  },
  paper: {
    w: 60,
    h: 22,
    art: (
      <>
        {box(0, 0, 60, 22, P, 2)}
        <path d="M0 5.500H60M0 11H60M0 16.500H60" stroke={S} strokeWidth={1} />
        {box(24, 0, 9, 22, O)}
      </>
    ),
  },
  tape: {
    w: 16,
    h: 16,
    art: (
      <>
        <circle cx={8} cy={8} r={8} fill={O} />
        <circle cx={8} cy={8} r={6.5} fill={Q} />
        <circle cx={8} cy={8} r={4.5} fill={W} />
      </>
    ),
  },
};

export function GoodsArt({ id, className }: { id: ProductId; className: string }) {
  const { w, h, art } = GOODS[id];
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={className}
      style={{ width: `calc(${w} * var(--cm))` }}
      aria-hidden="true"
    >
      {art}
    </svg>
  );
}
