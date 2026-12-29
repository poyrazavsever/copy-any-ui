/** One side of an equation: how many x, plus a number. `text` overrides how it is written. */
export type Side = { x: number; n: number; text?: string };
export type Line = { left: Side; right: Side };
/** A choice without a hint is the right one. */
export type Choice = { line: Line; hint?: string };
export type Step = { did: string; choices: Choice[] };
export type Puzzle = { x: number; first: Line; steps: Step[]; check: string };

const line = (lx: number, ln: number, rx: number, rn: number): Line => ({
  left: { x: lx, n: ln },
  right: { x: rx, n: rn },
});

export const PUZZLES: Puzzle[] = [
  {
    x: 5,
    first: line(5, 3, 2, 18),
    steps: [
      {
        did: "2x came off both sides, so it still balances.",
        choices: [
          {
            line: line(7, 3, 0, 18),
            hint: "The 2x left the right side, but the left side got 2x more. Do the same thing to both.",
          },
          { line: line(3, 3, 0, 18) },
          {
            line: line(3, 3, 0, 20),
            hint: "Your left side is spot on. On the right, the 2 belongs to its x, so they leave together.",
          },
        ],
      },
      {
        did: "3 came off both sides. Only the x boxes are left there.",
        choices: [
          { line: line(3, 0, 0, 15) },
          {
            line: line(6, 0, 0, 18),
            hint: "3x is three boxes, 3 is just a number. They are different things, so they cannot be added up.",
          },
          {
            line: line(3, 0, 0, 21),
            hint: "Good idea to clear the 3. It was taken off the left, so what should happen on the right?",
          },
        ],
      },
      {
        did: "Both sides shared by 3.",
        choices: [
          {
            line: line(1, 0, 0, 12),
            hint: "You took 3 away. But 3x means 3 times x, so what undoes a times?",
          },
          {
            line: line(1, 0, 0, 45),
            hint: "Three boxes weigh 15 together. Should one box weigh more than that, or less?",
          },
          { line: line(1, 0, 0, 5) },
        ],
      },
    ],
    check: "Put 5 back into the first line: 25\u00a0+\u00a03 is 28, and 10\u00a0+\u00a018 is 28.",
  },
  {
    x: 7,
    first: { left: { x: 2, n: 8, text: "2(x + 4)" }, right: { x: 3, n: 1 } },
    steps: [
      {
        did: "The bracket is open. Same weight, written differently.",
        choices: [
          {
            line: line(2, 4, 3, 1),
            hint: "The x got its 2. The 4 is inside the bracket as well, so what does it get?",
          },
          {
            line: line(2, 6, 3, 1),
            hint: "2 and 4 were added there. A number in front of a bracket means times.",
          },
          { line: line(2, 8, 3, 1) },
        ],
      },
      {
        did: "2x came off both sides. The x may stay on the right.",
        choices: [
          { line: line(0, 8, 1, 1) },
          {
            line: line(0, 8, 5, 1),
            hint: "The left lost 2x, but the right gained 2x. Do the same thing to both.",
          },
          {
            line: line(0, 6, 1, 1),
            hint: "The right side is spot on. On the left you took 2x away, and then another 2 from the 8.",
          },
        ],
      },
      {
        did: "1 came off both sides.",
        choices: [
          {
            line: line(0, 9, 1, 0),
            hint: "The 1 was taken off the right. What does the left need, 1 more or 1 less?",
          },
          { line: line(0, 7, 1, 0) },
          {
            line: line(0, 8, 1, 0),
            hint: "The 1 has gone from the right, but nothing happened on the left yet.",
          },
        ],
      },
    ],
    check: "Put 7 back into the first line: 2 times 11 is 22, and 21\u00a0+\u00a01 is 22.",
  },
];

export function sideText({ x, n, text }: Side) {
  if (text) return text;
  const box = x === 0 ? "" : x === 1 ? "x" : `${x}x`;
  if (!box) return String(n);
  return n === 0 ? box : `${box} + ${n}`;
}

export const lineText = ({ left, right }: Line) => `${sideText(left)} = ${sideText(right)}`;

export const weigh = (side: Side, x: number) => side.x * x + side.n;

/** The line on the paper after `count` right choices. */
export function lineAt(puzzle: Puzzle, count: number): Line {
  if (count === 0) return puzzle.first;
  return puzzle.steps[count - 1].choices.find((c) => !c.hint)?.line ?? puzzle.first;
}

/** Prices, in pounds. */
export const SINGLE = 40;
export const BLOCK = 185;
export const BLOCK_SIZE = 5;
export const SIBLING_OFF = 8;

/** `lessons` is per child; every child after the first pays less per lesson. */
export function quote(lessons: number, children: number) {
  const blocks = Math.floor(lessons / BLOCK_SIZE);
  const singles = lessons % BLOCK_SIZE;
  const perChild = blocks * BLOCK + singles * SINGLE;
  const off = (children - 1) * lessons * SIBLING_OFF;
  const total = perChild * children - off;
  return { blocks, singles, perChild, off, total, each: total / (lessons * children) };
}

export const pounds = (value: number) =>
  `£${Number.isInteger(value) ? value : (Math.round(value * 100) / 100).toFixed(2)}`;
