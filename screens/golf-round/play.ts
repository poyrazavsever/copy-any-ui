import { CLUBS, REACH } from "./data";
import { HOLES, type Hole } from "./holes";
import { between, inside, type Spot } from "./shapes";

/** The hole you play: where each ball came to rest. A ball in the water is hit again. */
export type Play = { hole: number; balls: { at: Spot; wet: boolean }[] };

export const holeOf = (number: number): Hole => HOLES[number - 1] ?? (HOLES[0] as Hole);

export function standing(play: Play) {
  const hole = holeOf(play.hole);
  const wet = play.balls.filter((one) => one.wet).length;
  const ball = play.balls.at(-1)?.at ?? hole.tee;
  // Each ball in the water costs the stroke and one more.
  return { hole, ball, wet, strokes: play.balls.length + wet, onGreen: inside(hole.green, ball) };
}

/** The ball comes to rest. In the water it goes back to where it was hit from. */
export function landed(play: Play, to: Spot): Play {
  const { hole, ball } = standing(play);
  const wet = !!hole.water && inside(hole.water, to);
  return { ...play, balls: [...play.balls, { at: wet ? ball : to, wet }] };
}

/** From one place towards another, a number of metres. */
export function towards(hole: Hole, from: Spot, to: Spot, metres: number): Spot {
  const long = between(from, to) || 1;
  const part = metres / hole.scale / long;
  return { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part };
}

/** A sensible first aim: the furthest turn you can reach, or the flag. */
export function suggest(hole: Hole, ball: Spot): Spot {
  const ahead = hole.way.slice(1).filter((one) => one.y < ball.y - 8 || one === hole.flag);
  const near = ahead.filter((one) => between(ball, one) * hole.scale <= REACH).at(-1);
  return near ?? towards(hole, ball, ahead[0] ?? hole.flag, CLUBS[0]?.metres ?? REACH);
}

/** The club that comes closest to a distance. */
export const clubFor = (metres: number) =>
  CLUBS.reduce((best, one, index) => {
    const now = CLUBS[best]?.metres ?? 0;
    return Math.abs(one.metres - metres) < Math.abs(now - metres) ? index : best;
  }, 0);
