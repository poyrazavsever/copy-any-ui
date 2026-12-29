import type { Look } from "./cheeses";

/** Radius and height of a wheel in drawing units. */
export const R = 370;
export const DEPTH = 84;
/** A wedge on a board lies with its cut side to the front, at this angle. */
export const FRONT = -8;

const n = (v: number) => Math.round(v * 100) / 100;

export function at(angle: number, radius = R) {
  const a = (angle * Math.PI) / 180;
  return [n(Math.cos(a) * radius), n(Math.sin(a) * radius)] as const;
}

/** A cut side: from the middle to the rim, and straight down. */
function face(angle: number) {
  const [x, y] = at(angle);
  return `M0 0L${x} ${y}v${DEPTH}L0 ${DEPTH}Z`;
}

/** Blue mould on a cut side: short strokes, always in the same places. */
const spots = [
  [0.13, 0.42, 0.01],
  [0.22, 0.72, 0.05],
  [0.29, 0.25, 0.04],
  [0.4, 0.5, 0.06],
  [0.49, 0.8, 0.01],
  [0.54, 0.22, 0.02],
  [0.6, 0.6, 0.07],
  [0.72, 0.32, 0.05],
  [0.79, 0.78, 0.04],
  [0.89, 0.5, 0.03],
];

function veins(angle: number) {
  const [x, y] = at(angle);
  return spots
    .map(([u, v, l]) => `M${n(x * u)} ${n(y * u + DEPTH * v)}l${n(x * l)} ${n(y * l + 4)}`)
    .join("");
}

/**
 * A slice of a wheel seen from above and a little from the front. Angles run clockwise from
 * the right. Whatever looks away from us is painted first and covered by the rind.
 */
export function Solid({
  from,
  to,
  look,
  shadow = 1,
}: {
  from: number;
  to: number;
  look: Look;
  shadow?: number;
}) {
  if (to - from < 0.5) return null;
  const [x0, y0] = at(from);
  const [x1, y1] = at(to);
  const top = `M0 0L${x0} ${y0}A${R} ${R} 0 ${to - from > 180 ? 1 : 0} 1 ${x1} ${y1}Z`;
  const start = Math.max(from, 0);
  const end = Math.min(to, 180);
  const [ax, ay] = at(start);
  const [bx, by] = at(end);
  const cut = (angle: number, normal: number) =>
    Math.sin((normal * Math.PI) / 180) > 0 && (
      <>
        <path
          d={face(angle)}
          // The light comes from the left: the more a side turns right, the darker it gets.
          fill={`color-mix(in srgb, ${look.shade} ${Math.round(
            Math.min(100, Math.max(0, Math.cos((normal * Math.PI) / 180) * 140)),
          )}%, ${look.paste})`}
        />
        {look.veins && (
          <path
            d={veins(angle)}
            fill="none"
            stroke="#4a6390"
            strokeWidth={13}
            strokeLinecap="round"
          />
        )}
      </>
    );
  return (
    <>
      <path
        d={top}
        fill="#4a2c00"
        opacity={0.2}
        transform={`translate(${n(20 * shadow)} ${n(DEPTH + 18 * shadow)})`}
      />
      {cut(from, from - 90)}
      {cut(to, to + 90)}
      {end > start && (
        <path
          d={`M${ax} ${ay}A${R} ${R} 0 0 1 ${bx} ${by}v${DEPTH}A${R} ${R} 0 0 0 ${ax} ${n(ay + DEPTH)}Z`}
          fill={look.side}
        />
      )}
      <path d={top} fill={look.rind} />
    </>
  );
}

/** One wedge lying on its own. */
export function Wedge({ look, angle }: { look: Look; angle: number }) {
  const [, top] = at(Math.max(-90, FRONT - angle));
  return (
    <svg
      viewBox={`-6 ${n(top - 6)} 382 ${n(DEPTH + 12 - top)}`}
      aria-hidden="true"
      focusable="false"
    >
      <Solid from={FRONT - angle} to={FRONT} look={look} />
    </svg>
  );
}
