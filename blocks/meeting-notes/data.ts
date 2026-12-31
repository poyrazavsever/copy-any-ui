export type Kind = "summary" | "task" | "decision";

export const kindName: Record<Kind, string> = {
  summary: "Summary",
  task: "Task",
  decision: "Decision",
};

export type Line = {
  at: string;
  who: string;
  before?: string;
  mark?: string;
  after?: string;
  note?: { kind: Kind; text: string; meta?: string };
};

/** One meeting, Tuesday 14 May, 10.02 to 10.18. Notes always sit on the line they come from. */
export const talk: Line[] = [
  {
    at: "10.02",
    who: "Halima",
    before: "Morning. One subject today, the new shop. ",
    mark: "The keys are ours from the third of June.",
    note: { kind: "summary", text: "We get the keys on Monday 3 June" },
  },
  {
    at: "10.03",
    who: "Bram",
    before: "Good. Then the counter can go in that same week. The joiner needs two days.",
  },
  {
    at: "10.04",
    who: "Yusra",
    mark: "Let's open on Saturday the fifteenth, not before.",
    after: " I want one quiet week to find the problems.",
    note: { kind: "decision", text: "Open on Saturday 15 June" },
  },
  {
    at: "10.05",
    who: "Colm",
    before: "I can live with that. ",
    mark: "I'll order the sign today,",
    after: " it takes three weeks.",
    note: { kind: "task", text: "Order the shop sign", meta: "Colm, today" },
  },
  {
    at: "10.07",
    who: "Halima",
    before: "How many people do we need on the first day?",
  },
  {
    at: "10.07",
    who: "Bram",
    mark: "Four on the floor and one on the till.",
    after: " Two of them can come over from the old shop.",
    note: { kind: "summary", text: "First day: four on the floor, one on the till" },
  },
  {
    at: "10.09",
    who: "Yusra",
    before: "That's easy. ",
    mark: "I'll ask Nuria and Pavel tonight.",
    note: { kind: "task", text: "Ask Nuria and Pavel to help", meta: "Yusra, tonight" },
  },
  {
    at: "10.11",
    who: "Colm",
    before: "Are we doing the opening discount? I still think it sends the wrong message.",
  },
  {
    at: "10.12",
    who: "Halima",
    before: "Agreed. ",
    mark: "No discount, but a free coffee for everyone who walks in.",
    note: { kind: "decision", text: "Free coffee instead of a discount" },
  },
  {
    at: "10.13",
    who: "Bram",
    before: "Cheaper, too. ",
    mark: "Coffee for three hundred people is about 240 pounds.",
    note: { kind: "summary", text: "Coffee for 300 costs about £240" },
  },
  {
    at: "10.15",
    who: "Yusra",
    before: "Then there is less to explain. ",
    mark: "The flyer stays at one page.",
    note: { kind: "decision", text: "Keep the flyer to one page" },
  },
  {
    at: "10.16",
    who: "Colm",
    mark: "Send me the words by Friday",
    after: " and you will have a proof on Monday.",
    note: { kind: "task", text: "Send Colm the flyer text", meta: "Yusra, Friday 17 May" },
  },
  {
    at: "10.18",
    who: "Halima",
    before: "That's everything. Same time next week.",
  },
];

export type Meeting = {
  id: string;
  day: number;
  /** minutes after nine */
  from: number;
  long: number;
  name: string;
  tasks: number;
  decisions: number;
  line: string;
};

export const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export const week: Meeting[] = [
  {
    id: "plan",
    day: 0,
    from: 30,
    long: 45,
    name: "Week plan",
    tasks: 4,
    decisions: 1,
    line: "Bram takes the late shift until Thursday.",
  },
  {
    id: "bank",
    day: 0,
    from: 300,
    long: 60,
    name: "The bank",
    tasks: 2,
    decisions: 0,
    line: "They need last year's figures before they answer.",
  },
  {
    id: "shop",
    day: 1,
    from: 60,
    long: 30,
    name: "New shop",
    tasks: 3,
    decisions: 3,
    line: "Open on Saturday 15 June, with free coffee.",
  },
  {
    id: "suppliers",
    day: 2,
    from: 0,
    long: 60,
    name: "Suppliers",
    tasks: 3,
    decisions: 2,
    line: "Deliveries move to Tuesday and Friday mornings.",
  },
  {
    id: "photos",
    day: 2,
    from: 210,
    long: 45,
    name: "Photo day",
    tasks: 5,
    decisions: 1,
    line: "Shoot in the old shop, before it opens.",
  },
  {
    id: "joiner",
    day: 3,
    from: 90,
    long: 30,
    name: "The joiner",
    tasks: 1,
    decisions: 1,
    line: "The counter is oak, and 90 centimetres high.",
  },
  {
    id: "hiring",
    day: 3,
    from: 270,
    long: 90,
    name: "Two interviews",
    tasks: 2,
    decisions: 0,
    line: "Both can start in June. Halima calls them back.",
  },
  {
    id: "close",
    day: 4,
    from: 360,
    long: 30,
    name: "Week close",
    tasks: 1,
    decisions: 1,
    line: "Nothing left open except the sign.",
  },
];

export type Plan = {
  id: string;
  name: string;
  month: number;
  year: number;
  about: string;
};

/** A year costs ten months. */
export const plans: Plan[] = [
  {
    id: "solo",
    name: "Solo",
    month: 0,
    year: 0,
    about: "Five meetings a month, for one person. Notes stay for 30 days.",
  },
  {
    id: "team",
    name: "Team",
    month: 9,
    year: 90,
    about: "Every meeting, shared notes, tasks sent to your calendar or to-do list.",
  },
  {
    id: "house",
    name: "Whole company",
    month: 15,
    year: 150,
    about: "Your own rules for who sees what, one sign-in, help by phone.",
  },
];

export const cost = (plan: Plan, people: number, yearly: boolean) =>
  (yearly ? plan.year : plan.month) * people;
export const saving = (plan: Plan, people: number) => (plan.month * 12 - plan.year) * people;
