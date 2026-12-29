import type { ReactNode } from "react";
import type { Kind } from "./shop";

/*
 * Everything on wheels, drawn once. A vehicle faces right, is 120 wide and stands on y = 78.
 * A rider reaches up to y = -24. One line weight, flat colour.
 */
const LINE = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
const SKIN = "#9a5b3a";

const HIP = { x: 45, y: 21 };
const CRANK = { x: 54, y: 59, r: 8 };
const BONE = 25;

/** A leg on the pedal: hip, knee and foot for a crank angle in radians. */
export function leg(turn: number) {
  const fx = CRANK.x + CRANK.r * Math.cos(turn);
  const fy = CRANK.y + CRANK.r * Math.sin(turn);
  const dx = fx - HIP.x;
  const dy = fy - HIP.y;
  const d = Math.hypot(dx, dy);
  const bend = Math.sqrt(Math.max(BONE * BONE - (d * d) / 4, 0));
  const kx = HIP.x + dx / 2 + (dy / d) * bend;
  const ky = HIP.y + dy / 2 - (dx / d) * bend;
  const n = (v: number) => v.toFixed(1);
  return `M${HIP.x} ${HIP.y}L${n(kx)} ${n(ky)}L${n(fx)} ${n(fy)}l7 1`;
}

export const REST = 0.5;

function Wheel({ x, r, y = 78 - r }: { x: number; r: number; y?: number }) {
  const spoke = r - 3;
  return (
    <g>
      <circle cx={x} cy={y} r={r - 2} fill="none" stroke="currentColor" strokeWidth={4} />
      <path
        data-spokes=""
        d={`M${x - spoke} ${y}h${spoke * 2}M${x} ${y - spoke}v${spoke * 2}`}
        stroke="currentColor"
        strokeWidth={1.2}
        style={{ transformOrigin: `${x}px ${y}px` }}
      />
    </g>
  );
}

function Head({ x, y, helmet }: { x: number; y: number; helmet: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={8} fill={SKIN} />
      <path
        d={`M${x - 10} ${y - 1}a10 10 0 0 1 20 0z`}
        fill={helmet}
        transform={`rotate(8 ${x} ${y})`}
      />
    </g>
  );
}

type RiderLook = { shirt: string; helmet: string; trousers: string };

export function Vehicle({
  kind,
  frame,
  rider,
  seat,
}: {
  kind: Kind;
  frame: string;
  rider?: RiderLook;
  /** Something behind the saddle, drawn before the rider. */
  seat?: ReactNode;
}) {
  if (kind === "scooter")
    return (
      <g>
        <Wheel x={27} r={14} />
        <Wheel x={98} r={14} />
        <path d="M88 20L98 62" {...LINE} stroke="currentColor" strokeWidth={5} />
        <path
          d="M9 55C9 43 17 37 30 37H57C60 45 61 51 64 57H76L84 22H92L89 58C88 66 83 68 77 68H46C45 57 37 49 27 49C20 49 14 52 9 55Z"
          fill={frame}
        />
        <path d="M22 34H56" {...LINE} stroke="currentColor" strokeWidth={6} />
        <path d="M89 21L85 11L76 12" {...LINE} stroke="currentColor" strokeWidth={4} />
        <circle cx={92} cy={25} r={4.5} fill="#fff" />
        {rider && (
          <g>
            <path d="M43 29L64 34L67 55l8 0" {...LINE} stroke={rider.trousers} strokeWidth={9} />
            <path d="M43 27L50 3" {...LINE} stroke={rider.shirt} strokeWidth={14} />
            <path d="M51 5L62 18L77 13" {...LINE} stroke={rider.shirt} strokeWidth={6.5} />
            <Head x={54} y={-13} helmet={rider.helmet} />
          </g>
        )}
      </g>
    );

  const electric = kind === "ebike";
  return (
    <g>
      <Wheel x={25} r={19} />
      <Wheel x={96} r={19} />
      {rider && (
        <path
          data-leg="far"
          d={leg(REST + Math.PI)}
          {...LINE}
          stroke="var(--sec-navy-line)"
          strokeWidth={8}
        />
      )}
      {seat}
      {electric ? (
        <>
          <path
            d="M25 59L47 40M25 59H54L44 27M84 30L96 59"
            {...LINE}
            stroke={frame}
            strokeWidth={4}
          />
          <path d="M54 59Q60 46 84 34" {...LINE} stroke={frame} strokeWidth={9} />
          <path d="M66 46.500L77 38.500" {...LINE} stroke="currentColor" strokeWidth={4} />
          <circle cx={54} cy={59} r={8} fill="currentColor" />
          <path d="M10 36H36" {...LINE} stroke="currentColor" strokeWidth={3.5} />
        </>
      ) : (
        <>
          <path
            d="M25 59L46 33L83 31M25 59H54L44 27M54 59L84 36M82 26L96 59"
            {...LINE}
            stroke={frame}
            strokeWidth={4}
          />
          <circle cx={54} cy={59} r={5.5} fill="currentColor" />
        </>
      )}
      <path d="M83 28L80 17L89 15" {...LINE} stroke="currentColor" strokeWidth={4} />
      <path d="M36 25.500H50" {...LINE} stroke="currentColor" strokeWidth={5.5} />
      {rider && (
        <g>
          <path data-leg="near" d={leg(REST)} {...LINE} stroke={rider.trousers} strokeWidth={8} />
          <path d="M46 18L58 -1" {...LINE} stroke={rider.shirt} strokeWidth={13} />
          <path d="M59 1L70 15L86 15" {...LINE} stroke={rider.shirt} strokeWidth={6} />
          <Head x={66} y={-14} helmet={rider.helmet} />
        </g>
      )}
    </g>
  );
}

