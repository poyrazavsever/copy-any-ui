/* The eight animals. All of them face along x, their pole runs through x = 0, z = 0. */
import { bend, both, coat, egg, limb, melt, type Part, type Solid, type V3 } from "./carve";

export const animalIds = [
  "hare",
  "heron",
  "pig",
  "snail",
  "goat",
  "whale",
  "tortoise",
  "hedgehog",
] as const;
export type AnimalId = (typeof animalIds)[number];

/** Which paint a part gets: 0 the animal's colour, 1 its lighter tone, 2 saddle, 3 dark, 4 trim, 5 white. */
const [COAT, LIGHT, SADDLE, DARK, TRIM, WHITE] = [0, 1, 2, 3, 4, 5];

type Box = [from: V3, to: V3];
const part = (tone: number, solid: Solid, [from, to]: Box, step: number): Part => ({
  tone,
  solid,
  from,
  to,
  step,
});

/** A dark bead with a glint in it, on both sides. */
function eyes(x: number, y: number, z: number, r = 0.05): Part[] {
  const pad = r * 1.5;
  const box = (cx: number, cy: number, cz: number, p: number): Box => [
    [cx - p, cy - p, -cz - p],
    [cx + p, cy + p, cz + p],
  ];
  const glint: V3 = [x + r * 0.42, y + r * 0.5, z + r * 0.62];
  return [
    part(DARK, both(egg([x, y, z], [r, r * 1.15, r * 0.8])), box(x, y, z, pad), r / 4),
    part(WHITE, both(egg(glint, [r * 0.34, r * 0.34, r * 0.3])), box(...glint, r * 0.6), r / 7),
  ];
}

/** Blanket, seat and girth that fit the animal, whatever its shape. */
function saddle(body: Solid, y: number, half: number, long = 0.3): Part[] {
  const box: Box = [
    [-0.55, y - 0.75, -half - 0.12],
    [0.55, y + 0.34, half + 0.12],
  ];
  const cloth = egg([0, y + 0.02, 0], [long * 1.18, 0.4, half * 2.4]);
  const seat = melt(
    0.12,
    egg([0, y + 0.0, 0], [long * 0.8, 0.075, half * 0.62]),
    egg([-long * 0.72, y + 0.075, 0], [0.075, 0.085, half * 0.52], -14),
    egg([long * 0.76, y + 0.05, 0], [0.06, 0.07, half * 0.3], 14),
  );
  return [
    part(TRIM, coat(body, cloth, 0.03, 0.03), box, 0.022),
    part(
      SADDLE,
      coat(body, (a, b, c) => cloth(a, b, c) + 0.045, 0.05, 0.03),
      box,
      0.022,
    ),
    part(SADDLE, seat, box, 0.024),
  ];
}

const whole = (x: number, y: number, z: number, x0 = -x, y0 = -y): Box => [
  [x0, y0, -z],
  [x, y, z],
];

