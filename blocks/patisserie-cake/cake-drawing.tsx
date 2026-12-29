import type { ReactNode } from "react";
import { type Cake, type Cm, type EdgeId, FILLINGS, ICINGS, type IcingId, stackFor } from "./cakes";

/**
 * The cake is a small true model: round tiers seen from a little above, flattened onto the page.
 * A point (x, y, z) lands at (x, y * TILT - z). Angles run clockwise, 90 degrees faces the viewer.
 */
const TILT = 0.3;
const TALL = 104;
const HEADING = 78;
const HALF = 24;
const CHOCOLATE = "#3d1720";
const SHADE = "#3a0d26";

export type Frame = {
  /** 0 is not there, 1 is full height. */
  rise: Record<Cm, number>;
  /** How far the icing has been smoothed round, 0 to 1. */
  coat: Record<Cm, number>;
  /** What is under the fresh icing: an older colour, or bare sponge. */
  under: Record<Cm, IcingId | null>;
  icing: IcingId;
  filling: Cake["filling"];
  edge: EdgeId;
  edgeIn: number;
  /** 0 is in the cake, 1 is on the plate. */
  slice: number;
  owner: Cm;
  scale: number;
};

export const SIZES: Cm[] = [30, 25, 20, 15];
const SCALES = [1, 1.5, 1.3, 1.14, 1];
export const scaleFor = (tiers: number) => SCALES[tiers];

export function stillFrame(cake: Cake, slice = 1, scale?: number): Frame {
  const stack = stackFor(cake.people);
  const each = <T,>(value: (cm: Cm) => T) =>
    Object.fromEntries(SIZES.map((cm) => [cm, value(cm)])) as Record<Cm, T>;
  return {
    rise: each((cm) => (stack.includes(cm) ? 1 : 0)),
    coat: each(() => 1),
    under: each(() => null),
    icing: cake.icing,
    filling: cake.filling,
    edge: cake.edge,
    edgeIn: 1,
    slice,
    owner: stack[stack.length - 1],
    scale: scale ?? scaleFor(stack.length),
  };
}

const n = (v: number) => Math.round(v * 10) / 10;
const rad = (deg: number) => (deg * Math.PI) / 180;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const at = (x: number, y: number, z: number) => `${n(x)} ${n(y * TILT - z)}`;
const rim = (r: number, deg: number, z: number) =>
  at(r * Math.cos(rad(deg)), r * Math.sin(rad(deg)), z);
const arc = (r: number, deg: number, z: number, large = 0, sweep = 1) =>
  `A${n(r)} ${n(r * TILT)} 0 ${large} ${sweep} ${rim(r, deg, z)}`;

const disc = (r: number, z: number) => `M${rim(r, 0, z)}${arc(r, 180, z)}${arc(r, 360, z)}Z`;
/** The curved side between two heights and two angles. */
const wall = (r: number, z0: number, z1: number, a = 0, b = 180) =>
  `M${rim(r, a, z1)}${arc(r, b, z1)}L${rim(r, b, z0)}${arc(r, a, z0, 0, 0)}Z`;

function layers(filling: Cake["filling"]) {
  const { sponge, cream, jam } = FILLINGS[filling];
  return [
    { from: 0, to: 0.24, fill: sponge },
    { from: 0.24, to: 0.29, fill: jam },
    { from: 0.29, to: 0.35, fill: cream },
    { from: 0.35, to: 0.59, fill: sponge },
    { from: 0.59, to: 0.64, fill: jam },
    { from: 0.64, to: 0.7, fill: cream },
    { from: 0.7, to: 1, fill: sponge },
  ];
}

