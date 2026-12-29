/**
 * A figure lying on a reformer, seen from the side. Limbs are hulls round two circles, with the
 * proportions of a real body 560 units tall. `out` is how far the carriage has travelled, `lift`
 * the angle of the back in a bridge, `air` how full the lungs are (0 to 1).
 */

const PAD = 264; // y of the carriage top
const HOME = 471; // x of the shoulder with the carriage home
const TRUNK = 165;
const THIGH = 137;
const SHANK = 138;
const ANKLE = { x: 772, h: 70 };

export const TRAVEL = 128;

type Disc = [x: number, h: number, r: number];

const n = (v: number) => v.toFixed(1);

/** The outline round two discs. */
function hull([x1, h1, r1]: Disc, [x2, h2, r2]: Disc) {
  const y1 = PAD - h1;
  const y2 = PAD - h2;
  const d = Math.hypot(x2 - x1, y2 - y1);
  const a = Math.atan2(y2 - y1, x2 - x1);
  const b = Math.acos(Math.max(-1, Math.min(1, (r1 - r2) / d)));
  const at = (x: number, y: number, r: number, t: number) =>
    `${n(x + r * Math.cos(t))} ${n(y + r * Math.sin(t))}`;
  const big = b > Math.PI / 2;
  return `M${at(x1, y1, r1, a + b)}L${at(x2, y2, r2, a + b)}A${r2} ${r2} 0 ${big ? 1 : 0} 0 ${at(x2, y2, r2, a - b)}L${at(x1, y1, r1, a - b)}A${r1} ${r1} 0 ${big ? 0 : 1} 0 ${at(x1, y1, r1, a + b)}Z`;
}

const chain = (...discs: Disc[]) =>
  discs
    .slice(1)
    .map((disc, i) => hull(discs[i], disc))
    .join("");

export function pose(out: number, lift = 0, air = 0) {
  const sx = HOME - out;
  const cos = Math.cos(lift);
  const sin = Math.sin(lift);
  /** A disc that touches the line of the back, `t` of the way from shoulder to hip. */
  const back = (t: number, r: number): Disc => [
    sx + TRUNK * t * cos - r * sin,
    TRUNK * t * sin + r * cos,
    r,
  ];
  const chest = 34 + air * 4;
  const hip = back(1, 32);

  // The knee, from hip and ankle.
  const dx = ANKLE.x - hip[0];
  const dh = ANKLE.h - hip[1];
  const d = Math.min(Math.hypot(dx, dh), THIGH + SHANK - 0.5);
  const along = (d * d + THIGH * THIGH - SHANK * SHANK) / (2 * d);
  const up = Math.sqrt(Math.max(0, THIGH * THIGH - along * along));
  const knee: Disc = [hip[0] + (dx * along - dh * up) / d, hip[1] + (dh * along + dx * up) / d, 18];
  const calf: Disc = [
    knee[0] + (ANKLE.x - knee[0]) * 0.32,
    knee[1] + (ANKLE.h - knee[1]) * 0.32 - 3,
    18.5,
  ];

  const torso = chain(back(0.04, 29), back(0.3, chest), back(0.66, 27), back(0.9, 30));
  const legs = chain(back(0.86, 29), hip, knee, calf, [ANKLE.x, ANKLE.h, 10]);
  const foot = chain([ANKLE.x, ANKLE.h, 10], [784, 57, 10], [799, 112, 7.5], [803, 132, 5]);
  const skull: Disc = [sx - 67, 38, 32];
  const head = hull([sx - 34, 28, 15], [sx + 6, 30, 19]) + hull(skull, [sx - 40, 52, 14]);
  const arm = chain([sx + 10, 31, 15], [sx + 108, 17, 11], [sx + 186, 13, 8]);
  const hand = hull([sx + 190, 13, 8], [sx + 220, 9, 6]);

  const cy = PAD - 38;
  const hair = `M${n(sx - 60)} ${n(cy - 31.2)}A32 32 0 1 0 ${n(sx - 52)} ${n(cy + 28.3)}Q${n(sx - 84)} ${n(cy + 6)} ${n(sx - 60)} ${n(cy - 31.2)}Z${hull([sx - 98, 44, 13], [sx - 104, 46, 13])}`;

  return {
    body: torso + legs + foot + head + hair,
    torso,
    legs,
    skin: foot + head,
    hair,
    reach: arm + hand,
    arm,
    hand,
    carriage: `translate(${n(-out)} 0)`,
    /** The spring is drawn 100 wide and pulled between the carriage and the foot end. */
    spring: `translate(${n(HOME + 240 - out)} 291) scale(${((796 - HOME - 240 + out) / 100).toFixed(3)} 1)`,
    strap: `M133 168L${n(sx - 119)} 270`,
  };
}

export type Pose = ReturnType<typeof pose>;

const PRESS = 4.4;
const REST = 0.5;
const RETURN = 4.8;
export const BREATH = PRESS + REST + RETURN + REST;

const ease = (t: number) => 0.5 - Math.cos(Math.PI * Math.max(0, Math.min(1, t))) / 2;

/** One slow breath: out while the legs press, in while the springs bring the carriage home. */
export function breath(seconds: number) {
  const t = ((seconds % BREATH) + BREATH) % BREATH;
  const pressed = t < PRESS + REST ? ease(t / PRESS) : 1 - ease((t - PRESS - REST) / RETURN);
  return { out: 4 + pressed * (TRAVEL - 4), air: 1 - pressed, exhale: t < PRESS + REST / 2 };
}

/** The first frame, two thirds of the way out. */
export const START = 2.7;
