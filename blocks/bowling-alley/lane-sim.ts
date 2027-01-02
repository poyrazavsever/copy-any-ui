/**
 * The lane in the first screen, seen from above, in inches.
 * x runs across the lane, z runs away from you and is 0 at the head pin.
 * Lane, pins and ball have their true sizes; only the run-up is shortened so it fits the picture.
 */

export const LANE = { half: 20.75, wall: 30.5, deckEnd: 35, start: -126, back: 64 } as const;
export const BALL_R = 4.3;
export const PIN_H = 15;
const PIN_R = 2.38;
const BALL_MASS = 15;
const PIN_MASS = 3.5;
const STEP = 1 / 240;

/** The ten spots, twelve inches apart, in the order bowlers number them. */
export const SPOTS: readonly { n: number; x: number; z: number }[] = [
  { n: 1, x: 0, z: 0 },
  { n: 2, x: -6, z: 10.39 },
  { n: 3, x: 6, z: 10.39 },
  { n: 4, x: -12, z: 20.78 },
  { n: 5, x: 0, z: 20.78 },
  { n: 6, x: 12, z: 20.78 },
  { n: 7, x: -18, z: 31.18 },
  { n: 8, x: -6, z: 31.18 },
  { n: 9, x: 6, z: 31.18 },
  { n: 10, x: 18, z: 31.18 },
];

export interface Pin {
  n: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  /** 0 stands, a quarter turn lies. */
  tilt: number;
  tiltSpeed: number;
  /** Direction it falls in, and how fast that direction turns. */
  dir: number;
  spin: number;
  down: boolean;
  /** Cleared away before this ball. */
  gone: boolean;
}

export interface Ball {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  turn: number;
  gutter: boolean;
}

export interface World {
  pins: Pin[];
  ball: Ball;
  /** Seconds since the first pin was touched, or -1. */
  sinceHit: number;
  time: number;
}

/** Picture units of a point in space. The picture is 560 high and centred on the lane. */
export function project(x: number, y: number, z: number) {
  const scale = 2160 / 41.5 / Math.max(1.2, 6 + z / 41.5);
  return { px: x * scale, py: -113 + 34.9 * scale - y * scale, scale };
}

/** The place on the lane under a point of the picture. */
export function unproject(px: number, py: number) {
  const scale = Math.max(5, (py + 113) / 34.9);
  return { x: px / scale, z: (2160 / 41.5 / scale - 6) * 41.5 };
}

const pinAt = (spot: { n: number; x: number; z: number }, gone: boolean): Pin => ({
  ...spot,
  y: 0,
  vx: 0,
  vy: 0,
  vz: 0,
  tilt: 0,
  tiltSpeed: 0,
  dir: 0,
  spin: 0,
  down: false,
  gone,
});

export function newWorld(standing: readonly number[], ballX: number): World {
  return {
    pins: SPOTS.map((spot) => pinAt(spot, !standing.includes(spot.n))),
    ball: { x: ballX, y: 0, z: LANE.start, vx: 0, vy: 0, vz: 0, turn: 0.5, gutter: false },
    sinceHit: -1,
    time: 0,
  };
}

/** Sends the ball off towards x = aim at the head pin. */
export function throwBall(world: World, aim: number, speed = 165) {
  const { ball } = world;
  ball.vz = speed;
  ball.vx = ((aim - ball.x) / -LANE.start) * speed;
}

/** Where a pin can be touched: upright it is a disc, lying down it is as long as a pin. */
function discs(pin: Pin) {
  if (pin.tilt < 0.5) return [0];
  return [PIN_H * 0.3 * Math.sin(pin.tilt), PIN_H * 0.8 * Math.sin(pin.tilt)];
}

function knock(pin: Pin) {
  const speed = Math.hypot(pin.vx, pin.vz);
  if (pin.down || speed < 9) return;
  pin.down = true;
  pin.dir = Math.atan2(pin.vz, pin.vx);
  pin.tiltSpeed = Math.min(15, 3 + speed / 13);
  pin.spin = (((pin.n * 7) % 5) - 2) * 1.6;
}

interface Body {
  vx: number;
  vz: number;
}

/** Two round things meet: push them apart along the line between them. True when they touch. */
function bounce(
  a: Body,
  aMass: number,
  b: Body,
  bMass: number,
  dx: number,
  dz: number,
  reach: number,
) {
  const gap = Math.hypot(dx, dz);
  if (gap >= reach || gap === 0) return false;
  const nx = dx / gap;
  const nz = dz / gap;
  const closing = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
  if (closing <= 0) return false;
  const push = (1.62 * closing) / (1 / aMass + 1 / bMass);
  a.vx -= (push / aMass) * nx;
  a.vz -= (push / aMass) * nz;
  b.vx += (push / bMass) * nx;
  b.vz += (push / bMass) * nz;
  return true;
}