/** A flat cut face from the middle of the cake to its rim. */
function CutFace(props: {
  x: number;
  y: number;
  z: number;
  r: number;
  deg: number;
  filling: Cake["filling"];
  icing: string;
  shade: number;
}) {
  const { x, y, z, r, deg, shade } = props;
  const c = Math.cos(rad(deg));
  const d = Math.sin(rad(deg));
  const quad = (r0: number, r1: number, z0: number, z1: number) =>
    `M${at(x + c * r0, y + d * r0, z + z0)}L${at(x + c * r1, y + d * r1, z + z0)}L${at(x + c * r1, y + d * r1, z + z1)}L${at(x + c * r0, y + d * r0, z + z1)}Z`;
  const inside = TALL - 8;
  return (
    <>
      <path d={quad(0, r, 0, TALL)} fill={props.icing} />
      {layers(props.filling).map((l) => (
        <path key={l.from} d={quad(0, r - 7, l.from * inside, l.to * inside)} fill={l.fill} />
      ))}
      {shade > 0 && <path d={quad(0, r, 0, TALL)} fill={SHADE} opacity={shade} />}
    </>
  );
}

/** Piped pearls: a round-capped dotted line that follows the rim. */
function Pearls({ d, size, color }: { d: string; size: number; color: string }) {
  const line = {
    d,
    fill: "none",
    strokeLinecap: "round" as const,
    strokeDasharray: `0 ${n(size * 0.98)}`,
  };
  return (
    <>
      <path
        {...line}
        stroke={SHADE}
        strokeOpacity={0.28}
        strokeWidth={n(size)}
        transform="translate(1.4 2)"
      />
      <path {...line} stroke={color} strokeWidth={n(size)} />
      <path
        {...line}
        stroke="#fff"
        strokeOpacity={0.6}
        strokeWidth={n(size * 0.28)}
        transform={`translate(${n(-size * 0.17)} ${n(-size * 0.2)})`}
      />
    </>
  );
}

function Berries({ r, z, from, to, size }: Record<"r" | "z" | "from" | "to" | "size", number>) {
  const count = Math.max(1, Math.round((rad(to - from) * r) / 23));
  const spots = Array.from({ length: count }, (_, i) => from + ((i + 0.5) / count) * (to - from));
  spots.sort((a, b) => Math.sin(rad(a)) - Math.sin(rad(b)));
  return spots.map((deg) => (
    <use
      key={n(deg)}
      href="#cake-berry"
      x={n(r * Math.cos(rad(deg)))}
      y={n((r * Math.sin(rad(deg)) * TILT - z) / 1)}
      style={{ scale: size, transformBox: "fill-box", transformOrigin: "50% 80%" }}
    />
  ));
}

const RUNS = [30, 16, 40, 22, 34, 14, 46, 24];
function dripPath(r: number, z: number, grow: number, a: number, b: number) {
  const count = Math.round((rad(b - a) * r) / 19);
  let d = wall(r + 0.6, z - 7 * grow, z, a, b);
  for (let i = 0; i < count; i++) {
    const deg = a + ((i + 0.5) / count) * (b - a);
    const half = 6.2 * Math.max(0.3, Math.sin(rad(deg)));
    const x = r * Math.cos(rad(deg));
    const y = r * Math.sin(rad(deg)) * TILT - z;
    const run = RUNS[(i * 3 + Math.round(r / 30)) % RUNS.length] * grow;
    d += `M${n(x - half)} ${n(y)}V${n(y + run)}a${n(half)} ${n(half)} 0 0 0 ${n(half * 2)} 0V${n(y)}Z`;
  }
  return d;
}

/** Decoration that sits on the rim: the back half goes behind the plaque, the front half before it. */
function Rim(props: { r: number; z: number; frame: Frame; a: number; b: number }) {
  const { r, z, frame, a, b } = props;
  const grow = ease(frame.edgeIn);
  if (grow <= 0.02 || b - a < 1) return null;
  if (frame.edge === "shells") {
    const d = `M${rim(r - 5, a, z + 3)}${arc(r - 5, b, z + 3)}`;
    return <Pearls d={d} size={14 * grow} color={ICINGS[frame.icing].trim} />;
  }
  if (frame.edge === "berries") {
    return <Berries r={r - 11} z={z + 1} from={a} to={b} size={grow} />;
  }
  return null;
}

