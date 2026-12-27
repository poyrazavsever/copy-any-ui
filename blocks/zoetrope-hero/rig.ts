/**
 * Three animals on strings. Every pose is worked out from joints, on a field of 200 by 180,
 * and comes back as flat shapes, so the same drawing goes on the strip, in a button and in the still.
 */
export type Ink = "body" | "far" | "dark" | "water";
export type Shape = { ink: Ink; d: string };
export type Animal = "hare" | "heron" | "fish";

export const POSES = 16;
export const FIELD = { width: 200, height: 180 };

type P = { x: number; y: number };
const TAU = Math.PI * 2;
const at = (x: number, y: number): P => ({ x, y });
const n = (v: number) => String(Math.round(v * 10) / 10);
const wrap = (t: number) => ((t % 1) + 1) % 1;
const polar = (from: P, angle: number, far: number) =>
  at(from.x + Math.cos(angle) * far, from.y + Math.sin(angle) * far);

/** A smooth closed line through points. */
function blob(points: P[]) {
  const c = points.length;
  let d = `M${n(points[0].x)} ${n(points[0].y)}`;
  for (let i = 0; i < c; i++) {
    const [a, b, e, f] = [-1, 0, 1, 2].map((k) => points[(i + k + c) % c]);
    d += `C${n(b.x + (e.x - a.x) / 6)} ${n(b.y + (e.y - a.y) / 6)} ${n(e.x - (f.x - b.x) / 6)} ${n(e.y - (f.y - b.y) / 6)} ${n(e.x)} ${n(e.y)}`;
  }
  return `${d}Z`;
}

/** A skin around a chain of joints, each with its own thickness. */
function skin(joints: P[], thick: number[]) {
  const left: P[] = [];
  const right: P[] = [];
  joints.forEach((j, i) => {
    const a = joints[Math.max(0, i - 1)];
    const b = joints[Math.min(joints.length - 1, i + 1)];
    const long = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = (-(b.y - a.y) / long) * thick[i];
    const ny = ((b.x - a.x) / long) * thick[i];
    left.push(at(j.x + nx, j.y + ny));
    right.push(at(j.x - nx, j.y - ny));
  });
  const cap = (i: number, j: number) => {
    const angle = Math.atan2(joints[i].y - joints[j].y, joints[i].x - joints[j].x);
    return polar(joints[i], angle, thick[i]);
  };
  const last = joints.length - 1;
  return blob([...left, cap(last, last - 1), ...right.reverse(), cap(0, 1)]);
}

/** Knee of a leg with two bones. bend is 1 or -1. */
function knee(hip: P, foot: P, upper: number, lower: number, bend: number) {
  const dx = foot.x - hip.x;
  const dy = foot.y - hip.y;
  const far = Math.min(
    upper + lower - 0.5,
    Math.max(Math.abs(upper - lower) + 0.5, Math.hypot(dx, dy)),
  );
  const lean = Math.acos((upper * upper + far * far - lower * lower) / (2 * upper * far));
  const line = Math.atan2(dy, dx);
  return { knee: polar(hip, line + lean * bend, upper), foot: polar(hip, line, far) };
}

/** A value that runs smoothly through keys and round again. */
function cycle(keys: number[], t: number) {
  const c = keys.length;
  const x = wrap(t) * c;
  const i = Math.floor(x);
  const f = x - i;
  const [a, b, e, g] = [-1, 0, 1, 2].map((k) => keys[(i + k + c) % c]);
  return b + 0.5 * f * (e - a + f * (2 * a - 5 * b + 4 * e - g + f * (3 * (b - e) + g - a)));
}

/* ---------- the hare: two bounds in sixteen drawings, the second one higher ---------- */

