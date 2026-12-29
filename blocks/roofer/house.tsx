import type { ReactNode } from "react";
import type { PlaceId } from "./data";
import {
  COURSE,
  FLAT_Z,
  face,
  line,
  M,
  main,
  type P3,
  project,
  RIDGE_Z,
  TILE,
  tiling,
  W,
  WING_START,
  WING_X,
  WING_Z,
} from "./geometry";

/* Light comes from the street on the right: walls to the street are white, side walls grey. */
const LIT = "#f4f7fa";
const SHADE = "#c3d0dc";
const EDGE = "#dde6ed";
const ROOF = "#30495e";
const ROOF_SIDE = "#22384b";
const ROOF_FAR = "#456178";
const JOINT = "#466177";
const JOINT_SIDE = "#344f65";
const GLASS = "#3f5d76";
const LEAD = "#8ea3b4";
const DARK = "#0d1922";
const NEW = "#ffffff";
const NEW_LINE = "#8296a6";
const BAD = "#ff5c1a";

const marks = tiling();

/** A pane on a wall to the street (y fixed) or on a side wall (x fixed). */
const street = (y: number, x0: number, x1: number, z0: number, z1: number) =>
  face([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]);
const side = (x: number, y0: number, y1: number, z0: number, z1: number) =>
  face([x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]);

const BOX = { x0: 6.1, x1: 7, y0: 3.9, y1: 4.7, top: 9.35 };

function Windows() {
  const lit: [number, number, number, number, number][] = [
    [7, 6.9, 8, 3.1, 4.3],
    [7, 9.2, 10.3, 3.1, 4.3],
    [7, 8.3, 10.3, 0.8, 2.1],
    [10, 2.6, 4.3, 3.2, 4.6],
    [10, 2.2, 4.7, 0.7, 2.1],
  ];
  return (
    <>
      {lit.map(([y, x0, x1, z0, z1]) => (
        <g key={`${y}-${x0}-${z0}`}>
          <path d={street(y, x0, x1, z0, z1)} fill={GLASS} />
          <path
            d={line([(x0 + x1) / 2, y, z0], [(x0 + x1) / 2, y, z1])}
            stroke={LIT}
            strokeWidth="7"
          />
          <path d={street(y, x0 - 0.08, x1 + 0.08, z0 - 0.12, z0)} fill={SHADE} />
        </g>
      ))}
      <path d={street(7, 6.5, 7.4, 0, 2.1)} fill={ROOF} />
    </>
  );
}

/** Rows of ridge caps from x0 to x1, each half a metre long. */
function Caps({ from, count, fill, edge }: P) {
  return (
    <g fill={fill} stroke={edge} strokeWidth="2" strokeLinejoin="round">
      {Array.from({ length: count }, (_, i) => from + i * 0.5).map((x) => (
        <path
          key={x}
          d={face(
            [x, 3.32, RIDGE_Z - 0.06],
            [x, 3.5, RIDGE_Z + 0.1],
            [x, 3.72, main(3.72, 0.03)],
            [x + 0.5, 3.72, main(3.72, 0.03)],
            [x + 0.5, 3.5, RIDGE_Z + 0.1],
            [x + 0.5, 3.32, RIDGE_Z - 0.06],
          )}
        />
      ))}
    </g>
  );
}
type P = { from: number; count: number; fill: string; edge: string };

/** A length of gutter; drop lets one end hang. */
function Gutter({ x0, x1, drop = 0, fill = EDGE }: G) {
  const a = main(7.35) - 0.04;
  return (
    <>
      <path
        d={face([x0, 7.36, a], [x1, 7.36, a - drop], [x1, 7.52, a - drop], [x0, 7.52, a])}
        fill={DARK}
      />
      <path
        d={face(
          [x0, 7.52, a],
          [x1, 7.52, a - drop],
          [x1, 7.48, a - drop - 0.16],
          [x0, 7.48, a - 0.16],
        )}
        fill={fill}
        stroke={NEW_LINE}
        strokeWidth="1.5"
      />
    </>
  );
}
type G = { x0: number; x1: number; drop?: number; fill?: string };