function Tier(props: {
  id: string;
  cm: Cm;
  z: number;
  frame: Frame;
  /** Size of the tier standing on this one, for its shadow. */
  above?: number;
  children?: ReactNode;
}) {
  const { id, cm, z, frame, above } = props;
  const r = cm * 6;
  const grown = ease(frame.rise[cm]);
  const top = z + TALL * grown;
  const coat = Math.min(1, Math.max(0, frame.coat[cm]));
  const cut = frame.owner === cm && frame.slice > 0.001;
  const a = HEADING - HALF;
  const b = HEADING + HALF;
  const color = ICINGS[frame.icing].color;
  const sides = cut
    ? [
        [0, a],
        [b, 180],
      ]
    : [[0, 180]];
  const lid = cut ? `M${at(0, 0, top)}L${rim(r, b, top)}${arc(r, a + 360, top, 1)}Z` : disc(r, top);
  const knife = -r * Math.cos(Math.PI * coat);
  const drip = frame.edge === "drip" ? ease(frame.edgeIn) : 0;

  const iced = (fill: string) => (
    <>
      {sides.map(([from, to]) => (
        <path key={from} d={wall(r, z, top, from, to)} fill={fill} />
      ))}
      <path d={lid} fill={fill} />
      <path d={lid} fill="#fff" opacity={0.2} />
    </>
  );
  const under = frame.under[cm];

  return (
    <g>
      <linearGradient id={`${id}-${cm}`} gradientUnits="userSpaceOnUse" x1={-r} x2={r}>
        <stop offset="0" stopColor={SHADE} stopOpacity="0.16" />
        <stop offset="0.2" stopColor="#fff" stopOpacity="0.26" />
        <stop offset="0.46" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor={SHADE} stopOpacity="0.42" />
      </linearGradient>
      {coat < 1 && (
        <clipPath id={`${id}-c${cm}`}>
          <rect x={-r - 20} y={n(-top - r)} width={n(coat > 0 ? knife + r + 20 : 0)} height="900" />
        </clipPath>
      )}

      {coat < 1 &&
        (under ? (
          iced(ICINGS[under].color)
        ) : (
          <>
            {layers(frame.filling).map((l) => (
              <path
                key={l.from}
                d={wall(r - 3, z + (top - z) * l.from, z + (top - z) * l.to)}
                fill={l.fill}
              />
            ))}
            <path d={disc(r - 3, top)} fill={FILLINGS[frame.filling].sponge} />
          </>
        ))}

      <g clipPath={coat < 1 ? `url(#${id}-c${cm})` : undefined}>
        {iced(color)}
        {drip > 0 && (
          <>
            {sides.map(([from, to]) => (
              <path key={from} d={dripPath(r, top, drip, from + 1, to - 1)} fill={CHOCOLATE} />
            ))}
            <path d={lid} fill={CHOCOLATE} stroke={CHOCOLATE} strokeWidth="1.6" opacity={drip} />
          </>
        )}
      </g>
      {sides.map(([from, to]) => (
        <path key={from} d={wall(r, z, top, from, to)} fill={`url(#${id}-${cm})`} />
      ))}

      {cut && (
        <>
          <path
            d={`M${at(0, 0, z)}L${rim(r, a, z)}${arc(r, b, z)}Z`}
            fill={ICINGS[frame.icing].color}
          />
          <path d={`M${at(0, 0, z)}L${rim(r, a, z)}${arc(r, b, z)}Z`} fill={SHADE} opacity={0.3} />
          <CutFace
            {...{ x: 0, y: 0, z, r, deg: b, filling: frame.filling, icing: color, shade: 0.24 }}
          />
          <CutFace
            {...{ x: 0, y: 0, z, r, deg: a, filling: frame.filling, icing: color, shade: 0.05 }}
          />
        </>
      )}

      {above !== undefined && above > 0 && (
        <path d={disc(above + 7, top)} fill={SHADE} opacity={0.2} transform="translate(5 1)" />
      )}

      <g clipPath={coat < 1 ? `url(#${id}-c${cm})` : undefined}>
        {frame.edge === "shells" &&
          sides.map(([from, to]) => (
            <Pearls
              key={from}
              d={`M${rim(r + 2, Math.max(from, 3), z + 4)}${arc(r + 2, Math.min(to, 177), z + 4)}`}
              size={11 * ease(frame.edgeIn)}
              color={ICINGS[frame.icing].trim}
            />
          ))}
        <Rim r={r} z={top} frame={frame} a={180} b={360} />
      </g>
      {props.children}
      <g clipPath={coat < 1 ? `url(#${id}-c${cm})` : undefined}>
        {sides.map(([from, to]) => (
          <Rim key={from} r={r} z={top} frame={frame} a={from} b={to} />
        ))}
      </g>

      {coat > 0 && coat < 1 && <Scraper x={knife} r={r} z={z} top={top} coat={coat} />}
    </g>
  );
}