const HARE = {
  //        gather  land  drive  push  flight strike support leave
  hipX: [74, 74, 80, 80, 74, 70, 71, 73],
  hipY: [98, 104, 112, 108, 98, 92, 88, 91],
  chestX: [112, 116, 126, 134, 134, 128, 120, 114],
  chestY: [108, 101, 99, 95, 97, 105, 109, 110],
  arch: [19, 14, 5, -1, -1, 4, 12, 19],
  hindX: [122, 124, 100, 62, 30, 28, 52, 92],
  hindY: [140, 157, 160, 156, 132, 114, 124, 134],
  heel: [2.9, 3.0, 3.6, 4.3, 5.5, 5.7, 4.6, 3.4],
  foreX: [90, 110, 144, 172, 178, 158, 122, 92],
  foreY: [136, 130, 120, 118, 136, 159, 160, 148],
  ear: [0.2, 0.05, -0.05, 0.12, 0.3, 0.42, 0.4, 0.3],
};

function hare(pose: number): Shape[] {
  const t = pose / 8;
  const high = pose >= 8;
  const air = Math.max(0, Math.cos((wrap(t) - 0.47) * TAU)) * (high ? 14 : 3);
  const get = (key: keyof typeof HARE, shift = 0) => cycle(HARE[key], t + shift);
  const hip = at(get("hipX"), get("hipY") - air);
  const chest = at(get("chestX"), get("chestY") - air);
  const arch = get("arch");
  const back = (u: number, lift: number) =>
    at(hip.x + (chest.x - hip.x) * u, hip.y + (chest.y - hip.y) * u - arch * lift);

  const hind = (shift: number, hx: number) => {
    const toe = at(get("hindX", shift) + hx, get("hindY", shift) - air);
    const heel = polar(toe, get("heel", shift), 27);
    const root = at(hip.x + 3 + hx * 0.3, hip.y + 4);
    const leg = knee(root, heel, 30, 29, -1);
    return [
      skin(
        [root, at((root.x + leg.knee.x) / 2, (root.y + leg.knee.y) / 2), leg.knee],
        [15, 13, 7.5],
      ),
      skin([leg.knee, leg.foot], [7.5, 4]),
      skin(
        [leg.foot, polar(leg.foot, Math.atan2(toe.y - leg.foot.y, toe.x - leg.foot.x), 25)],
        [4.2, 3],
      ),
    ].join("");
  };
  const fore = (shift: number, fx: number) => {
    const paw = at(get("foreX", shift) + fx, get("foreY", shift) - air);
    const root = at(chest.x - 1 + fx * 0.2, chest.y + 5);
    const leg = knee(root, paw, 27, 29, 1);
    return [
      skin([root, leg.knee], [9.5, 5]),
      skin([leg.knee, leg.foot], [4.8, 3.2]),
      skin([leg.foot, at(leg.foot.x + 5, leg.foot.y + 1.6)], [3.4, 2.8]),
    ].join("");
  };

  const lean = Math.atan2(chest.y - hip.y, chest.x - hip.x) * 0.35;
  const neck = at(chest.x + 15, chest.y - 17);
  const face = at(chest.x + 27, chest.y - 24);
  const nose = polar(face, 0.42 + lean, 15);
  const ear = (turn: number, long: number) => {
    const angle = Math.PI + 0.62 - get("ear") + turn - (high ? 0.14 : 0);
    const foot = at(face.x - 6, face.y - 5);
    return skin(
      [foot, polar(foot, angle + 0.12, long * 0.5), polar(foot, angle - 0.08, long)],
      [3.4, 6, 2.4],
    );
  };
  const tail = at(hip.x - 17, hip.y - 6);
  const torso = skin(
    [
      back(-0.2, -0.1),
      back(0.06, 0.5),
      back(0.34, 1),
      back(0.64, 0.86),
      back(0.95, 0.2),
      back(1.12, 0),
    ],
    [10, 19, 18.5, 17, 16, 11],
  );
  return [
    { ink: "far", d: hind(-0.045, 7) + fore(-0.075, 6) + ear(0.24, 38) },
    {
      ink: "body",
      d:
        torso +
        skin([at(chest.x - 2, chest.y - 2), neck, face], [14.5, 10, 9.5]) +
        skin([face, polar(face, 0.42 + lean, 8), nose], [10, 8, 4.4]) +
        skin([tail, polar(tail, Math.PI + 0.5, 6)], [7, 5]) +
        hind(0, 0) +
        fore(0, 0) +
        ear(0, 41),
    },
    {
      ink: "dark",
      d:
        skin([at(face.x + 3.2, face.y - 2.6), at(face.x + 4.8, face.y - 2.2)], [2, 2]) +
        skin([nose, polar(nose, 0.42 + lean, 2)], [2.2, 2]),
    },
  ];
}

