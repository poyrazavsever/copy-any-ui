/** Ten-pin scoring. A game is just the list of pins knocked down, ball by ball. */

export interface Frame {
  rolls: number[];
  marks: string[];
  kind: "strike" | "spare" | "open" | "unfinished";
  /** Balls after this frame that count for it too. */
  bonus: number[];
  /** Points of this frame, or null while balls are still missing. */
  points: number | null;
  total: number | null;
}

const sum = (list: readonly number[]) => list.reduce((a, b) => a + b, 0);

const mark = (pins: number) => (pins === 0 ? "–" : String(pins));

function lastMarks(rolls: readonly number[]) {
  const marks: string[] = [];
  let up = 10;
  let fresh = true;
  for (const pins of rolls) {
    if (fresh && pins === 10) marks.push("X");
    else if (!fresh && pins === up) {
      marks.push("/");
      up = 10;
      fresh = true;
    } else {
      marks.push(mark(pins));
      fresh = !fresh;
      up = fresh ? 10 : 10 - pins;
    }
  }
  return marks;
}

export function readGame(rolls: readonly number[]): Frame[] {
  const frames: Frame[] = [];
  let at = 0;
  let total: number | null = 0;
  for (let n = 1; n <= 10; n++) {
    const first = rolls[at];
    const second = rolls[at + 1];
    const strike = first === 10;
    const spare = !strike && first !== undefined && second !== undefined && first + second === 10;
    const own = n === 10 ? 3 : strike ? 1 : 2;
    const mine = rolls.slice(at, at + (n === 10 && !strike && !spare ? 2 : own));
    const needed = strike || spare ? 3 : 2;
    const counted = rolls.slice(at, at + needed);
    const points = counted.length === needed ? sum(counted) : null;
    total = total !== null && points !== null ? total + points : null;
    const marks =
      n === 10 ? lastMarks(mine) : strike ? ["", "X"] : spare ? [mark(first), "/"] : mine.map(mark);
    frames.push({
      rolls: mine,
      marks,
      kind: strike ? "strike" : spare ? "spare" : mine.length === 2 ? "open" : "unfinished",
      bonus: n === 10 ? [] : counted.slice(mine.length),
      points,
      total,
    });
    at += mine.length;
  }
  return frames;
}

/** Which frame is bowled next, with which ball, and how many pins stand. */
export function nextBall(rolls: readonly number[]) {
  const frames = readGame(rolls);
  for (let i = 0; i < 9; i++) {
    const { rolls: mine } = frames[i];
    if (mine.length === 0) return { frame: i + 1, ball: 1, up: 10 };
    if (mine.length === 1 && mine[0] < 10) return { frame: i + 1, ball: 2, up: 10 - mine[0] };
  }
  const [a, b, c] = frames[9].rolls;
  if (a === undefined) return { frame: 10, ball: 1, up: 10 };
  if (b === undefined) return { frame: 10, ball: 2, up: a === 10 ? 10 : 10 - a };
  if (c !== undefined || a + b < 10) return null;
  return { frame: 10, ball: 3, up: a === 10 && b < 10 ? 10 - b : 10 };
}
