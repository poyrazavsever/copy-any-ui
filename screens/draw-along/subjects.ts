import { arc, curve, type Point } from "./line";

export type Step = { say: string; guide: Point[] };
export type SubjectId = "pear" | "cup" | "bird";
type Subject = { id: SubjectId; name: string; steps: Step[] };

/** The lessons. Every step is one line, drawn without lifting the finger. */
export const SUBJECTS: Record<SubjectId, Subject> = {
  pear: {
    id: "pear",
    name: "Pear",
    steps: [
      {
        say: "The left side, from the top down.",
        guide: curve([
          [146, 92],
          [122, 104],
          [112, 132],
          [102, 160],
          [78, 190],
          [67, 226],
          [80, 260],
          [112, 281],
          [150, 281],
        ]),
      },
      {
        say: "The right side, to meet the left.",
        guide: curve([
          [146, 92],
          [170, 101],
          [182, 130],
          [194, 158],
          [219, 188],
          [232, 224],
          [221, 258],
          [190, 280],
          [150, 281],
        ]),
      },
      {
        say: "The stem, short and a little bent.",
        guide: curve([
          [147, 94],
          [149, 76],
          [156, 58],
          [168, 42],
        ]),
      },
      {
        say: "A leaf, out and back to the stem.",
        guide: curve([
          [157, 60],
          [178, 38],
          [212, 30],
          [250, 44],
          [250, 44],
          [226, 68],
          [190, 76],
          [157, 60],
        ]),
      },
      {
        say: "One line through the leaf.",
        guide: curve([
          [157, 60],
          [190, 56],
          [226, 48],
        ]),
      },
      {
        say: "A short line where the pear turns.",
        guide: curve([
          [92, 212],
          [90, 234],
          [102, 256],
        ]),
      },
    ],
  },
  cup: {
    id: "cup",
    name: "Cup",
    steps: [
      { say: "The rim, a flat oval.", guide: arc(138, 104, 82, 22, 0.5, 1.5) },
      {
        say: "Down one side and up the other.",
        guide: curve([
          [56, 106],
          [60, 156],
          [74, 202],
          [102, 230],
          [138, 236],
          [174, 230],
          [202, 202],
          [216, 156],
          [220, 106],
        ]),
      },
      {
        say: "The handle, the outside first.",
        guide: curve([
          [219, 124],
          [248, 118],
          [270, 138],
          [262, 172],
          [236, 191],
          [207, 193],
        ]),
      },
      {
        say: "The inside of the handle.",
        guide: curve([
          [217, 142],
          [238, 138],
          [250, 150],
          [243, 166],
          [228, 174],
          [213, 176],
        ]),
      },
      { say: "The coffee, just under the rim.", guide: arc(138, 113, 66, 13, 0.52, 0.98) },
      {
        say: "The saucer, round the foot.",
        guide: curve([
          [82, 214],
          [44, 222],
          [30, 238],
          [68, 257],
          [138, 264],
          [208, 257],
          [246, 238],
          [232, 222],
          [194, 214],
        ]),
      },
    ],
  },
  bird: {
    id: "bird",
    name: "Bird",
    steps: [
      {
        say: "Over the head and down the back.",
        guide: curve([
          [62, 118],
          [74, 92],
          [102, 77],
          [132, 86],
          [154, 112],
          [186, 138],
          [226, 166],
          [276, 192],
        ]),
      },
      {
        say: "Under the chin, round the belly.",
        guide: curve([
          [64, 132],
          [68, 162],
          [88, 198],
          [124, 223],
          [168, 226],
          [206, 211],
          [240, 200],
          [276, 192],
        ]),
      },
      {
        say: "The beak, out and back.",
        guide: curve([
          [62, 116],
          [34, 126],
          [34, 126],
          [64, 134],
        ]),
      },
      { say: "The eye. One tap is enough.", guide: arc(92, 110, 3, 3) },
      {
        say: "The wing, folded against the side.",
        guide: curve([
          [126, 138],
          [160, 142],
          [196, 166],
          [226, 194],
          [226, 194],
          [186, 198],
          [148, 184],
          [126, 138],
        ]),
      },
      {
        say: "The branch it sits on.",
        guide: curve([
          [28, 244],
          [88, 234],
          [150, 228],
          [212, 232],
          [274, 222],
        ]),
      },
    ],
  },
};

export const ORDER: SubjectId[] = ["pear", "cup", "bird"];
