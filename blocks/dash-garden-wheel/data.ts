/*
 * The garden year in forty-eight weeks, four to a month. A span is [first week, last week] and may
 * run over New Year. Everything the wheel, the beds and the lists show is worked out from here.
 */

export const WEEKS = 48;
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
const SHORT = [
  "Jan",
  "Feb",
  "March",
  "April",
  "May",
  "June",
  "July",
  "Aug",
  "Sept",
  "Oct",
  "Nov",
  "Dec",
];
const DAYS = [1, 8, 16, 24];

export type Job = "sow" | "plant" | "pick";
export type Pick = "all" | Job;
export const JOBS: Job[] = ["sow", "plant", "pick"];
export const PICKS: Pick[] = ["all", "sow", "plant", "pick"];

export type Span = [number, number];
export type Group = "beans" | "cabbages" | "fruit" | "roots";

export type Crop = {
  id: string;
  name: string;
  group: Group;
  sow: Span[];
  plant: Span[];
  pick: Span[];
  /** Started in pots under cover, then planted out. */
  pots?: boolean;
  /** Dies in a frost, so it stays inside until the last one has passed. */
  tender?: boolean;
  /** Goes in before winter. */
  autumn?: boolean;
  /** Sown in a row and thinned a month later. */
  thin?: boolean;
  tip: string;
};

/** "3.2" is the second week of March. */
const span = (text: string): Span[] =>
  text
    ? text.split(" ").map((part) => {
        const [from, to] = part.split("-").map((p) => {
          const [month, week] = p.split(".").map(Number);
          return (month - 1) * 4 + week - 1;
        });
        return [from, to];
      })
    : [];

const crop = (
  id: string,
  name: string,
  group: Group,
  [sow, plant, pick]: [string, string, string],
  tip: string,
  extra: Partial<Crop> = {},
): Crop => ({
  id,
  name,
  group,
  sow: span(sow),
  plant: span(plant),
  pick: span(pick),
  tip,
  ...extra,
});

const pots = { pots: true };
const tender = { pots: true, tender: true };
const thin = { thin: true };

