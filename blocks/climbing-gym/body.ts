/**
 * A wooden climber without a face. The four ends (hands and toes) are given, the body looks for
 * the place where it can reach all of them, and two-bone inverse kinematics finds the elbows and
 * knees. z points away from the wall, so bent limbs look shorter, as they should.
 */

export type P2 = { x: number; y: number };
type P3 = { x: number; y: number; z: number };

export const LIMBS = ["left hand", "right hand", "left foot", "right foot"] as const;

export const BONES = {
  upperArm: 60,
  forearm: 58,
  hand: 24,
  thigh: 78,
  shin: 74,
  foot: 26,
  spine: 86,
  shoulder: 35,
  hip: 19,
};

export const ARM = BONES.upperArm + BONES.forearm + BONES.hand * 0.7;
export const LEG = BONES.thigh + BONES.shin + BONES.foot * 0.35;

export type Body = { hip: P2; chest: P2 };
export type Ends = [P2, P2, P2, P2];

const side = (limb: number) => (limb % 2 ? 1 : -1);

/** Shoulder or hip joint of a limb, on a body that may lean. */
export function socket(body: Body, limb: number): P2 {
  const dx = body.hip.x - body.chest.x;
  const dy = body.hip.y - body.chest.y;
  const long = Math.hypot(dx, dy) || 1;
  const across = { x: dy / long, y: -dx / long };
  const at = limb < 2 ? body.chest : body.hip;
  const wide = side(limb) * (limb < 2 ? BONES.shoulder : BONES.hip);
  return { x: at.x + across.x * wide, y: at.y + across.y * wide };
}

/** Pulls the body until every end listed can be reached. Returns what is still missing. */
export function hold(body: Body, ends: Ends, firm: readonly boolean[], rounds = 14) {
  let missing = 0;
  for (let round = 0; round < rounds; round++) {
    missing = 0;
    for (let limb = 0; limb < 4; limb++) {
      if (!firm[limb]) continue;
      const from = socket(body, limb);
      const dx = ends[limb].x - from.x;
      const dy = ends[limb].y - from.y;
      const far = Math.hypot(dx, dy) || 1;
      const most = (limb < 2 ? ARM : LEG) * 0.965;
      const least = limb < 2 ? 34 : 62;
      const off = far > most ? far - most : far < least ? far - least : 0;
      if (!off) continue;
      missing = Math.max(missing, Math.abs(off));
      const at = limb < 2 ? body.chest : body.hip;
      at.x += (dx / far) * off;
      at.y += (dy / far) * off;
    }
    const dx = body.chest.x - body.hip.x;
    const dy = body.chest.y - body.hip.y;
    const far = Math.hypot(dx, dy) || 1;
    const off = (far - BONES.spine) / 2 / far;
    body.chest.x -= dx * off;
    body.chest.y -= dy * off;
    body.hip.x += dx * off;
    body.hip.y += dy * off;
  }
  return missing;
}

/** The place a body would like to be with these ends: arms nearly long, weight over the feet. */
export function settle(ends: Ends, firm: readonly boolean[] = [true, true, true, true]) {
  const hands = { x: (ends[0].x + ends[1].x) / 2, y: (ends[0].y + ends[1].y) / 2 };
  const feet = { x: (ends[2].x + ends[3].x) / 2, y: Math.min(ends[2].y, ends[3].y) };
  const low = Math.max(ends[0].y, ends[1].y) + 70;
  const body: Body = {
    // never so low that the knees are at the ears
    chest: { x: hands.x * 0.62 + feet.x * 0.38, y: Math.min(low, feet.y - 64 - BONES.spine) },
    hip: { x: hands.x * 0.3 + feet.x * 0.7, y: 0 },
  };
  body.hip.y = Math.max(body.chest.y + BONES.spine * 0.96, feet.y - LEG * 0.95);
  const missing = hold(body, ends, firm, 26);
  return { body, missing };
}