/** The steel scraper that rides round the side while the turntable makes its turn. */
function Scraper({ x, r, z, top, coat }: Record<"x" | "r" | "z" | "top" | "coat", number>) {
  const y = r * Math.sin(Math.PI * coat) * TILT;
  const wide = 7 + 9 * Math.sin(Math.PI * coat);
  return (
    <g opacity={Math.min(1, Math.sin(Math.PI * coat) * 5)}>
      <rect x={n(x)} y={n(y - top - 12)} width={n(wide)} height={n(top - z + 14)} fill="#f7f7f2" />
      <rect x={n(x)} y={n(y - top - 12)} width="3" height={n(top - z + 14)} fill="#a9b3ae" />
      <rect
        x={n(x + wide - 2)}
        y={n(y - top + 4)}
        width="13"
        height={n(top - z - 18)}
        rx="6"
        fill={CHOCOLATE}
      />
    </g>
  );
}

/** One wedge of cake standing anywhere, turned to any heading. */
export function Wedge(props: {
  x: number;
  y: number;
  z: number;
  r: number;
  heading: number;
  frame: Pick<Frame, "icing" | "filling" | "edge" | "edgeIn">;
}) {
  const { x, y, z, r, heading, frame } = props;
  const a = heading - HALF;
  const b = heading + HALF;
  const color = ICINGS[frame.icing].color;
  const steps = Array.from({ length: 9 }, (_, i) => a + (i / 8) * (b - a));
  const p = (deg: number, h: number, inset = 0) =>
    at(x + (r - inset) * Math.cos(rad(deg)), y + (r - inset) * Math.sin(rad(deg)), z + h);
  const back = steps
    .slice(1)
    .map((deg, i) => ({ from: steps[i], to: deg, mid: (steps[i] + deg) / 2 }));
  const lid = `M${at(x, y, z + TALL)}L${steps.map((deg) => p(deg, TALL)).join("L")}Z`;
  const face = { x, y, z, r, filling: frame.filling, icing: color };
  const line = `M${steps.map((deg) => p(deg, TALL + 3, 5)).join("L")}`;
  return (
    <g>
      {Math.sin(rad(a - 90)) > 0 && <CutFace {...face} deg={a} shade={0.12} />}
      {back
        .filter((s) => Math.sin(rad(s.mid)) > 0)
        .map((s) => (
          <g key={n(s.from - a)}>
            <path
              d={`M${p(s.from, 0)}L${p(s.to, 0)}L${p(s.to, TALL)}L${p(s.from, TALL)}Z`}
              fill={color}
              stroke={color}
              strokeWidth="0.8"
            />
            <path
              d={`M${p(s.from, 0)}L${p(s.to, 0)}L${p(s.to, TALL)}L${p(s.from, TALL)}Z`}
              fill={SHADE}
              opacity={n(Math.max(0, 0.03 + 0.38 * Math.cos(rad(s.mid))) * 100) / 100}
            />
          </g>
        ))}
      {Math.sin(rad(b + 90)) > 0 && <CutFace {...face} deg={b} shade={0} />}
      <path d={lid} fill={frame.edge === "drip" ? CHOCOLATE : color} />
      <path d={lid} fill="#fff" opacity={frame.edge === "drip" ? 0.05 : 0.2} />
      {frame.edge === "shells" && (
        <Pearls d={line} size={14 * ease(frame.edgeIn)} color={ICINGS[frame.icing].trim} />
      )}
      {frame.edge === "berries" && (
        <g transform={`translate(${n(x)} ${n(y * TILT)})`}>
          <Berries r={r - 11} z={z + TALL + 1} from={a} to={b} size={ease(frame.edgeIn)} />
        </g>
      )}
    </g>
  );
}

