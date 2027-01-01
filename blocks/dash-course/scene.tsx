import s from "./dash-course.module.css";
import type { SceneName } from "./data";

/** Colours of the drawn lessons. They belong to the pictures, not to the theme. */
const PAPER = "#fdf3e4";
const SHADE = "#e3cfc4";
const LINE = "#b99aa8";
const THREAD = "#ffad14";
const LINEN = "#c9a5b8";
const STEEL = "#e9e4f2";
const CLOTH = "#d2466b";
const CLOTH_BACK = "#a62f51";
const BOARD = "#c69c79";
const MAT = "#4d2552";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** The part of a step that starts at a and ends at b. */
const part = (t: number, a: number, b: number) => {
  const v = clamp((t - a) / (b - a));
  return v * v * (3 - 2 * v);
};

/** The picture of a lesson at a point of time from 0 to 1. */
export function Scene({ name, at }: { name: SceneName; at: number }) {
  return (
    <svg
      className={s.scene}
      viewBox="0 0 960 500"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect x="-400" y="-200" width="1760" height="900" fill={MAT} />
      {name === "fold" && <Fold at={at} />}
      {name === "pierce" && <Pierce at={at} />}
      {name === "sew" && <Sew at={at} />}
      {name === "glue" && <Glue at={at} />}
      {name === "cut" && <Cut at={at} />}
      {name === "cover" && <Cover at={at} />}
      {name === "close" && <Book open={1 - part(at, 0.45, 0.8)} />}
      {name === "book" && <Book open={part(at, 0.05, 0.4) - part(at, 0.65, 0.9)} />}
    </svg>
  );
}

const LEFT = 150;
const RIGHT = 810;
const ROWS = [385, 331, 277, 223, 169, 115];
const TAPES = [290, 480, 670];
const HALF = 27;

type Step = { x: number; y: number; out: boolean };
/** Every place the needle passes. `out` says whether the way to it is seen on the spine. */
const way: Step[] = ROWS.flatMap((y, row) => {
  const over = TAPES.flatMap((x) => [
    { x: x - HALF - 9, out: false },
    { x: x + HALF + 9, out: true },
  ]);
  const there = [{ x: LEFT + 34, out: row > 0 }, ...over, { x: RIGHT - 34, out: false }];
  if (row % 2 === 0) return there.map((p) => ({ ...p, y }));
  // On the way back the same holes come in the other order.
  return [...there].reverse().map((p, i, all) => ({
    x: p.x,
    y,
    out: i === 0 ? true : i < all.length - 1 && i % 2 === 0,
  }));
});
const lengths = way.slice(1).map((p, i) => Math.hypot(p.x - way[i].x, p.y - way[i].y));
const whole = lengths.reduce((a, b) => a + b, 0);

function Sections({ rows = ROWS }: { rows?: number[] }) {
  return rows.map((y) => (
    <g key={y}>
      <rect x={LEFT} y={y - 24} width={RIGHT - LEFT} height="48" rx="11" fill={PAPER} />
      <path d={`M${LEFT + 11} ${y + 23}H${RIGHT - 11}`} stroke={SHADE} strokeWidth="3" />
    </g>
  ));
}

function Sew({ at }: { at: number }) {
  let left = (0.03 + at * 0.97) * whole;
  let tip = way[0];
  let before = way[0];
  const seen: string[] = [];
  const inside: string[] = [];
  lengths.forEach((length, i) => {
    if (left <= 0) return;
    const from = way[i];
    const to = way[i + 1];
    const k = Math.min(1, left / length);
    tip = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, out: to.out };
    before = from;
    (to.out ? seen : inside).push(`M${from.x} ${from.y}L${tip.x.toFixed(1)} ${tip.y.toFixed(1)}`);
    left -= length;
  });
  const way1 = tip.x >= before.x ? 1 : -1;
  const turn = tip.x === before.x ? -90 : way1 > 0 ? -24 : 204;
  return (
    <>
      {TAPES.map((x) => (
        <rect key={x} x={x - HALF} y="-210" width={HALF * 2} height="920" fill={LINEN} />
      ))}
      <Sections />
      {TAPES.map((x) => (
        <rect key={x} x={x - HALF} y="88" width={HALF * 2} height="324" fill={LINEN} />
      ))}
      {way.map((p) => (
        <circle key={`${p.x} ${p.y}`} cx={p.x} cy={p.y} r="4.5" fill={LINE} />
      ))}
      <path
        d={inside.join("")}
        stroke={THREAD}
        strokeWidth="5"
        strokeDasharray="2 9"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path d={seen.join("")} stroke={THREAD} strokeWidth="9" strokeLinecap="round" fill="none" />
      <g transform={`translate(${tip.x} ${tip.y}) rotate(${turn})`}>
        <path d="M0 0H34" stroke={THREAD} strokeWidth="5" />
        <path d="M28 -5Q34 -8 42 -7L142 -1.5Q147 0 142 1.5L42 7Q34 8 28 5Z" fill={STEEL} />
        <path d="M36 0H50" stroke={MAT} strokeWidth="4" strokeLinecap="round" />
      </g>
    </>
  );
}

