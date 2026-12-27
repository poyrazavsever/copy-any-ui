/*
 * The mechanics of the drawn movement: wheel train, motion work and lever escapement.
 * One unit is a hundredth of the radius of the main plate. Angles are radians, clockwise from three
 * o'clock, because y points down. Nothing in here draws or knows about the browser.
 */

export const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

/** Four beats a second, so the balance swings to and fro twice. */
export const BEATS = 4;

export const teeth = {
  barrel: 80,
  centrePinion: 10,
  centre: 60,
  thirdPinion: 8,
  third: 64,
  fourthPinion: 8,
  fourth: 64,
  escapePinion: 8,
  escape: 15,
  cannon: 12,
  minute: 36,
  minutePinion: 10,
  hour: 40,
} as const;

export type Wheel = keyof typeof teeth;

/** Size of one tooth for each pair that meshes: radius = teeth x module / 2. */
const module: Record<Wheel, number> = {
  barrel: 0.9,
  centrePinion: 0.9,
  centre: 0.78,
  thirdPinion: 0.78,
  third: 0.66,
  fourthPinion: 0.66,
  fourth: 0.56,
  escapePinion: 0.56,
  escape: 0,
  cannon: 50 / 48,
  minute: 50 / 48,
  minutePinion: 1,
  hour: 1,
};

export const ESCAPE_R = 14;
export const radius = (w: Wheel) => (w === "escape" ? ESCAPE_R : (teeth[w] * module[w]) / 2);

export type Point = [number, number];
const step = ([x, y]: Point, angle: number, by: number): Point => [
  x + Math.cos(angle) * by,
  y + Math.sin(angle) * by,
];

/** Directions from one arbor to the next. The distances follow from the wheels. */
const toward = {
  barrel: -135 * DEG,
  third: -25 * DEG,
  fourth: 75 * DEG,
  escape: 65 * DEG,
  balance: 151.5 * DEG,
  minute: -72 * DEG,
};

const centre: Point = [0, 0];
const third = step(centre, toward.third, radius("centre") + radius("thirdPinion"));
const fourth = step(third, toward.fourth, radius("third") + radius("fourthPinion"));
const escapeAt = step(fourth, toward.escape, radius("fourth") + radius("escapePinion"));

/** The pallets touch the escape wheel at 30 degrees either side, two and a half teeth apart. */
const HALF = 30 * DEG;
const PALLET_DISTANCE = ESCAPE_R / Math.cos(HALF);
export const FORK = 22;
export const PIN = 4.1;

export const at = {
  centre,
  third,
  fourth,
  escape: escapeAt,
  barrel: step(centre, toward.barrel, radius("barrel") + radius("centrePinion")),
  minute: step(centre, toward.minute, radius("cannon") + radius("minute")),
  lever: step(escapeAt, toward.balance, PALLET_DISTANCE),
  balance: step(escapeAt, toward.balance, PALLET_DISTANCE + FORK),
};
export const leverLine = toward.balance;

/* ---------- escapement ---------- */

/** The lever rests this far either side of the middle. */
export const LEVER = 5 * DEG;
/** The balance swings three quarters of a turn each way. */
export const SWING = 270 * DEG;
/** Shares of the lever's path: up to here it unlocks, up to there it is pushed. */
const UNLOCKED = 0.18;
const LET_OFF = 0.85;
const TOOTH = TAU / teeth.escape;
const BEAT = TOOTH / 2;
const PUSHED = 10 * DEG;
const RECOIL = 0.35 * DEG;
/** Seconds the wheel needs to fall onto the next stone. */
const FALL = 0.003;

const leverAt = (balance: number) =>
  Math.atan2(PIN * Math.sin(balance), FORK - PIN * Math.cos(balance));

/** Balance angle at which the lever has turned by `angle` from the middle. */
const balanceAt = (angle: number) => {
  let [low, high] = [0, 0.8];
  for (let i = 0; i < 40; i++) {
    const middle = (low + high) / 2;
    if (leverAt(middle) < Math.abs(angle)) low = middle;
    else high = middle;
  }
  return low * Math.sign(angle);
};

const OMEGA = Math.PI * BEATS;
const timeOf = (balance: number) => Math.asin(balance / SWING) / OMEGA;
/** Half the time the balance and the lever touch, in seconds. */
export const CONTACT = timeOf(balanceAt(LEVER));
const FREE_AT = timeOf(balanceAt((LET_OFF * 2 - 1) * LEVER));

export type Phase = "free" | "unlock" | "impulse" | "drop";

/**
 * Everything the escapement does at a moment, `seconds` being the time of day.
 * `gone` is the time the train has let through: it moves in quarter seconds, as the hands do.
 */
