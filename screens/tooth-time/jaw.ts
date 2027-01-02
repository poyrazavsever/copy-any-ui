// The plan of both jaws seen from above, as in the mirror: left on the picture is your left.
// Teeth run clockwise from the last one top left, so brushing goes once around.

export const FULL = 120;
export const QUARTER = FULL / 4;
export const PLACES = ["Top left", "Top right", "Bottom right", "Bottom left"];

/** The drawing is this big before it is scaled to the phone; 0,0 is in the middle. */
export const VIEW = { width: 360, height: 424 };

type Kind = "molar" | "premolar" | "canine" | "front";
export type Tooth = { x: number; y: number; angle: number; wide: number; deep: number; kind: Kind };
export type Jaw = { teeth: Tooth[]; gums: string[]; ends: { x: number; y: number }[] };

const HALF = { wide: 124, high: 160 };
/** How far above the middle line the last tooth ends, so the two jaws stay apart. */
const END = 31;
const DEEP: Record<Kind, number> = { molar: 35, premolar: 30, canine: 25, front: 19 };

// One quarter, from the back to the front: what it is and how wide it is next to the others.
const QUARTERS: Record<32 | 20, [Kind, number][]> = {
  32: [
    ["molar", 29],
    ["molar", 31],
    ["molar", 31],
    ["premolar", 23],
    ["premolar", 23],
    ["canine", 22],
    ["front", 20],
    ["front", 23],
  ],
  20: [
    ["molar", 50],
    ["molar", 45],
    ["canine", 34],
    ["front", 30],
    ["front", 34],
  ],
};

/** The left half of the top arch as many short steps, a little squarer than an oval. */
function arch(size: number) {
  const points: { x: number; y: number; along: number }[] = [];
  for (let step = 0; step <= 400; step++) {
    const turn = (step / 400) * (Math.PI / 2);
    const x = -HALF.wide * size * Math.cos(turn) ** 0.86;
    const y = -HALF.high * size * Math.sin(turn) ** 0.86;
    if (y > -END) continue;
    const before = points.at(-1);
    const along = before ? before.along + Math.hypot(x - before.x, y - before.y) : 0;
    points.push({ x, y, along });
  }
  return points;
}

function build(count: 32 | 20): Jaw {
  const points = arch(count === 32 ? 1 : 0.92);
  const length = points[points.length - 1].along;
  const kinds = QUARTERS[count];
  const unit = length / kinds.reduce((sum, [, wide]) => sum + wide, 0);

  let start = 0;
  const quarter = kinds.map(([kind, share]): Tooth => {
    const wide = share * unit;
    const middle = start + wide / 2;
    start += wide;
    const at = Math.max(
      points.findIndex((point) => point.along >= middle),
      3,
    );
    const a = points[at - 3];
    const b = points[Math.min(at + 3, points.length - 1)];
    const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
    return { x: points[at].x, y: points[at].y, angle, wide: wide - 2, deep: DEEP[kind], kind };
  });
  const back = [...quarter].reverse();

  const line = (sx: number, sy: number) =>
    points
      .filter((_, at) => at % 8 === 0 || at === points.length - 1)
      .map(({ x, y }, at) => `${at ? "L" : "M"}${(x * sx).toFixed(1)} ${(y * sy).toFixed(1)}`)
      .join("");
  const { x, y } = points[0];

  return {
    // The other three quarters are the first one mirrored; angles keep growing all the way round.
    teeth: [
      ...quarter,
      ...back.map((one) => ({ ...one, x: -one.x, angle: -one.angle })),
      ...quarter.map((one) => ({ ...one, x: -one.x, y: -one.y, angle: one.angle + 180 })),
      ...back.map((one) => ({ ...one, y: -one.y, angle: 180 - one.angle })),
    ],
    gums: [line(1, 1), line(-1, 1), line(-1, -1), line(1, -1)],
    ends: [
      { x, y },
      { x: -x, y },
      { x: -x, y: -y },
      { x, y: -y },
    ],
  };
}

export const JAWS: Record<32 | 20, Jaw> = { 32: build(32), 20: build(20) };

/** How many teeth are clean after so many seconds. */
export const cleanTeeth = (seconds: number, teeth: number) =>
  Math.floor((seconds * teeth) / FULL + 0.0001);

export const quarterAt = (seconds: number) => Math.min(Math.floor(seconds / QUARTER), 3);

export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