/** Splits the words over two lines near the middle, when there is a space to split at. */
export function twoLines(words: string) {
  const text = words.trim();
  if (text.length < 10 || !text.includes(" ")) return [text];
  const gaps = [...text.matchAll(/ /g)].map((m) => m.index);
  const middle = (text.length - 1) / 2;
  const best = gaps.reduce((a, b) => (Math.abs(b - middle) < Math.abs(a - middle) ? b : a));
  return [text.slice(0, best), text.slice(best + 1)];
}

function Plaque({
  words,
  r,
  z,
  className,
}: {
  words: string;
  r: number;
  z: number;
  className: string;
}) {
  const lines = twoLines(words);
  if (!lines[0]) return null;
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.min(23, 158 / (longest * 0.6));
  const w = Math.max(58, longest * size * 0.6 + 30);
  const h = lines.length * size * 1.16 + 22;
  const foot = -r * 0.25 * TILT - z + 5;
  const rows = lines.map((line, i) => ({
    line,
    y: n(foot - h + 11 + size * (0.86 + i * 1.16)),
  }));
  return (
    <g>
      <rect
        x={n(-w / 2 + 4)}
        y={n(foot - h - 3)}
        width={n(w)}
        height={n(h + 2)}
        rx="7"
        fill="#24090f"
      />
      <rect x={n(-w / 2)} y={n(foot - h)} width={n(w)} height={n(h)} rx="7" fill="#4a1c27" />
      {rows.map(({ line, y }) => (
        <text
          key={y}
          className={className}
          x="0"
          y={y}
          textAnchor="middle"
          fontSize={n(size)}
          fill="#fff3e2"
        >
          {line}
        </text>
      ))}
    </g>
  );
}

const PORCELAIN = "#fffaf0";