/* ---------- the heron: one slow beat of the wings ---------- */

function heron(pose: number): Shape[] {
  const t = pose / POSES;
  const beat = Math.cos(t * TAU); // 1 with the wings up, -1 down
  const late = Math.cos((t - 0.12) * TAU);
  const lift = Math.sin((t - 0.07) * TAU) * 7; // the body rises while the wings push down
  const chest = at(108, 96 - lift);
  const tilt = -0.36 + 0.05 * late;
  const rump = polar(chest, Math.PI + tilt, 44);

  const wing = (side: number) => {
    const inner = beat * 1.12 + 0.1;
    const outer = late * 1.35 + 0.06;
    const root = at(chest.x + 2 + side * 8, chest.y - 5);
    const spread = 1 - 0.2 * Math.max(0, Math.sin(t * TAU + Math.PI)); // half folded on the way up
    const wrist = at(root.x + 13 - 5 * Math.abs(beat), root.y - Math.sin(inner) * 44 - 5);
    const reach = (sweep: number, long: number) =>
      at(
        wrist.x - sweep - 14 * (1 - Math.abs(Math.sin(outer))),
        wrist.y - Math.sin(outer) * long * spread,
      );
    const heel = at(root.x - 47, root.y + 5);
    const mid = at((wrist.x + heel.x) / 2 - 12, wrist.y * 0.55 + heel.y * 0.45);
    const tips = [reach(8, 52), reach(22, 50), reach(35, 42), reach(46, 30)];
    const arm = blob([
      root,
      at((root.x + wrist.x) / 2 + 6, (root.y + wrist.y) / 2),
      wrist,
      at(wrist.x - 14, wrist.y - Math.sin(outer) * 12),
      at(mid.x + 2, mid.y),
      heel,
    ]);
    const feathers = tips
      .map((tip, i) =>
        skin(
          [
            at(wrist.x - 3 - i * 8, wrist.y + (heel.y - wrist.y) * 0.05 * i),
            at((wrist.x + tip.x) / 2 - 2 - i * 4, (wrist.y + tip.y) / 2),
            tip,
          ],
          [5.5, 7.4, 2.4],
        ),
      )
      .join("");
    return { arm, feathers };
  };
  const near = wing(0);
  const other = wing(1);

  // The neck is folded back while it climbs.
  const throat = polar(chest, tilt + 0.1, 10);
  const head = at(chest.x + 37, chest.y - 33 + late * 1.5);
  const bill = polar(head, 0.06 + tilt * 0.4, 39);
  const legs = (turn: number) => {
    const root = polar(rump, Math.PI + tilt, 2);
    const angle = Math.PI - 0.62 + 0.13 * late + turn;
    const hock = polar(root, angle, 25);
    const toe = polar(hock, angle + 0.16, 27);
    return (
      skin([root, hock], [2.8, 1.8]) +
      skin([hock, toe, polar(toe, angle + 0.5, 9)], [1.9, 1.7, 1.3])
    );
  };
  return [
    { ink: "far", d: other.arm + other.feathers },
    {
      ink: "dark",
      d:
        legs(0.1) +
        legs(-0.05) +
        skin([head, polar(head, 0.05 + tilt * 0.4, 16), bill], [3.4, 2.8, 0.8]),
    },
    {
      ink: "body",
      d:
        skin(
          [
            polar(chest, tilt, 8),
            chest,
            polar(chest, Math.PI + tilt, 22),
            rump,
            polar(rump, Math.PI + tilt, 13),
          ],
          [9, 13.5, 13, 7.5, 2.6],
        ) +
        skin(
          [
            throat,
            at(chest.x + 25, chest.y - 4),
            at(chest.x + 23, chest.y - 19),
            at(chest.x + 27, chest.y - 30),
            head,
          ],
          [9.5, 7.5, 5.4, 5, 5.6],
        ),
    },
    { ink: "dark", d: near.feathers },
    { ink: "body", d: near.arm },
    {
      ink: "dark",
      d: skin(
        [at(head.x - 1, head.y - 4), at(head.x - 11, head.y - 6), at(head.x - 22, head.y - 2)],
        [1.8, 1.7, 0.8],
      ),
    },
  ];
}

