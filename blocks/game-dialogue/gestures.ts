/* What the hands behind the cloth know by heart: short plays of poses, in seconds. */
import type { Pose } from "./rig";

type Step = [time: number, pose: Partial<Pose>];
interface Play {
  steps: Step[];
  /** The pose that stays when the play is over. Without it the puppet returns to rest. */
  stay?: Partial<Pose>;
}

const shake = (n: number, up: Partial<Pose>, down: Partial<Pose>): Step[] =>
  Array.from({ length: n * 2 }, (_, i) => [0.12 + i * 0.13, i % 2 ? down : up]);

export const gestures = {
  face: { steps: [[0, { face: 1, z: 0.12 }]], stay: { face: 1 } },
  nod: {
    steps: [
      [0, { head: 20, neck: 8 }],
      [0.24, { head: -6, neck: 0 }],
      [0.46, { head: 14, neck: 6 }],
      [0.7, {}],
    ],
  },
  lean: {
    steps: [[0, { lean: 15, neck: 16, head: 4, x: 44, z: 0 }]],
    stay: { lean: 9, neck: 10, x: 34, z: 0 },
  },
  laugh: {
    steps: [
      [0, { lean: -13, head: -26, neck: -10, jaw: 22 }],
      ...shake(
        5,
        { y: -16, lean: -16, head: -30, neck: -12, jaw: 26 },
        { y: 0, lean: -9, head: -18, neck: -6, jaw: 12 },
      ),
      [1.5, { lean: 7, head: 10, jaw: 6 }],
      [1.9, {}],
    ],
  },
  turn: {
    steps: [
      [0, { face: 1, z: 0.3, lean: -4 }],
      [0.12, { face: -1, z: 0.3, x: -20 }],
    ],
    stay: { face: -1, x: -22, z: 0.13, head: -4 },
  },
  shrug: {
    steps: [
      [0, { handX: 212, handY: 344, head: -11, neck: -6, y: -8 }],
      [0.75, {}],
    ],
  },
  point: {
    steps: [
      [0, { handX: 120, handY: 260, lean: -5 }],
      [0.2, { handX: 292, handY: 300, lean: 9 }],
      [1.15, {}],
    ],
  },
  show: {
    steps: [[0, { handX: 262, handY: 262, lean: 9, x: 22, head: 5 }]],
    stay: { handX: 236, handY: 250, lean: 5, x: 18 },
  },
  lift: {
    steps: [[0, { handX: 236, handY: 420, head: -14, neck: -8, lean: -3 }]],
    stay: { handX: 226, handY: 392, head: -8 },
  },
  bow: {
    steps: [
      [0, { lean: 24, head: 20, neck: 14 }],
      [0.85, { lean: 5, head: 3 }],
      [1.2, {}],
    ],
  },
  sad: {
    steps: [[0, { head: 27, neck: 20, lean: 5, z: 0.1 }]],
    stay: { head: 20, neck: 14, lean: 3, z: 0.09 },
  },
  think: {
    steps: [
      [0, { handX: 128, handY: 382, head: 12, lean: -4 }],
      [1.5, {}],
    ],
  },
  startle: {
    steps: [
      [0, { y: -34, lean: -17, head: -16, neck: -14, x: -26, z: 0.34, jaw: 14, handY: 330 }],
      [0.3, { y: 0, lean: -9, head: -8, x: -18, z: 0.1 }],
      [1, {}],
    ],
  },
  yawn: {
    steps: [
      [0, { face: -1, x: -22, head: -26, neck: -10, jaw: 30, z: 0.13 }],
      [1.1, { face: -1, x: -22, head: 12, neck: 8, jaw: 0, z: 0.13 }],
    ],
    stay: { face: -1, x: -22, head: 16, neck: 12, z: 0.13 },
  },
  sail: {
    steps: [
      [0, { face: -1, handX: 250, handY: 330, x: -16, z: 0.08 }],
      [1.5, { face: 1, head: 12, z: 0.1 }],
    ],
    stay: { face: 1, head: 8 },
  },
  sew: {
    steps: [
      [0, { handX: 250, handY: 330, lean: 13 }],
      [0.25, { handX: 200, handY: 250, lean: 11 }],
      [0.5, { handX: 252, handY: 336, lean: 13 }],
      [0.75, { handX: 200, handY: 250, lean: 11 }],
      [1, { handX: 252, handY: 330, lean: 13 }],
      [1.25, { handX: 206, handY: 240, lean: 9 }],
      [1.6, {}],
    ],
  },
} satisfies Record<string, Play>;

export type Gesture = keyof typeof gestures;
export const gesture = (name: Gesture): Play => gestures[name];