export const CROPS: Crop[] = [
  crop(
    "broad",
    "Broad beans",
    "beans",
    ["2.3-4.4", "", "6.2-8.2"],
    "Pinch out the tips once the first pods show. It keeps blackfly away.",
  ),
  crop(
    "peas",
    "Peas",
    "beans",
    ["3.2-6.1", "", "6.2-9.2"],
    "Pick every other day. Pods left hanging stop the plant from flowering.",
  ),
  crop(
    "french",
    "French beans",
    "beans",
    ["4.3-6.4", "5.4-6.4", "7.2-10.1"],
    "Pick them pencil thin, before the seeds swell.",
    tender,
  ),
  crop(
    "runner",
    "Runner beans",
    "beans",
    ["4.3-6.2", "5.4-6.4", "7.3-10.2"],
    "They climb past two metres, so put the canes up first.",
    tender,
  ),
  crop(
    "lettuce",
    "Lettuce",
    "beans",
    ["3.2-7.4", "4.3-8.2", "5.3-10.2"],
    "Sow a short row every two weeks and you never run out.",
    pots,
  ),
  crop(
    "spinach",
    "Spinach",
    "beans",
    ["3.1-5.2 8.1-9.1", "", "5.1-7.2 9.4-11.2"],
    "It bolts in dry heat. Water in the morning and give it some shade.",
    thin,
  ),
  crop(
    "kale",
    "Kale",
    "cabbages",
    ["4.1-6.1", "6.1-7.4", "9.4-3.4"],
    "Take the lower leaves first. A frost makes them sweeter.",
    pots,
  ),
  crop(
    "broccoli",
    "Broccoli",
    "cabbages",
    ["3.3-6.1", "5.2-7.2", "7.3-10.3"],
    "Cut the main head early and side shoots will follow.",
    pots,
  ),
  crop(
    "cabbage",
    "Cabbage",
    "cabbages",
    ["3.1-5.2", "5.1-7.1", "8.1-11.4"],
    "Tread the soil firm around each plant.",
    pots,
  ),
  crop(
    "sprouts",
    "Sprouts",
    "cabbages",
    ["3.1-4.4", "5.2-6.3", "10.2-2.4"],
    "Pick from the bottom of the stalk upwards.",
    pots,
  ),
  crop(
    "cauliflower",
    "Cauliflower",
    "cabbages",
    ["3.2-5.2", "5.1-7.1", "8.2-11.1"],
    "Fold a leaf over the white head to keep the sun off it.",
    pots,
  ),
  crop(
    "radish",
    "Radishes",
    "cabbages",
    ["3.1-8.4", "", "4.2-10.1"],
    "Ready four weeks after sowing. They turn woody if you wait.",
  ),
  crop(
    "potatoes",
    "Potatoes",
    "fruit",
    ["", "3.4-5.1", "6.4-9.4"],
    "Pull soil up around the stems as they grow.",
  ),
  crop(
    "tomatoes",
    "Tomatoes",
    "fruit",
    ["2.4-4.2", "5.4-6.3", "7.4-10.2"],
    "Water the same amount every day, or the skins split.",
    tender,
  ),
  crop(
    "courgettes",
    "Courgettes",
    "fruit",
    ["4.2-5.4", "5.4-6.4", "7.1-10.1"],
    "Two plants feed a house. Pick them small.",
    tender,
  ),
  crop(
    "pumpkins",
    "Pumpkins",
    "fruit",
    ["4.2-5.3", "5.4-6.3", "9.2-10.4"],
    "Leave two fruits on each plant and cut off the rest.",
    tender,
  ),
  crop(
    "sweetcorn",
    "Sweetcorn",
    "fruit",
    ["4.2-5.3", "5.4-6.3", "8.2-9.4"],
    "Plant it in a block. The wind does the pollinating.",
    tender,
  ),
  crop(
    "cucumbers",
    "Cucumbers",
    "fruit",
    ["4.3-5.3", "6.1-6.3", "7.3-9.4"],
    "Water the soil, not the leaves.",
    tender,
  ),
  crop(
    "carrots",
    "Carrots",
    "roots",
    ["3.3-7.1", "", "6.3-11.1"],
    "Thin them in the evening. The smell draws carrot fly by day.",
    thin,
  ),
  crop(
    "beetroot",
    "Beetroot",
    "roots",
    ["4.1-7.2", "", "6.4-10.4"],
    "Best at the size of a tennis ball. Eat the leaves too.",
    thin,
  ),
  crop(
    "parsnips",
    "Parsnips",
    "roots",
    ["3.2-5.1", "", "10.3-2.4"],
    "Slow to come up. Leave them in until the first frosts.",
    thin,
  ),
  crop(
    "onions",
    "Onions",
    "roots",
    ["", "3.2-4.3", "8.1-9.1"],
    "Wait until the tops fall over, then dry them in the sun.",
  ),
  crop(
    "garlic",
    "Garlic",
    "roots",
    ["", "10.2-11.4", "6.4-8.1"],
    "It needs a cold winter to split into cloves.",
    { autumn: true },
  ),
  crop(
    "leeks",
    "Leeks",
    "roots",
    ["3.1-4.4", "6.1-8.1", "10.1-3.2"],
    "Drop each one in a deep hole and just add water.",
    pots,
  ),
];

/** What follows what in the same soil. The next one in the list takes over next year. */
export const ROTATION: Group[] = ["beans", "cabbages", "fruit", "roots"];
export const GROUPS: Record<Group, { name: string; why: string }> = {
  beans: {
    name: "Beans and leaves",
    why: "They follow the roots and leave nitrogen in the soil.",
  },
  cabbages: {
    name: "Cabbages",
    why: "They follow the beans and live off the nitrogen left behind.",
  },
  fruit: {
    name: "Potatoes and fruit",
    why: "Hungry crops. They follow the cabbages and want fresh compost.",
  },
  roots: {
    name: "Roots and onions",
    why: "They follow the potatoes, in soil dug loose and not too rich.",
  },
};
export const FIRST_YEAR = 2027;
export const groupIn = (bed: number, year: number) =>
  ROTATION[(bed + year - FIRST_YEAR + 400) % ROTATION.length];

/** Last frost in an average year here: the second week of May. */
export const FROST = 17;
export const REACH = 3;

export const mod = (v: number, n = WEEKS) => ((v % n) + n) % n;
export const monthOf = (week: number) => Math.floor(mod(week) / 4);
export const dateOf = (week: number) => `${DAYS[mod(week) % 4]} ${MONTHS[monthOf(week)]}`;
export const shortDate = (week: number) => `${DAYS[mod(week) % 4]} ${SHORT[monthOf(week)]}`;