/** A length of valley lead, by how far down it starts and ends. */
const valley = (a: number, b: number, w = 0.2) =>
  face(
    M(WING_X + a, WING_START + a - w, 0.02),
    M(WING_X + b, WING_START + b - w, 0.02),
    [WING_X + b, WING_START + b, WING_Z - b * 0.84],
    W(WING_X + b - w, WING_START + b, 0.02),
    W(WING_X + a - w, WING_START + a, 0.02),
    [WING_X + a, WING_START + a, WING_Z - a * 0.84],
  );

function Pipe({ collar }: { collar?: boolean }) {
  const [x, y] = project(10.1, 4.6, main(4.6));
  if (collar) return <ellipse cx={x} cy={y} rx="27" ry="20" />;
  return (
    <>
      <path d={`M${x - 11} ${y}V${y - 62}h22V${y}a11 6 0 0 1-22 0Z`} fill={EDGE} />
      <path d={`M${x - 11} ${y}V${y - 62}h8V${y + 5}a11 6 0 0 1-8-5Z`} fill={LEAD} />
      <ellipse cx={x} cy={y - 62} rx="11" ry="6" fill={DARK} />
    </>
  );
}

/** One tile lying on the big slope: column and row, free to slip and lift. */
const tile = (col: number, row: number, slip = 0, turn = 0) => {
  const x = 11.25 - TILE * (col + (row % 2 ? 0.5 : 0));
  const y = 3.5 + row * COURSE + slip;
  return face(
    M(x, y, 0.03),
    M(x - TILE, y + turn, 0.03),
    M(x - TILE - turn * 0.5, y + COURSE + turn, 0.03),
    M(x - turn * 0.5, y + COURSE, 0.03),
  );
};
const GAP: [number, number][] = [
  [2, 8],
  [3, 8],
  [3, 9],
];

const sky = (x0: number, x1: number, y0: number, y1: number, up: number) =>
  face(M(x0, y0, up), M(x1, y0, up), M(x1, y1, up), M(x0, y1, up));

const flat = (pts: [number, number][]) => face(...pts.map(([x, y]): P3 => [x, y, FLAT_Z + 0.01]));

