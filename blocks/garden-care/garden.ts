/** Everything the page counts with. Change a number here and the plan, the year and the price follow. */
export const PHONE = "01632 960495";
export const PHONE_LINK = "tel:+441632960495";
export const RATE = 34;

export type Part = "lawn" | "hedge" | "beds" | "trees";
export type Garden = Record<Part, number>;
export type Chore = "mowing" | "hedge" | "weeding" | "leaves" | "pruning";

export const PARTS: { id: Part; name: string; unit: string; step: number; max: number }[] = [
  { id: "lawn", name: "Lawn", unit: "m²", step: 20, max: 300 },
  { id: "hedge", name: "Hedge", unit: "m", step: 2, max: 50 },
  { id: "beds", name: "Beds", unit: "m²", step: 4, max: 60 },
  { id: "trees", name: "Trees", unit: "", step: 1, max: 6 },
];

export const START: Garden = { lawn: 200, hedge: 28, beds: 24, trees: 3 };

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
export const SEPTEMBER = 8;

/** Main nesting season, March to August: the hedge is left alone. */
export const isNesting = (month: number) => month >= 2 && month <= 7;
export const CUTS = [0, 0, 1, 2, 2, 2, 2, 2, 2, 1, 0, 0];

export const CHORES: { id: Chore; name: string; you: string; us: string }[] = [
  { id: "mowing", name: "Mowing", you: "You mow, we only reseed", us: "14 cuts, edges too" },
  {
    id: "hedge",
    name: "The hedge",
    you: "Your ladder, your weekend",
    us: "February and September",
  },
  {
    id: "weeding",
    name: "Weeding",
    you: "A quiet hour with a hoe",
    us: "Monthly, April to September",
  },
  { id: "leaves", name: "Leaves", you: "You rake, the compost waits", us: "November and December" },
  { id: "pruning", name: "Pruning", you: "Sharp saw, dry day", us: "January, apples and pears" },
];

export type Cell = { part: Part; label: string; minutes: number; you: boolean; text: string };
export type Month = { cells: Cell[]; minutes: number };

export function yearOf(garden: Garden, yours: Chore[]): Month[] {
  const { lawn, hedge, beds, trees } = garden;
  const empty = lawn + hedge + beds + trees === 0;
  return MONTHS.map((_, m) => {
    const cells: Cell[] = [];
    const add = (part: Part, chore: Chore | null, label: string, text: string, minutes: number) => {
      const you = chore !== null && yours.includes(chore);
      cells.push({ part, label: you ? "You" : label, text, minutes: you ? 0 : minutes, you });
    };
    const cuts = CUTS[m] ?? 0;
    if (lawn && cuts) {
      const times = cuts === 1 ? "1 cut" : `${cuts} cuts`;
      add("lawn", "mowing", times, `${times} of the lawn`, cuts * (10 + lawn * 0.15));
    }
    if (lawn && m === SEPTEMBER) {
      const cut = cells.find((c) => c.part === "lawn");
      if (cut) {
        cut.minutes += lawn * 0.3;
        cut.text = cut.you ? "new seed in the lawn" : `${cut.text}, new seed`;
        if (cut.you) cut.label = "Seed";
        cut.you = false;
      }
    }
    if (hedge && m === 1) add("hedge", "hedge", "Trim", "the hedge tidied", hedge * 3);
    if (hedge && m === SEPTEMBER) add("hedge", "hedge", "Trim", "the hedge cut flat", hedge * 5);
    if (beds && m === 2) add("beds", null, "Mulch", "mulch on the beds", beds * 3);
    if (beds && m >= 3 && m <= 8) add("beds", "weeding", "Weed", "the beds weeded", beds * 1.5);
    if (beds && m === 9) add("beds", null, "Tidy", "the beds tidied for winter", beds * 2);
    if (trees && m === 0) add("trees", "pruning", "Prune", "the trees pruned", trees * 35);
    if (trees && m >= 10) add("trees", "leaves", "Leaves", "the leaves raked", trees * 15);
    const work = cells.reduce((sum, c) => sum + c.minutes, 0);
    return { cells, minutes: empty ? 0 : Math.round(work) + 15 };
  });
}

export function costOf(year: Month[]) {
  const minutes = year.reduce((sum, m) => sum + m.minutes, 0);
  const monthly = Math.round(((minutes / 60) * RATE) / 12);
  return { minutes, monthly, yearly: monthly * 12 };
}

export const hours = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!h) return `${rest} min`;
  return rest ? `${h} h ${String(rest).padStart(2, "0")}` : `${h} h`;
};

export function sentence(month: Month): string {
  if (!month.minutes) return "Nothing yet. Add a lawn or a hedge.";
  const ours = month.cells.filter((c) => !c.you).map((c) => c.text);
  ours.push("a walk round to check the rest");
  const last = ours.pop();
  const text = ours.length ? `${ours.join(", ")} and ${last}` : `${last}`;
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
}

export type Extra = { id: string; name: string; when: string; price: string; per: string };

export const JOBS: Extra[] = [
  { id: "mow", name: "One mow, up to 200 m²", when: "March to October", price: "£45", per: "" },
  {
    id: "wild",
    name: "Overgrown hedge, back to shape",
    when: "September to February",
    price: "£9",
    per: "a metre",
  },
  {
    id: "turf",
    name: "New turf, laid and rolled",
    when: "October to March",
    price: "£19",
    per: "a m²",
  },
  {
    id: "apple",
    name: "Apple or pear tree, pruned",
    when: "November to March",
    price: "£55",
    per: "a tree",
  },
  {
    id: "leaf",
    name: "Leaves, raked and gone",
    when: "October to December",
    price: "£60",
    per: "",
  },
  {
    id: "clear",
    name: "The big clear-out, two of us",
    when: "Any month, nests checked first",
    price: "£460",
    per: "a day",
  },
];

export const PLANTING: Extra[] = [
  { id: "bulbs", name: "Fifty bulbs, mixed", when: "October", price: "£45", per: "" },
  {
    id: "hawthorn",
    name: "Hawthorn hedge, five a metre",
    when: "November",
    price: "£16",
    per: "a metre",
  },
  { id: "tree", name: "A young apple tree, staked", when: "November", price: "£135", per: "" },
];