/* ---------- the fish: up, over and in again ---------- */

const WATER = 142;

function fish(pose: number): Shape[] {
  const t = pose / POSES;
  // The body simply follows its nose along the arc, so it bends by itself.
  const arc = (u: number) => at(24 + 150 * u, WATER + 34 - 452 * u * (1 - u) + 20 * (u - 0.5) ** 2);
  const lead = 0.1 + t * 1.3;
  const spine = Array.from({ length: 8 }, (_, i) => arc(lead - 0.056 * i));
  const wag = Math.sin(t * TAU * 2) * 3;
  const end = spine[7];
  const way = Math.atan2(spine[6].y - end.y, spine[6].x - end.x);
  const tail = (turn: number) =>
    skin(
      [
        end,
        polar(end, way + Math.PI + turn, 19),
        polar(end, way + Math.PI + turn * 1.25, 34 + wag * Math.sign(turn)),
      ],
      [6, 7.5, 2.4],
    );
  const along = Math.atan2(spine[2].y - spine[4].y, spine[2].x - spine[4].x);
  const fin = polar(spine[3], along - Math.PI / 2, 16);
  const belly = polar(spine[3], along + Math.PI / 2, 12);
  const eye = polar(spine[1], along - Math.PI / 2 + 0.25, 6);

  const wave = (y: number, high: number, phase: number) => {
    const points = Array.from({ length: 21 }, (_, i) =>
      at(i * 10, y + Math.sin((i / 20) * TAU * 2 + phase) * high),
    );
    return `M0 180V${n(points[0].y)}${points
      .slice(1)
      .map((p) => `L${n(p.x)} ${n(p.y)}`)
      .join("")}V180Z`;
  };
  // Drops where it leaves the water and where it goes in.
  const splash = (x: number, from: number) => {
    const age = wrap(t - from) * 2.6;
    if (age <= 0 || age >= 1) return "";
    return [-1.5, -0.75, 0.15, 0.95, 1.6]
      .map((side, i) => {
        const up = 26 + ((i * 7) % 5) * 5;
        const drop = at(x + side * 19 * (0.35 + age), WATER - 4 * up * age * (1 - age) * 1.15 - 1);
        const size = 5.6 * (1 - age * 0.6) * (i % 2 ? 0.75 : 1);
        return skin([drop, at(drop.x, drop.y - size * 1.1)], [size, size * 0.6]);
      })
      .join("");
  };
  return [
    {
      ink: "far",
      d:
        skin([spine[2], at(fin.x, fin.y), polar(fin, along + Math.PI - 0.4, 17)], [6, 10, 2.4]) +
        skin([spine[3], belly, polar(belly, along + Math.PI - 0.5, 19)], [6, 8, 2.4]),
    },
    { ink: "body", d: skin(spine, [7, 15, 19, 19.5, 17, 13, 8.5, 5.5]) + tail(0.52) + tail(-0.52) },
    { ink: "dark", d: skin([eye, polar(eye, along, 1)], [2.9, 2.9]) },
    { ink: "water", d: splash(38, 0.02) + splash(162, 0.62) + wave(WATER, 2.6, t * TAU) },
  ];
}

/** Moves a drawing made of M and C so that it fills its field. */
const fill = (list: Shape[], size: number, x: number, y: number): Shape[] =>
  list.map(({ ink, d }) => ({
    ink,
    d: d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${n(+a * size + x)} ${n(+b * size + y)}`),
  }));

const draw: Record<Animal, (pose: number) => Shape[]> = {
  hare: (pose) => fill(hare(pose), 1.07, -11, -11),
  heron: (pose) => fill(heron(pose), 0.93, 9, 15),
  fish,
};
const kept = new Map<string, Shape[]>();

export function shapes(animal: Animal, pose: number): Shape[] {
  const key = `${animal}${pose}`;
  const found = kept.get(key) ?? draw[animal](((pose % POSES) + POSES) % POSES);
  kept.set(key, found);
  return found;
}
