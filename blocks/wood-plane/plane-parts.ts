import {
  extrude,
  lathe,
  mul,
  outline,
  place,
  rotate,
  smooth,
  through,
  translate,
  type V2,
} from "./geometry";

export const MOUTH = 0.4;
const BED = Math.PI / 2 - 0.872; // the blade leans back 50 degrees

const box = (x0: number, y0: number, x1: number, y1: number): V2[] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

/** Turned part whose axis runs across the plane (towards the viewer). */
const across = (profile: V2[], x: number, y: number, z: number, sides = 32) =>
  place(lathe(profile, sides), mul(translate(x, y, z), rotate("x", Math.PI / 2)));

/** Something lying on the blade: drawn flat (across, along), then leaned back on its bed. */
const onBlade = (mesh: number[], lift: number) =>
  place(
    mesh,
    mul(
      translate(MOUTH + 0.02 + Math.cos(BED) * lift, 0.03 + Math.sin(BED) * lift, 0),
      mul(rotate("z", BED), rotate("y", Math.PI / 2)),
    ),
  );

const cheek = outline(
  [-1.6, 0.08],
  [
    [1.62, 0.08],
    [1.66, 0.2],
    [
      [1.67, 0.3],
      [1.6, 0.35],
      [1.48, 0.36],
    ],
    [
      [1.05, 0.38],
      [0.92, 0.42],
      [0.66, 0.62],
    ],
    [
      [0.42, 0.82],
      [0.06, 0.9],
      [-0.2, 0.74],
    ],
    [
      [-0.5, 0.55],
      [-0.8, 0.45],
      [-1.42, 0.43],
    ],
    [
      [-1.6, 0.42],
      [-1.68, 0.34],
      [-1.66, 0.2],
    ],
  ],
);

const tote = smooth([
  [-1.44, 0.38],
  [-0.56, 0.38],
  [-0.66, 0.54],
  [-0.8, 0.68],
  [-0.865, 0.84],
  [-0.85, 1.0],
  [-0.76, 1.15],
  [-0.68, 1.28],
  [-0.74, 1.39],
  [-0.92, 1.41],
  [-1.09, 1.31],
  [-1.2, 1.12],
  [-1.24, 0.9],
  [-1.27, 0.7],
  [-1.36, 0.54],
]);

const knob: V2[] = through([
  [0.2, 0.3],
  [0.2, 0.36],
  [0.15, 0.43],
  [0.115, 0.53],
  [0.15, 0.64],
  [0.225, 0.74],
  [0.245, 0.84],
  [0.2, 0.94],
  [0.1, 0.99],
  [0, 1.0],
]);

const rivet: V2[] = through([
  [0.052, -0.02],
  [0.05, 0.006],
  [0.03, 0.016],
  [0, 0.018],
]);

/** All parts of the plane, grouped by what they are made of. Sole at y 0, toe at +x. */
export function planeParts(): { brass: number[]; steel: number[]; pear: number[] } {
  const bladeShape = outline(
    [-0.35, 0],
    [
      [0.35, 0],
      [0.35, 1.16],
      [
        [0.35, 1.36],
        [0.2, 1.4],
        [0, 1.4],
      ],
      [
        [-0.2, 1.4],
        [-0.35, 1.36],
        [-0.35, 1.16],
      ],
    ],
  );
  const capShape = outline(
    [-0.32, 0.16],
    [
      [0.32, 0.16],
      [0.3, 0.62],
      [
        [0.28, 0.86],
        [0.17, 0.92],
        [0.16, 1.02],
      ],
      [
        [0.15, 1.16],
        [-0.15, 1.16],
        [-0.16, 1.02],
      ],
      [
        [-0.17, 0.92],
        [-0.28, 0.86],
        [-0.3, 0.62],
      ],
    ],
  );
  const screw: V2[] = [
    [0.04, 0],
    [0.04, 0.06],
    [0.112, 0.062],
    [0.122, 0.072],
    [0.122, 0.125],
    [0.112, 0.138],
    [0.06, 0.142],
    [0.05, 0.13],
    [0, 0.128],
  ];
  const brass = [
    ...extrude(cheek, 0.385, 0.46, 0.022),
    ...extrude(cheek, -0.46, -0.385, 0.022),
    ...onBlade(extrude(capShape, 0, 0.055, 0.022), 0.05),
    // knurled screw that presses the cap down
    ...place(
      lathe(screw, 40),
      mul(
        translate(MOUTH + 0.02 - Math.sin(BED) * 0.98, 0.03 + Math.cos(BED) * 0.98, 0),
        mul(rotate("z", BED - Math.PI / 2), translate(0, 0.1, 0)),
      ),
    ),
    // ferrule under the front knob
    ...place(
      lathe(
        through([
          [0.235, 0.3],
          [0.235, 0.37],
          [0.2, 0.392],
          [0.16, 0.395],
        ]),
      ),
      translate(1.16, 0, 0),
    ),
  ];
  const steel = [
    ...extrude(box(-1.62, 0, MOUTH - 0.02, 0.085), -0.47, 0.47, 0.012, 2),
    ...extrude(box(MOUTH + 0.09, 0, 1.66, 0.085), -0.47, 0.47, 0.012, 2),
    ...onBlade(extrude(bladeShape, 0, 0.045, 0.01, 2), 0),
    ...[
      [0.06, 0.66],
      [1.4, 0.2],
      [0.78, 0.26],
      [-0.5, 0.26],
      [-1.38, 0.24],
    ].flatMap(([x, y]) => across(rivet, x, y, 0.46)),
  ];
  const pear = [
    ...extrude(
      outline(
        [-1.6, 0.085],
        [
          [0.27, 0.085],
          [-0.22, 0.67],
          [-0.34, 0.6],
          [
            [-0.6, 0.5],
            [-0.9, 0.42],
            [-1.44, 0.41],
          ],
          [
            [-1.58, 0.4],
            [-1.63, 0.33],
            [-1.62, 0.2],
          ],
        ],
      ),
      -0.385,
      0.385,
      0.012,
      2,
    ),
    ...extrude(
      outline(
        [0.6, 0.085],
        [
          [1.6, 0.085],
          [1.62, 0.2],
          [
            [1.63, 0.29],
            [1.57, 0.335],
            [1.46, 0.34],
          ],
          [
            [1.05, 0.36],
            [0.95, 0.38],
            [0.76, 0.5],
          ],
        ],
      ),
      -0.385,
      0.385,
      0.02,
      3,
    ),
    ...extrude(tote, -0.12, 0.12, 0.075, 7),
    ...place(lathe(knob), translate(1.16, 0, 0)),
  ];
  return { brass, steel, pear };
}