function Glue({ at }: { at: number }) {
  const x = LEFT + 30 + at * (RIGHT - LEFT - 60);
  const y = 250 + Math.sin(at * 60) * 86;
  return (
    <>
      <Sections />
      <clipPath id="course-glue">
        <rect x={LEFT} y="91" width={RIGHT - LEFT} height="318" rx="11" />
      </clipPath>
      <rect
        x={LEFT}
        y="80"
        width={x - LEFT}
        height="340"
        fill={THREAD}
        opacity="0.55"
        clipPath="url(#course-glue)"
      />
      <g transform={`translate(${x} ${y}) rotate(28)`}>
        <path d="M-34 -6H34L28 -74H-28Z" fill={PAPER} />
        <path d="M-34 -6Q0 16 34 -6L32 -28H-32Z" fill={THREAD} />
        <rect x="-32" y="-104" width="64" height="34" rx="3" fill={STEEL} />
        <path d="M-24 -104Q-12 -150 -11 -300H11Q12 -150 24 -104Z" fill={CLOTH} />
      </g>
    </>
  );
}

function Pierce({ at }: { at: number }) {
  const holes = [230, 330, 430, 530, 630, 730];
  const now = Math.min(holes.length - 1, Math.floor(at * holes.length));
  const beat = at * holes.length - now;
  const x =
    holes[now] + (holes[Math.min(now + 1, holes.length - 1)] - holes[now]) * part(beat, 0.72, 1);
  const lift = part(beat, 0.5, 0.72) * 46 + (1 - part(beat, 0, 0.3)) * (now || at ? 46 : 0);
  return (
    <>
      <path d="M150 60H810V246H150Z" fill={PAPER} />
      <path d="M150 254H810V440H150Z" fill={PAPER} />
      <path d="M150 232H810V268H150Z" fill={SHADE} />
      <path d="M150 250H810" stroke={LINE} strokeWidth="3" />
      {holes.map((h, i) => (
        <g key={h}>
          <path d={`M${h} 236V264`} stroke={LINE} strokeWidth="3" />
          {(i < now || (i === now && beat > 0.3)) && <circle cx={h} cy="250" r="7" fill={MAT} />}
        </g>
      ))}
      <g transform={`translate(${x} ${250 - lift}) rotate(24)`}>
        <path d="M-5 -92L0 2L5 -92Z" fill={STEEL} />
        <rect x="-13" y="-108" width="26" height="20" rx="3" fill={THREAD} />
        <path d="M-13 -108C-34 -140 -34 -206 0 -214C34 -206 34 -140 13 -108Z" fill={CLOTH} />
      </g>
    </>
  );
}

function Fold({ at }: { at: number }) {
  const one = part(at, 0.15, 0.45);
  const two = part(at, 0.55, 0.9);
  // The right half comes over the left one, then the lower half over the upper one.
  const side = Math.cos(one * Math.PI);
  const up = Math.cos(two * Math.PI);
  return (
    <g transform={`translate(${160 * one} ${98 * two})`}>
      <rect x="160" y="54" width="320" height={two ? 196 : 392} fill={one === 1 ? SHADE : PAPER} />
      {one < 1 && (
        <rect
          x={side > 0 ? 480 : 480 + 320 * side}
          y="54"
          width={320 * Math.abs(side)}
          height="392"
          fill={side > 0 ? PAPER : SHADE}
        />
      )}
      {one === 1 && two === 0 && <rect x="160" y="250" width="320" height="196" fill={SHADE} />}
      {two > 0 && (
        <rect
          x="160"
          y={up > 0 ? 250 : 250 + 196 * up}
          width="320"
          height={196 * Math.abs(up)}
          fill={up > 0 ? SHADE : PAPER}
        />
      )}
      <path d="M480 54V446" stroke={LINE} strokeWidth="3" opacity={one < 1 ? 1 : 0} />
      <path d="M160 250H480" stroke={LINE} strokeWidth="3" opacity={two < 1 ? 1 : 0} />
      {one < 1 && (
        <path d="M480 250H800" stroke={LINE} strokeWidth="3" opacity={side > 0.98 ? 1 : 0} />
      )}
    </g>
  );
}

