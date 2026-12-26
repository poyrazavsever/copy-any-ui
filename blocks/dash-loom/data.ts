// One table feeds everything on the screen: the cloth, the list, the budgets and the invoices.

export type Project = {
  key: string;
  name: string;
  work: string;
  yarn: string;
  /** Hours agreed, and hours already paid before these four weeks. */
  budget: number;
  before: number;
};

export const projects: Project[] = [
  {
    key: "L",
    name: "Lantern House",
    work: "Hotel signs",
    yarn: "--yarn-1",
    budget: 360,
    before: 146,
  },
  { key: "F", name: "Field Bakery", work: "Packaging", yarn: "--yarn-2", budget: 240, before: 60 },
  { key: "O", name: "Orchard Trust", work: "Website", yarn: "--yarn-3", budget: 260, before: 88 },
  { key: "R", name: "River Ferry", work: "Timetables", yarn: "--yarn-4", budget: 180, before: 40 },
  { key: "N", name: "Night School", work: "Prospectus", yarn: "--yarn-5", budget: 200, before: 0 },
];

export const people = [
  { name: "Ada", initials: "AL" },
  { name: "Bram", initials: "BO" },
  { name: "Carys", initials: "CV" },
  { name: "Dario", initials: "DK" },
  { name: "Esme", initials: "ET" },
];

export const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export const weeks = [
  { span: "16 to 20 November", dates: [16, 17, 18, 19, 20], month: "Nov" },
  { span: "23 to 27 November", dates: [23, 24, 25, 26, 27], month: "Nov" },
  { span: "30 November to 4 December", dates: [30, 1, 2, 3, 4], month: "Dec" },
  { span: "7 to 11 December", dates: [7, 8, 9, 10, 11], month: "Dec" },
];

/** Today is Thursday 10 December: Friday is still bare warp. */
export const thisWeek = 3;
export const today = 3;

export const rate = 80;
/** One pick of weft is half an hour, a full day is sixteen. */
export const fullDay = 16;

/** One piece of work: a project and how many half hours. */
export type Bit = { project: number; picks: number };
/** week, person, day */
export type Cloth = Bit[][][][];

const table = [
  [
    ["O7 L9", "L10 O5", "O8 L8", "L7 O9", "N6 O10"],
    ["N5 F11", "F16", "F5 N11", "N6 F10", "F6 N8"],
    ["O7 N9", "O8 L6 F2", "N10 O6", "R7 F8", "L7 F9"],
    ["L9 F6", "L15", "L16", "F10 L4 R2", "F14"],
    ["N14", "N7 R7", "N9 L7", "R16", "L10 N6"],
  ],
  [
    ["L8 O8", "F6 L10", "R5 L11", "L9 F7", "F7 L5 R2"],
    ["O15", "F16", "F9 R7", "F7 N6 R2", "F8 N8"],
    ["O5 N11", "N10 O6", "F9 O5 R2", "O8 R8", ""],
    ["N6 F8", "F8 O4 L2", "O8 N8", "L7 N8", "L7 F7"],
    ["R8 N8", "N9 L7", "R9 N7", "R16", "R8 N6"],
  ],
  [
    ["F10 R6", "L16", "L16", "L7 O7", "L15"],
    ["O14", "F7 R7 L2", "N10 R6", "O5 F9", "N8 F6"],
    ["R8 L8", "O15", "O15", "R16", "L16"],
    ["F15", "L7 F9", "F8 L7", "L16", "L7 N9"],
    ["R16", "L15", "F9 R7", "N7 R9", "N6 R8 O2"],
  ],
  [
    ["O16", "O16", "L9 O7", "L4 O6", ""],
    ["F7 L7", "F7 N9", "F8 L6", "N5 F6", ""],
    ["O14", "O7 F7 L2", "O5 N11", "R4 L4", ""],
    ["L7 F9", "L9 F7", "O7 F7", "F12", ""],
    ["R8 N6", "N5 F11", "F6 O10", "F4 N5", ""],
  ],
];

export const firstCloth: Cloth = table.map((week) =>
  week.map((person) =>
    person.map((cell) =>
      cell
        .split(" ")
        .filter(Boolean)
        .map((bit) => ({
          project: projects.findIndex((p) => p.key === bit[0]),
          picks: Number(bit.slice(1)),
        })),
    ),
  ),
);

const add = (list: number[]) => list.reduce((a, b) => a + b, 0);

export const picksIn = (cell: Bit[]) => add(cell.map((b) => b.picks));

/** Hours in one week, of one project or of all. */
export function hoursOf(cloth: Cloth, week: number, project?: number) {
  return (
    add(
      cloth[week]
        .flat(2)
        .filter((b) => project === undefined || b.project === project)
        .map((b) => b.picks),
    ) / 2
  );
}

export function book(cloth: Cloth, project: number) {
  const p = projects[project];
  const sent = hoursOf(cloth, 0, project) + hoursOf(cloth, 1, project);
  const open = hoursOf(cloth, 2, project) + hoursOf(cloth, 3, project);
  return { budget: p.budget, paid: p.before, sent, open, used: p.before + sent + open };
}

export const hours = (n: number) => `${n % 1 ? n.toFixed(1) : n}`;
export const money = (n: number) => `£${Math.round(n * rate).toLocaleString("en-GB")}`;