function movePin(pin: Pin) {
  if (pin.gone) return;
  const speed = Math.hypot(pin.vx, pin.vz);
  if (speed > 0) {
    const keep = Math.max(0, speed - (pin.down ? 95 : 160) * STEP) / speed;
    pin.vx *= keep;
    pin.vz *= keep;
  }
  pin.x += pin.vx * STEP;
  pin.z += pin.vz * STEP;
  if (Math.abs(pin.x) > LANE.wall - PIN_R) {
    pin.x = Math.sign(pin.x) * (LANE.wall - PIN_R);
    pin.vx *= -0.55;
  }
  if (pin.z > LANE.back) {
    pin.z = LANE.back;
    pin.vz *= -0.15;
  }
  if (!pin.down) return;
  if (pin.tilt < Math.PI / 2) {
    pin.tiltSpeed += 26 * Math.sin(pin.tilt) * STEP;
    pin.tilt += pin.tiltSpeed * STEP;
    if (pin.tilt >= Math.PI / 2) {
      pin.tilt = Math.PI / 2;
      pin.tiltSpeed = 0;
    }
  }
  pin.spin *= 1 - 1.8 * STEP;
  pin.dir += pin.spin * STEP;
  // A pin lying across does not stick through the side wall.
  const head = pin.x + PIN_H * Math.sin(pin.tilt) * Math.cos(pin.dir);
  const over = Math.abs(head) - (LANE.wall - 1);
  if (over > 0) {
    pin.x -= Math.sign(head) * over;
    if (pin.vx * head > 0) pin.vx *= -0.4;
  }
  const inGutter = Math.abs(pin.x) > LANE.half;
  if (pin.z > LANE.deckEnd) {
    pin.vy -= 380 * STEP;
    pin.y += pin.vy * STEP;
  } else if (inGutter) pin.y = Math.max(-2.5, pin.y - 30 * STEP);
}

function moveBall(world: World) {
  const { ball } = world;
  ball.x += ball.vx * STEP;
  ball.z += ball.vz * STEP;
  ball.turn += (ball.vz * STEP) / BALL_R;
  if (!ball.gutter && Math.abs(ball.x) > LANE.half && ball.z < LANE.deckEnd) {
    ball.gutter = ball.z < -6;
    if (ball.gutter) ball.vx = 0;
  }
  if (ball.gutter) {
    const middle = Math.sign(ball.x) * (LANE.half + LANE.wall) * 0.5;
    ball.x += (middle - ball.x) * 12 * STEP;
    if (ball.z < LANE.deckEnd) ball.y = Math.max(-3, ball.y - 24 * STEP);
  }
  if (Math.abs(ball.x) > LANE.wall - BALL_R && ball.z > 0) {
    ball.x = Math.sign(ball.x) * (LANE.wall - BALL_R);
    ball.vx *= -0.4;
  }
  if (ball.z > LANE.deckEnd) {
    ball.vy -= 380 * STEP;
    ball.y += ball.vy * STEP;
  }
  if (ball.z > LANE.back) {
    ball.z = LANE.back;
    ball.vz = 0;
    ball.vx = 0;
  }
}

function tick(world: World) {
  const { pins, ball } = world;
  world.time += STEP;
  if (world.sinceHit >= 0) world.sinceHit += STEP;
  moveBall(world);
  for (const pin of pins) movePin(pin);

  for (const pin of pins) {
    if (pin.gone || pin.y < -6) continue;
    if (!ball.gutter && ball.y > -4) {
      for (const along of discs(pin)) {
        const dx = pin.x + Math.cos(pin.dir) * along - ball.x;
        const dz = pin.z + Math.sin(pin.dir) * along - ball.z;
        if (bounce(ball, BALL_MASS, pin, PIN_MASS, dx, dz, BALL_R + PIN_R)) {
          if (world.sinceHit < 0) world.sinceHit = 0;
          knock(pin);
        }
      }
    }
    for (const other of pins) {
      if (other === pin || other.gone || other.down || !pin.down) continue;
      for (const along of discs(pin)) {
        const dx = other.x - pin.x - Math.cos(pin.dir) * along;
        const dz = other.z - pin.z - Math.sin(pin.dir) * along;
        if (bounce(pin, PIN_MASS, other, PIN_MASS, dx, dz, PIN_R * 2)) knock(other);
      }
    }
  }
}

/** Moves everything on by some seconds, in small equal steps. */
export function advance(world: World, seconds: number) {
  for (let left = Math.round(seconds / STEP); left > 0; left--) tick(world);
}

/** The ball is gone and nothing falls any more. */
export function isSettled(world: World) {
  if (world.time > 5) return true;
  if (world.ball.z < LANE.back) return false;
  return world.sinceHit < 0 || world.sinceHit > 1.5;
}

export const standingPins = (world: World) =>
  world.pins.filter((pin) => !pin.gone && !pin.down).map((pin) => pin.n);