/** What is wrong and what a repair looks like, both drawn in place on the house. */
const STATES: Record<PlaceId, { bad: ReactNode; good: ReactNode }> = {
  ridge: {
    bad: (
      <>
        <path
          d={face(
            [8.45, 3.42, RIDGE_Z],
            [8.45, 3.66, main(3.66)],
            [9.45, 3.66, main(3.66)],
            [9.45, 3.42, RIDGE_Z],
          )}
          fill={DARK}
          stroke={BAD}
          strokeWidth="5"
        />
        <path
          d={face(M(9.3, 3.85, 0.08), M(8.85, 3.98, 0.08), M(8.75, 4.24, 0.03), M(9.22, 4.1, 0.03))}
          fill={LEAD}
        />
      </>
    ),
    good: <Caps from={8.45} count={2} fill={NEW} edge={NEW_LINE} />,
  },
  tile: {
    bad: (
      <>
        <g fill={DARK} stroke={BAD} strokeWidth="5" strokeLinejoin="round">
          {GAP.map(([c, r]) => (
            <path key={`${c}-${r}`} d={tile(c, r)} />
          ))}
        </g>
        <path d={tile(2, 9, 0.24, 0.1)} fill={LEAD} />
        <path d={tile(4, 10, 0.12, -0.08)} fill={LEAD} />
      </>
    ),
    good: (
      <g fill={NEW} stroke={NEW_LINE} strokeWidth="2">
        {GAP.map(([c, r]) => (
          <path key={`${c}-${r}`} d={tile(c, r)} />
        ))}
      </g>
    ),
  },
  valley: {
    bad: (
      <>
        <path d={valley(1.1, 2)} fill={LEAD} />
        <path
          d={line(
            M(4.72, 5.95, 0.04),
            M(4.86, 6.18, 0.04),
            M(4.92, 6.12, 0.04),
            M(5.12, 6.44, 0.04),
            M(5.2, 6.4, 0.04),
          )}
          fill="none"
          stroke={BAD}
          strokeWidth="15"
        />
        <path
          d={line(
            M(4.72, 5.95, 0.04),
            M(4.86, 6.18, 0.04),
            M(4.92, 6.12, 0.04),
            M(5.12, 6.44, 0.04),
            M(5.2, 6.4, 0.04),
          )}
          fill="none"
          stroke={DARK}
          strokeWidth="6"
        />
      </>
    ),
    good: <path d={valley(1, 2.1, 0.24)} fill={NEW} stroke={NEW_LINE} strokeWidth="2" />,
  },
  gutter: {
    bad: (
      <>
        <Gutter x0={9.2} x1={7.7} drop={0.5} fill={LEAD} />
        <path
          d={line([7.7, 7.52, main(7.35) - 0.02], [7.7, 7.52, main(7.35) - 0.24])}
          stroke={BAD}
          strokeWidth="8"
        />
      </>
    ),
    good: (
      <>
        <Gutter x0={9.2} x1={7.7} fill={NEW} />
        {[9.1, 8.45, 7.8].map((x) => (
          <path
            key={x}
            d={line([x, 7.53, main(7.35)], [x, 7.49, main(7.35) - 0.22])}
            stroke={ROOF}
            strokeWidth="6"
          />
        ))}
      </>
    ),
  },
  chimney: {
    bad: (
      <>
        <path
          d={line(M(BOX.x1, BOX.y0, 0.04), M(BOX.x1, BOX.y1, 0.04), M(BOX.x0, BOX.y1, 0.04))}
          fill="none"
          stroke={BAD}
          strokeWidth="16"
        />
        <path
          d={line(M(BOX.x1, BOX.y0, 0.04), M(BOX.x1, BOX.y1, 0.04), M(BOX.x0, BOX.y1, 0.04))}
          fill="none"
          stroke={DARK}
          strokeWidth="7"
        />
        <path
          d={face(M(6.75, 4.78, 0.03), M(6.3, 4.84, 0.03), M(6.22, 5.1, 0.2), M(6.7, 5.02, 0.03))}
          fill={LEAD}
        />
      </>
    ),
    good: (
      <g fill="#d3e0ea" stroke={NEW_LINE} strokeWidth="2" strokeLinejoin="round">
        <path
          d={face(
            M(BOX.x1, 3.9, 0.02),
            M(BOX.x1, 3.9, 0.3),
            M(BOX.x1, 4.17, 0.52),
            M(BOX.x1, 4.17, 0.3),
            M(BOX.x1, 4.44, 0.52),
            M(BOX.x1, 4.44, 0.3),
            M(BOX.x1, 4.7, 0.52),
            M(BOX.x1, 4.7, 0.02),
          )}
        />
        <path
          d={face(
            M(BOX.x1, 4.7, 0.26),
            M(BOX.x0, 4.7, 0.26),
            M(BOX.x0, 4.7, 0.02),
            M(BOX.x0, 5, 0.02),
            M(BOX.x1 + 0.12, 5, 0.02),
            M(BOX.x1 + 0.12, 4.7, 0.02),
          )}
        />
        <path d={line(M(BOX.x1, 4.7, 0.02), M(BOX.x0, 4.7, 0.02))} />
      </g>
    ),
  },
  skylight: {
    bad: (
      <>
        <path
          d={line(M(9.1, 5.92, 0.12), M(8.1, 5.92, 0.12))}
          stroke={BAD}
          strokeWidth="16"
          fill="none"
        />
        <path
          d={line(M(9.05, 5.93, 0.12), M(8.15, 5.93, 0.12))}
          stroke={DARK}
          strokeWidth="6"
          fill="none"
        />
      </>
    ),
    good: (
      <path
        d={sky(9.2, 8, 5.86, 6.2, 0.05)}
        fill={NEW}
        stroke={NEW_LINE}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    ),
  },
  flat: {
    bad: (
      <>
        <path
          d={flat([
            [13.9, 3.2],
            [13.7, 4.5],
            [12.9, 4.9],
            [12.1, 4.4],
            [12, 3.2],
            [12.8, 2.6],
          ])}
          fill="#86a4bb"
          stroke="#86a4bb"
          strokeWidth="50"
          strokeLinejoin="round"
        />
        <path
          d={line(
            [12.9, 3, FLAT_Z],
            [13, 3.4, FLAT_Z],
            [12.85, 3.7, FLAT_Z],
            [13, 4.1, FLAT_Z],
            [12.9, 4.4, FLAT_Z],
          )}
          fill="none"
          stroke={BAD}
          strokeWidth="13"
        />
      </>
    ),
    good: (
      <path
        d={flat([
          [13.6, 2.7],
          [13.6, 4.7],
          [12.2, 4.7],
          [12.2, 2.7],
        ])}
        fill={NEW}
        stroke={NEW}
        strokeWidth="16"
        strokeLinejoin="round"
      />
    ),
  },
  vent: {
    bad: (
      <>
        <g fill={DARK} stroke={BAD} strokeWidth="6">
          <Pipe collar />
        </g>
        <Pipe />
      </>
    ),
    good: (
      <>
        <path d={sky(10.45, 9.77, 4.3, 5.05, 0.03)} fill={NEW} stroke={NEW_LINE} strokeWidth="2" />
        <g fill={NEW} stroke={NEW_LINE} strokeWidth="2">
          <Pipe collar />
        </g>
        <Pipe />
      </>
    ),
  },
};