function Cover({ at }: { at: number }) {
  // Long edges first, then the short ones.
  const long = part(at, 0.25, 0.5);
  const short = part(at, 0.6, 0.85);
  const a = Math.cos(long * Math.PI);
  const b = Math.cos(short * Math.PI);
  const flap = 42;
  return (
    <>
      <rect x="180" y="74" width="600" height="352" fill={CLOTH_BACK} />
      <rect x="180" y="74" width="272" height="352" fill={BOARD} />
      <rect x="508" y="74" width="272" height="352" fill={BOARD} />
      <rect x="468" y="74" width="24" height="352" fill={BOARD} />
      {[0, 1].map((low) => (
        <path
          key={low}
          d={low ? `M180 426H780L780 ${426 + flap * a}H180Z` : `M180 74H780V${74 - flap * a}H180Z`}
          fill={a > 0 ? CLOTH_BACK : CLOTH}
        />
      ))}
      {[0, 1].map((far) => {
        const x = far ? 780 : 180;
        const out = (far ? 1 : -1) * flap * b;
        return (
          <path
            key={far}
            d={`M${x} 74L${x + out} 92V408L${x} 426Z`}
            fill={b > 0 ? CLOTH_BACK : CLOTH}
          />
        );
      })}
    </>
  );
}

function Cut({ at }: { at: number }) {
  // Several light cuts from top to bottom; after the last one the strip comes away.
  const cuts = 5;
  const run = Math.min(0.999, at / 0.85) * cuts;
  const down = at > 0.85 ? 1 : part(run % 1, 0, 0.82);
  const away = part(at, 0.87, 1) * 46;
  return (
    <>
      <rect x="210" y="60" width="380" height="380" fill={BOARD} />
      <rect x={590 + away} y="60" width="150" height="380" fill={BOARD} />
      <path
        d={`M590 60V${run >= 1 ? 440 : 60 + 380 * down}`}
        stroke={MAT}
        strokeWidth={1.5 + Math.floor(run) * 0.9}
      />
      <rect x="520" y="10" width="62" height="480" fill={STEEL} />
      {Array.from({ length: 23 }, (_, i) => 30 + i * 20).map((y, i) => (
        <path key={y} d={`M582 ${y}H${i % 5 ? 570 : 560}`} stroke={LINE} strokeWidth="2.5" />
      ))}
      <g transform={`translate(${590 + away * 0.5} ${60 + 380 * down}) rotate(38)`}>
        <path d="M0 0L-15 -34V-66H15V-34Z" fill={PAPER} />
        <path d="M-17 -60H17L22 -230Q0 -246 -22 -230Z" fill={CLOTH} />
        <rect x="-18" y="-76" width="36" height="18" rx="3" fill={THREAD} />
      </g>
    </>
  );
}

function Book({ open }: { open: number }) {
  const turn = Math.cos(open * Math.PI);
  const wide = 282 * turn;
  // The far edge of the cover rises towards us while it turns.
  const rise = Math.sin(open * Math.PI) * 26;
  const cover = (x: number, r: number) =>
    `M480 66L${480 + (wide * x) / 282} ${66 - (r * x) / 282}V${434 + (r * x) / 282}L480 434Z`;
  return (
    <>
      <rect x="470" y="66" width="292" height="368" rx="5" fill={CLOTH_BACK} />
      <rect x="480" y="78" width="270" height="344" fill={PAPER} />
      <path d="M744 78V422M737 78V422" stroke={SHADE} strokeWidth="3" />
      <path d="M520 130H700M520 156H700M520 182H640" stroke={SHADE} strokeWidth="6" />
      <path d={cover(282, rise)} fill={turn > 0 ? CLOTH : CLOTH_BACK} />
      {turn < 0 && (
        <path
          d={`M480 78L${480 + wide * 0.96} ${78 - rise * 0.96}V${422 + rise * 0.96}L480 422Z`}
          fill={PAPER}
        />
      )}
      {turn > 0 && (
        <path
          d={`M${480 + wide * 0.3} ${140 - rise * 0.3}L${480 + wide * 0.78} ${140 - rise * 0.78}V${212 - rise * 0.5}L${480 + wide * 0.3} ${212 - rise * 0.2}Z`}
          fill={THREAD}
        />
      )}
      <rect x="462" y="66" width="20" height="368" rx="5" fill={CLOTH_BACK} />
    </>
  );
}
