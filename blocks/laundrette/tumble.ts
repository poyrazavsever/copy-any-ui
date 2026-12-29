/**
 * How laundry really moves: the drum carries a piece up one side, lets go a little past
 * ten o'clock, and it drops back to the bottom. One round takes just over a second.
 * All lengths are in the 200 unit drawing of a door, with the middle of the glass at 0, 0.
 */
export const ROUND = 1.08;
const RIDE = 0.6;
const FROM = (-35 * Math.PI) / 180;
const TO = (138 * Math.PI) / 180;
/** Degrees the drum turns in a second at full speed, about 45 turns a minute. */
export const DRUM_SPEED = 173 / (RIDE * ROUND);

export type Piece = {
  key: string;
  shape: string;
  tone: string;
  phase: number;
  reach: number;
  turn: number;
  restX: number;
  restY: number;
};

const SHAPES = ["tee", "sock", "towel", "shorts", "cloth"];
const TONES = ["red", "white", "navy", "pink"];
const JITTER = [0, 0.07, -0.05, 0.1, 0.03];

export function pieces(id: number, count: number): Piece[] {
  return Array.from({ length: count }, (_, i) => {
    const restX = -40 + (80 * (((i * 2) % count) + 0.5)) / count;
    return {
      key: `${id}-${i}`,
      shape: SHAPES[(id * 3 + i * 2) % 5],
      tone: TONES[(id + i) % 4],
      phase: (((i / count + JITTER[(id + i) % 5]) % 1) + 1) % 1,
      reach: 40 + ((i * 7 + id * 5) % 13),
      turn: (id * 47 + i * 83) % 360,
      restX,
      restY: Math.sqrt(56 * 56 - restX * restX) - (i % 2) * 17,
    };
  });
}

export function place(piece: Piece, phase: number, force: number, way: number) {
  const r = piece.reach;
  let x: number;
  let y: number;
  if (phase < RIDE) {
    const a = FROM + (TO - FROM) * (phase / RIDE);
    x = -Math.sin(a) * r;
    y = Math.cos(a) * r;
  } else {
    const u = (phase - RIDE) / (1 - RIDE);
    const x1 = -Math.sin(TO) * r;
    const y1 = Math.cos(TO) * r;
    const lift = r * 0.3;
    x = x1 + (-Math.sin(FROM) * r - x1) * u;
    y = y1 - lift * u + (Math.cos(FROM) * r - y1 + lift) * u * u;
  }
  const f = force * force * (3 - 2 * force);
  return {
    x: piece.restX + (x * way - piece.restX) * f,
    y: piece.restY + (y - piece.restY) * f,
  };
}

/** Falling pieces turn a touch faster than the drum that threw them. */
export const spin = (phase: number) => (phase < RIDE ? 1 : 1.25);

export const transform = (x: number, y: number, turn: number) =>
  `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)})`;

type Frame = (dt: number) => void;
const frames = new Set<Frame>();
let request = 0;
let last = 0;

function loop(time: number) {
  const dt = Math.max(0, Math.min(0.05, (time - last) / 1000));
  last = time;
  for (const frame of frames) frame(dt);
  request = frames.size ? requestAnimationFrame(loop) : 0;
}

/** One animation frame for all ten doors; it ends when the last drum stands still. */
export function onFrame(frame: Frame) {
  frames.add(frame);
  if (!request) {
    last = performance.now();
    request = requestAnimationFrame(loop);
  }
  return () => {
    frames.delete(frame);
  };
}