function Base() {
  const eave = main(7.35);
  const wEave = WING_Z - 2.6 * 0.84;
  return (
    <>
      <path d={side(11, 0, 7, 0, 5)} fill={SHADE} />
      <path d={face([11, 0, 5], [11, 7, 5], [11, 3.5, RIDGE_Z])} fill={SHADE} />
      <path d={side(11, 2.9, 4.1, 4, 5.4)} fill={GLASS} />
      <path d={street(7, 0, 11, 0, 5)} fill={LIT} />
      <path d={street(7, 5.7, 11, 4.2, 5)} fill={SHADE} />

      {/* Flat part */}
      <path d={side(14.4, 1.2, 6.2, 0, 2.8)} fill={SHADE} />
      <path d={street(6.2, 11, 14.4, 0, 2.8)} fill={LIT} />
      <path d={side(14.4, 2, 5.4, 0, 2.2)} fill={GLASS} />
      <path
        d={line([14.4, 3.1, 0], [14.4, 3.1, 2.2]) + line([14.4, 4.3, 0], [14.4, 4.3, 2.2])}
        stroke={SHADE}
        strokeWidth="8"
      />
      <path
        d={flat([
          [11, 1.1],
          [14.5, 1.1],
          [14.5, 6.3],
          [11, 6.3],
        ])}
        fill="#5f7b91"
      />
      <path
        d={
          line([12.1, 1.1, FLAT_Z], [12.1, 6.3, FLAT_Z]) +
          line([13.3, 1.1, FLAT_Z], [13.3, 6.3, FLAT_Z])
        }
        stroke="#76909f"
        strokeWidth="3"
      />
      <path d={side(14.5, 1.1, 6.3, 2.7, FLAT_Z + 0.05)} fill={LEAD} />
      <path d={street(6.3, 11, 14.5, 2.7, FLAT_Z + 0.05)} fill={EDGE} />

      {/* Main roof */}
      <path
        d={face(
          [-0.25, -0.35, eave],
          [11.25, -0.35, eave],
          [11.25, 3.5, RIDGE_Z],
          [-0.25, 3.5, RIDGE_Z],
        )}
        fill={ROOF_FAR}
      />
      <path
        d={face(
          [-0.25, 7.35, eave],
          [11.25, 7.35, eave],
          [11.25, 3.5, RIDGE_Z],
          [-0.25, 3.5, RIDGE_Z],
        )}
        fill={ROOF}
      />
      <path
        d={face(
          [11.25, -0.35, eave],
          [11.25, 3.5, RIDGE_Z],
          [11.25, 7.35, eave],
          [11.25, 7.35, eave - 0.24],
          [11.25, 3.5, RIDGE_Z - 0.28],
          [11.25, -0.35, eave - 0.24],
        )}
        fill={EDGE}
      />

      {/* Wing */}
      <path d={side(5.7, 7, 10, 0, 5)} fill={SHADE} />
      <path
        d={face([1.2, 10, 0], [5.7, 10, 0], [5.7, 10, 5], [WING_X, 10, WING_Z], [1.2, 10, 5])}
        fill={LIT}
      />
      <Windows />
      <path
        d={face(
          [WING_X, WING_START, WING_Z],
          [0.85, 7.35, wEave],
          [0.85, 10.25, wEave],
          [WING_X, 10.25, WING_Z],
        )}
        fill={ROOF_FAR}
      />
      <path
        d={face(
          [WING_X, WING_START, WING_Z],
          [6.05, 7.35, wEave],
          [6.05, 10.25, wEave],
          [WING_X, 10.25, WING_Z],
        )}
        fill={ROOF_SIDE}
      />
      <path
        d={face(
          [0.85, 10.25, wEave],
          [WING_X, 10.25, WING_Z],
          [6.05, 10.25, wEave],
          [6.05, 10.25, wEave - 0.24],
          [WING_X, 10.25, WING_Z - 0.3],
          [0.85, 10.25, wEave - 0.24],
        )}
        fill={EDGE}
      />
      <path d={side(6.05, 7.5, 10.25, wEave - 0.18, wEave)} fill={LEAD} />

      <g fill="none" strokeWidth="2">
        <path d={marks.far} stroke="#577389" />
        <path d={marks.big} stroke={JOINT} />
        <path d={marks.side} stroke={JOINT_SIDE} />
      </g>
      <path
        d={face(
          W(WING_X - 0.2, WING_START + 0.2, 0.03),
          [WING_X, WING_START, WING_Z + 0.08],
          W(WING_X + 0.2, WING_START + 0.2, 0.03),
          W(WING_X + 0.2, 10.27, 0.03),
          [WING_X, 10.27, WING_Z + 0.08],
          W(WING_X - 0.2, 10.27, 0.03),
        )}
        fill={LEAD}
      />
      <path d={valley(0.1, 1.1)} fill={LEAD} />
      <path d={valley(2, 2.6)} fill={LEAD} />
      <Caps from={-0.05} count={17} fill={LEAD} edge={ROOF} />
      <Caps from={9.45} count={4} fill={LEAD} edge={ROOF} />
      <Gutter x0={11.25} x1={9.2} />
      <Gutter x0={7.7} x1={6.1} />

      {/* Skylight */}
      <path d={sky(9.12, 8.08, 4.9, 5.94, 0.08)} fill={EDGE} />
      <path d={sky(9, 8.2, 5.02, 5.82, 0.1)} fill="#7fa3bf" />
      <path d={face(M(9, 5.02, 0.1), M(8.55, 5.02, 0.1), M(9, 5.6, 0.1))} fill="#a9c4d8" />

      {/* Chimney */}
      <path
        d={face(
          [BOX.x1, BOX.y0, main(BOX.y0)],
          [BOX.x1, BOX.y1, main(BOX.y1)],
          [BOX.x1, BOX.y1, BOX.top],
          [BOX.x1, BOX.y0, BOX.top],
        )}
        fill={SHADE}
      />
      <path d={street(BOX.y1, BOX.x0, BOX.x1, main(BOX.y1), BOX.top)} fill={LIT} />
      <path d={side(BOX.x1 + 0.08, 3.82, 4.78, 9.1, 9.35)} fill={LEAD} />
      <path d={street(4.78, 6.02, 7.08, 9.1, 9.35)} fill={EDGE} />
      <path
        d={face([6.02, 3.82, 9.35], [7.08, 3.82, 9.35], [7.08, 4.78, 9.35], [6.02, 4.78, 9.35])}
        fill={GLASS}
      />
    </>
  );
}

/** Rendered once near the top of the page; every picture of the house points at it. */
export function HouseParts() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        <g id="roofer-house">
          <Base />
        </g>
        {(Object.keys(STATES) as PlaceId[]).map((id) => (
          <g key={id}>
            <g id={`roofer-bad-${id}`}>{STATES[id].bad}</g>
            <g id={`roofer-good-${id}`}>{STATES[id].good}</g>
          </g>
        ))}
      </defs>
    </svg>
  );
}