/** A later last frost moves spring and summer back and brings the autumn planting forward. */
export function spans(c: Crop, job: Job, frost: number): Span[] {
  const shift = c.autumn && job === "plant" ? FROST - frost : frost - FROST;
  return c[job].map(([from, to]) => [mod(from + shift), mod(to + shift)]);
}
export const length = ([from, to]: Span) => mod(to - from) + 1;
export const within = (s: Span, week: number) => mod(week - s[0]) < length(s);
export const isOn = (c: Crop, job: Job, week: number, frost: number) =>
  spans(c, job, frost).some((s) => within(s, week));

/** From the week it goes into the bed to the week it is cleared. */
export function life(c: Crop, frost: number) {
  const pick = spans(c, "pick", frost);
  const start = (c.plant.length ? spans(c, "plant", frost) : spans(c, "sow", frost))[0][0];
  return {
    start,
    ripe: mod(pick[0][0] - start),
    total: mod(pick[pick.length - 1][1] - start) + 1,
  };
}

/** Size in the bed from 0 (bare soil) to 1, and whether there is something to pick. */
export function growth(c: Crop, week: number, frost: number) {
  const { start, ripe, total } = life(c, frost);
  const age = mod(week - start);
  if (age >= total) return { size: 0, ripe: false };
  return {
    size: Math.round(Math.min(1, 0.26 + 0.74 * (age / ripe) ** 0.75) * 100) / 100,
    ripe: isOn(c, "pick", week, frost),
  };
}

/** The name inside a sentence. French keeps its capital. */
export const inText = (c: Crop) => (c.id === "french" ? c.name : c.name.toLowerCase());

export type Task = { id: string; text: string; job?: Job; crop?: string };

const CHORES: [string, string][] = [
  ["Order seeds and seed potatoes", "Wash the pots and trays"],
  ["Spread compost on the empty beds", "Set the seed potatoes in the light"],
  ["Rake the beds flat", "Keep fleece ready for cold nights"],
  ["Hoe while the weeds are small", "Put out slug traps"],
  ["Harden off the young plants", "Net the cabbages against pigeons"],
  ["Water deeply twice a week", "Tie in the climbing beans"],
  ["Hoe between the rows", "Feed the tomatoes and courgettes"],
  ["Water early in the morning", "Dry the onions in the sun"],
  ["Store only what has no bruises", "Clear the spent plants"],
  ["Cover bare soil with leaves", "Bring the pumpkins indoors"],
  ["Dig compost into empty beds", "Stake the tall sprouts"],
  ["Clean and oil the tools", "Draw the plan for next year"],
];

/** What this week asks for: last chances first, then beginnings, then the work in between. */
export function tasks(week: number, frost: number, only: Pick): Task[] {
  const last: Task[] = [];
  const first: Task[] = [];
  const care: Task[] = [];
  for (const c of CROPS) {
    const name = inText(c);
    for (const job of JOBS) {
      if (only !== "all" && only !== job) continue;
      for (const s of spans(c, job, frost)) {
        const id = `${c.id}-${job}`;
        if (s[1] === mod(week)) {
          const verb = { sow: "sow", plant: "plant", pick: "pick" }[job];
          last.push({ id: `${id}-last`, text: `Last week to ${verb} ${name}`, job, crop: c.id });
        }
        if (s[0] === mod(week)) {
          const text = {
            sow: c.pots ? `Sow ${name} in pots` : `Sow ${name}`,
            plant: c.pots ? `Plant out the ${name}` : `Plant ${name}`,
            pick: `Pick the first ${name}`,
          }[job];
          first.push({ id: `${id}-first`, text, job, crop: c.id });
        }
      }
    }
    if (only === "all" && c.thin && mod(week) === mod(spans(c, "sow", frost)[0][0] + 4)) {
      care.push({ id: `${c.id}-thin`, text: `Thin the ${name}`, crop: c.id });
    }
  }
  const chores: Task[] =
    only === "all"
      ? CHORES[monthOf(week)].map((text, i) => ({ id: `chore-${monthOf(week)}-${i}`, text }))
      : [];
  return [...last, ...first, ...care, ...chores].slice(0, 4);
}

/** When a filtered week is empty: the next beginning of that job. */
export function nextUp(week: number, frost: number, job: Job) {
  let best = { wait: WEEKS + 1, crop: CROPS[0] };
  for (const c of CROPS) {
    for (const s of spans(c, job, frost)) {
      const wait = mod(s[0] - week - 1) + 1;
      if (wait < best.wait) best = { wait, crop: c };
    }
  }
  return { crop: best.crop, week: mod(week + best.wait) };
}