const make: Record<AnimalId, () => Part[]> = {
  hare() {
    const trunk = melt(
      0.16,
      egg([0.02, 0, 0], [0.48, 0.25, 0.225], 8),
      egg([-0.33, 0.0, 0], [0.27, 0.27, 0.235]),
      egg([0.36, 0.1, 0], [0.2, 0.22, 0.17], 30),
    );
    const body = melt(
      0.08,
      trunk,
      bend([0.42, 0.16, 0, 0.13], [0.55, 0.36, 0, 0.115]),
      egg([0.62, 0.45, 0], [0.235, 0.195, 0.185], -12),
      both(egg([0.74, 0.385, 0.065], [0.105, 0.085, 0.08])),
      both(bend([0.54, 0.58, 0.07, 0.06], [0.45, 0.84, 0.115, 0.1], [0.27, 1.08, 0.13, 0.04])),
      both(bend([0.36, 0.0, 0.12, 0.085], [0.6, -0.16, 0.13, 0.062], [0.75, -0.08, 0.13, 0.055])),
      both(egg([-0.36, -0.05, 0.14], [0.21, 0.19, 0.11], -20)),
      both(
        bend([-0.42, -0.12, 0.17, 0.09], [-0.62, -0.3, 0.17, 0.062], [-0.9, -0.36, 0.17, 0.058]),
      ),
    );
    return [
      part(COAT, body, whole(0.95, 1.18, 0.34, -1.05, -0.5), 0.028),
      part(
        LIGHT,
        egg([-0.63, 0.14, 0], [0.135, 0.135, 0.125]),
        whole(-0.45, 0.3, 0.2, -0.8, -0.05),
        0.022,
      ),
      part(
        LIGHT,
        both(
          coat(
            body,
            bend([0.535, 0.68, 0.16, 0.03], [0.46, 0.84, 0.215, 0.056], [0.33, 1.0, 0.19, 0.02]),
            0.014,
            0.012,
          ),
        ),
        whole(0.65, 1.1, 0.27, 0.2, 0.58),
        0.013,
      ),
      part(
        DARK,
        egg([0.858, 0.435, 0], [0.036, 0.032, 0.046]),
        whole(0.93, 0.5, 0.08, 0.79, 0.37),
        0.01,
      ),
      ...eyes(0.71, 0.53, 0.148, 0.058),
      ...saddle(trunk, 0.25, 0.23),
    ];
  },
  heron() {
    const trunk = melt(
      0.16,
      egg([0, 0, 0], [0.42, 0.23, 0.2], 14),
      egg([-0.42, -0.1, 0], [0.32, 0.09, 0.12], 16),
    );
    const neck = bend(
      [0.3, 0.06, 0, 0.13],
      [0.46, 0.2, 0, 0.095],
      [0.5, 0.36, 0, 0.078],
      [0.43, 0.52, 0, 0.068],
      [0.4, 0.68, 0, 0.064],
      [0.46, 0.84, 0, 0.066],
      [0.55, 0.93, 0, 0.075],
    );
    const body = melt(0.09, trunk, neck, egg([0.6, 0.96, 0], [0.175, 0.135, 0.125], -4));
    const wing = both(egg([-0.12, 0.02, 0.19], [0.4, 0.15, 0.055], 16));
    return [
      part(COAT, body, whole(0.84, 1.18, 0.3, -0.85, -0.36), 0.026),
      part(LIGHT, wing, whole(0.35, 0.25, 0.27, -0.6, -0.25), 0.024),
      part(
        TRIM,
        bend([0.7, 0.935, 0, 0.062], [1.12, 0.865, 0, 0.014]),
        whole(1.16, 1.02, 0.08, 0.62, 0.82),
        0.013,
      ),
      part(
        DARK,
        bend([0.58, 1.07, 0, 0.034], [0.42, 1.1, 0, 0.036], [0.2, 0.99, 0, 0.01]),
        whole(0.68, 1.18, 0.07, 0.16, 0.92),
        0.012,
      ),
      part(
        TRIM,
        both(
          bend(
            [-0.02, -0.18, 0.09, 0.034],
            [0.16, -0.42, 0.09, 0.026],
            [-0.14, -0.66, 0.09, 0.024],
            [-0.02, -0.68, 0.1, 0.018],
          ),
        ),
        whole(0.24, -0.1, 0.15, -0.24, -0.74),
        0.013,
      ),
      ...eyes(0.665, 1.0, 0.1, 0.045),
      ...saddle(melt(0.05, trunk, wing), 0.21, 0.25, 0.25),
    ];
  },
  pig() {
    const trunk = melt(
      0.2,
      egg([-0.04, 0, 0], [0.56, 0.35, 0.33]),
      egg([0.3, 0.05, 0], [0.33, 0.31, 0.29]),
    );
    const body = melt(
      0.07,
      trunk,
      egg([0.56, 0.15, 0], [0.265, 0.265, 0.26]),
      bend([0.7, 0.07, 0, 0.12], [0.84, 0.065, 0, 0.108]),
      both(bend([0.5, 0.33, 0.15, 0.08], [0.56, 0.48, 0.21, 0.055], [0.66, 0.5, 0.26, 0.02])),
      both(bend([0.28, -0.24, 0.17, 0.1], [0.46, -0.42, 0.17, 0.072], [0.6, -0.37, 0.17, 0.066])),
      both(
        bend([-0.36, -0.22, 0.18, 0.11], [-0.52, -0.42, 0.18, 0.075], [-0.7, -0.45, 0.18, 0.066]),
      ),
    );
    const curl: [number, number, number, number][] = [];
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * Math.PI * 3.4;
      curl.push([
        -0.57 - i * 0.012,
        0.1 + 0.055 * Math.sin(a),
        0.055 * Math.cos(a) - 0.05,
        0.028 - i * 0.0006,
      ]);
    }
    return [
      part(COAT, body, whole(1.0, 0.6, 0.42, -0.85, -0.58), 0.028),
      part(COAT, limb(...curl), whole(-0.5, 0.22, 0.12, -0.84, -0.02), 0.014),
      part(
        LIGHT,
        egg([0.93, 0.065, 0], [0.035, 0.105, 0.112]),
        whole(1.0, 0.2, 0.15, 0.86, -0.07),
        0.015,
      ),
      part(
        DARK,
        both(egg([0.963, 0.07, 0.042], [0.012, 0.032, 0.02])),
        whole(1.0, 0.12, 0.08, 0.93, 0.02),
        0.008,
      ),
      part(
        DARK,
        both(bend([0.6, -0.375, 0.17, 0.069], [0.645, -0.355, 0.17, 0.066])),
        whole(0.75, -0.25, 0.27, 0.605, -0.47),
        0.014,
      ),
      part(
        DARK,
        both(bend([-0.7, -0.455, 0.18, 0.069], [-0.75, -0.46, 0.18, 0.066])),
        whole(-0.705, -0.35, 0.28, -0.85, -0.56),
        0.014,
      ),
      ...eyes(0.735, 0.24, 0.17, 0.056),
      ...saddle(trunk, 0.35, 0.33),
    ];
  },
  snail() {
    const foot = melt(
      0.14,
      bend(
        [-0.85, -0.4, 0, 0.03],
        [-0.5, -0.36, 0, 0.1],
        [0.05, -0.33, 0, 0.15],
        [0.45, -0.3, 0, 0.15],
      ),
      bend([0.45, -0.28, 0, 0.15], [0.66, -0.04, 0, 0.125], [0.74, 0.16, 0, 0.125]),
    );
    const body = melt(
      0.06,
      foot,
      egg([0.79, 0.2, 0], [0.18, 0.16, 0.16]),
      both(bend([0.78, 0.28, 0.06, 0.036], [0.86, 0.52, 0.1, 0.03])),
      both(egg([0.87, 0.57, 0.115], [0.085, 0.085, 0.08])),
    );
    const turns = 2.35;
    const coil: [number, number, number, number][] = [];
    for (let i = 0; i <= 44; i++) {
      const u = i / 44;
      const a = -0.75 + u * turns * Math.PI * 2;
      const r = 0.4 * Math.exp(-2.1 * u);
      coil.push([
        -0.06 - Math.cos(a) * r,
        0.13 - Math.sin(a) * r,
        0.05 * u,
        0.2 * Math.exp(-1.45 * u) + 0.01,
      ]);
    }
    const shell = both(limb(...coil));
    const disc = egg([-0.06, 0.13, 0], [0.4, 0.4, 0.09]);
    return [
      part(COAT, body, whole(1.02, 0.72, 0.26, -0.92, -0.54), 0.026),
      part(LIGHT, melt(0.012, shell, disc), whole(0.65, 0.8, 0.3, -0.75, -0.55), 0.026),
      ...eyes(0.915, 0.59, 0.148, 0.054),
      ...saddle(melt(0.06, shell, disc), 0.61, 0.2, 0.26),
    ];
  },
  goat() {
    const trunk = melt(
      0.18,
      egg([-0.02, 0, 0], [0.5, 0.24, 0.215]),
      egg([-0.34, 0.03, 0], [0.22, 0.24, 0.2]),
      egg([0.34, 0.08, 0], [0.22, 0.25, 0.19]),
    );
    const body = melt(
      0.07,
      trunk,
      bend([0.42, 0.18, 0, 0.155], [0.58, 0.46, 0, 0.105]),
      bend([0.6, 0.56, 0, 0.155], [0.82, 0.42, 0, 0.1]),
      both(bend([0.54, 0.58, 0.12, 0.04], [0.45, 0.54, 0.25, 0.058], [0.38, 0.43, 0.32, 0.024])),
      both(bend([0.36, -0.08, 0.11, 0.09], [0.6, -0.2, 0.11, 0.055], [0.54, -0.42, 0.11, 0.045])),
      both(
        bend([-0.38, -0.06, 0.12, 0.115], [-0.5, -0.3, 0.12, 0.06], [-0.76, -0.44, 0.12, 0.046]),
      ),
      bend([-0.52, 0.16, 0, 0.055], [-0.64, 0.3, 0, 0.05], [-0.72, 0.33, 0, 0.02]),
    );
    const horn: [number, number, number, number][] = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const a = 1.35 + u * 2.5;
      horn.push([
        0.4 + Math.cos(a) * 0.23,
        0.66 + Math.sin(a) * 0.23 - 0.02,
        0.065 + u * 0.08,
        0.062 * (1 - u) + 0.014,
      ]);
    }
    return [
      part(COAT, body, whole(0.97, 0.76, 0.38, -0.86, -0.54), 0.026),
      part(TRIM, both(limb(...horn)), whole(0.6, 0.98, 0.2, 0.08, 0.42), 0.017),
      part(
        LIGHT,
        bend([0.74, 0.34, 0, 0.055], [0.69, 0.18, 0, 0.014]),
        whole(0.82, 0.42, 0.08, 0.62, 0.14),
        0.014,
      ),
      part(
        LIGHT,
        egg([0.885, 0.4, 0], [0.055, 0.072, 0.085], -34),
        whole(0.98, 0.5, 0.12, 0.79, 0.3),
        0.014,
      ),
      part(
        DARK,
        both(bend([0.54, -0.42, 0.11, 0.049], [0.53, -0.47, 0.11, 0.055])),
        whole(0.62, -0.42, 0.18, 0.44, -0.55),
        0.013,
      ),
      part(
        DARK,
        both(bend([-0.76, -0.44, 0.12, 0.049], [-0.81, -0.46, 0.12, 0.055])),
        whole(-0.755, -0.36, 0.2, -0.9, -0.55),
        0.013,
      ),
      ...eyes(0.7, 0.575, 0.128, 0.052),
      ...saddle(trunk, 0.235, 0.215),
    ];
  },
  whale() {
    const trunk = melt(
      0.3,
      egg([0.18, 0, 0], [0.6, 0.38, 0.36]),
      bend([-0.2, 0.02, 0, 0.26], [-0.6, 0.12, 0, 0.13], [-0.82, 0.32, 0, 0.07]),
    );
    const body = melt(
      0.08,
      trunk,
      both(bend([-0.82, 0.33, 0.0, 0.075], [-0.96, 0.44, 0.16, 0.072], [-1.13, 0.46, 0.33, 0.02])),
      both(
        bend([0.28, -0.14, 0.32, 0.075], [0.12, -0.32, 0.47, 0.06], [-0.04, -0.42, 0.52, 0.022]),
      ),
    );
    const belly = egg([0.42, -0.42, 0], [0.75, 0.36, 0.6], -6);
    return [
      part(COAT, body, whole(0.9, 0.58, 0.62, -1.2, -0.52), 0.03),
      part(LIGHT, coat(trunk, belly, 0.016, 0.016), whole(0.85, 0.1, 0.42, -0.4, -0.48), 0.02),
      ...eyes(0.6, 0.06, 0.285, 0.058),
      ...saddle(trunk, 0.38, 0.34, 0.31),
    ];
  },
  tortoise() {
    const dome = egg([-0.05, 0.0, 0], [0.55, 0.4, 0.4]);
    const shell: Solid = (x, y, z) => {
      const d = dome(x, y, z);
      const f = -0.12 - y;
      const h = Math.max(0.08 - Math.abs(d - f), 0) / 0.08;
      return Math.max(d, f) + h * h * 0.02;
    };
    const plates: Solid[] = [];
    for (const [a, up, r] of [
      [90, 72, 0.13],
      [0, 22, 0.13],
      [45, 22, 0.13],
      [90, 22, 0.13],
      [135, 22, 0.13],
      [180, 22, 0.13],
    ] as const) {
      const [u, v] = [(a * Math.PI) / 180, (up * Math.PI) / 180];
      plates.push(
        egg(
          [
            -0.05 + Math.cos(u) * Math.cos(v) * 0.55,
            Math.sin(v) * 0.4,
            Math.sin(u) * Math.cos(v) * 0.4,
          ],
          [r, r * 0.9, r],
        ),
      );
    }
    const spots: Solid = (x, y, z) => {
      let d = 1e9;
      for (const p of plates) d = Math.min(d, p(x, y, Math.abs(z)));
      return d;
    };
    const rim = (x: number, y: number, z: number) => {
      const q = Math.hypot((x + 0.05) / 0.56, z / 0.41);
      return Math.hypot((q - 1) * 0.45, y + 0.13) - 0.055;
    };
    const body = melt(
      0.07,
      egg([-0.03, -0.17, 0], [0.5, 0.12, 0.35]),
      bend([0.42, -0.1, 0, 0.1], [0.62, 0.06, 0, 0.095], [0.7, 0.2, 0, 0.1]),
      egg([0.76, 0.28, 0], [0.19, 0.165, 0.165], -8),
      both(bend([0.3, -0.18, 0.26, 0.1], [0.5, -0.36, 0.32, 0.085], [0.6, -0.36, 0.32, 0.075])),
      both(bend([-0.36, -0.2, 0.26, 0.1], [-0.5, -0.38, 0.3, 0.085], [-0.6, -0.4, 0.3, 0.07])),
      bend([-0.5, -0.17, 0, 0.06], [-0.74, -0.24, 0, 0.015]),
    );
    return [
      part(COAT, body, whole(1.0, 0.5, 0.45, -0.82, -0.52), 0.027),
      part(LIGHT, melt(0.03, shell, rim), whole(0.6, 0.45, 0.52, -0.72, -0.25), 0.026),
      part(COAT, coat(shell, spots, 0.024, 0.025), whole(0.6, 0.45, 0.48, -0.72, -0.2), 0.024),
      ...eyes(0.835, 0.335, 0.125, 0.052),
      ...saddle(dome, 0.41, 0.3, 0.25),
    ];
  },
  hedgehog() {
    const trunk = melt(
      0.12,
      egg([-0.08, 0.0, 0], [0.5, 0.36, 0.35], -4),
      egg([-0.2, 0.02, 0], [0.38, 0.36, 0.34]),
    );
    const face = melt(
      0.1,
      egg([0.34, -0.06, 0], [0.26, 0.24, 0.24]),
      bend([0.42, -0.08, 0, 0.17], [0.76, -0.05, 0, 0.05]),
      egg([0, -0.2, 0], [0.42, 0.16, 0.27]),
      both(egg([0.3, 0.15, 0.17], [0.055, 0.08, 0.075])),
      both(bend([0.26, -0.24, 0.16, 0.075], [0.42, -0.4, 0.16, 0.062], [0.52, -0.39, 0.16, 0.055])),
      both(
        bend([-0.28, -0.24, 0.17, 0.08], [-0.42, -0.4, 0.17, 0.064], [-0.52, -0.42, 0.17, 0.055]),
      ),
    );
    /* Spines in rows, each one shifted against the row before. */
    const spines: Solid[] = [];
    for (let row = 0; row < 8; row++) {
      const v = 100 - row * 19.5;
      const many = 3 + Math.round(4 * Math.sin((Math.min(row, 7) / 7.4) * Math.PI));
      for (let i = 0; i < many; i++) {
        const w = ((i + (row % 2 ? 0.5 : 0)) / many) * 108;
        const [a, b] = [(-w * Math.PI) / 180, ((v + 78) * Math.PI) / 180];
        /* Around the long axis by a, from the brow to the tail by b. */
        const ux = Math.cos(b);
        const uy = Math.sin(b) * Math.cos(a);
        const uz = Math.abs(Math.sin(b) * Math.sin(a));
        if (uy < -0.3) continue;
        const p: V3 = [-0.1 + ux * 0.46, 0.01 + uy * 0.34, uz * 0.33];
        const q: V3 = [p[0] + ux * 0.11 - 0.12, p[1] + uy * 0.13, p[2] + uz * 0.13];
        spines.push(limb([...p, 0.09], [...q, 0.014]));
      }
    }
    const quills: Solid = (x, y, z) => {
      let d = trunk(x, y, z);
      const m = Math.abs(z);
      if (d > 0.25) return d - 0.12;
      for (const s of spines) d = Math.min(d, s(x, y, m));
      return d;
    };
    return [
      part(LIGHT, face, whole(0.86, 0.32, 0.32, -0.62, -0.5), 0.026),
      part(COAT, quills, whole(0.55, 0.62, 0.54, -0.86, -0.42), 0.026),
      part(
        DARK,
        egg([0.82, -0.045, 0], [0.06, 0.056, 0.06]),
        whole(0.92, 0.04, 0.09, 0.73, -0.14),
        0.013,
      ),
      ...eyes(0.54, 0.06, 0.145, 0.055),
      ...saddle((x, y, z) => trunk(x, y, z) - 0.085, 0.45, 0.32, 0.25),
    ];
  },
};

export const animalParts = (id: AnimalId) => make[id]();
