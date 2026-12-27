/*
 * The drivetrain in millimetres, the way it is on a real bike: half-inch chain, true sprocket sizes, one
 * chain of fixed length. x runs forward from the rear axle, y runs down. Angles are in radians, clockwise.
 */

export const PITCH = 12.7;
export const TURN = Math.PI * 2;
/** The hero bike and the gear calculator share these. */
export const RING = 44;
export const COGS = [32, 27, 23, 20, 17, 15, 13, 11];
/** Metres a 700 x 28 tyre rolls in one turn. */
export const ROLLOUT = 2.136;
export const REAR = { x: 0, y: 0 };
export const CRANK = { x: 408, y: 70 };

/** Links in the chain. It never changes, so the derailleur cage has to take up the slack. */
export const LINKS = 110;
const JOCKEY = 11;
const CAGE = 58;

export const pitchRadius = (teeth: number) => PITCH / (2 * Math.sin(Math.PI / teeth));

const round = (n: number) => Math.round(n * 100) / 100;

/** The outline of a sprocket, centred on 0,0. The first valley, where a roller sits, is at angle 0. */
export function sprocket(teeth: number) {
  const r = pitchRadius(teeth);
  const step = TURN / teeth;
  const seat = 4.2 / r;
  const tip = 1.2 / (r + 4.4);
  const at = (a: number, d: number) => `${round(Math.cos(a) * d)} ${round(Math.sin(a) * d)}`;
  let d = "";
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    d += `${i ? "L" : "M"}${at(a - seat, r)}A4.2 4.2 0 0 0 ${at(a + seat, r)}L${at(a + step / 2 - tip, r + 4.4)}L${at(a + step / 2 + tip, r + 4.4)}`;
  }
  return `${d}Z`;
}

export const hole = (r: number, x = 0, y = 0) =>
  `M${round(x + r)} ${round(y)}A${r} ${r} 0 1 0 ${round(x - r)} ${round(y)}A${r} ${r} 0 1 0 ${round(x + r)} ${round(y)}Z`;

type Wheel = { x: number; y: number; r: number; way: 1 | -1 };
type Contact = { enter: number; at: number };
export type Run = {
  /** The path of the chain, starting where it meets the chainring. */
  d: string;
  length: number;
  guide: { x: number; y: number };
  tension: { x: number; y: number };
  ring: Contact;
  cog: Contact;
};

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** A belt round four wheels: each `way` says whether it turns with the clock (1) or against it. */
function belt(wheels: Wheel[]) {
  const lines = wheels.map((a, i) => {
    const b = wheels[(i + 1) % wheels.length];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const far = Math.hypot(dx, dy);
    const way = Math.atan2(dy, dx) + Math.asin((a.way * a.r - b.way * b.r) / far);
    const nx = Math.sin(way);
    const ny = -Math.cos(way);
    return {
      from: { x: a.x + a.way * a.r * nx, y: a.y + a.way * a.r * ny },
      to: { x: b.x + b.way * b.r * nx, y: b.y + b.way * b.r * ny },
    };
  });
  const contacts: Contact[] = [];
  let length = 0;
  let d = "";
  wheels.forEach((w, i) => {
    const into = lines[(i + wheels.length - 1) % wheels.length].to;
    const out = lines[i];
    const enter = Math.atan2(into.y - w.y, into.x - w.x);
    const leave = Math.atan2(out.from.y - w.y, out.from.x - w.x);
    const swept = mod((leave - enter) * w.way, TURN);
    contacts.push({ enter, at: length });
    d += `${i ? "L" : "M"}${round(into.x)} ${round(into.y)}A${round(w.r)} ${round(w.r)} 0 ${swept > Math.PI ? 1 : 0} ${w.way > 0 ? 1 : 0} ${round(out.from.x)} ${round(out.from.y)}`;
    length += swept * w.r + Math.hypot(out.to.x - out.from.x, out.to.y - out.from.y);
  });
  return { d: `${d}Z`, length, contacts };
}

/** Where the chain runs with a sprocket of this pitch radius. The cage swings until the length is right. */
export function chainRun(cog: number, ring = pitchRadius(RING)): Run {
  const jockey = pitchRadius(JOCKEY);
  const guide = { x: 10, y: cog * 0.93 + jockey + 16 };
  const build = (swing: number) => {
    const tension = {
      x: guide.x + Math.sin(swing) * CAGE,
      y: guide.y + Math.cos(swing) * CAGE,
    };
    return {
      tension,
      ...belt([
        { ...CRANK, r: ring, way: 1 },
        { ...tension, r: jockey, way: 1 },
        { ...guide, r: jockey, way: -1 },
        { ...REAR, r: cog, way: 1 },
      ]),
    };
  };
  let back = -1.35;
  let forward = 1.2;
  for (let i = 0; i < 26; i++) {
    const mid = (back + forward) / 2;
    if (build(mid).length > LINKS * PITCH) back = mid;
    else forward = mid;
  }
  const { d, length, contacts, tension } = build((back + forward) / 2);
  return { d, length, guide, tension, ring: contacts[0], cog: contacts[3] };
}

/** How far a sprocket has to turn so that its valleys sit under the rollers, for a chain moved by `u`. */
export function seated(contact: Contact, teeth: number, u: number) {
  return contact.enter + (mod(u - contact.at, PITCH) / PITCH) * (TURN / teeth);
}

/** Kilometres an hour for a cadence in turns a minute. */
export const speed = (ring: number, cog: number, cadence: number) =>
  (cadence * (ring / cog) * ROLLOUT * 60) / 1000;

/** Metres for one full turn of the pedals. */
export const development = (ring: number, cog: number) => (ring / cog) * ROLLOUT;

/** One spoke of a 32-spoke wheel laced three-cross. Even ones go to the near flange, odd ones to the far. */
export function spoke(i: number, rim: number, flange: number) {
  const a = (i * TURN) / 32;
  const lean = (Math.floor(i / 2) % 2 ? 1 : -1) * ((3 * TURN) / 16);
  return {
    x1: round(Math.cos(a) * rim),
    y1: round(Math.sin(a) * rim),
    x2: round(Math.cos(a + lean) * flange),
    y2: round(Math.sin(a + lean) * flange),
  };
}
