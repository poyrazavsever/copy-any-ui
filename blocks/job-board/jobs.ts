export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
const FULL = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const PARTS = ["Morning", "Day", "Evening"] as const;
export const PART_HOURS = ["before 12", "12 to 5", "after 5"];
export const fullDay = (d: number) => FULL[d];

/* A shift is [days, from, to, unpaid break], all in hours. Blocks and weekly hours follow from it. */
type Shift = [number[], number, number, number];
type Plain = {
  id: string;
  title: string;
  at: string;
  pay: number;
  km: number;
  angle: number;
  shifts: Shift[];
  text: string;
  need: string;
};

const PLAIN: Plain[] = [
  {
    id: "baker",
    title: "Baker's assistant",
    at: "Ferrier's Bakery",
    pay: 13.4,
    km: 0.8,
    angle: 200,
    shifts: [[[1, 2, 3, 4, 5], 5, 11, 0]],
    text: "Shape rolls, load the oven, open the shop at seven. You work with two others and eat breakfast together.",
    need: "No experience needed. Getting up early is.",
  },
  {
    id: "bus",
    title: "Bus driver",
    at: "Aldersyke Buses",
    pay: 16.8,
    km: 3.2,
    angle: 40,
    shifts: [[[0, 1, 2, 3, 4], 6, 14, 0.5]],
    text: "Lines 2 and 5, always the same early shift. Uniform and a locker at the depot on Canal Road.",
    need: "A bus licence, or a car licence and six weeks of paid training.",
  },
  {
    id: "joiner",
    title: "Joiner",
    at: "Pikestaff Joinery",
    pay: 19.5,
    km: 5.6,
    angle: 310,
    shifts: [[[0, 1, 2, 3], 8, 17, 1]],
    text: "Stairs, windows and now and then a boat. Small workshop, four people, good machines.",
    need: "A finished apprenticeship, or five years at the bench.",
  },
  {
    id: "carer",
    title: "Carer, home visits",
    at: "Larch House",
    pay: 14.6,
    km: 1.9,
    angle: 120,
    shifts: [[[0, 2, 4, 6], 17, 21, 0]],
    text: "Supper, a chat and help getting to bed, for the same five people every week. Time between visits is paid.",
    need: "A background check, which we pay for.",
  },
  {
    id: "gardener",
    title: "Gardener",
    at: "Town parks team",
    pay: 13.9,
    km: 2.7,
    angle: 260,
    shifts: [[[0, 1, 2], 8, 16, 0.5]],
    text: "Beds, hedges and the big lime trees by the library. Boots and rain jacket come from us.",
    need: "You like being outside, in February too.",
  },
  {
    id: "reception",
    title: "Receptionist",
    at: "Mill Lane Dentists",
    pay: 13.1,
    km: 1.2,
    angle: 340,
    shifts: [[[0, 1, 2, 3, 4], 8, 12, 0]],
    text: "Answer the phone, keep the diary, calm people down. Two weeks side by side with Renske, who is retiring.",
    need: "A friendly voice and steady typing.",
  },
  {
    id: "cook",
    title: "School cook",
    at: "Weir Street Primary",
    pay: 14.2,
    km: 2.1,
    angle: 75,
    shifts: [[[0, 1, 2, 3, 4], 9, 14, 0]],
    text: "Lunch for 180 children, cooked on site. Same pay through the school holidays.",
    need: "You have cooked for more than twenty.",
  },
  {
    id: "barista",
    title: "Barista",
    at: "The platform kiosk",
    pay: 12.9,
    km: 0.6,
    angle: 20,
    shifts: [[[5, 6], 6, 12, 0]],
    text: "Coffee and buns for the weekend trains. You run the kiosk alone, the phone is always answered.",
    need: "We teach you the machine in two mornings.",
  },
  {
    id: "picker",
    title: "Warehouse picker",
    at: "Northgate Parts",
    pay: 14.9,
    km: 7.4,
    angle: 285,
    shifts: [[[1, 2, 3, 4, 5], 17, 22, 0]],
    text: "Pick bicycle parts for the morning vans. No lifting above 15 kg, a shuttle leaves from the square at 16:30.",
    need: "Nothing but good shoes, and we pay half of those.",
  },
  {
    id: "swim",
    title: "Swimming teacher",
    at: "Aldersyke Pool",
    pay: 17.5,
    km: 3.9,
    angle: 160,
    shifts: [
      [[1, 3], 15, 19, 0],
      [[5], 9, 12, 0],
    ],
    text: "Children from five to nine, eight in a group, always two of you at the water.",
    need: "A teaching badge for swimming.",
  },
  {
    id: "bar",
    title: "Bar and floor",
    at: "The Ferryman",
    pay: 13,
    km: 1.5,
    angle: 230,
    shifts: [[[3, 4, 5, 6], 17, 22, 0]],
    text: "Forty seats, short menu, tips shared by the hour. Last orders at half past nine, so you are home by eleven.",
    need: "You are 18 or over.",
  },
  {
    id: "bikes",
    title: "Bike mechanic",
    at: "Spokeyard",
    pay: 15.2,
    km: 4.4,
    angle: 100,
    shifts: [[[2, 3, 4, 5], 10, 17, 0.5]],
    text: "Services, wheels and the occasional tandem. Parts are ordered by noon and here the next day.",
    need: "You can true a wheel without looking it up.",
  },
];

const time = (h: number) => `${Math.floor(h)}:${h % 1 ? "30" : "00"}`;
const span = (d: number[]) => {
  const run = d.length > 2 && d.every((v, i) => !i || v === d[i - 1] + 1);
  if (run) return `${FULL[d[0]]} to ${FULL[d[d.length - 1]]}`;
  const names = d.map((v) => FULL[v]);
  return names.length > 1
    ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`
    : names[0];
};

export const JOBS = PLAIN.map((j) => {
  const blocks = new Set<number>();
  let hours = 0;
  for (const [days, from, to, rest] of j.shifts) {
    hours += days.length * (to - from - rest);
    for (const d of days) {
      if (from < 12) blocks.add(d * 3);
      if (from < 17 && to > 12) blocks.add(d * 3 + 1);
      if (to > 17) blocks.add(d * 3 + 2);
    }
  }
  return {
    ...j,
    hours,
    blocks: [...blocks].sort((a, b) => a - b),
    when: j.shifts.map(([d, from, to]) => `${span(d)}, ${time(from)} to ${time(to)}`).join(". "),
  };
});
export type Job = (typeof JOBS)[number];

export const pounds = (n: number) => `£${n.toFixed(2)}`;

export function match(week: ReadonlySet<number>, km: number, pay: number) {
  return JOBS.filter((j) => j.km <= km && j.pay >= pay)
    .map((job) => ({ job, hits: job.blocks.filter((b) => week.has(b)).length }))
    .filter((m) => !week.size || m.hits > 0)
    .sort(
      (a, b) => b.hits / b.job.blocks.length - a.hits / a.job.blocks.length || a.job.km - b.job.km,
    );
}
