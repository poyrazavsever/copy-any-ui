/*
 * Where a swimmer is. Everybody keeps to the right, down one side of the lane and up the other, so
 * a place is one number: how far they are round the loop. All in parts of the pool, no clock.
 */
export type Pose = {
  /** Across the lane, 0 to 1. */
  x: number;
  /** Down the pool, in pixels. */
  y: number;
  /** 1 swims down the page, -1 up; in between they are tumbling at the wall. */
  way: number;
  lean: number;
  /** Arms stretched after a push from the wall. */
  glide: boolean;
};

const ease = (v: number) => {
  const t = Math.min(1, Math.max(0, v));
  return t * t * (3 - 2 * t);
};

/** `body` is the length of the swimmer: they turn that close to the wall. */
export function poseAt(round: number, tall: number, body: number): Pose {
  const pad = body * 0.42;
  const length = Math.max(1, tall - pad * 2);
  const loop = length * 2;
  const s = ((round % loop) + loop) % loop;
  const down = s < length;
  const since = down ? s : s - length;
  const left = length - since;
  const tuck = body * 0.24;
  // The somersault: half of it before the wall, half after.
  const turned = since < tuck ? 0.5 + since / tuck / 2 : left < tuck ? (tuck - left) / tuck / 2 : 1;
  const flip = left < tuck ? 1 - 2 * ease(turned) : since < tuck ? 2 * ease(turned) - 1 : 1;
  // Swimming down the page, the right hand is on the left of the screen.
  const [from, to] = down ? [0.74, 0.26] : [0.26, 0.74];
  const across = ease((since - tuck) / (body * 1.5));
  const slant = across > 0 && across < 1 ? (down ? 1 : -1) * 0.2 * Math.sin(Math.PI * across) : 0;
  return {
    x: from + (to - from) * across,
    y: pad + (down ? s : loop - s),
    way: (down ? 1 : -1) * flip,
    lean: slant,
    glide: since < body * 1.1 || left < tuck,
  };
}

/** Spreads any number of swimmers evenly: 0, 1/2, 1/4, 3/4 and so on round the loop. */
export function spread(i: number) {
  let [n, part, place] = [i, 0.5, 0];
  while (n) {
    if (n & 1) place += part;
    n >>= 1;
    part /= 2;
  }
  return place;
}