/** A toddler in a child seat, on the rack of the bike it is handed to. */
export function ChildSeat({ shirt, helmet }: { shirt: string; helmet: string }) {
  return (
    <g>
      <path d="M14 -2L18 26H33V36" {...LINE} stroke="#fff" strokeWidth={6} />
      <path d="M24 20L23 6" {...LINE} stroke={shirt} strokeWidth={11} />
      <path d="M25 21L35 24L35 34" {...LINE} stroke="currentColor" strokeWidth={5.5} />
      <g transform="translate(24 -5) scale(.8)">
        <Head x={0} y={0} helmet={helmet} />
      </g>
    </g>
  );
}

/** Covered trailer, 100 wide. The arm ends at the rear axle of the bike in front. */
export function Trailer({ cover }: { cover: string }) {
  return (
    <g>
      <path d="M78 62H128" {...LINE} stroke="currentColor" strokeWidth={4} />
      <path d="M4 64V34Q4 14 26 14H46Q56 14 62 24L84 64Z" fill={cover} />
      <path d="M36 23H45Q51 23 55 30L64 47H36Z" fill="currentColor" />
      <path d="M4 34V14" {...LINE} stroke="currentColor" strokeWidth={2.5} />
      <path d="M4 3L20 8L4 14Z" fill="#fff" />
      <Wheel x={36} r={16} />
    </g>
  );
}

/** Half a bike for a child of five to eight. The bar ends at the seat post in front. */
export function TagAlong({
  frame,
  shirt,
  helmet,
}: {
  frame: string;
  shirt: string;
  helmet: string;
}) {
  return (
    <g>
      <Wheel x={22} r={15} />
      <path
        d="M22 63H46L38 40M22 63L39 44M46 63L66 46M66 28V46Q90 46 104 34L126 34"
        {...LINE}
        stroke={frame}
        strokeWidth={4}
      />
      <circle cx={46} cy={63} r={4.5} fill="currentColor" />
      <path d="M32 39H44" {...LINE} stroke="currentColor" strokeWidth={5} />
      <path d="M66 28H60" {...LINE} stroke="currentColor" strokeWidth={4} />
      <path d="M39 36L55 47L49 67l5 0" {...LINE} stroke="currentColor" strokeWidth={6} />
      <path d="M39 33L46 19" {...LINE} stroke={shirt} strokeWidth={10} />
      <path d="M47 21L54 30L62 28" {...LINE} stroke={shirt} strokeWidth={5} />
      <g transform="translate(51 8) scale(.85)">
        <Head x={0} y={0} helmet={helmet} />
      </g>
    </g>
  );
}
