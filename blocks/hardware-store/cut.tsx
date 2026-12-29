import { memo } from "react";
import type { Fixing, ThingId, WallId } from "./data";

/**
 * A cut through the wall. One SVG unit is one millimetre: x = 0 is the face of the wall, the room is on the left,
 * y = 0 is the line of the screw. `turn` runs from 0 (screw out) to 1 (tight); up to 1.25 the driver backs away.
 */

const INK = "#1c2126";
const STEEL = "#dfe4e7";
const STEEL_DARK = "#9aa4ab";
const PLUG = "#dc1620";
const LINE = 0.35;

const f = (n: number) => n.toFixed(2);
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));
const poly = (points: [number, number][]) =>
  `M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}Z`;

const PEBBLES = [
  [20, -14, 2.2],
  [14, 14, 3],
  [30, -21, 4],
  [27, 19, 4.4],
  [41, 13, 2.4],
  [45, -15, 3.2],
  [57, -20, 2.4],
  [55, 20, 3.8],
  [68, -9, 3.6],
  [70, 12, 2.6],
  [80, -20, 4],
  [83, 21, 3.4],
  [8, 23, 1.8],
];

const Wall = memo(function Wall({ wall }: { wall: WallId }) {
  if (wall === "brick") {
    return (
      <g>
        <rect x={12} y={-60} width={140} height={120} fill="#dda08e" />
        <rect x={12} y={18} width={140} height={10} fill="#d3d6d6" />
        <path d="M12 18H152M12 28H152" stroke={INK} strokeWidth={LINE} />
        <rect x={0} y={-60} width={12} height={120} fill="#fbfbfa" />
        <path d="M12 -60V60" stroke={INK} strokeWidth={LINE} />
        <path
          d="M28 -10h3M36 -15h4M52 -20h2M63 -13h4M31 12h3M47 14h4M69 11h3M78 -18h3M18 10h2M82 4h4"
          stroke="#c17f6c"
          strokeWidth={1.1}
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (wall === "board") {
    return (
      <g>
        <rect x={12.5} y={-60} width={140} height={120} fill="#59636b" />
        <rect x={0} y={-60} width={12.5} height={120} fill="#fbfbfa" />
        <path d="M1.1 -60V60M11.4 -60V60" stroke={STEEL_DARK} strokeWidth={0.5} />
        <path d="M12.5 -60V60" stroke={INK} strokeWidth={LINE} />
      </g>
    );
  }
  if (wall === "wood") {
    return (
      <g>
        <rect x={0} y={-60} width={140} height={120} fill="#ecd2a4" />
        <path
          d="M7 -60V60M15 -60V60M20 -60V60M31 -60C31 -20 34 -12 34 0S31 20 31 60M39 -60C39 -22 44 -12 44 0S39 22 39 60M50 -60V60M62 -60V60M67 -60V60M78 -60V60"
          fill="none"
          stroke="#d2ae75"
          strokeWidth={1}
        />
      </g>
    );
  }
  return (
    <g>
      <rect x={3} y={-60} width={140} height={120} fill="#aeb6bb" />
      {PEBBLES.map(([x, y, r]) => (
        <ellipse
          key={`${x} ${y}`}
          cx={x}
          cy={y}
          rx={r}
          ry={r * 0.72}
          fill={r > 3 ? "#8d979d" : "#c9cfd3"}
        />
      ))}
      <rect x={0} y={-60} width={3} height={120} fill="#fbfbfa" />
      <path d="M3 -60V60" stroke={INK} strokeWidth={LINE} />
    </g>
  );
});

const LAYERS: Record<WallId, [string, number][]> = {
  brick: [
    ["Plaster", 1.4],
    ["Brick", 14],
  ],
  board: [
    ["Board", 2.2],
    ["Just air", 14.5],
  ],
  wood: [["Solid wood", 2]],
  concrete: [["Concrete", 5]],
};

/** Whatever hangs there, cut along the same line. */
const Thing = memo(function Thing({ thing, thick }: { thing: ThingId; thick: number }) {
  const steel = { fill: STEEL_DARK, stroke: INK, strokeWidth: LINE };
  const wood = { fill: "#ffffff", stroke: INK, strokeWidth: LINE };
  switch (thing) {
    case "picture":
      return (
        <path
          d="M0 -13H-2V17Q-2 20 -5 20H-9Q-12 20 -12 17V9H-14V17Q-14 22 -9 22H-5Q0 22 0 17Z"
          {...steel}
        />
      );
    case "mirror":
      return (
        <g>
          <rect x={-thick} y={-10} width={thick} height={60} {...steel} />
          <rect x={-20} y={11} width={18} height={60} {...wood} />
          <rect
            x={-15}
            y={15}
            width={5}
            height={60}
            fill="#b9d3dc"
            stroke={INK}
            strokeWidth={LINE}
          />
        </g>
      );
    case "shelf":
      return (
        <g>
          <path d="M0 -17H-90V-20H0ZM0 -17V22H-3V-17Z" {...steel} />
          <rect x={-90} y={-38} width={90} height={18} {...wood} />
          <path d="M-3 -9L-12 -17H-3Z" {...steel} />
        </g>
      );
    case "pegs":
      return (
        <g>
          <path d="M-18 9H-34Q-39 8.5 -39 13.5T-34 18H-18Z" {...wood} />
          <rect x={-18} y={-22} width={18} height={45} {...wood} />
        </g>
      );
    case "cupboard":
      return (
        <g>
          <rect x={-18} y={-20} width={18} height={80} {...wood} />
          <rect x={-90} y={-36} width={90} height={16} {...wood} />
        </g>
      );
    default:
      return (
        <g>
          <path d="M0 -12H-3V19H-42V23H0Z" {...steel} />
          <circle cx={-31} cy={12} r={7} {...wood} />
          <circle cx={-31} cy={12} r={5} fill={STEEL} stroke={INK} strokeWidth={LINE} />
        </g>
      );
  }
});

/** One half of a nylon plug. The screw tip pushes the two halves apart as it passes. */
function plugHalf(fix: Fixing, tip: number, knot: number, side: 1 | -1) {
  const start = fix.skin;
  const length = fix.plug - knot * 6;
  const skin = fix.hole * 0.3;
  const shut = fix.hole * 0.1;
  const open = fix.screw * 0.45;
  const inner: [number, number][] = [];
  const outer: [number, number][] = [];
  const steps = Math.round(fix.plug / 1.25);
  for (let i = 0; i <= steps; i++) {
    const x = start + (length * i) / steps;
    const collar = 1 - smooth((x - start - 3) / 4);
    const wedge = Math.max(smooth((tip - x + 2) / 9), collar);
    const behind = clamp((x - 13) / Math.max(1, start + length - 13));
    const lobe = knot * 5.4 * Math.sin(Math.PI * behind);
    const gap = shut + (open - shut) * wedge + lobe;
    const tooth = i > 4 && i % 3 === 0 ? 0.55 : 0;
    const nose = i === steps ? 0.7 : 0;
    inner.push([x, side * gap]);
    outer.push([x, side * (gap + skin + tooth - nose)]);
  }
  return poly([...inner, ...outer.reverse()]);
}

function screwPath(fix: Fixing, head: number, tip: number, phase: number) {
  const { screw: dia, kind } = fix;
  const pitch = dia * 0.46;
  const from = head + (kind === "anchor" ? 2 : Math.max(dia, fix.length * 0.28));
  const slim = (x: number) => (kind === "anchor" ? 1 : clamp((tip - x) / (dia * 1.4)));
  const top: [number, number][] = [];
  const bottom: [number, number][] = [];
  const lines: string[] = [];
  const first = Math.ceil((from - phase) / pitch);
  for (let k = first; k * pitch + phase < tip - 0.4; k++) {
    const x = k * pitch + phase;
    const half = x + pitch / 2;
    top.push([x, -dia * 0.5 * slim(x)], [half, -dia * 0.35 * slim(half)]);
    bottom.push([x, dia * 0.35 * slim(x)], [half, dia * 0.5 * slim(half)]);
    if (half < tip) {
      lines.push(`M${f(x)} ${f(-dia * 0.46 * slim(x))}L${f(half)} ${f(dia * 0.46 * slim(half))}`);
    }
  }
  const last = (points: [number, number][]) => points.filter(([x]) => x < tip);
  const neck = dia * 0.38;
  const headShape: [number, number][] =
    kind === "anchor"
      ? [
          [head, -neck],
          [head, -dia * 0.95],
          [head - 2.4, -dia * 0.8],
          [head - 2.4, dia * 0.8],
          [head, dia * 0.95],
          [head, neck],
        ]
      : [
          [head + dia * 0.55, -neck],
          [head, -dia],
          [head, dia],
          [head + dia * 0.55, neck],
        ];
  const body = poly([
    ...headShape,
    [from, neck],
    ...last(bottom),
    [tip, kind === "anchor" ? dia * 0.35 : 0],
    [tip, kind === "anchor" ? -dia * 0.35 : 0],
    ...last(top).reverse(),
    [from, -neck],
  ]);
  return { body, lines: lines.join("") };
}

export function Cut({ fixing: fix, turn, label }: { fixing: Fixing; turn: number; label: string }) {
  const drive = Math.min(1, turn);
  const folds = fix.kind === "anchor" || fix.kind === "knot";
  const inward = folds ? clamp(drive / 0.62) : drive;
  const fold = folds ? smooth((drive - 0.58) / 0.42) : 0;
  const lastTip = fix.length - fix.thick;
  const travel = lastTip - fix.skin - 2;
  const head = -fix.thick - travel * (1 - inward);
  const tip = head + fix.length;
  const pitch = fix.screw * 0.46;
  // One turn, one pitch: seen from the wall, the thread stands still while the screw moves through it.
  const phase = -((fold * 5 * pitch) % pitch);
  const { body, lines } = screwPath(fix, head, tip, phase);

  const angle = ((travel * inward + fold * 5 * pitch) / pitch) * Math.PI * 0.5;
  const away = smooth((turn - 1) / 0.25) * 15;
  const bit = head - away - (fix.kind === "anchor" ? 2.4 : 0);
  const facets = [0, 1, 2, 3, 4, 5]
    .map((k) => angle + (k * Math.PI) / 3)
    .filter((a) => Math.cos(a) > 0.05)
    .map((a) => ({ key: f(a), y: 3.1 * Math.sin(a) }));

  const r = fix.hole / 2;
  const through = fix.wall === "board";
  const hole = through
    ? `M0 ${-r}H12.5V${r}H0Z`
    : `M0 ${-r}H${fix.depth}L${fix.depth + r * 0.6} 0L${fix.depth} ${r}H0Z`;

  const nut = 40 - fold * 17;
  const half = (nut - 14) / 2;
  const apex = 4.3 + Math.sqrt(Math.max(0, 13.02 * 13.02 - half * half));

  return (
    <svg
      viewBox="-42 -27 126 54"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={label}
    >
      <Wall wall={fix.wall} />
      <path d={hole} fill="#3a4147" />
      <path d="M0 -60V60" stroke={INK} strokeWidth={LINE} />
      <g fontSize={3.1} fontWeight={600} fill={fix.wall === "board" ? "#ffffff" : INK}>
        {LAYERS[fix.wall].map(([name, x]) => (
          <text key={name} x={x} y={-17} fill={x < 12 ? INK : undefined}>
            {name}
          </text>
        ))}
      </g>

      {fix.kind === "plug" || fix.kind === "knot" ? (
        <g fill={PLUG} stroke={INK} strokeWidth={LINE} strokeLinejoin="round">
          <path d={plugHalf(fix, tip, fold, -1)} />
          <path d={plugHalf(fix, tip, fold, 1)} />
        </g>
      ) : null}
      {fix.kind === "anchor" ? (
        <g>
          {[-1, 1].map((side) => (
            <g key={side}>
              <path
                d={`M13 ${side * 4.2}H14L${f(14 + half)} ${f(side * apex)}L${f(nut)} ${side * 4.2}H${f(nut + 2)}`}
                fill="none"
                stroke={INK}
                strokeWidth={2.1}
                strokeLinejoin="round"
              />
              <path
                d={`M13 ${side * 4.2}H14L${f(14 + half)} ${f(side * apex)}L${f(nut)} ${side * 4.2}H${f(nut + 2)}`}
                fill="none"
                stroke={PLUG}
                strokeWidth={1.4}
                strokeLinejoin="round"
              />
              <rect
                x={0}
                y={side < 0 ? -5 : 3.4}
                width={14}
                height={1.6}
                fill={PLUG}
                stroke={INK}
                strokeWidth={LINE}
              />
            </g>
          ))}
          <rect
            x={f(nut)}
            y={-5}
            width={9}
            height={10}
            fill={PLUG}
            stroke={INK}
            strokeWidth={LINE}
          />
        </g>
      ) : null}

      <Thing thing={fix.thing} thick={fix.thick} />
      <rect
        x={-fix.thick}
        y={-fix.screw * 0.55}
        width={fix.thick}
        height={fix.screw * 1.1}
        fill="#3a4147"
      />

      <path d={body} fill={STEEL} stroke={INK} strokeWidth={LINE} strokeLinejoin="round" />
      <path d={lines} stroke={INK} strokeWidth={0.28} />

      <g transform={`translate(${f(bit)} 0)`}>
        <path
          d="M0 -1.4L-4 -3.1H-120V3.1H-4L0 1.4Z"
          fill="#59636b"
          stroke={INK}
          strokeWidth={LINE}
          strokeLinejoin="round"
        />
        {facets.map((facet) => (
          <path key={facet.key} d={`M-5 ${f(facet.y)}H-120`} stroke={INK} strokeWidth={0.3} />
        ))}
      </g>
    </svg>
  );
}
