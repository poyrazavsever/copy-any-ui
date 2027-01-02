/* The worked example: every time on the page is counted from here. All times are in minutes. */

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"] as const;
export const DAY_LENGTH = 480; // 9 am to 5 pm
const AFTERNOON = 240; // 1 pm to 5 pm

export const STAFF = { min: 8, max: 30, start: 12 };

type Time = { base: number; each: number };

export type Task = {
  id: string;
  name: string;
  day: number;
  /** minutes after 9 am */
  start: number;
  paper: Time;
  ours: Time;
};

export const TASKS: Task[] = [
  {
    id: "cards",
    name: "Time cards",
    day: 0,
    start: 0,
    paper: { base: 5, each: 6 },
    ours: { base: 10, each: 1 },
  },
  {
    id: "missing",
    name: "Late cards",
    day: 1,
    start: 0,
    paper: { base: 0, each: 3 },
    ours: { base: 5, each: 0 },
  },
  {
    id: "swaps",
    name: "Swaps",
    day: 1,
    start: 240,
    paper: { base: 5, each: 4 },
    ours: { base: 10, each: 1 },
  },
  {
    id: "pay",
    name: "Working out pay",
    day: 2,
    start: 45,
    paper: { base: 20, each: 5 },
    ours: { base: 20, each: 1 },
  },
  {
    id: "rota",
    name: "Next rota",
    day: 3,
    start: 30,
    paper: { base: 25, each: 4 },
    ours: { base: 15, each: 2 },
  },
  {
    id: "payslips",
    name: "Payslips",
    day: 4,
    start: 60,
    paper: { base: 10, each: 3 },
    ours: { base: 5, each: 0 },
  },
];

const minutes = (time: Time, staff: number) => time.base + time.each * staff;

export type Block = Task & { before: number; after: number };
export type Spot = { day: number; start: number; length: number };
/** One piece of won time: where it was lost, and where it ends up. */
export type Piece = { id: string; from: Spot; to: Spot };

/**
 * Won time fills the week from its end: Friday afternoon first, from 5 pm
 * backwards, then Thursday afternoon, then Wednesday. A piece that meets the
 * edge of an afternoon is cut in two.
 */
export function weekFor(staff: number) {
  const blocks: Block[] = TASKS.map((task) => ({
    ...task,
    before: minutes(task.paper, staff),
    after: minutes(task.ours, staff),
  }));

  const pieces: Piece[] = [];
  let filled = 0;
  for (const block of [...blocks].reverse()) {
    const won = block.before - block.after;
    const room = AFTERNOON - (filled % AFTERNOON);
    const first = Math.min(won, room);
    const parts = [first, won - first];
    let start = block.start + block.after;
    parts.forEach((length, part) => {
      const end = DAY_LENGTH - (filled % AFTERNOON);
      pieces.push({
        id: `${block.id}-${part}`,
        /* on paper the first piece and the time that stays are one block */
        from: part
          ? { day: block.day, start, length }
          : { day: block.day, start: block.start, length: block.after + length },
        to: {
          day: 4 - Math.floor((length ? filled : filled - 1) / AFTERNOON),
          start: length ? end - length : end % DAY_LENGTH || AFTERNOON,
          length,
        },
      });
      filled += length;
      start += length;
    });
  }

  const before = blocks.reduce((sum, block) => sum + block.before, 0);
  const after = blocks.reduce((sum, block) => sum + block.after, 0);
  const won = before - after;

  const free: Spot[] = [];
  for (let left = won, day = 4; left > 0; left -= AFTERNOON, day--) {
    const length = Math.min(left, AFTERNOON);
    free.push({ day, start: DAY_LENGTH - length, length });
  }

  return { blocks, pieces, before, after, won, free };
}

/** 245 becomes "4 h 5 min" */
export function duration(total: number) {
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

/** minutes after 9 am become "1 pm" or "2:20 pm" */
export function clock(after: number) {
  const time = 540 + after;
  const hour = Math.floor(time / 60);
  const rest = time % 60;
  const shown = hour > 12 ? hour - 12 : hour;
  return `${shown}${rest ? `:${String(rest).padStart(2, "0")}` : ""} ${hour < 12 ? "am" : "pm"}`;
}

const LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

/** "Friday is free from 1 pm, Thursday from 3 pm." */
export function freeSentence(free: Spot[]) {
  const [friday, ...rest] = free;
  const others = rest.map((s) => `${LONG[s.day]} from ${clock(s.start)}`);
  return [`Friday is free from ${clock(friday.start)}`, ...others].join(", ");
}