function bend(a: P3, b: P3, first: number, second: number, pole: P3): P3 {
  let dx = b.x - a.x;
  let dy = b.y - a.y;
  let dz = b.z - a.z;
  const far = Math.hypot(dx, dy, dz) || 1;
  dx /= far;
  dy /= far;
  dz /= far;
  const reach = Math.min(far, (first + second) * 0.999);
  const along = (first * first - second * second + reach * reach) / (2 * reach);
  const out = Math.sqrt(Math.max(0, first * first - along * along));
  const dot = pole.x * dx + pole.y * dy + pole.z * dz;
  const px = pole.x - dx * dot;
  const py = pole.y - dy * dot;
  const pz = pole.z - dz * dot;
  const long = Math.hypot(px, py, pz) || 1;
  return {
    x: a.x + dx * along + (px / long) * out,
    y: a.y + dy * along + (py / long) * out,
    z: a.z + dz * along + (pz / long) * out,
  };
}

export type LimbPose = { root: P3; mid: P3; wrist: P3; tip: P3 };
export type Pose = Body & { neck: P2; head: P2; tilt: number; limbs: LimbPose[] };

/** @param standing 0 on the wall, 1 with both shoes flat on the mat */
export function poseOf(body: Body, ends: Ends, standing = 0): Pose {
  const lean = { x: body.chest.x - body.hip.x, y: body.chest.y - body.hip.y };
  const long = Math.hypot(lean.x, lean.y) || 1;
  const up = { x: lean.x / long, y: lean.y / long };
  const hands = { x: (ends[0].x + ends[1].x) / 2, y: (ends[0].y + ends[1].y) / 2 };
  // the head looks a little towards the hands
  const look = Math.max(-0.3, Math.min(0.3, (hands.x - body.chest.x) / 420)) * (1 - standing);
  const neck = { x: body.chest.x + up.x * 24, y: body.chest.y + up.y * 24 };
  const head = { x: neck.x + (up.x + look) * 27, y: neck.y + up.y * 27 };
  const limbs = ends.map((tip, limb) => {
    const s = side(limb);
    const joint = socket(body, limb);
    const root = { ...joint, z: limb < 2 ? 40 : 46 };
    const arm = limb < 2;
    let wrist: P3;
    if (arm) {
      const dx = root.x - tip.x;
      const dy = root.y - tip.y;
      const d = Math.hypot(dx, dy) || 1;
      const h = BONES.hand * 0.7;
      wrist = { x: tip.x + (dx / d) * h, y: tip.y + (dy / d) * h, z: 14 };
    } else {
      const out = 0.72 - 0.3 * standing;
      wrist = {
        x: tip.x - s * BONES.foot * out,
        y: tip.y - BONES.foot * (0.42 + 0.2 * standing),
        z: 16 + 20 * standing,
      };
    }
    const pole = arm
      ? { x: s * 0.75, y: 0.8, z: 0.45 }
      : { x: s * (1 - 0.7 * standing), y: -0.3, z: 0.4 - 1.1 * standing };
    const mid = arm
      ? bend(root, wrist, BONES.upperArm, BONES.forearm, pole)
      : bend(root, wrist, BONES.thigh, BONES.shin, pole);
    return { root, mid, wrist, tip: { ...tip, z: 8 } };
  });
  return { ...body, neck, head, tilt: Math.atan2(up.x, -up.y), limbs };
}

/** A figure standing on the mat at x, arms down. */
export function standing(x: number, floor: number): { body: Body; ends: Ends } {
  const hip = { x, y: floor - 156 };
  const chest = { x, y: hip.y - BONES.spine };
  return {
    body: { hip, chest },
    ends: [
      { x: x - 58, y: chest.y + 122 },
      { x: x + 58, y: chest.y + 122 },
      { x: x - 34, y: floor - 2 },
      { x: x + 34, y: floor - 2 },
    ],
  };
}