/** The whole drawing. The origin is the top of the stand, below the middle of the cake. */
export function CakeDrawing(props: {
  id: string;
  frame: Frame;
  words: string;
  lettering: string;
  /** The maker shows a tall stand and the plate; the shelf cakes stand on a flat board. */
  stand?: boolean;
}) {
  const { frame, id, stand } = props;
  const s = frame.scale;
  const present = SIZES.filter((cm) => frame.rise[cm] > 0.001);
  const base = present.reduce((r, cm) => Math.max(r, cm * 6 * Math.min(1, frame.rise[cm] * 3)), 80);
  const heights = present.map((cm) => TALL * ease(frame.rise[cm]));
  const floors = heights.map((_, i) => heights.slice(0, i).reduce((sum, h) => sum + h, 0));
  const topAt = heights.reduce((sum, h) => sum + h, 0);

  const legs = 56 / s;
  const board = base + 22;
  const r = frame.owner * 6;
  const dish = { x: board + r * 0.58 + 4 / s, y: 26 / s / TILT, z: -legs, r: r * 0.72 };

  const t = ease(frame.slice);
  const home = { x: 0, y: 0, z: floors[present.indexOf(frame.owner)] ?? 0 };
  const out = {
    x: Math.cos(rad(HEADING)) * r * 1.5,
    y: Math.sin(rad(HEADING)) * r * 1.5,
    z: home.z + 10,
  };
  const rest = { x: dish.x - r * 0.54, y: dish.y + r * 0.1, z: dish.z + 5 / s };
  const along = (k: "x" | "y" | "z") =>
    (1 - t) ** 2 * home[k] + 2 * t * (1 - t) * out[k] + t * t * rest[k];
  const turn = Math.min(1, Math.max(0, (t - 0.25) / 0.75));
  const heading = mix(HEADING, -20, turn * turn * (3 - 2 * turn));

  return (
    <g transform={`scale(${Math.round(s * 1000) / 1000})`}>
      {stand && (
        <>
          <path
            d={disc(board * 0.62, -legs - 3 / s)}
            fill={SHADE}
            opacity={0.35}
            transform="translate(8 3)"
          />
          <path d={disc(board * 0.5, -legs - 2 / s)} fill="#d9cdbb" />
          <path d={disc(board * 0.5, -legs + 3 / s)} fill={PORCELAIN} />
          <path
            d={`M${n(-board * 0.13)} 0C${n(-board * 0.09)} ${n(legs * 0.5)} ${n(-board * 0.12)} ${n(legs * 0.8)} ${n(-board * 0.3)} ${n(legs)}H${n(board * 0.3)}C${n(board * 0.12)} ${n(legs * 0.8)} ${n(board * 0.09)} ${n(legs * 0.5)} ${n(board * 0.13)} 0Z`}
            fill="#e9dfcf"
          />
        </>
      )}
      <path d={disc(board, stand ? -9 / s : -5)} fill="#d3c6b4" />
      <path d={wall(board, stand ? -9 / s : -5, 0)} fill="#e9dfcf" />
      <path d={disc(board, 0)} fill={PORCELAIN} />
      <path d={disc(base + 6, 0)} fill={SHADE} opacity={0.16} transform="translate(5 2)" />

      {present.map((cm, i) => (
        <Tier
          key={cm}
          id={id}
          cm={cm}
          z={floors[i]}
          frame={frame}
          above={present[i + 1] && present[i + 1] * 6 * Math.min(1, frame.rise[present[i + 1]] * 3)}
        >
          {i === present.length - 1 && (
            <Plaque words={props.words} r={cm * 6} z={topAt} className={props.lettering} />
          )}
        </Tier>
      ))}

      {stand && (
        <g>
          <g transform={`translate(${n(dish.x)} ${n(dish.y * TILT)})`}>
            <path
              d={disc(dish.r, dish.z - 3 / s)}
              fill={SHADE}
              opacity={0.35}
              transform="translate(5 3)"
            />
            <path d={disc(dish.r, dish.z)} fill="#d9cdbb" />
            <path d={disc(dish.r, dish.z + 4 / s)} fill={PORCELAIN} />
            <path d={disc(dish.r * 0.76, dish.z + 4 / s)} fill="#efe6d8" />
          </g>
          {frame.slice > 0.001 && (
            <Wedge
              x={along("x")}
              y={along("y")}
              z={along("z")}
              r={r}
              heading={heading}
              frame={frame}
            />
          )}
        </g>
      )}
    </g>
  );
}

/** Shared raspberry, drawn once per page. */
export function BerrySymbol() {
  const drops = [
    [-5, -4],
    [0.5, -6],
    [5.6, -3.4],
    [-6.4, 1.4],
    [-0.8, 0],
    [4.8, 2.2],
    [-3, 5.4],
    [2.4, 6.4],
  ];
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        <g id="cake-berry">
          <circle cy="-7" r="10.4" fill="#86103a" />
          {drops.map(([x, y]) => (
            <g key={`${x}`}>
              <circle cx={x} cy={y - 7} r="3.7" fill="#c21b52" />
              <circle cx={x - 1} cy={y - 8.2} r="1.1" fill="#f59ab4" />
            </g>
          ))}
        </g>
      </defs>
    </svg>
  );
}
