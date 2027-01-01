import type { Kind } from "./data";

/** Side views in centimetres, nose to the left once they are turned. The ground is at 200. */
export const GROUND = 200;

export type Shape = {
  long: number;
  /** How high the roof is above the ground. */
  high: number;
  body: string;
  glass: string;
  seams: string;
  /** Both wheels: how far from the back of the car. */
  wheels: [number, number];
  wheel: number;
  /** Where the roof begins and ends, and the height of the window line. */
  cabin: [number, number];
  belt: number;
  /** Top of the lamps. */
  lamp: number;
};

export const SHAPES: Record<Kind, Shape> = {
  small: {
    long: 360,
    high: 150,
    body: "M6 170Q2 158 4 138L8 108Q10 96 18 84L40 60Q48 50 64 50H188Q206 50 218 60L262 98L326 108Q352 113 355 134L358 160Q358 178 346 178H14Q6 178 6 170Z",
    glass: "M34 98L50 68Q53 62 62 62H120V98ZM130 62H184Q196 62 204 68L240 98H130Z",
    seams: "M125 62V168M236 100V150Q236 168 222 168H196",
    wheels: [62, 292],
    wheel: 30,
    cabin: [20, 250],
    belt: 98,
    lamp: 116,
  },
  electric: {
    long: 420,
    high: 152,
    body: "M8 168Q3 146 8 118Q12 92 34 70Q54 48 92 48H196Q222 48 242 62L292 98L372 110Q408 116 412 138L416 162Q416 178 404 178H18Q9 178 8 168Z",
    glass: "M30 98Q38 78 54 68Q64 60 90 60H138V98ZM148 60H194Q212 60 226 68L268 98H148Z",
    seams: "M143 60V168M264 100V150Q264 168 250 168H228",
    wheels: [76, 340],
    wheel: 32,
    cabin: [14, 280],
    belt: 98,
    lamp: 120,
  },
  estate: {
    long: 460,
    high: 147,
    body: "M8 168Q4 150 6 124L14 96L34 62Q40 53 54 53H236Q254 53 268 62L322 100L412 110Q446 115 451 136L456 160Q457 178 444 178H18Q8 178 8 168Z",
    glass: "M44 68Q47 64 54 64H118V99H27ZM128 64H200V99H128ZM210 64H234Q248 64 258 71L297 99H210Z",
    seams: "M123 99V140M205 64V168M293 101V150Q293 168 279 168H254",
    wheels: [94, 364],
    wheel: 32,
    cabin: [12, 312],
    belt: 99,
    lamp: 120,
  },
  van: {
    long: 490,
    high: 190,
    body: "M8 168Q4 120 10 70L18 26Q22 10 42 10H300Q324 10 340 24L410 92L462 106Q480 112 482 132L486 160Q486 178 474 178H18Q8 178 8 168Z",
    glass: "M26 31Q28 24 36 24H130V82H18ZM140 24H238V82H140ZM248 24H298Q314 24 326 34L376 82H248Z",
    seams: "M135 24V168M243 24V168M140 104H232M372 86V150Q372 168 358 168H340",
    wheels: [98, 396],
    wheel: 33,
    cabin: [10, 400],
    belt: 86,
    lamp: 118,
  },
};

/** Front and back of a car: 180 wide, only the height of the roof differs. */
export function face(kind: Kind) {
  const top = GROUND - SHAPES[kind].high;
  const belt = SHAPES[kind].belt + 2;
  return {
    wide: 180,
    body: `M10 180V${belt + 24}Q10 ${belt + 4} 24 ${belt}L40 ${top + 9}Q44 ${top} 56 ${top}H124Q136 ${top} 140 ${top + 9}L156 ${belt}Q170 ${belt + 4} 170 ${belt + 24}V180Q170 184 164 184H16Q10 184 10 180Z`,
    glass: `M37 ${belt - 3}L50 ${top + 15}Q52 ${top + 11} 58 ${top + 11}H122Q128 ${top + 11} 130 ${top + 15}L143 ${belt - 3}Z`,
    top,
    belt,
  };
}