export function escapement(seconds: number) {
  const beat = Math.round(seconds * BEATS);
  const dt = seconds - beat / BEATS;
  const side = beat % 2 === 0 ? 1 : -1;
  const balance = side * SWING * Math.sin(OMEGA * dt);
  let path = dt < 0 ? 0 : 1;
  if (Math.abs(dt) < CONTACT) path = (side * leverAt(balance)) / LEVER / 2 + 0.5;
  path = Math.min(1, Math.max(0, path));
  const lever = side * LEVER * (1 - 2 * path);

  let phase: Phase = "free";
  let turned = 0;
  if (dt >= FREE_AT) {
    const fall = Math.min(1, (dt - FREE_AT) / FALL);
    turned = PUSHED + (BEAT - PUSHED) * fall * fall;
    phase = fall < 1 ? "drop" : "free";
  } else if (path > UNLOCKED) {
    turned = -RECOIL + ((path - UNLOCKED) / (LET_OFF - UNLOCKED)) * (PUSHED + RECOIL);
    phase = "impulse";
  } else if (path > 0) {
    turned = (-RECOIL * path) / UNLOCKED;
    phase = "unlock";
  }
  return { balance, lever, phase, gone: (beat - 1 + turned / BEAT) / BEATS };
}

/* The pallet stones, in the frame of the lever at rest in the middle. In this frame x runs from the
   escape wheel through the lever to the balance, and the escape wheel turns from x towards y. */

const spin = ([x, y]: Point, angle: number): Point => [
  x * Math.cos(angle) - y * Math.sin(angle),
  x * Math.sin(angle) + y * Math.cos(angle),
];
const onWheel = (angle: number, r: number): Point => [
  Math.cos(angle) * r - PALLET_DISTANCE,
  Math.sin(angle) * r,
];
/** Angle the flat end of a tooth covers behind its corner, and how much higher its heel is. */
export const HEEL = 3.6 * DEG;
export const HEEL_R = ESCAPE_R * 1.02;

/** Corner that locks and corner that lets go. They follow from the phases above. */
const stone = (side: 1 | -1) => {
  const angle = -side * HALF;
  const lock = spin(onWheel(angle, ESCAPE_R), side * (1 - 2 * UNLOCKED) * LEVER);
  const off = spin(onWheel(angle + PUSHED - HEEL, HEEL_R), -side * (2 * LET_OFF - 1) * LEVER);
  return { lock, off, out: angle };
};
export const stones = { entry: stone(1), exit: stone(-1) };

/** Leading corner of a tooth in the same frame, when the train has let `gone` seconds through. */
export const escapeLocal = (gone: number) => -HALF + gone * BEATS * BEAT;

/* ---------- wheels ---------- */

/** Angle for wheel b so that its gap meets the tooth of wheel a, standing in direction `to`. */
const mesh = (to: number, a: number, na: number, nb: number) =>
  to + Math.PI + ((to - a) * na) / nb - Math.PI / nb;

const ratio = (a: Wheel, b: Wheel) => -teeth[a] / teeth[b];
const turn = { centre: TAU / 3600, third: 0, fourth: 0, escape: 0, barrel: 0, minute: 0, hour: 0 };
turn.third = turn.centre * ratio("centre", "thirdPinion");
turn.fourth = turn.third * ratio("third", "fourthPinion");
turn.escape = turn.fourth * ratio("fourth", "escapePinion");
turn.barrel = turn.centre * ratio("centrePinion", "barrel");
turn.minute = turn.centre * ratio("cannon", "minute");
turn.hour = turn.minute * ratio("minutePinion", "hour");
export const speed = turn;

/** How each part is set on its arbor, so that every pair of teeth interlocks. */
const set = {
  centrePinion: mesh(toward.barrel + Math.PI, 0, teeth.barrel, teeth.centrePinion),
  thirdPinion: mesh(toward.third, 0, teeth.centre, teeth.thirdPinion),
  fourthPinion: mesh(toward.fourth, 0, teeth.third, teeth.fourthPinion),
  escapePinion: mesh(toward.escape, 0, teeth.fourth, teeth.escapePinion),
  minute: mesh(toward.minute, 0, teeth.cannon, teeth.minute),
  hour: mesh(toward.minute + Math.PI, 0, teeth.minutePinion, teeth.hour),
};

/** Angles of every wheel and hand for the time let through. Noon is straight up. */
export function train(gone: number) {
  const t = gone % 86400;
  const centreAngle = t * turn.centre;
  const thirdAngle = t * turn.third;
  const fourthAngle = t * turn.fourth;
  const escapeAngle = t * turn.escape;
  const minuteAngle = t * turn.minute;
  const hourAngle = t * turn.hour;
  const up = -TAU / 4;
  return {
    barrel: t * turn.barrel,
    centre: centreAngle,
    centrePinion: centreAngle + set.centrePinion,
    third: thirdAngle,
    thirdPinion: thirdAngle + set.thirdPinion,
    fourth: fourthAngle,
    fourthPinion: fourthAngle + set.fourthPinion,
    escapePinion: escapeAngle + set.escapePinion,
    cannon: centreAngle,
    minute: minuteAngle + set.minute,
    minutePinion: minuteAngle,
    hour: hourAngle + set.hour,
    minuteHand: centreAngle + up,
    hourHand: hourAngle + up,
    secondHand: fourthAngle + up,
  };
}
